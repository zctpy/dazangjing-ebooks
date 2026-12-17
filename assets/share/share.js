/* One Mind Lab · Share V1.0. No account access or auto-posting. */
(() => {
 'use strict';
 const configNode=document.getElementById('oml-share-config');
 if(!configNode)return;
 let cfg;try{cfg=JSON.parse(configNode.textContent)}catch{return}
 const $=(q,from=document)=>from.querySelector(q);
 const el=(tag,props={},text='')=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(props))n.setAttribute(k,v);if(text)n.textContent=text;return n};
 const btn=(title,fn)=>{const b=el('button',{type:'button'},title);if(fn)b.addEventListener('click',fn);return b};
 const local=file=>new URL(file,document.baseURI).href;
 const make=(tag,text,props)=>el(tag,props,text);
 const lang=()=>document.documentElement.lang==='en'||$('#lang select')?.selectedIndex===2||($('select#lang')?.selectedIndex===2)?'en':'zh';
 const speech=(l,u)=>l==='en'?cfg.promoEn:cfg.promoZh;
 const line=(l,u)=>speech(l,u)+'\n'+u;
 const intent=(u,l)=>'https://x.com/intent/tweet?'+new URLSearchParams({text:speech(l,u),url:u});
 let dlg, op, objectURL, version=0, status, copyfield, result, historyContext;
 function report(x){status.textContent=x}
 function ctx(){return window.OMLShareContext?.current?.()||window.DiamondShare?.current?.()||{}}
 const linkOf=(s,mode)=>mode==='chapter'?s.chapter?.url||cfg.url:s.kind==='comic'?s.comic?.url||cfg.url:s.kind==='chapter'?s.chapter?.url||cfg.url:cfg.url;
 function download(url,name){const a=el('a',{href:url,download:name});document.body.append(a);a.click();a.remove()}
 async function copy(txt,label){
  let ok=false;
  try{if(navigator.clipboard?.writeText){await navigator.clipboard.writeText(txt);ok=true}}catch{}
  if(!ok){copyfield.hidden=false;copyfield.value=txt;copyfield.focus();copyfield.select();try{ok=document.execCommand('copy')}catch{}}
  if(ok)report(label);else report('已选中文本，请长按或按 Ctrl/Cmd+C 复制。 / Copy the selected text manually.');
 }
 async function systemShare(u){
  const l=lang(), payload={title:l==='en'?cfg.titleEn:cfg.titleZh,text:speech(l,u),url:u};
  try{
   if(typeof navigator.share==='function'&&(!navigator.canShare||navigator.canShare(payload))){
    await navigator.share(payload);report('已交给系统分享。 / Opened system share.');return;
   }
  }catch(e){if(e?.name==='AbortError'){report('已取消。 / Canceled.');return}}
  await copy(line(l,u),'系统分享不可用，已复制文案和链接。 / Share unavailable; text and link copied.');
 }
 function cleanPreview(){if(objectURL){URL.revokeObjectURL(objectURL);objectURL=null}}
 function rowsFor(s){
  const p=s.chapter?.paragraphs||[];
  if(p.length)return p;
  if(window.DiamondShare?.chapter&&cfg.book)return window.DiamondShare.chapter(1).paragraphs;
  return cfg.quotes||[];
 }
 function cardPanel(s,parent){
  const rs=rowsFor(s);if(!rs.length||!window.OMLCard)return;
  const wrap=el('section',{class:'oml-card-tool'}), h=make('h3','智慧卡片 / Wisdom card');
  const choice=el('select',{'aria-label':'经文段落 / Passage'}), ratio=el('select',{'aria-label':'图片比例 / Aspect ratio'}), art=el('select',{'aria-label':'配图 / Artwork'});
  const initial=rs.findIndex(q=>q.number===s.paragraph?.number);
  for(const [i,p] of rs.entries())choice.append(make('option','§ '+(p.number??i+1)+' · '+(p.zh||p.en||'').slice(0,36),{value:i}));
  choice.selectedIndex=Math.max(0,initial);
  for(const [v,t] of [['16:9','16:9 横版'],['1:1','1:1 方形'],['9:16','9:16 竖版']])ratio.append(make('option',t,{value:v}));
  ratio.value='1:1';
  for(const [v,t] of [['none','素雅背景 / Plain'],['comic','本分漫画 / Chapter comic'],['cover','书封 / Cover']])art.append(make('option',t,{value:v}));
  art.options[1].disabled=!s.comic?.src&&!window.DiamondShare?.image;art.value=s.kind==='comic'?'comic':'none';
  const qr=el('input',{type:'checkbox'}), qrLabel=el('label',{class:'oml-qr'});
  qrLabel.append(qr,document.createTextNode('加上章节二维码 / Include QR'));
  qrLabel.hidden=!window.OMLQR||!cfg.book;
  const row=el('div',{class:'oml-fields'});row.append(choice,ratio,art);
  const create=btn('生成卡片 / Generate',async()=>{
   const p=rs[Number(choice.value)];if(!p)return;
   const thisVersion=++version;create.disabled=true;report('正在生成图片… / Creating image…');
   try{
    const n=p.chapter??s.chapter?.number;
    const chapter=n?window.DiamondShare?.chapter?.(n):s.chapter;
    const image=art.value==='comic'?(window.DiamondShare?.image?.(n)?.src||s.comic?.src):art.value==='cover'?(s.book?.cover?.src||local(cfg.cover)):null;
    const u=chapter?.url||p.url||cfg.url;
    const qrImage=qr.checked?window.OMLQR?.(n||0):null;
    const png=await window.OMLCard({zh:p.zh,en:p.en,title:cfg.titleZh,chapter:n?'第 '+String(n).padStart(2,'0')+' 分 · § '+p.number:'',url:u,image,ratio:ratio.value,qrImage});
    if(thisVersion!==version||!dlg.open)return;
    cleanPreview();objectURL=URL.createObjectURL(png);
    const img=el('img',{src:objectURL,alt:'生成的中英智慧卡片 / Generated wisdom card'});
    const save=make('a','保存 PNG / Download PNG',{href:objectURL,download:cfg.fileKey+'-wisdom-'+String(n||0).padStart(2,'0')+'-'+ratio.value.replace(':','x')+'.png'});
    result.replaceChildren(img,save);report('卡片已生成，可以保存。 / Card ready.');
   }catch{if(thisVersion===version)report('图片未能生成，请换一个段落或背景重试。 / Could not create the image.')}finally{create.disabled=false}
  });
  result=el('div',{class:'oml-result'});
  wrap.append(h,row,qrLabel,create,result);parent.append(wrap);
 }
 function open(event){
  op=event?.currentTarget;
  if(dlg?.open)return;
  historyContext=ctx();const s=historyContext,u=linkOf(s),l=lang();
  dlg=el('dialog',{class:'oml-share-dialog','aria-labelledby':'oml-share-title'});
  const header=el('div',{class:'oml-share-heading'}), close=btn('关闭 / Close',()=>dlg.close());close.setAttribute('aria-label','关闭分享 / Close share');
  header.append(make('h2','分享 / Share',{id:'oml-share-title'}),close);
  const context=make('p',s.kind==='comic'&&s.chapter?'漫画 · '+s.chapter.title:s.kind==='chapter'&&s.chapter?s.chapter.title:cfg.titleZh,{class:'oml-context'});
  const actions=el('div',{class:'oml-actions'});
  const x=make('a','分享到 X',{href:intent(u,l),target:'_blank',rel:'noopener noreferrer','data-oml-x':''});
  actions.append(x,btn('系统分享 / System share',()=>systemShare(u)),btn('复制网址 / Copy URL',()=>copy(u,'已复制网址。 / Link copied.')),btn('复制中文分享文案',()=>copy(line('zh',u),'中文文案已复制。')),btn('复制英文分享文案',()=>copy(line('en',u),'English copy ready.')));
  if(cfg.cover)actions.append(btn('保存高清封面 / Cover',()=>download(local(cfg.cover),cfg.fileKey+'-cover.jpg')));
  if(cfg.screenshot)actions.append(btn('保存首页分享截图 / Screenshot',()=>download(local(cfg.screenshot),cfg.fileKey+'-homepage.jpg')));
  if(s.chapter)actions.append(btn('分享当前章节 / Share chapter',()=>systemShare(linkOf(s,'chapter'))));
  if(s.comic?.src&&s.comic.number>0)actions.append(btn('保存当前漫画 / Save comic',()=>download(s.comic.src,cfg.fileKey+'-comic-'+String(s.comic.number).padStart(2,'0')+'.'+(/^data:image\/webp/i.test(s.comic.src)?'webp':/^data:image\/png/i.test(s.comic.src)?'png':'avif'))));
  status=el('p',{class:'oml-share-status',role:'status','aria-live':'polite'});
  copyfield=el('textarea',{'aria-label':'手动复制 / Copy manually',readonly:''});copyfield.hidden=true;
  dlg.append(header,context,actions,status,copyfield);cardPanel(s,dlg);
  dlg.addEventListener('close',()=>{version++;cleanPreview();dlg.remove();dlg=null;if(op?.isConnected)op.focus({preventScroll:true})},{once:true});
  // The reader fullscreen root contains the native top-layer dialog.
  (document.fullscreenElement&&!document.fullscreenElement.contains(document.body)?document.fullscreenElement:document.body).append(dlg);
  dlg.addEventListener('keydown',e=>e.stopPropagation());
  if(typeof dlg.showModal==='function')dlg.showModal();else{dlg.setAttribute('open','');close.onclick=()=>{dlg.removeAttribute('open');dlg.dispatchEvent(new Event('close'))}}
 }
 document.querySelectorAll('[data-oml-share]').forEach(b=>{b.hidden=false;b.addEventListener('click',open)});
})();
