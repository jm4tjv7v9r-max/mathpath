/* ── 校園冒險：90 年代 16-bit RPG 像素校園（Phase 1，只限教師帳號）── */
'use strict';
const CAMPUS_TILE = 32, CAMPUS_COLS = 20, CAMPUS_ROWS = 12;
const CAMPUS_W = CAMPUS_COLS * CAMPUS_TILE, CAMPUS_H = CAMPUS_ROWS * CAMPUS_TILE;
const CAMPUS_WALL = [[0, 0, 20, 3], [0, 3, 1, 8], [19, 3, 1, 8], [0, 11, 20, 1]];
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
const CAMPUS_BG_IMAGES = {};
const CAMPUS_SPRITES = {hero:null, npc:null, heroWalk:null, npcWalk:null};
// NPC 巡邏走道（座標以格計，避開課桌／黑板和樓梯）；所有客戶端用同一時間計算，位置一致。
const CAMPUS_PATROLS = {
  gate:   [{axis:'x', a:3.4, b:16.6, fixed:9.6}, {axis:'x', a:3.4, b:16.6, fixed:6.5}],
  lobby:  [{axis:'x', a:3.4, b:14.6, fixed:9.6}, {axis:'x', a:3.4, b:14.6, fixed:6.4},
           {axis:'y', a:4.4, b:9.6, fixed:3.4}],
  canteen:[{axis:'x', a:3.4, b:16.6, fixed:9.6}, {axis:'x', a:3.4, b:16.6, fixed:4.4},
           {axis:'y', a:4.4, b:9.6, fixed:16.6}],
  hall2:  [{axis:'x', a:4.4, b:14.6, fixed:9.6}, {axis:'x', a:4.4, b:14.6, fixed:6.5}],
  hall3:  [{axis:'x', a:4.4, b:14.6, fixed:9.6}, {axis:'x', a:4.4, b:14.6, fixed:6.5}],
  class1: [{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
  math:   [{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
  library:[{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
  lab:    [{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
  art:    [{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
  music:  [{axis:'x', a:3.4, b:16.6, fixed:9.7}, {axis:'x', a:3.6, b:16.4, fixed:4.4},
           {axis:'y', a:4.4, b:9.7, fixed:3.4}, {axis:'y', a:4.4, b:9.7, fixed:16.6}],
};
const CAMPUS_PATROL_DEFAULT = [{axis:'x', a:3.6, b:16.4, fixed:9.6}];
const CAMPUS_HAIR_COLORS = {
  dark:'#3b3048', brown:'#6b4734', blonde:'#e2c05a', black:'#24222e', auburn:'#8c4b34', navy:'#344a78'
};
const CAMPUS_BAGS = {navy:'#2e3f7a', plum:'#69468f', teal:'#2f7c7c', amber:'#b67b2c'};
const CAMPUS_MOOD_MARK = {happy:'！', calm:'…', busy:'…', excited:'♫', shy:'♥'};
const CAMPUS_LABELS = {
  hair:[['long','長髮'],['bob','波波頭'],['ponytail','馬尾'],['short','男仔短髮'],['bangs','齊劉海']],
  hairColor:[['dark','深棕'],['brown','栗棕'],['blonde','金色'],['black','黑色'],['auburn','紅棕'],['navy','深藍']],
  bottom:[['skirt','深灰百褶裙'],['trousers','深灰長褲']],
  bag:[['navy','深藍書包'],['plum','紫書包'],['teal','青書包'],['amber','琥珀書包']],
  accessory:[['none','無'],['clip','髮夾'],['books','書本'],['note','紙條'],['headphones','耳機'],['tray','托盤'],['pen','筆']],
  mood:[['happy','開朗'],['calm','文靜'],['busy','忙碌'],['excited','活潑'],['shy','害羞']]
};

let campus = null;
let campusRaf = null, campusInterval = null, campusLastFrame = 0;
const campusKeys = new Set();
const campusDpad = {up:false, down:false, left:false, right:false};

function campusCss(){
  if(document.querySelector('link[data-campus-css]'))return;
  const l=document.createElement('link');
  l.rel='stylesheet';l.href='/campus.css?v=1';l.dataset.campusCss='1';
  document.head.appendChild(l);
}

async function campusPage(){
  if(!S.user)return loginModal(campusPage);
  if(S.user?.role!=='teacher'){
    toast('校園冒險現階段只開放給老師帳號登入。');
    return navigate('home');
  }
  campusCss();
  page='campus';shell();
  $('#main').innerHTML=`<div class="fade-in mp-campus-page">
    <div class="mp-campus-head">
      <div><h1>校園冒險</h1><p class="mp-campus-sub">90 年代像素校園 · 由校門行入大堂、上樓梯入課室，與 NPC 及其他線上老師互動（封閉測試：只限教師帳號）</p></div>
      <div class="mp-campus-actions">
        <button type="button" id="campus-set-char">設定我的角色</button>
        <button type="button" id="campus-set-npc">設定 NPC 角色</button>
        <button type="button" id="campus-leave">離開校園</button>
      </div>
    </div>
    <div class="mp-campus-layout">
      <div>
        <div class="mp-campus-stage" id="campus-stage">
          <canvas class="mp-campus-canvas" id="campus-canvas" width="640" height="384" aria-label="像素校園場景"></canvas>
          <div class="mp-campus-hud"><span id="campus-clock">08:00</span><span id="campus-who">—</span><span id="campus-online">線上 1 位老師</span></div>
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
          <div class="dlg-actions"><button type="button" id="campus-wave">揮手</button><button type="button" id="campus-close-dlg">關閉</button></div>
        </div>
      </div>
      <aside class="mp-campus-chat">
        <div class="mp-campus-chat-head"><div><strong id="campus-chat-title">大門聊天室</strong><small>只限同一場所的老師可見，訊息會留存</small></div><span class="online-pill" id="campus-chat-pill">1 人</span></div>
        <div class="mp-campus-chat-list" id="campus-chat-list"></div>
        <form class="mp-campus-chat-form" id="campus-chat-form"><input id="campus-chat-input" maxlength="120" placeholder="打入訊息…" autocomplete="off"><button type="submit">發送</button></form>
        <div class="mp-campus-chat-note">請勿分享個人資料；訊息每 1.5 秒最多一封。</div>
      </aside>
    </div>
  </div>`;
  try{
    const data=await api('/api/campus');
    Object.keys(CAMPUS_SCENE_DEFS).forEach(k=>{
      if(CAMPUS_BG_IMAGES[k])return;
      const im=new Image();im.src='/campus-bg-'+k+'.webp?v=1';CAMPUS_BG_IMAGES[k]=im;
    });
    if(!CAMPUS_SPRITES.hero){const im=new Image();im.src='/campus-hero-sheet.png?v=2';CAMPUS_SPRITES.hero=im;}
    if(!CAMPUS_SPRITES.npc){const im=new Image();im.src='/campus-npc-sheet.png?v=2';CAMPUS_SPRITES.npc=im;}
    if(!CAMPUS_SPRITES.heroWalk){const im=new Image();im.src='/campus-hero-walk.png?v=2';CAMPUS_SPRITES.heroWalk=im;}
    if(!CAMPUS_SPRITES.npcWalk){const im=new Image();im.src='/campus-npc-walk.png?v=2';CAMPUS_SPRITES.npcWalk=im;}
    campus={scene:'gate', px:10*CAMPUS_TILE+16, py:10*CAMPUS_TILE+16, face:'up', target:null,
      npcs:data.npcs||[], character:data.character||{}, online:data.online||[], chat:[],
      minutes:8*60, dlg:null, lastSent:0, polling:false, moved:false, walking:false, left:false};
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
  $('#campus-set-char').onclick=campusCharacterModal;
  $('#campus-set-npc').onclick=campusNpcModal;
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
}

function campusStart(){
  if(campusRaf)cancelAnimationFrame(campusRaf);
  if(campusInterval)clearInterval(campusInterval);
  campusLastFrame=performance.now();
  campusRaf=requestAnimationFrame(campusStep);
  campusInterval=setInterval(campusPoll,1500);
  window.addEventListener('keydown',campusKeyDown);
  window.addEventListener('keyup',campusKeyUp);
  window.addEventListener('beforeunload',campusBeacon);
}
function campusDestroy(){
  if(campusRaf){cancelAnimationFrame(campusRaf);campusRaf=null;}
  if(campusInterval){clearInterval(campusInterval);campusInterval=null;}
  window.removeEventListener('keydown',campusKeyDown);
  window.removeEventListener('keyup',campusKeyUp);
  window.removeEventListener('beforeunload',campusBeacon);
  if(!campus||campus.left)return Promise.resolve();
  campus.left=true;
  return api('/api/campus',{action:'leave'}).catch(()=>{});
}
function campusBeacon(){
  if(!campus||campus.left)return;
  try{navigator.sendBeacon('/api/campus',new Blob([JSON.stringify({action:'leave'})],{type:'application/json'}));}catch(_){}
}
function campusKeyDown(e){
  if(typeof page==='undefined'||page!=='campus'){campusDestroy();return;}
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

function campusPoll(){
  if(typeof page==='undefined'||page!=='campus'||!campus){campusDestroy();return;}
  const sc=campus.scene;
  api('/api/campus',{action:'presence',scene:sc,x:Math.floor(campus.px/CAMPUS_TILE),y:Math.floor(campus.py/CAMPUS_TILE),face:campus.face})
    .then(()=>api('/api/campus?scene='+encodeURIComponent(sc)))
    .then(data=>{
      if(!campus||typeof page==='undefined'||page!=='campus')return;
      campus.online=data.online||[];
      if(Array.isArray(data.npcs))campus.npcs=data.npcs;
      campus.chat=data.chat||[];
      campusRenderChat();campusRenderHud();campusRender();
    }).catch(()=>{});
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
    campus.moved=true;
    const def=CAMPUS_SCENE_DEFS[campus.scene];
    for(const ex of def.exits){
      const tx=campus.px/CAMPUS_TILE,ty=campus.py/CAMPUS_TILE;
      if(tx>=ex.x&&tx<ex.x+ex.w&&ty>=ex.y&&ty<ex.y+ex.h){
        campus.scene=ex.to;campus.px=ex.sx*CAMPUS_TILE+16;campus.py=ex.sy*CAMPUS_TILE+16;
        campus.target=null;campus.dlg=null;
        campusRenderDialogue();campusRenderChat();campusRenderHud();
        toast(ex.label);
        campusPoll();
        break;
      }
    }
  }
  // 場景切換係瞬間傳送，唔應該播步行幀；正常步行每幀位移遠細於一格。
  const stepDist=Math.hypot(campus.px-fromX,campus.py-fromY);
  campus.walking=stepDist>0.01&&stepDist<CAMPUS_TILE/2;
  campus.minutes+=dt*0.5;
  if(campus.minutes>=16*60+30)campus.minutes=8*60;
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
function campusHash(s){
  let h=0;for(let i=0;i<String(s||'').length;i++)h=(h*31+String(s).charCodeAt(i))>>>0;return h;
}
function campusNpcWalk(npc,t){
  const lanes=CAMPUS_PATROLS[npc.scene]||CAMPUS_PATROL_DEFAULT;
  const h=campusHash(npc.id);
  const lane=lanes[h%lanes.length];
  const speed=24+(h%4)*4;                    // 每秒 24–36 像素，慢行唔會太急
  const span=(lane.b-lane.a)*CAMPUS_TILE;
  const leg=span/speed, pause=0.65;
  const cycle=2*(leg+pause);
  const offset=(h%97)*0.37;                  // 各 NPC 錯開起步時間
  const p=((t/1000+offset)%cycle+cycle)%cycle;
  let dist,forward,moving=true;
  if(p<leg){dist=p*speed;forward=true;}
  else if(p<leg+pause){dist=span;forward=true;moving=false;}
  else if(p<2*leg+pause){dist=span-(p-leg-pause)*speed;forward=false;}
  else{dist=0;forward=false;moving=false;}
  const movingCoord=lane.a*CAMPUS_TILE+16+dist;
  const fixedCoord=lane.fixed*CAMPUS_TILE+16;
  const x=lane.axis==='y'?fixedCoord:movingCoord;
  const y=lane.axis==='y'?movingCoord:fixedCoord;
  const face=lane.axis==='y'?(forward?'down':'up'):(forward?'right':'left');
  const frame=moving?Math.floor(t/210)%2:0;
  return {x,y,face,frame,walking:moving};
}
function campusActors(){
  const t=Date.now();
  const npcs=(campus.npcs||[]).filter(n=>n.scene===campus.scene)
    .map(n=>{const w=campusNpcWalk(n,t);return {...n,x:w.x,y:w.y,face:w.face,
      gaitFrame:w.frame,walking:w.walking,isNpc:true};});
  const others=(campus.online||[]).filter(o=>o.scene===campus.scene&&o.userId!==S.user.id)
    .map(o=>({...o,sprite:o.sprite||0,x:o.x*CAMPUS_TILE+16,y:o.y*CAMPUS_TILE+16,isPlayer:true,
      hair:'long',hairColor:'brown',bottom:'skirt',bag:'navy',accessory:'none',mood:'happy'}));
  return npcs.concat(others);
}
function campusOpenDialogue(actor){
  campus.dlg={name:actor.name,lines:actor.lines&&actor.lines.length?actor.lines:['你好呀！今日一齊返學？'],index:0,isPlayer:!!actor.isPlayer};
  campusRenderDialogue();
}
function campusRenderDialogue(){
  const d=campus.dlg;
  if(d){
    $('#campus-speaker').textContent=d.name+(d.isPlayer?'（線上老師）':'（NPC）');
    $('#campus-line').textContent=d.lines[d.index]+(d.index<d.lines.length-1?'  ▶':'');
  }else{
    $('#campus-speaker').textContent='導覽';
    $('#campus-line').textContent='WASD／方向鍵或點地面行路；靠近人物按 E 或點佢開始傾偈。';
  }
}
function campusRenderHud(){
  if(!campus)return;
  const h=Math.floor(campus.minutes/60),m=Math.floor(campus.minutes%60);
  $('#campus-clock').textContent=String(h).padStart(2,'0')+':'+String(m).padStart(2,'0');
  $('#campus-scene-name').textContent=CAMPUS_SCENE_DEFS[campus.scene].name;
  const here=(campus.online||[]).filter(o=>o.scene===campus.scene).length;
  $('#campus-online').textContent='本場所 '+here+' 位老師';
  $('#campus-chat-title').textContent=CAMPUS_SCENE_DEFS[campus.scene].name+'聊天室';
  $('#campus-chat-pill').textContent=here+' 人在線';
  const near=campusNearby();
  $('#campus-hint').textContent=near?`按 E 或點「${near.name}」傾偈 · ${CAMPUS_SCENE_DEFS[campus.scene].name}`:'WASD／方向鍵走動，或點地面行過去；靠近人物按 E 傾偈';
}
function campusRenderChat(){
  if(!campus)return;
  const box=$('#campus-chat-list');if(!box)return;
  const list=campus.chat||[];
  box.innerHTML=list.length?list.map(m=>`<div class="mp-campus-msg${m.userId===S.user.id?' me':''}"><b>${esc(m.name)}</b>${esc(m.message)}</div>`).join(''):'<div class="mp-campus-msg"><b>系統</b>呢個場所暫時冇訊息，打招呼啦～</div>';
  box.scrollTop=box.scrollHeight;
}
async function campusSendChat(e){
  e.preventDefault();
  const input=$('#campus-chat-input');const msg=(input.value||'').trim();
  if(!msg)return;
  try{
    const r=await api('/api/campus',{action:'chat',scene:campus.scene,message:msg});
    campus.chat=r.chat||[];campusRenderChat();input.value='';
  }catch(err){toast(err.message);}
}

/* ── 16-bit 像素繪製 ── */
const CAMPUS_HAIR_SHADE = {
  dark:['#443550','#2a2035','#816796'],
  brown:['#8c5c3e','#5d3923','#bf8d66'],
  blonde:['#eed271','#c49b3b','#fff1b0'],
  black:['#363244','#1b1927','#6a6480'],
  auburn:['#b56040','#7b3926','#e4966d'],
  navy:['#4b649a','#2b3d68','#84a0d4']
};
function campusActorGait(t,seed){
  // 企定一陣、再踏兩三步，令課室入面嘅 NPC 有生氣但唔會搖來搖去。
  const phase=(t+seed)%3200;
  if(phase<2100)return {frame:0,walking:false};
  return {frame:Math.floor((phase-2100)/230)%2,walking:true};
}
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
  const drawNpc=(im,sx)=>{
    if(spec&&spec.isNpc&&dir==='left'){
      ctx.save();ctx.translate(Math.round(cx),0);ctx.scale(-1,1);
      ctx.drawImage(im,sx,0,64,96,-w/2,dy,w,h);ctx.restore();
    }else{
      ctx.drawImage(im,sx,0,64,96,dx,dy,w,h);
    }
  };
  if(!spec||!spec.isNpc){
    const dirIdx={up:1,left:2,right:3}[dir];
    if(dirIdx&&walking&&ready(heroWalk)){
      ctx.drawImage(heroWalk,(dirIdx*2+f)*64,0,64,96,dx,dy,w,h);return;
    }
    if(dir==='up'&&ready(hero)){
      ctx.drawImage(hero,64,0,64,96,dx,dy,w,h);return;
    }
    if(dir==='left'&&ready(hero)){
      ctx.drawImage(hero,128,0,64,96,dx,dy,w,h);return;
    }
    if(dir==='right'&&ready(hero)){
      ctx.drawImage(hero,192,0,64,96,dx,dy,w,h);return;
    }
  }
  if(walking&&ready(npcWalk)){
    drawNpc(npcWalk,(idx*2+f)*64);return;
  }
  if(ready(npc)){
    drawNpc(npc,idx*64);return;
  }
  if(ready(hero)){
    ctx.drawImage(hero,0,0,64,96,dx,dy,w,h);return;
  }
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
  }
  const people=campusActors().map(a=>({...a,py:a.y})).concat([{name:'你',py:campus.py,isSelf:true}]);
  people.sort((a,b)=>a.py-b.py);
  const frame=Math.floor(t/170)%2;
  for(const a of people){
    if(a.isSelf){
      campusDrawSprite(ctx,campus.px,campus.py,campus.character,campus.face,
        campus.walking?frame:0,1,!!campus.walking);
    }else{
      const gait=a.isNpc
        ? {frame:a.gaitFrame||0,walking:!!a.walking}
        : campusActorGait(t,Math.round(a.x*7+a.y*13+(a.id||0)*97));
      campusDrawSprite(ctx,a.x,a.y,a,a.face||'down',gait.frame,1,gait.walking);
      const label=a.name||'老師';
      ctx.font='600 11px system-ui,sans-serif';
      const tw=ctx.measureText(label).width;
      const bx=Math.round(a.x-tw/2-5),by=Math.round(a.y-106);
      ctx.fillStyle='#241c38';ctx.fillRect(bx-1,by-1,tw+12,17);
      ctx.fillStyle='#2b2448';ctx.fillRect(bx,by,tw+10,15);
      ctx.fillStyle='#f3f0ff';ctx.fillText(label,bx+5,by+11);
      if(a.mood){
        ctx.fillStyle='#241c38';ctx.fillRect(Math.round(a.x+10),Math.round(a.y-118),17,17);
        ctx.fillStyle='#fffdf2';ctx.fillRect(Math.round(a.x+11),Math.round(a.y-117),15,15);
        ctx.fillStyle='#4b3d8f';ctx.font='600 11px system-ui,sans-serif';
        ctx.fillText(CAMPUS_MOOD_MARK[a.mood]||'！',Math.round(a.x+15),Math.round(a.y-106));
      }
    }
  }
  campusRenderHud();
}

/* ── 老師設定角色／NPC ── */
function campusOptions(list,current){
  return list.map(([v,l])=>`<option value="${esc(v)}"${v===current?' selected':''}>${esc(l)}</option>`).join('');
}
const CAMPUS_SPRITE_OPTIONS=[[0,'長棕髮女生'],[1,'黑波波頭女生'],[2,'金長髮女生'],[3,'耳機黑髮女生'],[4,'黑馬尾女生'],[5,'短髮男生']];
function campusCharacterModal(){
  const c=campus.character||{};
  modal(`<div class="mp-campus-editor" id="campus-char-editor">
    <p class="eyebrow">CHARACTER SETUP</p><h2>設定我的校園角色</h2>
    <p class="modal-intro">只限教師帳號使用，設定會保存在伺服器，其他老師見到你時會顯示呢個 16-bit 造型。</p>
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
    <div class="row"><div class="field"><label for="ne-hair">髮型</label><select id="ne-hair">${campusOptions(CAMPUS_LABELS.hair,n.hair)}</select></div>
    <div class="field"><label for="ne-color">髮色</label><select id="ne-color">${campusOptions(CAMPUS_LABELS.hairColor,n.hairColor)}</select></div></div>
    <div class="row"><div class="field"><label for="ne-bottom">下裝</label><select id="ne-bottom">${campusOptions(CAMPUS_LABELS.bottom,n.bottom)}</select></div>
    <div class="field"><label for="ne-bag">書包</label><select id="ne-bag">${campusOptions(CAMPUS_LABELS.bag,n.bag)}</select></div></div>
    <div class="row"><div class="field"><label for="ne-acc">隨身物品</label><select id="ne-acc">${campusOptions(CAMPUS_LABELS.accessory,n.accessory)}</select></div>
    <div class="field"><label for="ne-sprite">角色造型</label><select id="ne-sprite">${campusOptions(CAMPUS_SPRITE_OPTIONS,Number(n.sprite||0))}</select></div></div>
    <div class="field"><label for="ne-lines">對話（每行一句，最多 5 句）</label><textarea id="ne-lines">${esc((n.lines||[]).join('\n'))}</textarea></div>
    <div class="modal-actions"><button type="button" class="secondary" id="ne-cancel">取消</button><button type="button" class="primary" id="ne-save">儲存</button></div>
  </div>`);
  $('#ne-cancel').onclick=campusNpcModal;
  $('#ne-save').onclick=async()=>{
    const b=$('#ne-save');b.disabled=true;
    const lines=$('#ne-lines').value.split('\n').map(s=>s.trim()).filter(Boolean);
    const payload={id:$('#ne-id').value.trim(),name:$('#ne-name').value.trim(),scene:$('#ne-scene').value,
      x:Number($('#ne-x').value),y:Number($('#ne-y').value),hair:$('#ne-hair').value,hairColor:$('#ne-color').value,
      bottom:$('#ne-bottom').value,bag:$('#ne-bag').value,accessory:$('#ne-acc').value,mood:$('#ne-mood').value,sprite:Number($('#ne-sprite').value),lines};
    try{
      const r=await api('/api/campus',{action:isNew?'add_npc':'update_npc',npc:payload});
      campus.npcs=r.npcs;campusRender();campusNpcModal();toast(r.note);
    }catch(e){b.disabled=false;toast(e.message);}
  };
}
