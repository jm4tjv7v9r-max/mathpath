/* ── 校園冒險：90 年代 16-bit RPG 像素校園（P4：班級私隱分組與教師審核）── */
'use strict';
const CAMPUS_TILE = 32, CAMPUS_COLS = 20, CAMPUS_ROWS = 12;
const CAMPUS_W = CAMPUS_COLS * CAMPUS_TILE, CAMPUS_H = CAMPUS_ROWS * CAMPUS_TILE;
const CAMPUS_WALL = [[0, 0, 20, 3], [0, 3, 1, 8], [19, 3, 1, 8], [0, 11, 20, 1]];
// 對齊 16-bit 背景圖嘅課桌／櫃枱／花槽；留闊走道，亦唔會擋住出口同預設 NPC 站位。
const CAMPUS_FURNITURE = {
  gate:    [[2,4,2,2],[16,4,2,2],[2,7,3,3],[15,7,3,3]],
  lobby:   [[3,5,3,2],[2,8,2,2],[14,8,2,2]],
  canteen: [[3,4,4,1],[11,5,3,2],[15,5,3,2],[5,8,2,2],[11,8,3,2],[15,8,3,2]],
  class1:  [[5,5,2,4],[9,5,2,4],[13,5,2,4]],
  math:    [[5,5,2,4],[9,5,2,4],[13,5,2,4]],
  library: [[2,4,2,5],[6,7,3,2],[11,7,3,2],[15,4,2,2]],
  lab:     [[6,4,8,2],[2,5,2,3],[16,5,2,3]],
  art:     [[3,4,2,2],[4,6,3,3],[12,6,4,2]],
  music:   [[9,4,3,2],[2,5,2,4],[16,5,2,4]],
};
const CAMPUS_SCENE_DEFS = {
  gate: {name:'學校大門外',
    solids:CAMPUS_WALL,
    exits:[{x:8,y:3,w:4,h:2,to:'lobby',sx:10,sy:9,label:'行入校門 →'}]},
  lobby: {name:'一樓大堂',
    solids:CAMPUS_WALL,
    exits:[{x:9,y:10,w:2,h:1,to:'gate',sx:10,sy:10,label:'← 返回校門外'},
           {x:8,y:3,w:4,h:2,to:'canteen',sx:10,sy:9,label:'↑ 食堂與小食部'},
           {x:16,y:4,w:3,h:5,to:'hall2',sx:3,sy:7,label:'↑ 上樓梯往二樓'}]},
  canteen: {name:'食堂與小食部',
    solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'lobby',sx:10,sy:9,label:'↓ 返回大堂'}]},
  hall2: {name:'二樓走廊',
    solids:CAMPUS_WALL,
    exits:[{x:1,y:4,w:2,h:5,to:'lobby',sx:16,sy:6,label:'↓ 下樓梯往大堂'},
           {x:16,y:3,w:3,h:7,to:'hall3',sx:17,sy:7,label:'↑ 上樓梯往三樓'},
           {x:5,y:3,w:2,h:2,to:'class1',sx:9,sy:9,label:'↑ 本班課室'},
           {x:8,y:3,w:2,h:2,to:'math',sx:9,sy:9,label:'↑ 數學教室'},
           {x:11,y:3,w:2,h:2,to:'library',sx:9,sy:9,label:'↑ 圖書館'}]},
  hall3: {name:'三樓走廊',
    solids:CAMPUS_WALL,
    exits:[{x:1,y:4,w:2,h:5,to:'hall2',sx:17,sy:6,label:'↓ 下樓梯往二樓'},
           {x:5,y:3,w:2,h:2,to:'lab',sx:9,sy:9,label:'↑ 實驗室'},
           {x:9,y:3,w:2,h:2,to:'art',sx:9,sy:9,label:'↑ 美術室'},
           {x:13,y:3,w:2,h:2,to:'music',sx:9,sy:9,label:'↑ 音樂室'}]},
  class1: {name:'本班課室', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:6,sy:6,label:'↓ 返回二樓走廊'}]},
  math: {name:'數學教室', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:9,sy:6,label:'↓ 返回二樓走廊'}]},
  library: {name:'圖書館', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:12,sy:6,label:'↓ 返回二樓走廊'}]},
  lab: {name:'實驗室', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:6,sy:6,label:'↓ 返回三樓走廊'}]},
  art: {name:'美術室', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:10,sy:6,label:'↓ 返回三樓走廊'}]},
  music: {name:'音樂室', solids:CAMPUS_WALL,
    exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:14,sy:6,label:'↓ 返回三樓走廊'}]},
};
Object.keys(CAMPUS_SCENE_DEFS).forEach(k=>{
  CAMPUS_SCENE_DEFS[k].solids=CAMPUS_WALL.concat(CAMPUS_FURNITURE[k]||[]);
});
const CAMPUS_BG_IMAGES = {};
const CAMPUS_SPRITES = {hero:null, npc:null, heroWalk:null, npcWalk:null};
const CAMPUS_MOOD_MARK = {happy:'！', calm:'…', busy:'…', excited:'♫', shy:'♥'};
const CAMPUS_LABELS = {
  mood:[['happy','開朗'],['calm','文靜'],['busy','忙碌'],['excited','活潑'],['shy','害羞']]
};

let campus = null;
let campusRaf = null, campusTimer = null, campusLastFrame = 0;
const campusKeys = new Set();
const campusDpad = {up:false, down:false, left:false, right:false};
const campusBgLoaded = {};

function campusAsset(name){
  const v=(campus&&campus.assets&&campus.assets[name])||'2';
  return '/'+name+'?v='+encodeURIComponent(v);
}
function campusEnsureAssets(scene){
  // 只載入當前場景＋可直達嘅下一場景背景，唔一次過拉晒 11 張 1.28MB 圖。
  const list=[scene];
  const def=CAMPUS_SCENE_DEFS[scene];
  if(def)def.exits.forEach(ex=>{if(!list.includes(ex.to))list.push(ex.to);});
  list.forEach(k=>{
    if(campusBgLoaded[k])return;
    campusBgLoaded[k]=true;
    const im=new Image();im.src=campusAsset('campus-bg-'+k+'.webp');CAMPUS_BG_IMAGES[k]=im;
  });
}

function campusCss(){
  if(document.querySelector('link[data-campus-css]'))return;
  const l=document.createElement('link');
  l.rel='stylesheet';l.href='/campus.css?v=1';l.dataset.campusCss='1';
  document.head.appendChild(l);
}

async function campusPage(){
  if(!window.CAMPUS_ENABLED){
    if(typeof page!=='undefined'){page='home';dashboardPage();}
    return;
  }
  if(!S.user)return loginModal(campusPage);
  const isTeacher=S.user.role==='teacher';
  campusCss();
  page='campus';shell();
  $('#main').innerHTML=`<div class="fade-in mp-campus-page">
    <div class="mp-campus-head">
      <div><h1>校園冒險</h1><p class="mp-campus-sub">90 年代像素校園 · 由校門行入大堂、上樓梯入課室，與 NPC 及線上師生互動${isTeacher?'':' · 用小暱稱保護私隱'}</p></div>
      <div class="mp-campus-actions">
        <button type="button" id="campus-quests">任務日誌 <span id="campus-quest-count">0/8</span></button>
        <button type="button" id="campus-album">回憶相簿 <span id="campus-memory-count">0/8</span></button>
        <button type="button" id="campus-set-char">設定我的角色</button>
        ${isTeacher?'<button type="button" id="campus-set-npc">設定 NPC 角色</button><button type="button" id="campus-manage">班級與審核</button>':''}
        <button type="button" id="campus-leave">離開校園</button>
      </div>
    </div>
    <div class="mp-campus-layout">
      <div>
        <div class="mp-campus-stage" id="campus-stage">
          <canvas class="mp-campus-canvas" id="campus-canvas" width="640" height="384" aria-label="像素校園場景"></canvas>
          <div class="mp-campus-hud"><span id="campus-clock">08:00</span><span id="campus-who">—</span><span id="campus-room">班級：未分班</span><span id="campus-online">線上 1 人</span></div>
          <div class="mp-campus-scene-tag" id="campus-scene-name">學校大門外</div>
          <div class="mp-campus-hint" id="campus-hint">WASD／方向鍵走動，或點地面行過去；靠近人物按 E 傾偈</div>
          <div class="mp-campus-dpad" aria-label="觸控方向鍵">
            <button type="button" class="up" data-dir="up" aria-label="上">▲</button>
            <button type="button" class="left" data-dir="left" aria-label="左">◀</button>
            <button type="button" class="right" data-dir="right" aria-label="右">▶</button>
            <button type="button" class="down" data-dir="down" aria-label="下">▼</button>
          </div>
        </div>
        <div class="mp-campus-dialogue" id="campus-dialogue">
          <span class="speaker" id="campus-speaker">導覽</span>
          <p class="line" id="campus-line">你企喺學校大門外。行入校門，上樓梯去唔同課室搵同學啦～</p>
          <div class="dlg-topics" id="campus-dlg-topics"></div>
          <div class="dlg-actions"><button type="button" id="campus-wave">揮手</button><button type="button" id="campus-close-dlg">關閉</button></div>
        </div>
      </div>
      <aside class="mp-campus-chat">
        <div class="mp-campus-chat-head"><div><strong id="campus-chat-title">大門聊天室</strong><small>只限同班級、同一場所嘅師生可見，訊息會留存</small></div>
          <div class="chat-head-btns"><span class="online-pill" id="campus-chat-pill">1 人</span>${isTeacher?'<button type="button" class="chat-clear-btn" id="campus-chat-clear" title="清除本場所聊天">清除</button>':''}</div></div>
        <div class="mp-campus-chat-list" id="campus-chat-list"></div>
        <form class="mp-campus-chat-form" id="campus-chat-form"><input id="campus-chat-input" maxlength="120" placeholder="打入訊息…" autocomplete="off"><button type="submit">發送</button></form>
        <div class="mp-campus-chat-note">建議用小暱稱，勿分享個人資料；訊息每 1.5 秒最多一封、每分鐘最多 10 封。</div>
      </aside>
    </div>
  </div>`;
  try{
    const data=await api('/api/campus');
    campus={scene:'gate', px:10*CAMPUS_TILE+16, py:10*CAMPUS_TILE+16, face:'up', target:null,
      npcs:data.npcs||[], character:data.character||{}, online:data.online||[], chat:[],
      assets:data.assets||{}, progress:data.progress||{}, quests:data.quests||[],
      memories:data.memories||[], topics:data.topics||{}, isTeacher:isTeacher||!!data.canManage,
      room:data.room||{id:0,name:'未分班'}, rooms:data.rooms||[], myClasses:data.myClasses||[],
      collab:data.collab||[], collabMemories:data.collabMemories||[],
      roomProgress:data.roomProgress||{collab:[],memories:[]},
      minutes:8*60, dlg:null, lastSent:0,
      moved:false, lastMoveAt:0, walking:false, left:false, actorPos:{}};
    const cssLink=document.querySelector('link[data-campus-css]');
    if(cssLink)cssLink.href=campusAsset('campus.css');
    $('#campus-room').textContent='班級：'+(campus.room.name||'未分班');
    campusEnsureAssets('gate');
    [['hero','campus-hero-sheet.png'],['npc','campus-npc-sheet.png'],
     ['heroWalk','campus-hero-walk.png'],['npcWalk','campus-npc-walk.png']].forEach(([k,file])=>{
      if(CAMPUS_SPRITES[k])return;
      const im=new Image();im.src=campusAsset(file);CAMPUS_SPRITES[k]=im;
    });
    campus.chat=data.chat||[];
    $('#campus-who').textContent='角色的名字：'+(campus.character.name||S.user.name);
    campusRender();
    campusBind();
    campusStart();
  }catch(e){
    $('#main').innerHTML=`<div class="fade-in mp-campus-page"><div class="inline-error">${esc(e.message)}</div></div>`;
    toast(e.message);
  }
}

function campusBind(){
  $('#campus-quests').onclick=campusQuestModal;
  $('#campus-album').onclick=campusAlbumModal;
  campusRenderProgress();
  $('#campus-set-char').onclick=campusCharacterModal;
  if($('#campus-set-npc'))$('#campus-set-npc').onclick=campusNpcModal;
  if($('#campus-manage'))$('#campus-manage').onclick=campusManageModal;
  $('#campus-leave').onclick=()=>campusDestroy().then(()=>navigate('home'));
  const canvas=$('#campus-canvas');
  canvas.addEventListener('pointerdown',e=>{
    e.preventDefault();
    const r=canvas.getBoundingClientRect();
    const x=(e.clientX-r.left)*CAMPUS_W/r.width, y=(e.clientY-r.top)*384/r.height;
    const near=campusNearby();
    if(near&&Math.hypot(x-near.x,y-near.y)<34){campusOpenDialogue(near);campus.target=null;return;}
    campus.target={x:Math.max(40,Math.min(CAMPUS_W-40,x)),y:Math.max(96,Math.min(CAMPUS_ROWS*CAMPUS_TILE-16,y))};
  });
  document.querySelectorAll('.mp-campus-dpad button').forEach(b=>{
    const dir=b.dataset.dir;
    const on=e=>{e.preventDefault();campusDpad[dir]=true;campus.target=null;};
    const off=()=>{campusDpad[dir]=false;};
    b.addEventListener('pointerdown',on);b.addEventListener('pointerup',off);
    b.addEventListener('pointerleave',off);b.addEventListener('pointercancel',off);
  });
  $('#campus-close-dlg').onclick=()=>{campus.dlg=null;campusRenderDialogue();};
  $('#campus-wave').onclick=()=>{
    const near=campusNearby();
    toast(near?`你向「${near.name}」揮了挥手～`:'你向四周揮了挥手～');
    if(campus.dlg)campus.dlg.waved=true;
  };
  $('#campus-chat-form').onsubmit=campusSendChat;
  if($('#campus-chat-clear'))$('#campus-chat-clear').onclick=async()=>{
    if(!await askConfirm(`清除「${CAMPUS_SCENE_DEFS[campus.scene].name}」嘅所有聊天訊息？`))return;
    try{const r=await api('/api/campus',{action:'chat_clear',scene:campus.scene});
      campus.chat=[];campus.chatKey='';campusRenderChat();toast(r.note||'已清除本場所聊天。');}catch(e){toast(e.message);}
  };
}

function campusStart(){
  if(campusRaf)cancelAnimationFrame(campusRaf);
  if(campusTimer)clearTimeout(campusTimer);
  campusLastFrame=performance.now();
  campusRaf=requestAnimationFrame(campusStep);
  window.addEventListener('keydown',campusKeyDown);
  window.addEventListener('keyup',campusKeyUp);
  window.addEventListener('blur',campusBlur);
  window.addEventListener('beforeunload',campusBeacon);
  document.addEventListener('visibilitychange',campusVisibility);
  campusSchedulePoll();
}
function campusBlur(){
  // 切走視窗時放開所有按鍵，避免返嚟時角色自行一直行。
  campusKeys.clear();
  Object.keys(campusDpad).forEach(k=>{campusDpad[k]=false;});
  if(campus)campus.target=null;
}
function campusVisibility(){
  if(!campus||typeof page==='undefined'||page!=='campus')return;
  if(document.hidden){
    if(campusTimer){clearTimeout(campusTimer);campusTimer=null;}
    campusLeavePresence();
  }else{
    campus.left=false;
    campusSchedulePoll();
  }
}
function campusLeavePresence(){
  if(!campus||campus.left)return Promise.resolve();
  campus.left=true;
  return api('/api/campus',{action:'leave'}).catch(()=>{});
}
function campusDestroy(){
  if(campusRaf){cancelAnimationFrame(campusRaf);campusRaf=null;}
  if(campusTimer){clearTimeout(campusTimer);campusTimer=null;}
  window.removeEventListener('keydown',campusKeyDown);
  window.removeEventListener('keyup',campusKeyUp);
  window.removeEventListener('blur',campusBlur);
  window.removeEventListener('beforeunload',campusBeacon);
  document.removeEventListener('visibilitychange',campusVisibility);
  return campusLeavePresence();
}
function campusBeacon(){
  if(!campus||campus.left)return;
  try{navigator.sendBeacon('/api/campus',new Blob([JSON.stringify({action:'leave'})],{type:'application/json'}));}catch(_){}
}
function campusKeyDown(e){
  if(typeof page==='undefined'||page!=='campus'){campusDestroy();return;}
  if(document.querySelector('.modal-backdrop')){campusBlur();return;}
  const tag=(e.target&&e.target.tagName||'').toLowerCase();
  if(tag==='input'||tag==='textarea'||tag==='select')return;
  const k=e.key.toLowerCase();
  if(['arrowup','arrowdown','arrowleft','arrowright','w','a','s','d',' '].includes(k))e.preventDefault();
  campusKeys.add(k);
  campus.target=null;
  if(k==='e'||k==='enter'||k===' '){
    const near=campusNearby();
    if(campus.dlg&&campus.dlg.lines&&campus.dlg.index<campus.dlg.lines.length-1){
      campus.dlg.index++;campusRenderDialogue();
    }else if(near)campusOpenDialogue(near);
  }
}
function campusKeyUp(e){campusKeys.delete(e.key.toLowerCase());}

function campusPollDelay(){
  if(!campus||document.hidden)return 2500;
  // 行緊／傾緊偈就加密同步，靜止就放慢；單次 sync 同時帶回位置、聊天同 NPC，
  // 唔使用 WebSocket 長期霸住伺服器連線額度。
  if(campus.walking||campus.dlg||performance.now()-(campus.lastMoveAt||0)<2500)return 850;
  return 2000;
}
function campusSchedulePoll(){
  if(campusTimer)clearTimeout(campusTimer);
  if(!campus||typeof page==='undefined'||page!=='campus')return;
  campusTimer=setTimeout(campusPoll,campusPollDelay());
}
async function campusPoll(){
  if(typeof page==='undefined'||page!=='campus'||!campus){campusDestroy();return;}
  if(document.hidden){campusSchedulePoll();return;}
  const sc=campus.scene;
  try{
    const data=await api('/api/campus',{action:'sync',scene:sc,
      x:Math.floor(campus.px/CAMPUS_TILE), y:Math.floor(campus.py/CAMPUS_TILE),
      face:campus.face, walking:!!campus.walking});
    if(!campus||typeof page==='undefined'||page!=='campus')return;
    campus.online=data.online||[];
    if(Array.isArray(data.npcs))campus.npcs=data.npcs;
    campus.chat=data.chat||[];
    if(data.room)campus.room=data.room;
    if(Array.isArray(data.rooms))campus.rooms=data.rooms;
    if(data.roomProgress)campus.roomProgress=data.roomProgress;
    if(data.newCollab&&data.newCollab.length)campusShowCollabRewards(data.newCollab,data.newMemories);
    campusRenderProgress();campusRenderChat();campusRenderHud();campusRender();
  }catch(_){}
  campusSchedulePoll();
}

function campusSolidAt(x,y){
  const tx=Math.floor(x/CAMPUS_TILE),ty=Math.floor(y/CAMPUS_TILE);
  const def=CAMPUS_SCENE_DEFS[campus.scene];
  for(const [sx,sy,sw,sh] of def.solids){
    if(tx>=sx&&tx<sx+sw&&ty>=sy&&ty<sy+sh)return true;
  }
  return false;
}
function campusFree(x,y){
  const r=9;
  return !campusSolidAt(x-r,y-r)&&!campusSolidAt(x+r,y-r)&&!campusSolidAt(x-r,y)&&!campusSolidAt(x+r,y)&&!campusSolidAt(x,y+r);
}
function campusStep(now){
  if(typeof page==='undefined'||page!=='campus'||!campus){campusDestroy();return;}
  const dt=Math.min(.05,(now-campusLastFrame)/1000);campusLastFrame=now;
  let dx=0,dy=0;
  if(campusKeys.has('arrowleft')||campusKeys.has('a')||campusDpad.left)dx-=1;
  if(campusKeys.has('arrowright')||campusKeys.has('d')||campusDpad.right)dx+=1;
  if(campusKeys.has('arrowup')||campusKeys.has('w')||campusDpad.up)dy-=1;
  if(campusKeys.has('arrowdown')||campusKeys.has('s')||campusDpad.down)dy+=1;
  if(!dx&&!dy&&campus.target){
    const vx=campus.target.x-campus.px, vy=campus.target.y-campus.py, dist=Math.hypot(vx,vy);
    if(dist<5)campus.target=null;
    else{dx=vx/dist;dy=vy/dist;}
  }
  const fromX=campus.px, fromY=campus.py;
  if(dx||dy){
    const len=Math.hypot(dx,dy);dx/=len;dy/=len;
    const speed=116*dt;
    if(Math.abs(dx)>Math.abs(dy))campus.face=dx<0?'left':'right';else campus.face=dy<0?'up':'down';
    const nx=campus.px+dx*speed, ny=campus.py+dy*speed;
    if(campusFree(nx,campus.py))campus.px=nx;
    if(campusFree(campus.px,ny))campus.py=ny;
    campus.moved=true;campus.lastMoveAt=performance.now();
    const def=CAMPUS_SCENE_DEFS[campus.scene];
    for(const ex of def.exits){
      const tx=campus.px/CAMPUS_TILE,ty=campus.py/CAMPUS_TILE;
      if(tx>=ex.x&&tx<ex.x+ex.w&&ty>=ex.y&&ty<ex.y+ex.h){
        campus.scene=ex.to;campus.px=ex.sx*CAMPUS_TILE+16;campus.py=ex.sy*CAMPUS_TILE+16;
        campus.target=null;campus.dlg=null;
        campusEnsureAssets(campus.scene);
        campusRenderDialogue();campusRenderChat();campusRenderHud();
        toast(ex.label);
        campusEvent('scene',campus.scene);
        campusSchedulePoll();
        break;
      }
    }
  }
  // 場景切換係瞬間傳送，唔應該播步行幀；正常步行每幀位移遠細於一格。
  const stepDist=Math.hypot(campus.px-fromX,campus.py-fromY);
  campus.walking=stepDist>0.01&&stepDist<CAMPUS_TILE/2;
  if(campus.target&&!campus.walking){
    campus.stuck=(campus.stuck||0)+dt;
    if(campus.stuck>0.35){campus.target=null;campus.stuck=0;}
  }else campus.stuck=0;
  campusSmoothActors(dt);
  campus.minutes+=dt*0.5;
  if(campus.minutes>=16*60+30)campus.minutes=8*60;
  if(document.querySelector('.modal-backdrop'))campusBlur();
  campusRender();
  campusRaf=requestAnimationFrame(campusStep);
}

function campusNearby(){
  if(!campus)return null;
  const list=campusActors();
  let best=null,bd=50;
  for(const a of list){
    const d=Math.hypot(a.x-campus.px,a.y-campus.py);
    if(d<bd){bd=d;best=a;}
  }
  return best;
}
function campusSmoothActors(dt){
  // 其他師生每 0.85–2 秒上報一次整格座標，於幀間平滑追向目標，避免一格一格跳。
  const map=campus.actorPos||(campus.actorPos={}),seen=new Set();
  for(const o of campus.online||[]){
    if(o.userId===S.user.id)continue;
    seen.add(o.userId);
    const tx=o.x*CAMPUS_TILE+16,ty=o.y*CAMPUS_TILE+16;
    const cur=map[o.userId]||{x:tx,y:ty};
    const d=Math.hypot(tx-cur.x,ty-cur.y),step=130*dt;
    map[o.userId]=d<=step?{x:tx,y:ty}:{x:cur.x+(tx-cur.x)*step/d,y:cur.y+(ty-cur.y)*step/d};
  }
  Object.keys(map).forEach(k=>{if(!seen.has(Number(k)))delete map[k];});
}
function campusActors(){
  // NPC 企定喺設定好嘅位置，唔會自己行郁或踏步。
  const npcs=(campus.npcs||[]).filter(n=>n.scene===campus.scene)
    .map(n=>({...n,x:n.x*CAMPUS_TILE+16,y:n.y*CAMPUS_TILE+16,
      face:'down',gaitFrame:0,walking:false,isNpc:true}));
  const pos=campus.actorPos||{};
  const others=(campus.online||[]).filter(o=>o.scene===campus.scene&&o.userId!==S.user.id)
    .map(o=>{const p=pos[o.userId]||{x:o.x*CAMPUS_TILE+16,y:o.y*CAMPUS_TILE+16};
      const walking=!!o.walking;
      return {...o,sprite:o.sprite||0,x:p.x,y:p.y,
        face:o.face||'down',walking,
        gaitFrame:walking?(Math.floor(performance.now()/150)%2):0,
        isPlayer:true,mood:'happy'};});
  return npcs.concat(others);
}
function campusOpenDialogue(actor){
  campus.dlg={name:actor.name,npcId:actor.isNpc?actor.id:null,
    lines:actor.lines&&actor.lines.length?actor.lines:['你好呀！今日一齊返學？'],
    index:0,isPlayer:!!actor.isPlayer,teacher:!!actor.teacher};
  campusRenderDialogue();
  if(actor.isNpc)campusEvent('dialogue',actor.id);
}
function campusRenderDialogue(){
  const d=campus.dlg,box=$('#campus-dlg-topics');
  if(d){
    $('#campus-speaker').textContent=d.name+(d.isPlayer?(d.teacher?'（線上老師）':'（線上同學）'):'（NPC）');
    $('#campus-line').textContent=d.lines[d.index]+(d.index<d.lines.length-1?'  ▶':'');
  }else{
    $('#campus-speaker').textContent='導覽';
    $('#campus-line').textContent='WASD／方向鍵或點地面行路；靠近人物按 E 或點佢開始傾偈。';
  }
  if(box){
    if(d&&d.npcId){
      const aff=((campus.progress&&campus.progress.affinity)||{})[d.npcId]||0;
      box.innerHTML='<span class="affinity">好感度 '+aff+'</span>'+
        Object.entries(campus.topics||{}).map(([k,label])=>
          `<button type="button" data-campus-topic="${esc(k)}">${esc(label)}</button>`).join('');
      $$('#campus-dlg-topics [data-campus-topic]').forEach(b=>b.onclick=()=>campusTopic(b.dataset.campusTopic));
    }else box.innerHTML='';
  }
}
function campusRenderHud(){
  if(!campus)return;
  const h=Math.floor(campus.minutes/60),m=Math.floor(campus.minutes%60);
  const sceneName=CAMPUS_SCENE_DEFS[campus.scene].name;
  const here=(campus.online||[]).filter(o=>o.scene===campus.scene).length;
  const near=campusNearby();
  const roomName=(campus.room&&campus.room.name)||'未分班';
  const key=[String(h).padStart(2,'0')+':'+String(m).padStart(2,'0'),sceneName,roomName,here,near&&near.name].join('|');
  if(key===campus.hudKey)return;
  campus.hudKey=key;
  $('#campus-clock').textContent=key.split('|')[0];
  $('#campus-room').textContent='班級：'+roomName;
  $('#campus-scene-name').textContent=sceneName;
  $('#campus-online').textContent='本場所 '+here+' 人';
  $('#campus-chat-title').textContent=sceneName+'聊天室';
  $('#campus-chat-pill').textContent=here+' 人在線';
  $('#campus-hint').textContent=near?`按 E 或點「${near.name}」傾偈 · ${sceneName}`:'WASD／方向鍵走動，或點地面行過去；靠近人物按 E 傾偈';
}
function campusRenderChat(){
  if(!campus)return;
  const box=$('#campus-chat-list');if(!box)return;
  const list=campus.chat||[];
  const key=list.length?list[list.length-1].id+'@'+list.length:'empty';
  if(key===campus.chatKey)return;
  campus.chatKey=key;
  const stamp=at=>{const d=new Date((at||0)*1000);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
  box.innerHTML=list.length?list.map(m=>`<div class="mp-campus-msg${m.userId===S.user.id?' me':''}"><b>${m.userId?`<span class="role-tag${m.teacher?' teacher':''}">${m.teacher?'師':'學'}</span>`:''}${esc(m.name)}</b><time>${stamp(m.at)}</time>${esc(m.message)}</div>`).join(''):'<div class="mp-campus-msg"><b>系統</b>呢個場所暫時冇訊息，打招呼啦～</div>';
  box.scrollTop=box.scrollHeight;
}
async function campusSendChat(e){
  e.preventDefault();
  const input=$('#campus-chat-input');const msg=(input.value||'').trim();
  if(!msg)return;
  try{
    const r=await api('/api/campus',{action:'chat',scene:campus.scene,message:msg});
    campus.chat=r.chat||[];campusRenderChat();input.value='';
    campusEvent('chat');
  }catch(err){toast(err.message);}
}

/* ── P2：小任務、話題卡、回憶卡 ── */
function campusRenderProgress(){
  if(!campus)return;
  const done=(campus.progress&&campus.progress.done)||[];
  const mems=(campus.progress&&campus.progress.memories)||[];
  const q=$('#campus-quest-count'),m=$('#campus-memory-count');
  if(q)q.textContent=done.length+'/'+((campus.quests||[]).length||8);
  if(m)m.textContent=mems.length+'/'+((campus.memories||[]).length||8);
}
function campusShowRewards(quests,memories){
  const qmap={};((campus.quests)||[]).forEach(q=>{qmap[q.id]=q;});
  const mmap={};((campus.memories)||[]).forEach(m=>{mmap[m.id]=m;});
  (quests||[]).forEach(id=>{
    const q=qmap[id];
    if(q)toast('完成任務「'+q.title+'」'+(q.memory&&mmap[q.memory]?'，解鎖回憶卡「'+mmap[q.memory].title+'」':'')+'！');
  });
}
function campusShowCollabRewards(collab,memories){
  const cmap={};((campus.collab)||[]).forEach(c=>{cmap[c.id]=c;});
  const mmap={};((campus.collabMemories)||[]).forEach(m=>{mmap[m.id]=m;});
  (collab||[]).forEach(id=>{
    const c=cmap[id];
    if(c)toast('班級共學任務「'+c.title+'」完成！'+(c.memory&&mmap[c.memory]?'解鎖共同回憶卡「'+mmap[c.memory].title+'」':''));
  });
}
async function campusEvent(event,key){
  if(!campus)return;
  try{
    const r=await api('/api/campus',{action:'progress_event',event,key});
    campus.progress=r.progress||campus.progress;
    campusShowRewards(r.newQuests,r.newMemories);
    campusRenderProgress();
  }catch(_){}
}
async function campusTopic(topic){
  if(!campus||!campus.dlg||!campus.dlg.npcId)return;
  const dlg=campus.dlg;
  try{
    const r=await api('/api/campus',{action:'topic',npcId:dlg.npcId,topic});
    dlg.lines=['（'+dlg.name+'）'+r.reply];dlg.index=0;dlg.topicLabel=r.topicLabel;
    dlg.affinity=r.affinity;
    campus.progress=r.progress||campus.progress;
    campusShowRewards(r.newQuests,r.newMemories);
    campusRenderDialogue();campusRenderProgress();
  }catch(e){toast(e.message);}
}
function campusQuestModal(){
  const p=campus.progress||{},done=new Set(p.done||[]);
  const rp=(campus.roomProgress||{}),rDone=new Set(rp.collab||[]);
  const qmap={};(campus.quests||[]).forEach(q=>{qmap[q.memory]=q;});
  const mmap={};(campus.memories||[]).forEach(m=>{mmap[m.id]=m;});
  const cmap={};(campus.collab||[]).forEach(c=>{cmap[c.memory]=c;});
  const cMem={};(campus.collabMemories||[]).forEach(m=>{cMem[m.id]=m;});
  modal(`<div class="mp-campus-editor">
    <p class="eyebrow">CAMPUS QUESTS</p><h2>校園任務日誌</h2>
    <p class="modal-intro">個人完成 ${done.size} / ${(campus.quests||[]).length} 項；另有班級共學 ${rDone.size} / ${(campus.collab||[]).length} 項，同班同學一齊喺同一場所即可解鎖。</p>
    <div class="mp-campus-quest-list">${(campus.quests||[]).map(q=>{
      const ok=done.has(q.id),mem=mmap[q.memory];
      return `<div class="mp-campus-quest ${ok?'done':''}"><div class="q-mark">${ok?'✓':'○'}</div>
        <div><strong>${esc(q.title)}</strong><small>${esc(q.desc)}</small>
        <small class="q-mem">回憶卡：${esc(mem?mem.title:q.memory)}</small></div></div>`;
    }).join('')}</div>
    <div class="mp-campus-collab-block"><h3>班級共學任務 <span>${rDone.size}/${(campus.collab||[]).length}</span></h3>
    <div class="mp-campus-quest-list collab">${(campus.collab||[]).map(c=>{
      const ok=rDone.has(c.id),mem=cMem[c.memory];
      return `<div class="mp-campus-quest ${ok?'done':''}"><div class="q-mark">${ok?'✓':'○'}</div>
        <div><strong>${esc(c.title)}</strong><small>${esc(c.desc)}</small>
        <small class="q-mem">共同回憶卡：${esc(mem?mem.title:c.memory)}</small></div></div>`;
    }).join('')}</div></div>
    <div class="mp-campus-stat">到訪場所 ${((p.visited)||[]).length} / 11 · 傾過嘅 NPC ${((p.talked)||[]).length} · 話題交流 ${p.topics||0} 次</div>
    <div class="modal-actions"><button type="button" class="secondary" id="cq-close">關閉</button>
      <button type="button" class="primary" id="cq-album">查看回憶相簿</button></div>
  </div>`);
  $('#cq-close').onclick=closeModal;
  $('#cq-album').onclick=campusAlbumModal;
}
function campusAlbumModal(){
  const got=new Set((campus.progress&&campus.progress.memories)||[]);
  const rGot=new Set((campus.roomProgress&&campus.roomProgress.memories)||[]);
  const cMem={};(campus.collabMemories||[]).forEach(m=>{cMem[m.id]=m;});
  modal(`<div class="mp-campus-editor">
    <p class="eyebrow">MEMORY ALBUM</p><h2>校園回憶相簿</h2>
    <p class="modal-intro">個人已收藏 ${got.size} / ${(campus.memories||[]).length} 張；班級共學 ${rGot.size} / ${(campus.collabMemories||[]).length} 張。</p>
    <div class="mp-campus-album">${(campus.memories||[]).map(m=>{
      const ok=got.has(m.id);
      return `<div class="mp-campus-card ${ok?'unlocked':'locked'}"
        ${ok?`style="background-image:linear-gradient(180deg,rgba(33,26,56,.15),rgba(33,26,56,.88)),url('${esc(campusAsset('campus-bg-'+m.scene+'.webp'))}')"`:''}>
        <div class="card-body"><strong>${ok?esc(m.title):'尚未解鎖'}</strong>
        <small>${ok?esc(m.caption):'繼續完成任務，收集呢段校園回憶。'}</small></div></div>`;
    }).join('')}</div>
    ${(campus.collabMemories||[]).length?`<div class="mp-campus-collab-block"><h3>班級共同回憶 <span>${rGot.size}/${(campus.collabMemories||[]).length}</span></h3>
    <div class="mp-campus-album">${(campus.collabMemories||[]).map(m=>{
      const ok=rGot.has(m.id);
      return `<div class="mp-campus-card ${ok?'unlocked':'locked'}"
        ${ok?`style="background-image:linear-gradient(180deg,rgba(33,26,56,.15),rgba(33,26,56,.88)),url('${esc(campusAsset('campus-bg-'+m.scene+'.webp'))}')"`:''}>
        <div class="card-body"><strong>${ok?esc(m.title):'尚未解鎖'}</strong>
        <small>${ok?esc(m.caption):'同班同學一齊到訪同一場所，就會解鎖呢張共同回憶卡。'}</small></div></div>`;
    }).join('')}</div></div>`:''}
    <div class="modal-actions"><button type="button" class="secondary" id="ca-close">關閉</button>
      <button type="button" class="primary" id="ca-quests">返回任務日誌</button></div>
  </div>`);
  $('#ca-close').onclick=closeModal;
  $('#ca-quests').onclick=campusQuestModal;
}

/* ── 16-bit 像素繪製 ── */
function campusDrawSprite(ctx,cx,footY,spec,dir,frame,scale=1,walking=false){
  const hero=CAMPUS_SPRITES.hero, npc=CAMPUS_SPRITES.npc;
  const heroWalk=CAMPUS_SPRITES.heroWalk, npcWalk=CAMPUS_SPRITES.npcWalk;
  const idx=Math.max(0,Math.min(5,Number(spec&&spec.sprite)||0));
  const f=frame?1:0;
  const w=Math.round(64*scale), h=Math.round(96*scale);
  const dx=Math.round(cx-w/2), dy=Math.round(footY-h+2)-((walking&&f)?1:0);
  ctx.fillStyle='rgba(30,22,48,.30)';
  ctx.fillRect(Math.round(cx-10*scale),Math.round(footY-3),Math.round(20*scale),Math.round(4*scale));
  const ready=im=>im&&im.complete&&im.naturalWidth;
  const flip=dir==='left';
  const drawSingle=(im,sx)=>{
    if(flip){
      ctx.save();ctx.translate(Math.round(cx),0);ctx.scale(-1,1);
      ctx.drawImage(im,sx,0,64,96,-w/2,dy,w,h);ctx.restore();
    }else ctx.drawImage(im,sx,0,64,96,dx,dy,w,h);
  };
  const dirIdx={up:1,left:2,right:3}[dir];
  // 造型 0 有完整四方向站立／步行表；其他 5 款一律用自己揀嘅造型，向左鏡像，唔會轉向就「變身」。
  if(idx===0&&dirIdx&&!(spec&&spec.isNpc)){
    if(walking&&ready(heroWalk)){
      ctx.drawImage(heroWalk,(dirIdx*2+f)*64,0,64,96,dx,dy,w,h);return;
    }
    if(ready(hero)){ctx.drawImage(hero,dirIdx*64,0,64,96,dx,dy,w,h);return;}
  }
  if(walking&&ready(npcWalk)){drawSingle(npcWalk,(idx*2+f)*64);return;}
  if(ready(npc)){drawSingle(npc,idx*64);return;}
  if(dirIdx&&ready(hero)){ctx.drawImage(hero,dirIdx*64,0,64,96,dx,dy,w,h);return;}
  if(ready(hero)){ctx.drawImage(hero,0,0,64,96,dx,dy,w,h);return;}
  ctx.fillStyle='#8c7bc9';ctx.fillRect(Math.round(cx-10),Math.round(footY-40),20,40);
}
function campusDrawArrow(ctx,x,y,dir,t){
  ctx.save();ctx.globalAlpha=0.55+0.35*Math.sin(t/260);
  ctx.fillStyle='#f4c94e';ctx.strokeStyle='#2b2138';ctx.lineWidth=2;
  ctx.beginPath();
  if(dir==='up'){ctx.moveTo(x,y-8);ctx.lineTo(x+8,y+4);ctx.lineTo(x-8,y+4);}
  else{ctx.moveTo(x,y+8);ctx.lineTo(x+8,y-4);ctx.lineTo(x-8,y-4);}
  ctx.closePath();ctx.fill();ctx.stroke();ctx.restore();
}
function campusRender(){
  if(!campus)return;
  const ctx=$('#campus-canvas').getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const def=CAMPUS_SCENE_DEFS[campus.scene];
  const bg=CAMPUS_BG_IMAGES[campus.scene];
  if(bg&&bg.complete&&bg.naturalWidth){
    ctx.drawImage(bg,0,0,CAMPUS_W,CAMPUS_H);
  }else{
    ctx.fillStyle='#c9b28e';ctx.fillRect(0,0,CAMPUS_W,CAMPUS_H);
    ctx.fillStyle='#5c4b72';ctx.fillRect(0,0,CAMPUS_W,3*CAMPUS_TILE);
  }
  const t=performance.now();
  for(const ex of def.exits){
    const x=(ex.x+ex.w/2)*CAMPUS_TILE, y=(ex.y+ex.h/2)*CAMPUS_TILE;
    campusDrawArrow(ctx,x,y,ex.y>=10?'down':'up',t);
    if(Math.hypot(campus.px-x,campus.py-y)<78){
      ctx.font='700 12px system-ui,sans-serif';
      const tw=ctx.measureText(ex.label).width;
      const bx=Math.round(x-tw/2-6),by=Math.round(y+(ex.y>=10?-32:14));
      ctx.fillStyle='rgba(33,26,56,.94)';ctx.fillRect(bx-2,by-2,tw+16,20);
      ctx.strokeStyle='#d9b45a';ctx.lineWidth=1;ctx.strokeRect(bx-2,by-2,tw+16,20);
      ctx.fillStyle='#fff6d8';ctx.fillText(ex.label,bx+6,by+13);
    }
  }
  const people=campusActors().map(a=>({...a,py:a.y})).concat([{name:'你',py:campus.py,isSelf:true}]);
  people.sort((a,b)=>a.py-b.py);
  const frame=Math.floor(t/150)%2;
  for(const a of people){
    if(a.isSelf){
      campusDrawSprite(ctx,campus.px,campus.py,campus.character,campus.face,
        campus.walking?frame:0,1,!!campus.walking);
    }else{
      // NPC 永遠企定（frame 0、唔踏步）；其他線上師生只喺伺服器上報 walking 時先播步行幀。
      const gait={frame:a.walking?(Math.floor(t/150)%2):0,walking:!!a.walking};
      campusDrawSprite(ctx,a.x,a.y,a,a.face||'down',gait.frame,1,gait.walking);
      const label=a.name||(a.teacher?'老師':'同學');
      ctx.font='700 13px system-ui,sans-serif';
      const tw=ctx.measureText(label).width;
      const bx=Math.round(a.x-tw/2-6),by=Math.round(a.y-110);
      ctx.fillStyle='#241c38';ctx.fillRect(bx-2,by-2,tw+14,20);
      ctx.fillStyle='#2b2448';ctx.fillRect(bx,by,tw+10,16);
      ctx.fillStyle='#f7f2ff';ctx.fillText(label,bx+5,by+13);
      if(a.mood){
        ctx.fillStyle='#241c38';ctx.fillRect(Math.round(a.x+12),Math.round(a.y-124),19,19);
        ctx.fillStyle='#fffdf2';ctx.fillRect(Math.round(a.x+13),Math.round(a.y-123),17,17);
        ctx.fillStyle='#4b3d8f';ctx.font='700 13px system-ui,sans-serif';
        ctx.fillText(CAMPUS_MOOD_MARK[a.mood]||'！',Math.round(a.x+17),Math.round(a.y-110));
      }
    }
  }
  campusRenderHud();
}

/* ── 角色／NPC 設定（NPC 管理只提供教師） ── */
function campusOptions(list,current){
  return list.map(([v,l])=>`<option value="${esc(v)}"${v===current?' selected':''}>${esc(l)}</option>`).join('');
}
const CAMPUS_SPRITE_OPTIONS=[[0,'長棕髮女生'],[1,'黑波波頭女生'],[2,'金長髮女生'],[3,'耳機黑髮女生'],[4,'黑馬尾女生'],[5,'短髮男生']];
function campusCharacterModal(){
  const c=campus.character||{};
  modal(`<div class="mp-campus-editor" id="campus-char-editor">
    <p class="eyebrow">CHARACTER SETUP</p><h2>設定我的校園角色</h2>
    <p class="modal-intro">設定會保存在伺服器，其他師生見到你時會顯示呢個 16-bit 造型同暱稱；唔建議填真實姓名。</p>
    <div class="preview-wrap"><canvas class="preview-canvas" id="campus-char-preview" width="64" height="96"></canvas>
      <div class="preview-info"><strong id="campus-char-preview-name">${esc(c.name||S.user.name)}</strong><br>白短袖翻領上衣、深藍紫格紋領結、深灰裙／褲<br><small>16-bit 像素造型 · 不顯示真實姓名或校徽</small></div></div>
    <div class="field"><label for="cc-name">顯示名稱（建議用暱稱）</label><input id="cc-name" maxlength="20" value="${esc(c.name||S.user.name)}"></div>
    <div class="field"><label for="cc-sprite">角色造型</label><select id="cc-sprite">${campusOptions(CAMPUS_SPRITE_OPTIONS,Number(c.sprite||0))}</select></div>
    <div class="modal-actions"><button type="button" class="secondary" id="cc-cancel">取消</button><button type="button" class="primary" id="cc-save">儲存角色</button></div>
  </div>`);
  const read=()=>({name:$('#cc-name').value.trim(),sprite:Number($('#cc-sprite').value)});
  const paint=()=>{
    const cv=$('#campus-char-preview');const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#d8c8a8';ctx.fillRect(0,0,64,96);
    const v=read();
    campusDrawSprite(ctx,32,94,{...v,hair:'long',hairColor:'dark',bottom:'skirt',bag:'navy'},'down',0,0.92);
    $('#campus-char-preview-name').textContent=v.name||S.user.name;
  };
  ['#cc-name','#cc-sprite'].forEach(s=>$(s).oninput=paint);
  paint();
  $('#cc-cancel').onclick=closeModal;
  $('#cc-save').onclick=async()=>{
    const b=$('#cc-save');b.disabled=true;
    try{
      const r=await api('/api/campus',{action:'set_character',...read()});
      campus.character=r.character;
      $('#campus-who').textContent='角色的名字：'+(campus.character.name||S.user.name);
      campusRender();closeModal();toast('角色設定已儲存。');
    }catch(e){b.disabled=false;toast(e.message);}
  };
}
function campusNpcModal(){
  const sceneOptions=Object.entries(CAMPUS_SCENE_DEFS).map(([k,v])=>[k,v.name]);
  modal(`<div class="mp-campus-editor">
    <p class="eyebrow">NPC DIRECTORY</p><h2>設定校園 NPC 角色</h2>
    <p class="modal-intro">可新增、修改、刪除或還原所有 NPC；名稱、場所、造型同對話即時生效。</p>
    <div class="modal-actions" style="justify-content:flex-start;margin:12px 0">
      <button type="button" class="primary" id="cn-add">新增角色</button>
      <button type="button" class="secondary" id="cn-reset">還原預設名冊</button>
    </div>
    <div class="mp-campus-npc-list" id="cn-list"></div>
    <div class="modal-actions"><button type="button" class="secondary" id="cn-close">關閉</button></div>
  </div>`);
  const paint=()=>{
    $('#cn-list').innerHTML=(campus.npcs||[]).map(n=>`<div class="mp-campus-npc-row">
      <div><strong>${esc(n.name)}</strong> <small>· ${esc((sceneOptions.find(([k])=>k===n.scene)||[,''])[1])} · ${esc((CAMPUS_LABELS.mood.find(([k])=>k===n.mood)||[,''])[1])}</small></div>
      <div class="btns"><button type="button" data-edit="${esc(n.id)}">修改</button><button type="button" data-del="${esc(n.id)}">刪除</button></div>
    </div>`).join('');
    $$('#cn-list [data-edit]').forEach(b=>b.onclick=()=>campusNpcEditModal(campus.npcs.find(n=>n.id===b.dataset.edit)));
    $$('#cn-list [data-del]').forEach(b=>b.onclick=async()=>{
      if(!await askConfirm(`刪除角色「${campus.npcs.find(n=>n.id===b.dataset.del)?.name||''}」？`))return;
      try{const r=await api('/api/campus',{action:'delete_npc',id:b.dataset.del});campus.npcs=r.npcs;paint();toast(r.note);}catch(e){toast(e.message);}
    });
  };
  paint();
  $('#cn-add').onclick=()=>campusNpcEditModal(null);
  $('#cn-reset').onclick=async()=>{
    if(!await askConfirm('還原為預設 13 位角色？自訂的角色與對話會被覆蓋。'))return;
    try{const r=await api('/api/campus',{action:'reset_npcs'});campus.npcs=r.npcs;paint();toast(r.note);}catch(e){toast(e.message);}
  };
  $('#cn-close').onclick=closeModal;
}
function campusNpcEditModal(npc){
  const isNew=!npc;
  const n=npc||{id:'npc_'+Date.now().toString(36),name:'新同學',scene:'class1',x:8,y:8,hair:'long',hairColor:'brown',bottom:'skirt',bag:'navy',accessory:'none',mood:'happy',sprite:0,lines:['你好呀！一齊傾下偈？']};
  const sceneOptions=Object.entries(CAMPUS_SCENE_DEFS).map(([k,v])=>[k,v.name]);
  modal(`<div class="mp-campus-editor">
    <p class="eyebrow">${isNew?'NEW NPC':'EDIT NPC'}</p><h2>${isNew?'新增':'修改'}角色</h2>
    <div class="row"><div class="field"><label for="ne-id">角色編號</label><input id="ne-id" value="${esc(n.id)}" ${isNew?'':'readonly'}></div>
    <div class="field"><label for="ne-name">名稱</label><input id="ne-name" maxlength="20" value="${esc(n.name)}"></div></div>
    <div class="row"><div class="field"><label for="ne-scene">所在場所</label><select id="ne-scene">${campusOptions(sceneOptions,n.scene)}</select></div>
    <div class="field"><label for="ne-mood">心情圖示</label><select id="ne-mood">${campusOptions(CAMPUS_LABELS.mood,n.mood)}</select></div></div>
    <div class="row"><div class="field"><label for="ne-x">X 座標（2–17）</label><input id="ne-x" type="number" min="2" max="17" value="${n.x}"></div>
    <div class="field"><label for="ne-y">Y 座標（2–10）</label><input id="ne-y" type="number" min="2" max="10" value="${n.y}"></div></div>
    <div class="field"><label for="ne-sprite">角色造型（所見即所得）</label><select id="ne-sprite">${campusOptions(CAMPUS_SPRITE_OPTIONS,Number(n.sprite||0))}</select></div>
    <div class="field"><label for="ne-lines">對話（每行一句，最多 5 句）</label><textarea id="ne-lines">${esc((n.lines||[]).join('\n'))}</textarea></div>
    <div class="modal-actions"><button type="button" class="secondary" id="ne-cancel">取消</button><button type="button" class="primary" id="ne-save">儲存</button></div>
  </div>`);
  $('#ne-cancel').onclick=campusNpcModal;
  $('#ne-save').onclick=async()=>{
    const b=$('#ne-save');b.disabled=true;
    const lines=$('#ne-lines').value.split('\n').map(s=>s.trim()).filter(Boolean);
    const payload={id:$('#ne-id').value.trim(),name:$('#ne-name').value.trim(),scene:$('#ne-scene').value,
      x:Number($('#ne-x').value),y:Number($('#ne-y').value),mood:$('#ne-mood').value,
      sprite:Number($('#ne-sprite').value),lines};
    try{
      const r=await api('/api/campus',{action:isNew?'add_npc':'update_npc',npc:payload});
      campus.npcs=r.npcs;campusRender();campusNpcModal();toast(r.note);
    }catch(e){b.disabled=false;toast(e.message);}
  };
}

/* ── P4：班級房間與聊天審核（只限教師） ── */
async function campusManageModal(){
  if(!campus||!campus.isTeacher)return;
  let mod={items:[],mutes:[]};
  try{const r=await api('/api/campus',{action:'chat_moderate'});mod=r.moderation||mod;}catch(e){toast(e.message);}
  const roomName=r=>(r&&r.name)||'未分班';
  const stamp=at=>{const d=new Date((at||0)*1000);return String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');};
  modal(`<div class="mp-campus-editor mp-campus-manage" id="campus-manage-editor">
    <p class="eyebrow">CLASSROOM & MODERATION</p><h2>班級與聊天審核</h2>
    <p class="modal-intro">學生只會見到同班級嘅師生同聊天。開班／由已有班級匯入後，可切換巡查、審核訊息或禁言。</p>
    <div class="mp-campus-manage-grid">
      <section class="manage-pane"><h3>班級房間 <small>目前：${esc(roomName(campus.room))}</small></h3>
        <div class="manage-form"><input id="cm-room-name" maxlength="24" placeholder="新班級名稱，例如 中三A"><button type="button" class="primary" id="cm-room-create">開設班級</button></div>
        <div class="mp-campus-room-list" id="cm-rooms"></div>
        <div id="cm-room-tools"></div>
      </section>
      <section class="manage-pane"><h3>聊天審核 <small>全部班級最近 80 則</small></h3>
        <div class="manage-form"><button type="button" id="cm-mod-refresh">重新整理</button></div>
        <div id="cm-mutes"></div>
        <div class="mp-campus-mod-list" id="cm-mod"></div>
      </section>
      <section class="manage-pane"><h3>班級活動分析 <small>目前巡查班級 · 只用暱稱</small></h3>
        <div class="manage-form"><button type="button" id="cm-act-refresh">重新整理</button></div>
        <div id="cm-act"></div>
      </section>
    </div>
    <div class="modal-actions"><button type="button" class="secondary" id="cm-close">關閉</button></div>
  </div>`);
  const paintRooms=()=>{
    const cur=(campus.room&&campus.room.id)||0,rooms=campus.rooms||[];
    $('#cm-rooms').innerHTML=rooms.length?rooms.map(r=>`<div class="mp-campus-room-row${r.id===cur?' active':''}">
      <div><strong>${esc(r.name)}</strong><small>${Math.max(0,r.studentCount-1)} 位學生${r.id===cur?' · 目前巡查':''}</small></div>
      <div class="btns"><button type="button" data-cm-switch="${r.id}">巡查</button><button type="button" data-cm-del="${r.id}">解散</button></div>
    </div>`).join(''):'<p class="manage-empty">未開設班級；未分班學生只會見到其他未分班師生。</p>';
    $$('#cm-rooms [data-cm-switch]').forEach(b=>b.onclick=async()=>{
      try{
        const r=await api('/api/campus',{action:'room_switch',roomId:Number(b.dataset.cmSwitch)});
        campus.rooms=r.rooms||[];campus.room=r.room||campus.room;
        campus.online=r.online||[];campus.chat=r.chat||[];campus.chatKey='';
        campusRenderChat();campusRenderHud();campusRender();campusSchedulePoll();paintRooms();paintAct();toast(r.note);
      }catch(e){toast(e.message);}
    });
    $$('#cm-rooms [data-cm-del]').forEach(b=>b.onclick=async()=>{
      const id=Number(b.dataset.cmDel),room=rooms.find(x=>x.id===id);
      if(!await askConfirm(`解散班級「${room?room.name:''}」？該班級聊天亦會一併清除。`))return;
      try{
        const r=await api('/api/campus',{action:'room_delete',roomId:id});
        campus.rooms=r.rooms||[];campus.room=r.room||campus.room;campusSchedulePoll();paintRooms();toast(r.note);
      }catch(e){toast(e.message);}
    });
    const curRoom=rooms.find(r=>r.id===cur),cls=campus.myClasses||[];
    $('#cm-room-tools').innerHTML=curRoom?`<div class="manage-tools">
      <div class="manage-form"><input id="cm-username" maxlength="40" placeholder="加入學生帳號（username）"><button type="button" id="cm-add-user">加入</button></div>
      ${cls.length?`<div class="manage-form"><select id="cm-class">${cls.map(c=>`<option value="${c.id}">${esc(c.name)}（${c.students.length} 人）</option>`).join('')}</select><button type="button" id="cm-import-class">由班級匯入</button></div>`:''}
      <div class="mp-campus-member-list">${(curRoom.members||[]).length?(curRoom.members||[]).map(m=>`<div class="mp-campus-member-row"><span>${esc(m.name)} <small>@${esc(m.username)}</small></span><button type="button" data-cm-remove="${m.user_id}">移出</button></div>`).join(''):'<p class="manage-empty">呢個班級仲未加學生。</p>'}</div>
    </div>`:'';
    if(!curRoom)return;
    $('#cm-add-user').onclick=async()=>{
      const username=($('#cm-username').value||'').trim();if(!username)return toast('請輸入學生帳號。');
      try{
        const r=await api('/api/campus',{action:'room_add_student',roomId:cur,username});
        campus.rooms=r.rooms||[];campusSchedulePoll();paintRooms();toast(r.note);
      }catch(e){toast(e.message);}
    };
    if($('#cm-import-class'))$('#cm-import-class').onclick=async()=>{
      try{
        const r=await api('/api/campus',{action:'room_add_class',roomId:cur,classId:Number($('#cm-class').value)});
        campus.rooms=r.rooms||[];campusSchedulePoll();paintRooms();toast(r.note);
      }catch(e){toast(e.message);}
    };
    $$('#cm-room-tools [data-cm-remove]').forEach(b=>b.onclick=async()=>{
      const uid=Number(b.dataset.cmRemove);
      const m=(curRoom.members||[]).find(x=>x.user_id===uid);
      if(!await askConfirm(`將「${m?m.name:''}」移出班級？`))return;
      try{
        const r=await api('/api/campus',{action:'room_remove_student',roomId:cur,userId:uid});
        campus.rooms=r.rooms||[];campusSchedulePoll();paintRooms();toast(r.note);
      }catch(e){toast(e.message);}
    });
  };
  const paintMod=()=>{
    $('#cm-mutes').innerHTML=(mod.mutes||[]).length?`<div class="manage-mutes">禁言中：${mod.mutes.map(m=>`<span class="mute-chip">${esc(m.name)}（約 ${m.minutes} 分）<button type="button" data-cm-unmute="${m.userId}">解除</button></span>`).join('')}</div>`:'';
    $$('#cm-mutes [data-cm-unmute]').forEach(b=>b.onclick=async()=>{
      try{const r=await api('/api/campus',{action:'chat_unmute',userId:Number(b.dataset.cmUnmute)});mod=r.moderation||mod;paintMod();toast(r.note);}catch(e){toast(e.message);}
    });
    $('#cm-mod').innerHTML=(mod.items||[]).length?mod.items.map(m=>`<div class="mp-campus-mod-row">
      <div><b><span class="role-tag${m.teacher?' teacher':''}">${m.teacher?'師':'學'}</span>${esc(m.name)}</b>
      <small>${esc(m.sceneName)} · ${esc(m.roomName)} · ${stamp(m.at)}</small><p>${esc(m.message)}</p></div>
      <div class="btns"><button type="button" data-cm-delmsg="${m.id}">刪除</button>${m.teacher?'':`<button type="button" data-cm-mute="${m.userId}">禁言10分</button>`}</div>
    </div>`).join(''):'<p class="manage-empty">暫時冇聊天訊息。</p>';
    $$('#cm-mod [data-cm-delmsg]').forEach(b=>b.onclick=async()=>{
      try{const r=await api('/api/campus',{action:'chat_delete',id:Number(b.dataset.cmDelmsg)});mod=r.moderation||mod;paintMod();toast(r.note);}catch(e){toast(e.message);}
    });
    $$('#cm-mod [data-cm-mute]').forEach(b=>b.onclick=async()=>{
      try{const r=await api('/api/campus',{action:'chat_mute',userId:Number(b.dataset.cmMute),minutes:10});mod=r.moderation||mod;paintMod();toast(r.note);}catch(e){toast(e.message);}
    });
  };
  const paintAct=()=>{
    const cur=(campus.room&&campus.room.id)||0;
    const box=$('#cm-act');if(!box)return;
    if(!cur){box.innerHTML='<p class="manage-empty">請先開設班級並切換巡查，就會顯示該班級嘅活動分析。</p>';return;}
    box.innerHTML='<p class="manage-empty">載入中…</p>';
    api('/api/campus',{action:'room_activity',roomId:cur}).then(r=>{
      const a=r.activity||{};const counts=a.counts||{};const prog=(a.progress&&a.progress.collab)||[];
      const cLabel={enter:'到訪',talk:'傾偈',topic:'話題',chat:'聊天',collab:'共學'};
      box.innerHTML=`<div class="mp-campus-act-stats">
        <span>班級人數 <b>${a.memberCount||0}</b></span><span>在線 <b>${a.onlineCount||0}</b></span>
        <span>合作任務 <b>${prog.length}/${(campus.collab||[]).length}</b></span></div>
        <div class="mp-campus-act-counts">${Object.keys(cLabel).map(k=>`<span>${cLabel[k]} <b>${counts[k]||0}</b></span>`).join('')}</div>
        <div class="mp-campus-act-members">${(a.students||[]).map(s=>`<span class="act-member${s.online?' online':''}">${esc(s.name)}${s.online?' ●':''}</span>`).join('')||'<p class="manage-empty">班級暫時未有成員。</p>'}</div>
        <div class="mp-campus-mod-list">${(a.events||[]).length?(a.events||[]).map(e=>`<div class="mp-campus-mod-row act-event">
          <div><b>${esc(e.name)} <span class="role-tag">${esc(e.kindLabel)}</span></b>
          <small>${esc(e.sceneName)} · ${stamp(e.at)}</small></div></div>`).join(''):'<p class="manage-empty">暫時未有活動紀錄。</p>'}</div>`;
    }).catch(e=>{box.innerHTML=`<p class="manage-empty">${esc(e.message)}</p>`;});
  };
  paintRooms();paintMod();paintAct();
  $('#cm-room-create').onclick=async()=>{
    const name=($('#cm-room-name').value||'').trim();if(!name)return toast('請輸入班級名稱。');
    const b=$('#cm-room-create');b.disabled=true;
    try{
      const r=await api('/api/campus',{action:'room_create',name});
      campus.rooms=r.rooms||[];campus.room=r.room||campus.room;
      campusRenderHud();campusSchedulePoll();paintRooms();paintAct();toast(r.note);$('#cm-room-name').value='';
    }catch(e){toast(e.message);}finally{b.disabled=false;}
  };
  $('#cm-mod-refresh').onclick=async()=>{
    try{const r=await api('/api/campus',{action:'chat_moderate'});mod=r.moderation||mod;paintMod();toast('已更新審核列表。');}catch(e){toast(e.message);}
  };
  if($('#cm-act-refresh'))$('#cm-act-refresh').onclick=()=>paintAct();
  $('#cm-close').onclick=closeModal;
}
