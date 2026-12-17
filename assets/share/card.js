/* One Mind Lab · load before share.js. Local Canvas export, no API. */
(() => {
 'use strict';
 const sizes={'16:9':[1600,900],'1:1':[1080,1080],'9:16':[1080,1920]};
 const serif='"Noto Serif CJK SC","Noto Serif SC","Songti SC",STSong,Georgia,serif';
 const sans='"Noto Sans CJK SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif';
 const seg=typeof Intl.Segmenter==='function'?new Intl.Segmenter(undefined,{granularity:'grapheme'}):null;
 const glyph=s=>seg?Array.from(seg.segment(s),o=>o.segment):Array.from(s);
 const clean=s=>String(s??'').trim().slice(0,10000);
 const face=(c,n,bold,book=true)=>{c.font=(bold?'700 ':'400 ')+n+'px '+(book?serif:sans)};
 function wrap(c,s,w){
  let list=[];
  for(const p of s.split(/\r?\n/)){
   let line='';
   for(const token of p.match(/[\p{Script=Latin}\p{M}\d’'\-]+[,.;:!?]*|\s+|[^\s]/gu)||[]){
    if(/^\s+$/u.test(token)){if(line&&!line.endsWith(' '))line+=' ';continue}
    if(c.measureText(line+token).width<=w){line+=token;continue}
    if(line.trim())list.push(line.trimEnd());line='';
    for(const g of glyph(token)){if(line&&c.measureText(line+g).width>w){list.push(line);line=''}line+=g}
   }list.push(line.trimEnd());
  }
  for(let i=1;i<list.length;i++)if(/^[，。；：？！、）》】」』]/u.test(list[i])&&list[i-1]){let prev=glyph(list[i-1]),next=prev.pop()+list[i];if(prev.length&&c.measureText(next).width<=w){list[i-1]=prev.join('');list[i]=next}}
  return list;
 }
 function fit(c,s,w){if(c.measureText(s).width<=w)return s;let a=glyph(s);while(a.length&&c.measureText(a.join('')+'…').width>w)a.pop();return a.join('')+'…'}
 async function load(src){
  if(!src)return null;
  if(src instanceof HTMLCanvasElement||src instanceof HTMLImageElement)return src;
  const href=new URL(src,document.baseURI);if(!['file:','http:','https:','blob:','data:'].includes(href.protocol)||href.protocol==='data:'&&!href.href.startsWith('data:image/'))return null;
  const i=new Image();if(/^https?:$/.test(href.protocol)&&href.origin!==location.origin)i.crossOrigin='anonymous';
  return new Promise(resolve=>{const done=v=>{clearTimeout(timer);i.onload=i.onerror=null;resolve(v)};const timer=setTimeout(()=>done(null),4500);i.onload=()=>done(i);i.onerror=()=>done(null);i.src=href.href});
 }
 function contain(c,i,x,y,w,h){
  if(!i)return false;const iw=i.naturalWidth||i.width,ih=i.naturalHeight||i.height;if(!iw||!ih)return false;
  const scratch=document.createElement('canvas');scratch.width=scratch.height=1;
  try{let a=scratch.getContext('2d');a.drawImage(i,0,0,1,1);a.getImageData(0,0,1,1)}catch{return false}
  const k=Math.min(w/iw,h/ih);c.drawImage(i,x+(w-iw*k)/2,y+(h-ih*k)/2,iw*k,ih*k);return true;
 }
 window.OMLCard=async ({zh,en,title,chapter,url,image,ratio='1:1',qrImage}={})=>{
  zh=clean(zh);en=clean(en).replace(/\s+([,.;:!?])/g,'$1');if(!zh&&!en)throw Error('No passage selected');
  const [W,H]=sizes[ratio]||sizes['1:1'],wide=W>H,tall=H>W, m=Math.round(W*(wide?.062:.085));
  const [art,qr]=await Promise.all([load(image),load(qrImage)]);
  if(document.fonts?.ready)await document.fonts.ready;
  const off=document.createElement('canvas');off.width=W;off.height=H;const c=off.getContext('2d');
  const g=c.createLinearGradient(0,0,W,H);g.addColorStop(0,'#fff9e9');g.addColorStop(1,'#efe4c9');c.fillStyle=g;c.fillRect(0,0,W,H);
  c.textBaseline='top';c.lineWidth=2;c.strokeStyle='#c2ad85';c.strokeRect(m*.46,m*.46,W-m*.92,H-m*.92);
  const h=Math.round(H*(tall?.046:.087)), tag=Math.round(W*(wide?.015:.020)),ts=Math.round(W*(wide?.03:.047));
  face(c,tag,true,false);c.fillStyle='#80612d';c.fillText('ONE MIND LAB  /  一念共学',m,h);
  face(c,ts,true);c.fillStyle='#20362d';c.fillText(fit(c,clean(title)||'一念共学',W-2*m),m,h+tag*1.65);
  face(c,tag,false,false);c.fillStyle='#446050';c.fillText(fit(c,clean(chapter),W-2*m),m,h+tag*2+ts);
  const foot=H-Math.round(H*(tall?.095:.14));
  let top=h+tag*3.25+ts,bottom=foot-33,width=W-m*2-22,x=m+22;
  if(art){c.imageSmoothingQuality='high';if(wide){const a=Math.round((W-2*m)*.38);if(contain(c,art,W-m-a,top,a,bottom-top))width-=a+Math.round(W*.035)}else{const ah=Math.round(H*(tall?.30:.23));if(contain(c,art,m,top,W-2*m,ah))top+=ah+Math.round(H*.022)}}
  let px=Math.round(W*(wide?.038:.053)),layout=[],used=0;
  for(;px>=16;px--){
   layout=[];
   if(zh){face(c,px,true);layout.push({ls:wrap(c,zh,width),px,b:true,lh:Math.ceil(px*1.48)})}
   if(en){let n=Math.max(15,Math.round(px*(zh?.76:1)));face(c,n,false);layout.push({ls:wrap(c,en,width),px:n,b:false,lh:Math.ceil(n*1.43)})}
   used=layout.reduce((n,a)=>n+a.lh*a.ls.length,0)+(layout.length>1?Math.round(px*.45):0);
   if(used<=bottom-top)break;
  }
  c.fillStyle='#957444';c.fillRect(m,top+5,3,76);
  let y=top;
  const gap=layout.length>1?Math.round(Math.max(16,px)*.45):0;
  for(const [j,o] of layout.entries()){
   const spare=layout.slice(j+1).reduce((n,k)=>n+k.lh+gap,0),num=Math.max(0,Math.floor((bottom-y-spare)/o.lh));
   face(c,o.px,o.b);c.fillStyle=o.b?'#20362d':'#416052';
   o.ls.slice(0,num).forEach((s,i)=>{if(i===num-1&&o.ls.length>num)s=fit(c,s+' …',width);c.fillText(s,x,y);y+=o.lh});y+=gap;
  }
  c.beginPath();c.moveTo(m,foot-13);c.lineTo(W-m,foot-13);c.stroke();
  let address='One Mind Lab';try{const u=new URL(url);if(u.protocol==='https:')address=u.host+u.pathname+u.hash}catch{}
  const qsz=Math.round(Math.min(102,(H-foot)*.83));c.imageSmoothingEnabled=false;const hasQr=contain(c,qr,W-m-qsz,foot-2,qsz,qsz);
  face(c,tag,false,false);c.fillStyle='#375446';
  const footerWidth=W-2*m-(hasQr?qsz+17:0);
  const addr=wrap(c,address,footerWidth);for(let i=0;i<Math.min(2,addr.length);i++)c.fillText(fit(c,addr[i]+(i===1&&addr.length>2?'…':''),footerWidth),m,foot+7+i*tag*1.35);
  return new Promise((res,rej)=>off.toBlob(x=>x?res(x):rej(Error('PNG encode failed')),'image/png'));
 };
})();
