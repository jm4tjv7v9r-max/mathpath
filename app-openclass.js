/* ── 公開課資源：教師為某日某堂公開課整理網址與課件（PPT／PDF／GeoGebra 等）──
   學生與訪客只可睇已發佈頁面；所有改動只限教師。 */
'use strict';

function openClassCss(){
  if(document.querySelector('link[data-openclass-css]'))return;
  const l=document.createElement('link');
  l.rel='stylesheet';l.href='/openclass.css?v=2';l.dataset.openclassCss='1';
  document.head.appendChild(l);
}

function ocFormatSize(n){
  n=Number(n)||0;
  if(n<1024)return n+' B';
  if(n<1024*1024)return (n/1024).toFixed(1)+' KB';
  return (n/1024/1024).toFixed(1)+' MB';
}
function ocKindLabel(item){
  if(item.kind==='link')return '網址';
  const n=(item.fileName||'').toLowerCase();
  if(n.endsWith('.pdf'))return 'PDF';
  if(/\.(ppt|pptx|pps|ppsx)$/.test(n))return 'PowerPoint';
  if(/\.(ggb|ggt)$/.test(n))return 'GeoGebra';
  if(/\.(doc|docx)$/.test(n))return 'Word';
  if(/\.(png|jpg|jpeg|webp|gif)$/.test(n))return '圖片';
  if(/\.(html|htm)$/.test(n))return 'HTML 網頁';
  if(/\.(zip)$/.test(n))return '壓縮檔';
  return '檔案';
}
function ocIsHtml(it){
  return it.kind==='file'&&/\.html?$/i.test(it.fileName||'');
}
function ocIsPdf(it){
  return it.kind==='file'&&/\.pdf$/i.test(it.fileName||'');
}
function ocItemHtml(it,canManage){
  // 網址勾選「直接展示」、上載 HTML 或 PDF 檔：用 iframe 嵌入喺頁面，課堂上唔使跳出去。
  const isHtml=ocIsHtml(it),isPdf=ocIsPdf(it);
  if((it.kind==='link'||isHtml||isPdf)&&it.embed){
    // 上載嘅 HTML 同本站同源：sandbox 刻意唔加 allow-same-origin（伺服器亦加 CSP sandbox），
    // 令佢入面嘅 script 照跑但攞唔到我哋嘅 cookie／登入狀態。
    // PDF 用瀏覽器內建檢視器，唔加 sandbox（sandbox 會令 Chrome 唔渲染 PDF）。
    const src=(isHtml||isPdf)?('/api/openclass/file/'+it.id+'?inline=1'):it.url;
    const sandboxAttr=isPdf?'':' sandbox="'+(isHtml
      ?'allow-scripts allow-popups allow-forms allow-modals allow-downloads'
      :'allow-scripts allow-same-origin allow-popups allow-forms allow-presentation allow-downloads')+'"';
    const kindText=isHtml?'HTML 網頁':(isPdf?'PDF':'網頁');
    const hint=isPdf?'PDF 直接喺頁面顯示；如果畫面空白或手機睇唔到，請按標題在新視窗開啟。'
      :(isHtml?'HTML 檔直接喺頁面顯示；如果畫面空白，請按標題在新視窗開啟。'
              :'如果畫面空白，表示該網站唔允許被嵌入；請按標題在新視窗開啟。');
    return `<li class="oc-item oc-embed-item" data-oc-item="${it.id}">
      <div class="oc-item-head">
        <span class="oc-kind ${isHtml||isPdf?'oc-kind-file':'oc-kind-link'}">${kindText}</span>
        <a class="oc-link" href="${esc(src)}" target="_blank" rel="noopener noreferrer">${esc(it.label)}<span class="oc-ext">↗</span></a>
        <button type="button" class="oc-btn" data-oc-full="${it.id}" title="放大至全螢幕">全螢幕</button>
        ${canManage?`<button type="button" class="oc-btn" data-oc-embed="${it.id}" data-oc-embed-val="0">取消展示</button>`:''}
        ${canManage?`<button type="button" class="oc-del" data-oc-del="${it.id}" aria-label="移除">移除</button>`:''}
      </div>
      <div class="oc-embed-wrap" data-oc-wrap="${it.id}">
        <iframe class="oc-embed" src="${esc(src)}" title="${esc(it.label)}" loading="lazy"
          referrerpolicy="no-referrer" allowfullscreen${sandboxAttr}></iframe>
      </div>
      <p class="oc-embed-hint">${hint}</p>
    </li>`;
  }
  const kind=ocKindLabel(it);
  const href=it.kind==='link'?it.url:'/api/openclass/file/'+it.id;
  const ext=it.kind==='link'?'↗':'↓';
  return `<li class="oc-item" data-oc-item="${it.id}">
    <span class="oc-kind oc-kind-${esc(it.kind)}">${esc(kind)}</span>
    <a class="oc-link" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(it.label)}<span class="oc-ext">${ext}</span></a>
    ${it.kind==='file'&&it.fileSize?`<span class="oc-size">${esc(ocFormatSize(it.fileSize))}</span>`:''}
    ${canManage&&(it.kind==='link'||isHtml||isPdf)?`<button type="button" class="oc-btn" data-oc-embed="${it.id}" data-oc-embed-val="1">直接展示</button>`:''}
    ${canManage?`<button type="button" class="oc-del" data-oc-del="${it.id}" aria-label="移除">移除</button>`:''}
  </li>`;
}
function ocPageHtml(p,canManage){
  const items=(p.items||[]).map(it=>ocItemHtml(it,canManage)).join('');
  const meta=[p.date,p.session,p.subject].filter(Boolean).map(esc).join(' · ');
  return `<article class="oc-card">
    <div class="oc-card-head">
      <div>
        <h3>${esc(p.title)}</h3>
        ${meta?`<p class="oc-meta">${meta}</p>`:''}
        ${p.note?`<p class="oc-note">${esc(p.note)}</p>`:''}
      </div>
      ${canManage?`<div class="oc-card-actions">
        <span class="oc-status ${p.status==='published'?'pub':'draft'}">${p.status==='published'?'已發佈':'草稿'}</span>
        <button type="button" data-oc-edit="${p.id}">編輯</button>
        <button type="button" data-oc-pub="${p.id}" data-oc-status="${p.status==='published'?'draft':'published'}">${p.status==='published'?'改回草稿':'發佈'}</button>
        <button type="button" class="danger" data-oc-delpage="${p.id}">刪除</button>
      </div>`:''}
    </div>
    ${items?`<ul class="oc-items">${items}</ul>`:'<p class="oc-empty">尚未加入任何網址或課件。</p>'}
  </article>`;
}

async function openClassPage(){
  page='openclass';shell();openClassCss();
  const canManage=!!(S.user&&S.user.role==='teacher');
  $('#main').innerHTML=`<div class="fade-in">${heading('OPEN CLASS','公開課資源',
    canManage?'建立公開課頁面，加入網址（可勾選「直接展示網頁」嵌入頁面）或直接上載課件；發佈後學生即可睇到。'
             :'老師為公開課整理嘅網址與課件，嵌入嘅網頁可直接喺頁面睇到，亦可點擊打開或下載。')}
    <section class="panel panel-pad"><p class="small-text">載入中…</p></section></div>`;
  let data;
  try{data=await api('/api/openclass');}
  catch(err){
    $('#main').innerHTML=`<div class="fade-in">${heading('OPEN CLASS','公開課資源','')}
      <div class="empty"><h3>讀取失敗</h3><p>${esc(err.message)}</p></div></div>`;
    return;
  }
  const pages=data.pages||[];
  const manage=data.canManage||canManage;
  $('#main').innerHTML=`<div class="fade-in">${heading('OPEN CLASS','公開課資源',
    manage?'建立公開課頁面，加入網址（可勾選「直接展示網頁」）或直接上載課件；發佈後學生即可睇到。'
          :'老師為公開課整理嘅網址與課件，嵌入嘅網頁可直接喺頁面睇到，亦可點擊打開或下載。',
    manage?'<button type="button" class="primary" id="oc-new">＋ 新增公開課頁面</button>':'')}
    <div class="oc-list" id="oc-list">${pages.length?pages.map(p=>ocPageHtml(p,manage)).join('')
      :`<div class="empty"><h3>${manage?'未有公開課頁面':'暫時未有已發佈的公開課'}</h3>
         <p>${manage?'按右上角「新增公開課頁面」開始整理課件。':'老師發佈公開課資源後，會顯示在這裡。'}</p></div>`}</div>
  </div>`;
  if($('#oc-new'))$('#oc-new').onclick=()=>openClassEdit(null);
  bindOpenClassList();
}

function bindOpenClassList(){
  $$('#oc-list [data-oc-del]').forEach(b=>b.onclick=async()=>{
    const id=Number(b.dataset.ocDel);
    if(!await askConfirm('移除呢個項目？'))return;
    try{const r=await api('/api/openclass',{action:'delete_item',id});toast(r.note||'已移除。');openClassPage();}
    catch(err){toast(err.message);}
  });
  $$('#oc-list [data-oc-edit]').forEach(b=>b.onclick=()=>openClassEdit(Number(b.dataset.ocEdit)));
  $$('#oc-list [data-oc-embed]').forEach(b=>b.onclick=async()=>{
    const id=Number(b.dataset.ocEmbed),embed=b.dataset.ocEmbedVal==='1';
    b.disabled=true;
    try{const r=await api('/api/openclass',{action:'set_embed',id,embed});toast(r.note||'已更新。');openClassPage();}
    catch(err){toast(err.message);b.disabled=false;}
  });
  $$('#oc-list [data-oc-full]').forEach(b=>b.onclick=()=>{
    const wrap=document.querySelector(`[data-oc-wrap="${b.dataset.ocFull}"]`);
    if(!wrap)return;
    const fn=wrap.requestFullscreen||wrap.webkitRequestFullscreen;
    if(fn){try{fn.call(wrap);}catch(err){toast('無法進入全螢幕。');}}
    else toast('此瀏覽器唔支援全螢幕。');
  });
  $$('#oc-list [data-oc-pub]').forEach(b=>b.onclick=async()=>{
    const id=Number(b.dataset.ocPub),status=b.dataset.ocStatus;
    try{const r=await api('/api/openclass',{action:'publish_page',id,status});toast(r.note||'已更新。');openClassPage();}
    catch(err){toast(err.message);}
  });
  $$('#oc-list [data-oc-delpage]').forEach(b=>b.onclick=async()=>{
    const id=Number(b.dataset.ocDelpage);
    if(!await askConfirm('刪除整個公開課頁面？頁面內嘅網址與課件會一併移除。'))return;
    try{const r=await api('/api/openclass',{action:'delete_page',id});toast(r.note||'已刪除。');openClassPage();}
    catch(err){toast(err.message);}
  });
}

async function openClassEdit(pageId){
  let data=await api('/api/openclass');
  let p=(data.pages||[]).find(x=>x.id===pageId)||null;
  const isNew=!p;
  modal(`<div class="oc-editor" id="oc-editor">
    <p class="eyebrow">OPEN CLASS</p><h2>${isNew?'新增公開課頁面':'編輯公開課頁面'}</h2>
    <div class="oc-form">
      <label>標題<input id="oc-title" maxlength="120" placeholder="例如：二次方程公開課" value="${p?esc(p.title):''}"></label>
      <div class="oc-form-row">
        <label>日期<input id="oc-date" type="date" value="${p?esc(p.date):''}"></label>
        <label>節次<input id="oc-session" maxlength="40" placeholder="例如：第3節" value="${p?esc(p.session):''}"></label>
        <label>科目<input id="oc-subject" maxlength="40" placeholder="例如：數學" value="${p?esc(p.subject):''}"></label>
      </div>
      <label>備註<input id="oc-note" maxlength="400" placeholder="選填，例如：公開課流程說明" value="${p?esc(p.note):''}"></label>
    </div>
    <div class="oc-add">
      <h3>加入網址</h3>
      <div class="oc-form-row">
        <input id="oc-link-label" maxlength="120" placeholder="名稱（例如 GeoGebra 互動）">
        <input id="oc-link-url" maxlength="2000" placeholder="https://…">
        <label class="oc-check" title="勾選後會用 iframe 直接顯示喺公開課頁面"><input type="checkbox" id="oc-link-embed"> 直接展示網頁</label>
        <button type="button" id="oc-add-link">加入網址</button>
      </div>
      <h3>上載課件</h3>
      <div class="oc-form-row">
        <input id="oc-file-label" maxlength="120" placeholder="名稱（選填，預設用檔名）">
        <input id="oc-file" type="file" accept=".pdf,.ppt,.pptx,.pps,.ppsx,.doc,.docx,.ggb,.ggt,.png,.jpg,.jpeg,.webp,.gif,.zip,.txt,.csv,.xlsx,.xls,.html,.htm">
        <button type="button" id="oc-add-file">上載</button>
      </div>
      <p class="field-hint" id="oc-hint">支援 PDF、PowerPoint、Word、GeoGebra、圖片、HTML 網頁（.html／.htm）、壓縮檔、文字檔；單檔上限 40 MB。HTML 與 PDF 檔上載後會自動直接展示喺頁面；加入網址時勾選「直接展示網頁」亦會將網址嵌入頁面（例如 GeoGebra、Desmos、YouTube、Google 簡報）；如網站唔允許嵌入，仍可按連結在新視窗開啟。</p>
    </div>
    <div class="oc-editor-actions"><button type="button" id="oc-save" class="primary">${isNew?'建立頁面':'儲存頁面'}</button>
      <button type="button" class="secondary" id="oc-close">關閉</button></div>
  </div>`);
  const closeBtn=$('#oc-close');if(closeBtn)closeBtn.onclick=()=>{closeModal();openClassPage();};
  const saveBtn=$('#oc-save');
  saveBtn.onclick=async()=>{
    const title=($('#oc-title').value||'').trim();
    if(!title)return toast('請填寫標題。');
    const payload={title,date:$('#oc-date').value||'',session:($('#oc-session').value||'').trim(),
      subject:($('#oc-subject').value||'').trim(),note:($('#oc-note').value||'').trim()};
    saveBtn.disabled=true;
    try{
      let r;
      if(isNew){r=await api('/api/openclass',Object.assign({action:'create_page'},payload));}
      else{r=await api('/api/openclass',Object.assign({action:'update_page',id:p.id},payload));}
      p=r.page;toast(r.note||'已儲存。');closeModal();openClassPage();
    }catch(err){toast(err.message);}finally{saveBtn.disabled=false;}
  };
  // 加入網址
  $('#oc-add-link').onclick=async()=>{
    const b=$('#oc-add-link');const label=($('#oc-link-label').value||'').trim();
    const url=($('#oc-link-url').value||'').trim();
    if(!label)return toast('請填寫名稱。');
    if(!url)return toast('請填寫網址。');
    if(!p){return toast('請先建立頁面，再加入網址。');}
    b.disabled=true;
    try{
      const embed=!!($('#oc-link-embed')&&$('#oc-link-embed').checked);
      const r=await api('/api/openclass',{action:'add_link',pageId:p.id,label,url,embed});
      p.items=r.items||p.items;toast(r.note||'已加入網址。');
      $('#oc-link-label').value='';$('#oc-link-url').value='';
      if($('#oc-link-embed'))$('#oc-link-embed').checked=false;
      // 重新繪製清單（保留表單內容）
      const list=$('#oc-list');if(list)list.innerHTML=(await api('/api/openclass')).pages.map(x=>ocPageHtml(x,true)).join('');
      bindOpenClassList();
    }catch(err){toast(err.message);}finally{b.disabled=false;}
  };
  // 上載課件
  $('#oc-add-file').onclick=async()=>{
    const b=$('#oc-add-file');const inp=$('#oc-file');
    const f=inp.files&&inp.files[0];
    if(!f)return toast('請選擇檔案。');
    if(!p)return toast('請先建立頁面，再上載課件。');
    b.disabled=true;b.textContent='上載中…';
    try{
      const dataUrl=await new Promise((resolve,reject)=>{
        const fr=new FileReader();
        fr.onload=()=>resolve(fr.result);fr.onerror=()=>reject(new Error('讀取檔案失敗。'));
        fr.readAsDataURL(f);
      });
      const label=($('#oc-file-label').value||'').trim()||f.name;
      const r=await api('/api/openclass',{action:'add_file',pageId:p.id,label,filename:f.name,file:dataUrl});
      p.items=r.items||p.items;toast(r.note||'已上載。');
      inp.value='';$('#oc-file-label').value='';
      const list=$('#oc-list');if(list)list.innerHTML=(await api('/api/openclass')).pages.map(x=>ocPageHtml(x,true)).join('');
      bindOpenClassList();
    }catch(err){toast(err.message);}finally{b.disabled=false;b.textContent='上載';}
  };
}
