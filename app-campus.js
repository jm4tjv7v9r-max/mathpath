/* ── 校園冒險：90 年代 16-bit RPG 像素校園（Phase 1，只限教師帳號）── */
'use strict';
const CAMPUS_TILE = 32, CAMPUS_COLS = 20, CAMPUS_ROWS = 12;
const CAMPUS_W = CAMPUS_COLS * CAMPUS_TILE, CAMPUS_H = CAMPUS_ROWS * CAMPUS_TILE;
const CAMPUS_WALL = [[0, 0, 20, 3], [0, 3, 1, 8], [19, 3, 1, 8], [0, 11, 20, 1]];
const CAMPUS_SCENE_DEFS = {
  gate: {name:'學校大門外', floor:'#9ec47a', alt:'#92b86e', wall:'#6c5670', trim:'#9a86a8',
    solids:[[0,0,20,3],[0,3,3,8],[17,3,3,8],[8,3,4,1]],
    exits:[{x:16,y:5,w:1,h:4,to:'lobby',sx:3,sy:7,label:'行入校門 →'}]},
  lobby: {name:'一樓大堂', floor:'#c6cfdf', alt:'#b9c3d6', wall:'#5c4c76', trim:'#8a7aa8',
    solids:[[0,0,20,3],[0,3,1,8],[19,3,1,8],[6,3,4,1]],
    exits:[{x:1,y:5,w:2,h:4,to:'gate',sx:16,sy:7,label:'← 返回校門外'},
           {x:6,y:3,w:4,h:2,to:'canteen',sx:9,sy:9,label:'↑ 食堂與小食部'},
           {x:15,y:3,w:4,h:2,to:'hall2',sx:3,sy:7,label:'↑ 上樓梯往二樓'}]},
  canteen: {name:'食堂與小食部', floor:'#d6b78a', alt:'#cdae80', wall:'#6b5474', trim:'#9a86a8',
    solids:[[0,0,20,3],[0,3,1,8],[19,3,1,8],[2,3,6,2]],
    exits:[{x:8,y:10,w:4,h:1,to:'lobby',sx:8,sy:7,label:'↓ 返回大堂'}]},
  hall2: {name:'二樓走廊', floor:'#c3cde0', alt:'#b6c1d6', wall:'#594a72', trim:'#8a7aa8',
    solids:CAMPUS_WALL,
    exits:[{x:1,y:3,w:3,h:2,to:'lobby',sx:16,sy:6,label:'↓ 下樓梯往大堂'},
           {x:16,y:3,w:3,h:2,to:'hall3',sx:3,sy:7,label:'↑ 上樓梯往三樓'},
           {x:5,y:3,w:3,h:2,to:'class1',sx:9,sy:9,label:'↑ 本班課室'},
           {x:10,y:3,w:3,h:2,to:'math',sx:9,sy:9,label:'↑ 數學教室'},
           {x:13,y:3,w:3,h:2,to:'library',sx:9,sy:9,label:'↑ 圖書館'}]},
  hall3: {name:'三樓走廊', floor:'#c3cde0', alt:'#b6c1d6', wall:'#594a72', trim:'#8a7aa8',
    solids:CAMPUS_WALL,
    exits:[{x:1,y:3,w:3,h:2,to:'hall2',sx:16,sy:6,label:'↓ 下樓梯往二樓'},
           {x:5,y:3,w:3,h:2,to:'lab',sx:9,sy:9,label:'↑ 實驗室'},
           {x:10,y:3,w:3,h:2,to:'art',sx:9,sy:9,label:'↑ 美術室'},
           {x:14,y:3,w:3,h:2,to:'music',sx:9,sy:9,label:'↑ 音樂室'}]},
  class1: {name:'本班課室', floor:'#cfa878', alt:'#c69e6e', wall:'#5c4b72', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:6,sy:6,label:'↓ 返回二樓走廊'}]},
  math: {name:'數學教室', floor:'#cfa878', alt:'#c69e6e', wall:'#5c4b72', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:11,sy:6,label:'↓ 返回二樓走廊'}]},
  library: {name:'圖書館', floor:'#c8a67c', alt:'#bf9d73', wall:'#574770', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall2',sx:14,sy:6,label:'↓ 返回二樓走廊'}]},
  lab: {name:'實驗室', floor:'#b9c8cc', alt:'#aebfc4', wall:'#4f4b70', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:6,sy:6,label:'↓ 返回三樓走廊'}]},
  art: {name:'美術室', floor:'#d5b88c', alt:'#cbae82', wall:'#604a72', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:11,sy:6,label:'↓ 返回三樓走廊'}]},
  music: {name:'音樂室', floor:'#c9a882', alt:'#bf9e78', wall:'#5b4874', trim:'#8a7aa8',
    solids:CAMPUS_WALL, exits:[{x:8,y:10,w:4,h:1,to:'hall3',sx:15,sy:6,label:'↓ 返回三樓走廊'}]},
};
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
    campus={scene:'gate', px:10*CAMPUS_TILE+16, py:8*CAMPUS_TILE+16, face:'up', target:null,
      npcs:data.npcs||[], character:data.character||{}, online:data.online||[], chat:[],
      minutes:8*60, dlg:null, lastSent:0, polling:false, moved:false, left:false};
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
function campusActors(){
  const npcs=(campus.npcs||[]).filter(n=>n.scene===campus.scene)
    .map(n=>({...n,x:n.x*CAMPUS_TILE+16,y:n.y*CAMPUS_TILE+16,isNpc:true}));
  const others=(campus.online||[]).filter(o=>o.scene===campus.scene&&o.userId!==S.user.id)
    .map(o=>({...o,x:o.x*CAMPUS_TILE+16,y:o.y*CAMPUS_TILE+16,isPlayer:true,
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
function cpx(ctx,gx,gy,gw,gh,color,s=2){ctx.fillStyle=color;ctx.fillRect(gx*s,gy*s,gw*s,gh*s);}
function campusPx(ctx,x,y,w,h,color){ctx.fillStyle=color;ctx.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));}
function campusDrawChar(ctx,cx,footY,spec,dir,frame,scale=2){
  const hairColor=CAMPUS_HAIR_COLORS[spec.hairColor]||CAMPUS_HAIR_COLORS.dark;
  const bagColor=CAMPUS_BAGS[spec.bag]||CAMPUS_BAGS.navy;
  const skin='#f3c9a8', skinShade='#d9a482', shirt='#f7f7fb', shirtShade='#d6d8e6';
  const bottom=spec.bottom==='trousers'?'#4b4d63':'#4b4d63', trim='#8c7bc9';
  const ox=Math.round(cx-8*scale), oy=Math.round(footY-24*scale);
  const p=(gx,gy,gw,gh,c)=>{ctx.fillStyle=c;ctx.fillRect(ox+gx*scale,oy+gy*scale,gw*scale,gh*scale);};
  ctx.fillStyle='rgba(27,23,48,.28)';ctx.fillRect(ox+3*scale,footY-2,10*scale,3);
  // 書包（向後或側向時可見）
  if(dir==='up'||dir==='left'||dir==='right'){
    p(dir==='left'?11:dir==='right'?1:3,10,3,6,bagColor);
    p(dir==='left'?11:dir==='right'?1:3,10,3,1,'#1f2c55');
  }
  // 腳與鞋
  const sw=frame?1:0;
  p(4,20,3,2,'#2f3558');p(9,20+sw,3,2,'#2f3558');
  p(4,22,3,2,'#6b4a35');p(9,22+sw,3,2,'#6b4a35');
  // 下裝
  if(spec.bottom==='trousers'){
    p(4,15,3,6,bottom);p(9,15,3,6,bottom);p(4,15,3,1,trim);p(9,15,3,1,trim);
  }else{
    p(4,15,8,3,bottom);p(3,18,10,3,bottom);p(3,20,10,1,trim);
  }
  // 上衣與領結
  p(4,9,8,7,shirt);p(10,9,2,7,shirtShade);
  p(7,10,2,2,'#4b3d8f');p(6,10,1,1,'#8a6bd1');p(9,11,1,1,'#8a6bd1');
  // 手臂
  p(2,10+sw,2,5,shirt);p(12,10-sw,2,5,shirt);
  p(2,14+sw,2,2,skin);p(12,14-sw,2,2,skin);
  // 頭與髮型
  const hair=spec.hair||'long';
  p(4,2,8,8,skin);p(10,2,2,8,skinShade);
  p(3,0,10,4,hairColor);p(4,4,8,1,hairColor);
  if(hair==='long'){p(2,3,2,10,hairColor);p(12,3,2,10,hairColor);}
  if(hair==='bob'){p(2,3,2,6,hairColor);p(12,3,2,6,hairColor);}
  if(hair==='bangs'){p(4,4,8,2,hairColor);}
  if(hair==='ponytail'){
    if(dir==='up')p(2,5,2,7,hairColor);else p(12,4,3,8,hairColor);
    p(12,4,1,2,'#8c7bc9');
  }
  if(dir==='down'){
    p(5,6,1,2,'#241c38');p(10,6,1,2,'#241c38');p(7,8,2,1,skinShade);
  }else if(dir==='left'){
    p(5,6,1,2,'#241c38');
  }else if(dir==='right'){
    p(10,6,1,2,'#241c38');
  }
  // 配件
  const acc=spec.accessory||'none';
  if(acc==='clip')p(10,2,2,1,'#f0c34a');
  if(acc==='books'){p(5,12,6,2,'#3b5bdb');p(5,14,6,1,'#e8e2ff');}
  if(acc==='note')p(6,12,4,3,'#fffdf2');
  if(acc==='headphones'){p(3,3,1,5,'#3b3048');p(12,3,1,5,'#3b3048');p(4,1,8,1,'#3b3048');}
  if(acc==='tray'){p(3,13,10,2,'#b9c3d6');p(5,12,3,1,'#f2b24c');}
  if(acc==='pen')p(12,12,1,4,'#3b5bdb');
}

function campusDrawFloor(ctx,def){
  for(let y=0;y<CAMPUS_ROWS;y++){
    for(let x=0;x<CAMPUS_COLS;x++){
      campusPx(ctx,x*CAMPUS_TILE,y*CAMPUS_TILE,CAMPUS_TILE,CAMPUS_TILE,((x+y)%2)?def.floor:def.alt);
      if(y>=3&&y<11&&x>0&&x<19)campusPx(ctx,x*CAMPUS_TILE+31,y*CAMPUS_TILE,1,CAMPUS_TILE,'rgba(43,33,56,.07)');
    }
  }
}
function campusDrawWalls(ctx,def){
  campusPx(ctx,0,0,CAMPUS_W,3*CAMPUS_TILE,def.wall);
  campusPx(ctx,0,3*CAMPUS_TILE-8,CAMPUS_W,8,def.trim);
  campusPx(ctx,0,0,CAMPUS_TILE,384,def.wall);
  campusPx(ctx,(CAMPUS_COLS-1)*CAMPUS_TILE,0,CAMPUS_TILE,384,def.wall);
  campusPx(ctx,0,11*CAMPUS_TILE,CAMPUS_W,CAMPUS_TILE,def.wall);
  campusPx(ctx,0,11*CAMPUS_TILE,CAMPUS_W,6,def.trim);
  // 窗戶
  for(const wx of [3,8,13]){
    campusPx(ctx,wx*CAMPUS_TILE+5,20,64,52,'#2b2138');
    campusPx(ctx,wx*CAMPUS_TILE+8,23,58,46,'#9fd6f0');
    campusPx(ctx,wx*CAMPUS_TILE+36,23,3,46,'#2b2138');
    campusPx(ctx,wx*CAMPUS_TILE+8,45,58,3,'#2b2138');
  }
}
function campusDrawDesk(ctx,tx,ty){
  const x=tx*CAMPUS_TILE,y=ty*CAMPUS_TILE;
  campusPx(ctx,x+2,y+4,28,16,'#2b2138');
  campusPx(ctx,x+4,y+6,24,12,'#c9925c');
  campusPx(ctx,x+4,y+6,24,3,'#e0b17c');
  campusPx(ctx,x+6,y+20,4,8,'#6b4a35');campusPx(ctx,x+22,y+20,4,8,'#6b4a35');
}
function campusDrawDecor(ctx,scene){
  const def=CAMPUS_SCENE_DEFS[scene];
  if(scene==='gate'){
    campusPx(ctx,0,0,CAMPUS_W,3*CAMPUS_TILE,'#9aa8c4');
    campusPx(ctx,20,52,600,44,'#b9a8be');
    for(let x=30;x<610;x+=60){campusPx(ctx,x,72,44,20,'#6d5a86');campusPx(ctx,x+6,76,12,10,'#9fd6f0');}
    campusPx(ctx,8*CAMPUS_TILE,3*CAMPUS_TILE,4*CAMPUS_TILE,26,'#2b2138');
    campusPx(ctx,8*CAMPUS_TILE+8,3*CAMPUS_TILE+4,4*CAMPUS_TILE-16,18,'#6b4a35');
    for(let x=8*CAMPUS_TILE+12;x<12*CAMPUS_TILE-8;x+=14)campusPx(ctx,x,3*CAMPUS_TILE+26,4,80,'#2b2138');
    campusPx(ctx,5*CAMPUS_TILE,4*CAMPUS_TILE,56,40,'#2b2138');
    campusPx(ctx,5*CAMPUS_TILE+4,4*CAMPUS_TILE+4,48,32,'#f4e6c4');
    for(const tx of [2,17]){campusPx(ctx,tx*CAMPUS_TILE+4,4*CAMPUS_TILE+16,24,30,'#6b4a35');campusPx(ctx,tx*CAMPUS_TILE-6,4*CAMPUS_TILE,44,34,'#5a9a5a');}
  }else if(scene==='lobby'){
    campusDrawWalls(ctx,def);
    campusPx(ctx,13*CAMPUS_TILE,3*CAMPUS_TILE,6*CAMPUS_TILE,2*CAMPUS_TILE,'#5c4c76');
    for(let i=0;i<5;i++){campusPx(ctx,13*CAMPUS_TILE+6+i*34,3*CAMPUS_TILE+12+i*10,120-i*18,10,'#8c7bc9');}
    campusPx(ctx,7*CAMPUS_TILE,3*CAMPUS_TILE,3*CAMPUS_TILE,20,'#6b4a35');
    campusPx(ctx,3*CAMPUS_TILE,5*CAMPUS_TILE,56,44,'#2b2138');
    campusPx(ctx,3*CAMPUS_TILE+4,5*CAMPUS_TILE+4,48,36,'#f4e6c4');
    campusPx(ctx,5*CAMPUS_TILE+6,7*CAMPUS_TILE,20,28,'#5a9a5a');
  }else if(scene==='canteen'){
    campusDrawWalls(ctx,def);
    campusPx(ctx,2*CAMPUS_TILE,3*CAMPUS_TILE,6*CAMPUS_TILE,2*CAMPUS_TILE,'#6b4a35');
    campusPx(ctx,2*CAMPUS_TILE+4,3*CAMPUS_TILE+20,6*CAMPUS_TILE-8,36,'#b08a5e');
    campusPx(ctx,3*CAMPUS_TILE,3*CAMPUS_TILE+24,20,10,'#f2b24c');
    campusPx(ctx,5*CAMPUS_TILE,3*CAMPUS_TILE+24,20,10,'#e07a5f');
    for(const [tx,ty] of [[11,7],[15,8]]){campusPx(ctx,tx*CAMPUS_TILE,ty*CAMPUS_TILE,52,18,'#2b2138');campusPx(ctx,tx*CAMPUS_TILE+3,ty*CAMPUS_TILE+3,46,12,'#8c7bc9');}
  }else if(scene==='hall2'||scene==='hall3'){
    campusDrawWalls(ctx,def);
    const doors=scene==='hall2'?[5,10,13]:[5,10,14];
    for(const tx of doors){
      campusPx(ctx,tx*CAMPUS_TILE+6,3*CAMPUS_TILE-6,68,58,'#2b2138');
      campusPx(ctx,tx*CAMPUS_TILE+10,3*CAMPUS_TILE-2,60,50,'#a97c52');
      campusPx(ctx,tx*CAMPUS_TILE+24,3*CAMPUS_TILE+18,32,30,'#d9c8a8');
      campusPx(ctx,tx*CAMPUS_TILE+26,3*CAMPUS_TILE-18,36,12,'#f4e6c4');
    }
    if(scene==='hall2'){
      campusPx(ctx,16*CAMPUS_TILE,3*CAMPUS_TILE,3*CAMPUS_TILE,2*CAMPUS_TILE,'#5c4c76');
      for(let i=0;i<4;i++)campusPx(ctx,16*CAMPUS_TILE+4+i*20,3*CAMPUS_TILE+14+i*12,160-i*30,8,'#8c7bc9');
    }
    campusPx(ctx,4*CAMPUS_TILE,6*CAMPUS_TILE,48,40,'#2b2138');
    campusPx(ctx,4*CAMPUS_TILE+4,6*CAMPUS_TILE+4,40,32,'#f4e6c4');
  }else{
    campusDrawWalls(ctx,def);
    campusPx(ctx,5*CAMPUS_TILE,3*CAMPUS_TILE-4,10*CAMPUS_TILE,34,'#2b2138');
    campusPx(ctx,5*CAMPUS_TILE+4,3*CAMPUS_TILE,10*CAMPUS_TILE-8,26,'#2f5e4e');
    campusPx(ctx,6*CAMPUS_TILE,3*CAMPUS_TILE+8,90,4,'#f1efe2');
    campusPx(ctx,6*CAMPUS_TILE,3*CAMPUS_TILE+16,54,4,'#f1efe2');
    campusPx(ctx,16*CAMPUS_TILE,4*CAMPUS_TILE,44,44,'#2b2138');
    campusPx(ctx,16*CAMPUS_TILE+4,4*CAMPUS_TILE+4,36,36,'#d8c8a8');
    for(let i=0;i<3;i++)campusPx(ctx,4*CAMPUS_TILE,5*CAMPUS_TILE+i*52,32,44,'#8c5f3c');
    for(const [tx,ty] of [[5,7],[8,7],[11,7],[14,7],[6,9],[10,9],[13,9]])campusDrawDesk(ctx,tx,ty);
    if(scene==='canteen'){}
    if(scene==='music'){
      campusPx(ctx,3*CAMPUS_TILE,4*CAMPUS_TILE,96,60,'#2b2138');
      campusPx(ctx,3*CAMPUS_TILE+4,4*CAMPUS_TILE+4,88,52,'#3c334f');
      for(let i=0;i<7;i++)campusPx(ctx,3*CAMPUS_TILE+8+i*12,4*CAMPUS_TILE+8,8,38,'#f4f0e8');
    }
    if(scene==='lab'){
      campusPx(ctx,3*CAMPUS_TILE,4*CAMPUS_TILE,88,28,'#2b2138');
      campusPx(ctx,3*CAMPUS_TILE+4,4*CAMPUS_TILE+4,80,20,'#7ab7c9');
      campusPx(ctx,4*CAMPUS_TILE,4*CAMPUS_TILE+8,8,12,'#e07a5f');
    }
  }
  // 門口標記
  for(const ex of def.exits){
    const mx=(ex.x+ex.w/2)*CAMPUS_TILE;
    const my=(ex.y+ex.h)*CAMPUS_TILE;
    campusPx(ctx,mx-10,my-4,20,4,'#f0c34a');
  }
}
function campusRender(){
  if(!campus)return;
  const ctx=$('#campus-canvas').getContext('2d');
  ctx.imageSmoothingEnabled=false;
  const def=CAMPUS_SCENE_DEFS[campus.scene];
  campusDrawFloor(ctx,def);
  campusDrawDecor(ctx,campus.scene);
  const actors=campusActors().sort((a,b)=>a.y-b.y);
  const people=actors.map(a=>({...a,py:a.y})).concat([{name:'你',py:campus.py,isSelf:true}]);
  people.sort((a,b)=>a.py-b.py);
  const frame=Math.floor(performance.now()/220)%2;
  for(const a of people){
    if(a.isSelf){
      campusPx(ctx,campus.px-10,campus.py-2,20,4,'rgba(240,195,74,.75)');
      campusDrawChar(ctx,campus.px,campus.py,campus.character,campus.face,frame);
    }else{
      campusDrawChar(ctx,a.x,a.y,a,a.face||'down',0);
      // 名牌與心情氣泡
      const label=a.name||'老師';
      ctx.font='600 11px system-ui,sans-serif';
      const tw=ctx.measureText(label).width;
      const bx=Math.round(a.x-tw/2-5),by=Math.round(a.y-60);
      campusPx(ctx,bx,by,tw+10,15,'rgba(27,23,48,.88)');
      ctx.fillStyle='#f3f0ff';ctx.fillText(label,bx+5,by+11);
      if(a.mood){
        campusPx(ctx,a.x+12,a.y-68,15,15,'#fffdf2');
        campusPx(ctx,a.x+12,a.y-68,15,1,'#2b2138');
        ctx.fillStyle='#4b3d8f';ctx.font='600 11px system-ui,sans-serif';
        ctx.fillText(CAMPUS_MOOD_MARK[a.mood]||'！',a.x+16,a.y-57);
      }
    }
  }
  campusRenderHud();
}

/* ── 老師設定角色／NPC ── */
function campusOptions(list,current){
  return list.map(([v,l])=>`<option value="${esc(v)}"${v===current?' selected':''}>${esc(l)}</option>`).join('');
}
function campusCharacterModal(){
  const c=campus.character||{};
  modal(`<div class="mp-campus-editor" id="campus-char-editor">
    <p class="eyebrow">CHARACTER SETUP</p><h2>設定我的校園角色</h2>
    <p class="modal-intro">只限教師帳號使用，設定會保存在伺服器，其他老師見到你時會顯示呢個造型。</p>
    <div class="preview-wrap"><canvas class="preview-canvas" id="campus-char-preview" width="64" height="96"></canvas>
      <div class="preview-info"><strong id="campus-char-preview-name">${esc(c.name||S.user.name)}</strong><br>白短袖翻領上衣、深藍紫格紋領結、深灰裙／褲<br><small>16-bit 像素造型 · 不顯示真實姓名或校徽</small></div></div>
    <div class="field"><label for="cc-name">顯示名稱（建議用暱稱）</label><input id="cc-name" maxlength="20" value="${esc(c.name||S.user.name)}"></div>
    <div class="row"><div class="field"><label for="cc-hair">髮型</label><select id="cc-hair">${campusOptions(CAMPUS_LABELS.hair,c.hair||'long')}</select></div>
    <div class="field"><label for="cc-color">髮色</label><select id="cc-color">${campusOptions(CAMPUS_LABELS.hairColor,c.hairColor||'dark')}</select></div></div>
    <div class="row"><div class="field"><label for="cc-bottom">下裝</label><select id="cc-bottom">${campusOptions(CAMPUS_LABELS.bottom,c.bottom||'skirt')}</select></div>
    <div class="field"><label for="cc-bag">書包顏色</label><select id="cc-bag">${campusOptions(CAMPUS_LABELS.bag,c.bag||'navy')}</select></div></div>
    <div class="modal-actions"><button type="button" class="secondary" id="cc-cancel">取消</button><button type="button" class="primary" id="cc-save">儲存角色</button></div>
  </div>`);
  const read=()=>({name:$('#cc-name').value.trim(),hair:$('#cc-hair').value,hairColor:$('#cc-color').value,bottom:$('#cc-bottom').value,bag:$('#cc-bag').value});
  const paint=()=>{
    const cv=$('#campus-char-preview');const ctx=cv.getContext('2d');ctx.imageSmoothingEnabled=false;
    ctx.fillStyle='#d8c8a8';ctx.fillRect(0,0,64,96);
    campusDrawChar(ctx,32,92,{...read(),accessory:'none'},'down',0,2);
    $('#campus-char-preview-name').textContent=read().name||S.user.name;
  };
  ['#cc-name','#cc-hair','#cc-color','#cc-bottom','#cc-bag'].forEach(s=>$(s).oninput=paint);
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
  const n=npc||{id:'npc_'+Date.now().toString(36),name:'新同學',scene:'class1',x:8,y:8,hair:'long',hairColor:'brown',bottom:'skirt',bag:'navy',accessory:'none',mood:'happy',lines:['你好呀！一齊傾下偈？']};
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
    <div class="field"><label for="ne-acc">隨身物品</label><select id="ne-acc">${campusOptions(CAMPUS_LABELS.accessory,n.accessory)}</select></div>
    <div class="field"><label for="ne-lines">對話（每行一句，最多 5 句）</label><textarea id="ne-lines">${esc((n.lines||[]).join('\n'))}</textarea></div>
    <div class="modal-actions"><button type="button" class="secondary" id="ne-cancel">取消</button><button type="button" class="primary" id="ne-save">儲存</button></div>
  </div>`);
  $('#ne-cancel').onclick=campusNpcModal;
  $('#ne-save').onclick=async()=>{
    const b=$('#ne-save');b.disabled=true;
    const lines=$('#ne-lines').value.split('\n').map(s=>s.trim()).filter(Boolean);
    const payload={id:$('#ne-id').value.trim(),name:$('#ne-name').value.trim(),scene:$('#ne-scene').value,
      x:Number($('#ne-x').value),y:Number($('#ne-y').value),hair:$('#ne-hair').value,hairColor:$('#ne-color').value,
      bottom:$('#ne-bottom').value,bag:$('#ne-bag').value,accessory:$('#ne-acc').value,mood:$('#ne-mood').value,lines};
    try{
      const r=await api('/api/campus',{action:isNew?'add_npc':'update_npc',npc:payload});
      campus.npcs=r.npcs;campusRender();campusNpcModal();toast(r.note);
    }catch(e){b.disabled=false;toast(e.message);}
  };
}
