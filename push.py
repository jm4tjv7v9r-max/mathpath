"""Web Push 系統通知（PWA）。

學生在作業頁按「開啟通知」後，瀏覽器會建立一組 push subscription；這裡負責
保存、發送，以及每天傍晚（澳門時間 17:00）的未完成作業提醒。

限制（已在介面說明）：
- iPhone 需先把網站「加到主畫面」，從主畫面開啟才能收到；Safari 分頁內不支援。
- 微信／QQ 內建瀏覽器不支援 Web Push，要用系統瀏覽器。
- 學生要手動允許通知。

沒安裝 pywebpush 時整段自動停用，網站其餘功能不受影響。
"""
import base64
import json
import threading
import time
from datetime import datetime, timedelta, timezone

try:
    from pywebpush import WebPushException, webpush
    AVAILABLE = True
except ImportError:          # 本地開發沒裝套件：網站照常運作，只是不能推送
    AVAILABLE = False

VAPID_SUB = 'mailto:admin@mathshomework.link'
MACAU = timezone(timedelta(hours=8))


def _ensure_vapid(db):
    """VAPID 密鑰只生成一次，存在 meta；重新部署不會讓既有訂閱失效。"""
    row = db.execute("SELECT value FROM meta WHERE key='vapid_private'").fetchone()
    pub = db.execute("SELECT value FROM meta WHERE key='vapid_public'").fetchone()
    if row and pub:
        return row['value'], pub['value']
    from cryptography.hazmat.primitives import serialization
    from cryptography.hazmat.primitives.asymmetric import ec
    key = ec.generate_private_key(ec.SECP256R1())
    pem = key.private_bytes(serialization.Encoding.PEM, serialization.PrivateFormat.PKCS8,
                            serialization.NoEncryption()).decode()
    public = base64.urlsafe_b64encode(key.public_key().public_bytes(
        serialization.Encoding.X962,
        serialization.PublicFormat.UncompressedPoint)).rstrip(b'=').decode()
    db.execute("INSERT OR REPLACE INTO meta(key,value) VALUES('vapid_private',?)", (pem,))
    db.execute("INSERT OR REPLACE INTO meta(key,value) VALUES('vapid_public',?)", (public,))
    return pem, public


class PushService:
    def __init__(self, app):
        self.app = app
        self._started = False

    @property
    def available(self):
        return AVAILABLE

    def public_key(self):
        if not AVAILABLE:
            return ''
        with self.app.db() as db:
            return _ensure_vapid(db)[1]

    def subscribe(self, db, user_id, subscription):
        endpoint = (subscription.get('endpoint') or '').strip()
        keys = subscription.get('keys') or {}
        p256dh = (keys.get('p256dh') or '').strip()
        auth = (keys.get('auth') or '').strip()
        if not endpoint or not p256dh or not auth:
            raise ValueError('訂閱資料不完整。')
        now = datetime.now(timezone.utc).isoformat(timespec='seconds').replace('+00:00', 'Z')
        db.execute('INSERT INTO push_subscriptions(user_id,endpoint,p256dh,auth,created_at) '
                   'VALUES(?,?,?,?,?) ON CONFLICT(endpoint) DO UPDATE SET user_id=excluded.user_id',
                   (user_id, endpoint, p256dh, auth, now))

    def unsubscribe(self, db, user_id, endpoint):
        db.execute('DELETE FROM push_subscriptions WHERE user_id=? AND endpoint=?',
                   (user_id, endpoint or ''))

    def send(self, db, user_ids, payload):
        """同步發送；呼叫端通常用 notify() 丟到背景執行緒。"""
        if not AVAILABLE or not user_ids:
            return 0
        pem, _ = _ensure_vapid(db)
        sent = 0
        for uid in set(user_ids):
            for row in db.execute('SELECT * FROM push_subscriptions WHERE user_id=?', (uid,)).fetchall():
                info = {'endpoint': row['endpoint'],
                        'keys': {'p256dh': row['p256dh'], 'auth': row['auth']}}
                try:
                    webpush(info, data=json.dumps(payload, ensure_ascii=False),
                            vapid_private_key=pem, vapid_claims={'sub': VAPID_SUB}, timeout=10)
                    sent += 1
                except WebPushException as exc:
                    status = getattr(getattr(exc, 'response', None), 'status_code', None)
                    if status in (404, 410):
                        # 訂閱已失效（換瀏覽器／清資料），直接清掉，避免一直重試。
                        db.execute('DELETE FROM push_subscriptions WHERE id=?', (row['id'],))
                except Exception:
                    pass
        return sent

    def notify(self, user_ids, payload):
        """丟到背景執行緒，避免推送拖慢作業發布的回應。"""
        if not AVAILABLE:
            return

        def run():
            try:
                with self.app.db() as db:
                    self.send(db, user_ids, payload)
            except Exception:
                pass

        threading.Thread(target=run, daemon=True).start()

    def start_daily_reminder(self):
        if not AVAILABLE or self._started:
            return
        self._started = True
        threading.Thread(target=self._loop, daemon=True).start()

    def _loop(self):
        # 每天澳門時間 17:00 提醒一次未完成作業；每 5 分鐘看一次時鐘。
        while True:
            try:
                now = datetime.now(MACAU)
                if now.hour == 17 and now.minute < 5:
                    self._remind_pending()
                    time.sleep(3600)
                else:
                    time.sleep(300)
            except Exception:
                time.sleep(300)

    def _remind_pending(self):
        cutoff = (datetime.now(timezone.utc) - timedelta(hours=24)).isoformat(
            timespec='seconds').replace('+00:00', 'Z')
        with self.app.db() as db:
            rows = db.execute(
                'SELECT ar.user_id, COUNT(*) AS n FROM assignment_recipients ar '
                'JOIN assignments a ON a.id=ar.assignment_id '
                'WHERE ar.submitted_at IS NULL AND a.due_at>=? GROUP BY ar.user_id',
                (cutoff,)).fetchall()
            for r in rows:
                self.send(db, [r['user_id']], {
                    'title': '作業提醒',
                    'body': '你有 %d 份作業還沒完成，記得今天交。' % r['n'],
                    'url': '/'})
