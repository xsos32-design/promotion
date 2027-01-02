/* r379 一鍵複製圖片（使用者 12/2「可以一鍵複製圖片，內容是上下月差異／新增等符合按鈕」）
   酒類比較卡、巧克力比較卡：
   ・折扣、滿額贈區各一個「複製圖片」：一按就把「目前按鈕篩出來的內容」（全部／本月新增／新增＋異動，再加搜尋）畫成一張圖放進剪貼簿，到 LINE 直接貼上。
     選「新增＋異動」時，圖上每組附上「上個月是什麼」，最後附「上個月有、這個月取消」。
   ・折扣區加同樣三個篩選按鈕（依品項的「新／改」標籤）。
   ・每一組標題旁「複製」：只複製那一組（含商品圖）。
   不能直接複製的瀏覽器會改成跳出圖片，長按拷貝或下載。圖是讀畫面上的文字畫的，換月不用改。 */
(function(){
'use strict';
if(window.PSHARE) return;
var INK='#18181B',INK2='#52525B',INK3='#A1A1AA',LINE='#E4E4E7',SURF2='#F4F4F5',ACC='#B45309',NEW='#16A34A',CHG='#EA580C',RED='#DC2626';
var FS='"Noto Sans TC","PingFang TC","Microsoft JhengHei",sans-serif',FSER='"Noto Serif TC","Songti TC",serif',FMONO='"IBM Plex Mono",ui-monospace,monospace';
var W=720,P=30,SC=2,PAGEH=1650,MAXPX=16000000;/* r379b：寬 720×2 倍＝1440px，字相對變大；太長自動分頁（每頁約 1440×3300），LINE 才不會壓糊 */
var FOOT='實際折抵與贈品以 POS 與現場公告為準・小韋整理・僅供內部同仁參考，請勿外流';
function rr(x,c,y,w,h,r){x.beginPath();x.moveTo(c+r,y);x.arcTo(c+w,y,c+w,y+h,r);x.arcTo(c+w,y+h,c,y+h,r);x.arcTo(c,y+h,c,y,r);x.arcTo(c,y,c+w,y,r);x.closePath();}
function wrap(x,t,maxW){var out=[],line='',tk=[];(String(t||'').match(/（擇一）|[A-Za-z0-9.'’&\-\/]+|\$[\d,]+|[\s\S]/g)||[]).forEach(function(k){while(k.length>4&&x.measureText(k).width>maxW){var n=k.length-1;while(n>2&&x.measureText(k.slice(0,n)).width>maxW)n--;tk.push(k.slice(0,n));k=k.slice(n);}tk.push(k);});
 for(var i=0;i<tk.length;i++){var ch=tk[i],test=line+ch;if(x.measureText(test).width>maxW&&line&&!/^[）)」』、，。；：／]$/.test(ch)){out.push(line.replace(/\s+$/,''));line=ch.trim()?ch:'';}else line=test;}
 if(line)out.push(line);return out;}
function today(){var d=new Date();return d.getFullYear()+'/'+(d.getMonth()+1)+'/'+d.getDate();}
function txt(el){return el?el.textContent.replace(/\s+/g,' ').replace(/↗/g,'').trim():'';}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function load(u){return new Promise(function(res){if(!u){res(null);return;}var im=new Image();im.onload=function(){res(im);};im.onerror=function(){res(null);};im.src=u;setTimeout(function(){res(null);},8000);});}
function fontsReady(){return (document.fonts&&document.fonts.ready)?document.fonts.ready:Promise.resolve();}
/* ---------- 畫圖：先空跑量高度，再依高度決定解析度（iPhone 畫布上限約 1,600 萬像素） ---------- */
function paint(x,spec){
 x.textBaseline='alphabetic';var y=P,gw=W-P*2;
 x.fillStyle=INK3;x.font='500 18px '+FMONO;x.fillText(spec.kicker||'',P,y+18);y+=30;
 x.font='700 38px '+FSER;x.fillStyle=INK;wrap(x,spec.title,gw).forEach(function(L){x.fillText(L,P,y+40);y+=52;});
 if(spec.chips&&spec.chips.length){var cx=P;y+=6;spec.chips.forEach(function(c){x.font='600 21px '+FS;var w=Math.min(gw,x.measureText(c[0]).width+30);if(cx+w>P+gw){cx=P;y+=46;}
   rr(x,cx,y,w,38,19);x.fillStyle=c[2]||'#fff';x.fill();x.strokeStyle=c[1]||INK2;x.lineWidth=1.6;x.stroke();x.fillStyle=c[1]||INK2;x.fillText(c[0],cx+15,y+27);cx+=w+10;});y+=52;}
 if(spec.sub){x.font='400 23px '+FS;x.fillStyle=INK2;wrap(x,spec.sub,gw).forEach(function(L){x.fillText(L,P,y+26);y+=34;});y+=6;}
 (spec.blocks||[]).forEach(function(b){if(b.top){y=paintC(x,spec,b,y);return;}
  if(b.gh){y+=18;x.font='700 29px '+FS;var gl=wrap(x,b.gh,gw-22);x.fillStyle=b.ghc||ACC;x.fillRect(P,y+4,6,gl.length*39-6);x.fillStyle=INK;gl.forEach(function(L,k){x.fillText(L,P+20,y+31+k*39);});y+=gl.length*39+6;
   if(b.ghs){x.font='400 21px '+FS;x.fillStyle=INK2;wrap(x,b.ghs,gw-22).forEach(function(L){x.fillText(L,P+20,y+24);y+=30;});}y+=2;}
  if(b.h){y+=8;x.fillStyle=INK3;x.font='600 21px '+FS;wrap(x,b.h,gw).forEach(function(L){x.fillText(L,P,y+22);y+=30;});y+=2;}
  if(b.note){y+=6;x.font='500 22px '+FS;var nl=wrap(x,b.note,gw-40),nh=nl.length*32+16;rr(x,P,y,gw,nh,10);x.fillStyle=b.nbg||'#FFF7ED';x.fill();
   x.fillStyle=b.nc||CHG;nl.forEach(function(L,k){x.fillText(L,P+20,y+31+k*32);});y+=nh+8;}
  if(b.rows&&b.rows.length){
   var aw=0;x.font='700 25px '+FS;b.rows.forEach(function(r){if(r.a)aw=Math.max(aw,Math.min(210,x.measureText(r.a).width));});
   var th=b.rows.some(function(r){return r.im;})?84:0;var bx=(aw?P+28+aw+22:P+28)+th,bw=P+gw-22-bx;
   var lay=b.rows.map(function(r){x.font=(b.bold===false?'400 ':'600 ')+'25px '+FS;var bl=wrap(x,r.b,bw-(r.tags?r.tags.length*62:0));x.font='400 21px '+FS;var cl=r.c?wrap(x,r.c,bw):[];
     x.font='700 25px '+FS;var al=r.a?wrap(x,r.a,aw+2):[];return {al:al,bl:bl,cl:cl,h:Math.max(Math.max(al.length,bl.length,1)*36+(cl.length?cl.length*30+4:0)+22,th?92:0)};});
   var H=lay.reduce(function(s,l){return s+l.h;},0)+12;
   y+=4;rr(x,P,y,gw,H,16);x.fillStyle='#fff';x.fill();x.strokeStyle=LINE;x.lineWidth=1.5;x.stroke();
   var yy=y+6;
   b.rows.forEach(function(r,i){var l=lay[i];
    if(i){x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(P+18,yy+.5);x.lineTo(P+gw-18,yy+.5);x.stroke();}
    if(th){var ix=bx-th-2,iy=yy+(l.h-72)/2;rr(x,ix,iy,72,72,10);x.fillStyle='#FAFAF9';x.fill();x.strokeStyle=LINE;x.lineWidth=1;x.stroke();if(r.im){var im=r.im,sc0=Math.min(64/im.width,64/im.height);x.drawImage(im,ix+(72-im.width*sc0)/2,iy+(72-im.height*sc0)/2,im.width*sc0,im.height*sc0);}}
    x.font='700 25px '+FS;x.fillStyle=r.ac||ACC;l.al.forEach(function(L,k){x.fillText(L,P+28,yy+38+k*36);});
    x.font=(b.bold===false?'400 ':'600 ')+'25px '+FS;x.fillStyle=INK;var lastW=0;l.bl.forEach(function(L,k){x.fillText(L,bx,yy+38+k*36);lastW=x.measureText(L).width;});
    if(r.tags){var tx=bx+lastW+10,ty=yy+38+(Math.max(l.bl.length,1)-1)*36;r.tags.forEach(function(t){x.font='700 18px '+FS;var tw=x.measureText(t[0]).width+16;
      rr(x,tx,ty-21,tw,28,6);x.fillStyle=t[1];x.fill();x.fillStyle='#fff';x.fillText(t[0],tx+8,ty-1);tx+=tw+6;});}
    if(l.cl.length){x.font='400 21px '+FS;x.fillStyle=r.cc||INK2;var cy=yy+38+Math.max(l.al.length,l.bl.length,1)*36-6;l.cl.forEach(function(L,k){x.fillText(L,bx,cy+k*30);});}
    yy+=l.h;});
   y+=H+6;}
  if(b.list&&b.list.length){y+=4;x.font='500 22px '+FS;var hasI=b.list.some(function(t){return t&&t.im;}),cx=P,lh=hasI?64:40;b.list.forEach(function(t0){var t=typeof t0==='string'?t0:t0.t,im=t0&&t0.im,iw=hasI?60:0;
    var w=Math.min(gw,x.measureText(t).width+28+iw);if(cx+w>P+gw){cx=P;y+=lh+8;}
    rr(x,cx,y,w,lh,10);x.fillStyle=SURF2;x.fill();if(im){var sc1=Math.min(52/im.width,52/im.height);x.drawImage(im,cx+6+(52-im.width*sc1)/2,y+6+(52-im.height*sc1)/2,im.width*sc1,im.height*sc1);}
    x.fillStyle=INK;var s=t;while(x.measureText(s).width>w-28-iw&&s.length>2)s=s.slice(0,-2)+'…';x.fillText(s,cx+14+iw,y+lh/2+8);cx+=w+8;});y+=lh+10;}
  if(b.imgs&&b.imgs.length){y+=6;var n=b.imgs.length>=4?4:b.imgs.length,cw=(gw-(n-1)*14)/n,bh=Math.round(cw*1.05);
   for(var i=0;i<b.imgs.length;i+=n){var row=b.imgs.slice(i,i+n),capH=0;x.font='500 18px '+FS;row.forEach(function(it){capH=Math.max(capH,Math.min(2,wrap(x,it.cap,cw-12).length));});
    row.forEach(function(it,k){var ix=P+k*(cw+14);rr(x,ix,y,cw,bh,14);x.fillStyle='#FAFAF9';x.fill();x.strokeStyle=LINE;x.lineWidth=1;x.stroke();
     var im=it.im,s=Math.min((cw-24)/im.width,(bh-24)/im.height),iw=im.width*s,ih=im.height*s;x.drawImage(im,ix+(cw-iw)/2,y+(bh-ih)/2,iw,ih);
     x.font='500 18px '+FS;x.fillStyle=INK2;wrap(x,it.cap,cw-12).slice(0,2).forEach(function(L,j){x.fillText(L,ix+6,y+bh+24+j*24);});});
    y+=bh+capH*24+22;}}
 });
 y+=16;x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(P,y+.5);x.lineTo(P+gw,y+.5);x.stroke();y+=8;
 x.fillStyle=INK3;x.font='400 19px '+FS;wrap(x,FOOT+'・製作 '+today(),gw).forEach(function(L){x.fillText(L,P,y+24);y+=28;});return y+P-10;}
function measure(spec){var d=document.createElement('canvas');d.width=W;d.height=10;return Math.ceil(paint(d.getContext('2d'),spec));}
function render1(spec){var h=measure(spec);var sc=Math.min(SC,Math.sqrt(MAXPX/(W*h)));var cv=document.createElement('canvas');cv.width=Math.floor(W*sc);cv.height=Math.floor(h*sc);
 var x=cv.getContext('2d');x.scale(sc,sc);x.fillStyle='#fff';x.fillRect(0,0,W,h);paint(x,spec);return cv;}
/* r488 精簡版：整頁很多組時用。滿額贈一個門檻一行（「或」接在同一行、拿掉適用商品清單）；折扣改兩欄小圖。每張高度平均分配 */
var CPH=2400;
function split(spec,groups,ph){var pages=[],pg=[];groups.forEach(function(g){var test=pg.concat(g);if(pg.length&&measure(Object.assign({},spec,{blocks:test}))>ph){pages.push(pg);pg=g.slice();}else pg=test;});if(pg.length)pages.push(pg);return pages;}
function compact(spec,groups){var B=[],aw=0,cv=document.createElement('canvas').getContext('2d');cv.font='700 23px '+FS;
 groups.forEach(function(g){var h=g[0]||{},m=/（((?:本月新增|和上月不同|、)+)）$/.exec(h.gh||''),t=(h.gh||'').replace(m?m[0]:'\u0000',''),tags=m?m[1].split('、').map(function(x){return x==='本月新增'?['新',NEW]:['改',CHG];}):[];
  if(!h.gh){g.forEach(function(b){B.push(b);});return;}
  var rb=g.filter(function(b){return b.rows;})[0],isG=rb&&(rb.bold!==false);
  if(rb&&!isG){/* 折扣：兩欄 */var R=rb.rows;for(var i=0;i<R.length;i+=2)B.push({top:1,ch:i?'':t,chs:i?'':h.ghs,chc:h.ghc,ctags:i?[]:tags,ct:t,cc:h.ghc,pair:R.slice(i,i+2)});return;}
  var L=[],ns=[];if(rb){rb.rows.forEach(function(r){var a=(r.a||'').replace(/（擇一）/,''),one=/擇一/.test(r.a||''),p=L[L.length-1],nt=r.c||'';if(nt&&ns.indexOf(nt)<0)ns.push(nt);
    if(p&&(/^(或|再)/.test(a)||!a)){if(p.tags){p.b+='［'+p.tags[0][0]+'］';p.tags=null;}p.b+=(a==='或'?'／':(a?'，'+a+' ':'、'))+r.b+(r.tags?'［'+r.tags[0][0]+'］':'');}else{p={a:a,b:r.b,one:0,tags:null};L.push(p);}
    if(one)p.one=1;if(r.tags&&!p.k)p.tags=r.tags;p.k=(p.k||0)+1;p.nt=(p.nt||[]);if(nt)p.nt.push([r.b,nt]);cv.font='700 23px '+FS;if(p.a)aw=Math.max(aw,cv.measureText(p.a).width);});}
  L.forEach(function(p){if(p.one&&/／|或/.test(p.b))p.b+='（擇一）';});
  var foot='';if(ns.length===1)foot=ns[0];else if(ns.length)foot=L.map(function(p){return (p.nt||[]).map(function(x){return x[0]+'：'+x[1];}).join('；');}).filter(Boolean).join('；');
  var old='';g.forEach(function(b){if(b.note&&!/^適用商品/.test(b.note)&&!/無此活動/.test(b.note))old=b.note.replace(/(送\s*\d+(?:\([^)]*\))?)\s*GWP\s+/g,'$1 ').replace(/NT\s+(?=\d)/g,'').replace(/—\s*GWP\s+/g,'— ');});
  var ex=[];if(!rb)g.slice(1).forEach(function(b){if(b.list&&b.list.length)ex.push((b.h?b.h+'：':'')+b.list.map(function(x){return (typeof x==='string'?x:x.t).replace(/(送\s*\d+)\s*GWP[\s-]+/g,'$1 ').replace(/NT\s+(?=\d)/g,'').replace(/^—\s*GWP\s+/,'');}).join('、'));});
  if(isG){t=t.replace(/(YO|'s)(?=\d)/g,'$1 ').replace(/LTube$/,'L Tube');var w0=t.split(' ')[0];t=t.replace(/(\d(?:\.\d+)?L|全系列) (?!的)(?=[A-Za-z\u4e00-\u9fff][^\/]*(?:\dL|全系列|$))/g,'$1、');if(w0.length>2)t=w0+t.slice(w0.length).replace(new RegExp(' '+w0.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?= )','g'),'、'+w0);}
  var nb={top:1,cl:h.cl||'',ch:t,chs:rb?h.ghs:'',chc:h.ghc,ctags:tags,cr:L,foot:foot,old:old,ex:ex,ims:[]};if(isG)g.forEach(function(b){(b.ims||(/^適用商品/.test(b.h||'')?b.list:null)||[]).forEach(function(q){if(q&&q.im&&nb.ims.length<3)nb.ims.push(q.im);});});nb.sm=isG&&L.length===1&&L[0].a&&!old&&!ex.length&&!nb.chs&&t.length<=36&&L[0].b.length<=30&&foot.length<=60;
  var pb=B[B.length-1];if(nb.sm&&pb&&pb.sm&&!pb.duo&&pb.cl===nb.cl)B[B.length-1]={top:1,cl:nb.cl,duo:[pb,nb]};else B.push(nb);});
 return Object.assign({},spec,{blocks:B,cp:1,caw:Math.min(206,aw)});}
function pic(x,im,cx,y,z){rr(x,cx,y,z,z,9);x.fillStyle='#FAFAF9';x.fill();var k=Math.min((z-4)/im.width,(z-4)/im.height);x.drawImage(im,cx+(z-im.width*k)/2,y+(z-im.height*k)/2,im.width*k,im.height*k);}
function duo(x,b,cx0,y,w0){var o=b.ims&&b.ims.length?68:0,h=duo0(x,b,cx0+o,y,w0-o);if(o){pic(x,b.ims[0],cx0,y+13,60);h=Math.max(h,76);}return h;}
function duo0(x,b,cx,y,w){x.font='700 22px '+FS;var y0=y;y+=11;var gl=wrap(x,b.ch,w-14-(b.ctags.length?38:0)),lw=0;x.fillStyle=b.chc||ACC;x.fillRect(cx,y+4,5,gl.length*29-4);x.fillStyle=INK;gl.forEach(function(L,k){x.fillText(L,cx+14,y+24+k*29);lw=x.measureText(L).width;});
 b.ctags.forEach(function(t){var tx=cx+14+lw+8,ty=y+24+(gl.length-1)*29;x.font='700 17px '+FS;rr(x,tx,ty-20,32,25,6);x.fillStyle=t[1];x.fill();x.fillStyle='#fff';x.fillText(t[0],tx+7.5,ty-2);});y+=gl.length*29+2;
 var r=b.cr[0];x.font='700 21px '+FS;x.fillStyle=ACC;x.fillText(r.a,cx+14,y+23);var aw=x.measureText(r.a).width+12;x.font='500 21px '+FS;x.fillStyle=INK;if(x.measureText(r.b).width<=w-14-aw){x.fillText(r.b,cx+14+aw,y+23);y+=31;}else{y+=29;wrap(x,r.b,w-14).forEach(function(L){x.fillText(L,cx+14,y+23);y+=29;});y+=2;}
 if(b.foot){x.font='400 17px '+FS;x.fillStyle=INK2;wrap(x,b.foot,w-14).forEach(function(L){x.fillText(L,cx+14,y+17);y+=23;});}return y-y0;}
function paintC(x,spec,b,y){var gw=W-P*2;if(b.duo){var dw=(gw-20)/2;y+=Math.max(duo(x,b.duo[0],P,y,dw),duo(x,b.duo[1],P+dw+20,y,dw))+7;x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(P,y+.5);x.lineTo(P+gw,y+.5);x.stroke();return y;}
 var P0=P,PP=P,y0=y;if(b.ims&&b.ims.length){PP=P+74;gw-=74;}
 if(b.ch){y+=13;x.font='700 25px '+FS;var tw=0;(b.ctags||[]).forEach(function(){tw+=42;});var gl=wrap(x,b.ch,gw-18-tw);x.fillStyle=b.chc||ACC;x.fillRect(PP,y+4,5,gl.length*33-6);x.fillStyle=INK;var lw=0;gl.forEach(function(L,k){x.fillText(L,PP+16,y+26+k*33);lw=x.measureText(L).width;});
  var tx=PP+16+lw+10,ty=y+26+(gl.length-1)*33;(b.ctags||[]).forEach(function(t){x.font='700 18px '+FS;rr(x,tx,ty-21,34,27,6);x.fillStyle=t[1];x.fill();x.fillStyle='#fff';x.fillText(t[0],tx+8,ty-2);tx+=42;});y+=gl.length*33+3;
  if(b.chs){x.font='400 19px '+FS;x.fillStyle=INK2;wrap(x,b.chs,gw-18).forEach(function(L){x.fillText(L,PP+16,y+19);y+=26;});}}
 var gaw=150;x.font='700 23px '+FS;(b.cr||[]).forEach(function(r){if(r.a)gaw=Math.max(gaw,x.measureText(r.a).width);});
 (b.cr||[]).forEach(function(r){var ax=PP+16,bx=r.a?ax+gaw+14:ax,mw=PP+gw-bx-(r.tags?44:0);x.font='700 23px '+FS;x.fillStyle=ACC;if(r.a){var al=r.a;x.fillText(al,ax,y+25);}
  x.font='500 23px '+FS;x.fillStyle=INK;var bl=wrap(x,r.b,mw),lw=0;bl.forEach(function(L,k){x.fillText(L,bx,y+25+k*31);lw=x.measureText(L).width;});
  if(r.tags&&!(b.ctags&&b.ctags.length&&b.ctags[0][0]==='新')){var t=r.tags[0],qx=bx+lw+8,qy=y+25+(bl.length-1)*31;x.font='700 17px '+FS;rr(x,qx,qy-20,32,25,6);x.fillStyle=t[1];x.fill();x.fillStyle='#fff';x.fillText(t[0],qx+7.5,qy-2);}
  y+=bl.length*31+3;});
 (b.ex||[]).forEach(function(t){x.font='400 21px '+FS;x.fillStyle=INK;wrap(x,t,gw-18).forEach(function(L){x.fillText(L,PP+16,y+22);y+=29;});y+=3;});
 [[b.foot,INK2],[b.old,CHG]].forEach(function(z){if(!z[0])return;x.font='400 19px '+FS;x.fillStyle=z[1];wrap(x,z[0],gw-18).forEach(function(L){x.fillText(L,PP+16,y+20);y+=26;});y+=2;});
 if(b.pair){var cw=(gw-16)/2,H=0,lay=b.pair.map(function(r){x.font='600 20px '+FS;var tg=r.tags||[],bl=wrap(x,r.b,cw-74-(tg.length?10:0)),lw=x.measureText(bl[bl.length-1]||'').width,ew=0;x.font='700 16px '+FS;tg.forEach(function(t){ew+=x.measureText(t[0]).width+20;});var br=tg.length&&lw+ew>cw-74;x.font='500 19px '+FS;var cl=r.c?wrap(x,r.c.replace(/NT\$/g,'$').replace(/(\d) (件|瓶) \$/g,'$1$2$$').replace(/\u3000/g,'  ').replace(/\s*｜\s*/,'｜'),cw-70):[];var h=Math.max(66,(bl.length+(br?1:0))*26+cl.length*25+10);H=Math.max(H,h);return {bl:bl,cl:cl,lw:lw,br:br};});
  b.pair.forEach(function(r,i){var l=lay[i],cx=P+i*(cw+16);if(r.im){var s=Math.min(58/r.im.width,58/r.im.height);x.drawImage(r.im,cx+(58-r.im.width*s)/2,y+4+(58-r.im.height*s)/2,r.im.width*s,r.im.height*s);}
   var ty=y+23;x.font='600 20px '+FS;x.fillStyle=INK;l.bl.forEach(function(L){x.fillText(L,cx+68,ty);ty+=26;});if(r.tags){var qx=l.br?cx+68:cx+68+l.lw+7,qy=l.br?ty:ty-26;x.font='700 16px '+FS;r.tags.forEach(function(t){var w=x.measureText(t[0]).width+13;rr(x,qx,qy-18,w,23,5);x.fillStyle=t[1];x.fill();x.fillStyle='#fff';x.fillText(t[0],qx+6.5,qy-1);qx+=w+6;});if(l.br)ty+=26;}
   x.font='500 19px '+FS;x.fillStyle=ACC;l.cl.forEach(function(L){x.fillText(L,cx+68,ty-1);ty+=25;});});
  y+=H;x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(P,y+.5);x.lineTo(P+gw,y+.5);x.stroke();y+=2;return y;}
 if(PP>P){y=Math.max(y,y0+77);var nq=Math.max(1,Math.min(b.ims.length,Math.floor((y-y0-12)/68)));for(var q=0;q<nq;q++)pic(x,b.ims[q],P,y0+14+q*68,62);gw+=74;}
 y+=7;x.strokeStyle=LINE;x.lineWidth=1;x.beginPath();x.moveTo(P,y+.5);x.lineTo(P+gw,y+.5);x.stroke();return y;}
/* 依「組」分頁：每組從 gh 開始，一頁放到約 PAGEH 高就換頁 */
function draw(spec){var groups=[],cur=null;(spec.blocks||[]).forEach(function(b){if(b.gh||!cur){cur=[];groups.push(cur);}cur.push(b);});
 if(groups.length<=1||measure(spec)<=PAGEH)return [render1(spec)];
 /*r488*/if(!spec.cp){var np=split(spec,groups,PAGEH);if(np.length>2){var cs=compact(spec,groups),cg=[],cc=null;cs.blocks.forEach(function(b){if((b.top&&!(b.cl&&cc&&cc.length&&cc[cc.length-1].cl===b.cl))||!cc){cc=[];cg.push(cc);}cc.push(b);});
  var cp=split(cs,cg,CPH);if(cp.length>1){var lo=600,hi=CPH,n0=cp.length;while(hi-lo>40){var md=(lo+hi)/2,t=split(cs,cg,md);if(t.length<=n0)hi=md;else lo=md;}cp=split(cs,cg,hi);}
  if(cp.length<np.length)return cp.map(function(bl,i){if(bl[0].pair&&!bl[0].ch)bl=[Object.assign({},bl[0],{ch:bl[0].ct+'（接上張）',chc:bl[0].cc})].concat(bl.slice(1));return render1(Object.assign({},cs,{title:cs.title+(cp.length>1?'（'+(i+1)+'／'+cp.length+'）':''),blocks:bl,chips:i?[]:cs.chips}));});}}
 var pages=[],pg=[];groups.forEach(function(g){var test=pg.concat(g);if(pg.length&&measure(Object.assign({},spec,{blocks:test}))>PAGEH){pages.push(pg);pg=g.slice();}else pg=test;});
 if(pg.length)pages.push(pg);
 return pages.map(function(bl,i){return render1(Object.assign({},spec,{title:spec.title+'（'+(i+1)+'／'+pages.length+'）',blocks:bl,chips:i?[]:spec.chips}));});}
/* ---------- 樣式、提示、備用的圖片視窗 ---------- */
var css='#psh-ov{position:fixed;inset:0;z-index:2147483646;background:rgba(0,0,0,.72);display:none;overflow:auto;-webkit-overflow-scrolling:touch}'
+'#psh-ov.on{display:block}#psh-ov .pb{max-width:760px;margin:14px auto 40px;background:#fff;color:#18181B;border-radius:14px;padding:12px 14px 16px;font:15px/1.6 "Noto Sans TC",sans-serif}'
+'#psh-ov .pbar{display:flex;align-items:center;gap:10px;padding:4px 0 8px}#psh-ov .pbar b{flex:1;font-size:16px;color:#18181B}'
+'#psh-ov .px{border:1px solid #D4D4D8;background:#fff;color:#18181B;border-radius:99px;width:38px;height:38px;font-size:18px;cursor:pointer}'
+'#psh-ov img{display:block;width:100%;height:auto;border:1px solid #E4E4E7;border-radius:8px;-webkit-touch-callout:default}'
+'#psh-ov .pa{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0 0}#psh-ov .pa button,#psh-ov .pa a{font:600 15px "Noto Sans TC",sans-serif;padding:9px 16px;border-radius:99px;border:1px solid #18181B;background:#18181B;color:#fff;text-decoration:none;cursor:pointer}'
+'#psh-ov .pa .all{width:100%;min-height:52px;font-size:18px}#psh-ov .pa .all[disabled]{opacity:.5}#psh-ov .left{margin:8px 0 0;font-weight:700;color:#B91C1C}#psh-ov .left.ok{color:#15803D}'
+'#psh-ov .pa .s2{background:#fff;color:#18181B}#psh-ov .hint{font-size:14px;color:#52525B;margin:0 0 8px}'
+'#psh-toast{position:fixed;left:50%;bottom:22px;transform:translateX(-50%);z-index:2147483645;display:none;align-items:center;gap:12px;max-width:92vw;padding:11px 14px 11px 18px;border-radius:12px;background:#18181B;color:#fff;font:600 14.5px/1.45 "Noto Sans TC",sans-serif;box-shadow:0 6px 24px rgba(0,0,0,.35)}'
+'#psh-toast.on{display:flex}#psh-toast.err{background:#7F1D1D}#psh-toast button{flex:none;font:700 13.5px "Noto Sans TC",sans-serif;padding:6px 12px;border-radius:99px;border:1px solid #fff;background:transparent;color:#fff;cursor:pointer}'
+'.psh-bar{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin:8px 0 12px}'
+'.psh-copy{display:inline-flex;align-items:center;gap:7px;padding:9px 16px;border-radius:999px;border:1px solid #C9A45C;background:#C9A45C;color:#17120B;font:800 14.5px "Noto Sans TC",sans-serif;cursor:pointer}'
+'.psh-copy svg{width:17px;height:17px}.psh-copy[disabled]{opacity:.6}'
+'.psh-f{font:700 14px "Noto Sans TC",sans-serif;padding:8px 14px;border-radius:999px;border:1px solid rgba(201,164,92,.5);background:transparent;color:#E8CD8A;cursor:pointer}'
+'.psh-f b{margin-left:5px;opacity:.8}.psh-f.on{background:rgba(201,164,92,.18);border-color:#C9A45C}'
+'html[data-theme="light"] .psh-f{color:#8A6A2A}'
+'.psh-hide{display:none!important}'
+'.psh-btn{display:inline-flex;align-items:center;gap:5px;margin-left:8px;padding:3px 10px;border-radius:99px;border:1px solid currentColor;background:transparent;color:inherit;font:600 12.5px "Noto Sans TC",sans-serif;cursor:pointer;vertical-align:middle;opacity:.85;white-space:nowrap}'
+'.psh-btn svg{width:14px;height:14px}.psh-btn:hover{opacity:1}@media print{.psh-btn,.psh-bar{display:none!important}}';
var IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="8" y="8" width="13" height="13" rx="2"/><path d="M4 16V5a1 1 0 0 1 1-1h11"/></svg>';
function ensureCss(){if(document.getElementById('psh-css'))return;var s=document.createElement('style');s.id='psh-css';s.textContent=css;document.head.appendChild(s);}
var lastCv=null,lastName='';/* lastCv＝這次產生的所有頁 */
function show(cvs,name,hint){ensureCss();if(!cvs.length)cvs=[cvs];var ov=document.getElementById('psh-ov');
 if(!ov){ov=document.createElement('div');ov.id='psh-ov';ov.setAttribute('role','dialog');ov.setAttribute('aria-modal','true');document.body.appendChild(ov);
  ov.addEventListener('click',function(e){if(e.target===ov||e.target.closest('.px'))ov.classList.remove('on');});
  document.addEventListener('keydown',function(e){if(e.key==='Escape')ov.classList.remove('on');});}
 var n=cvs.length;
 ov.innerHTML='<div class="pb"><div class="pbar"><b>'+esc(name)+(n>1?'（共 '+n+' 張）':'')+'</b><button type="button" class="px" aria-label="關閉">✕</button></div>'
  +'<p class="hint">'+esc(hint||'手機：長按圖片選「拷貝」或「加入照片」；電腦：在圖片上按右鍵「複製圖片」。')+'</p>'
  +(n>1?'<div class="pa"><button type="button" class="all" disabled>準備中…</button></div><p class="left" role="status"></p>':'')+'<div class="pl"></div></div>';
 var files=[],pl=ov.querySelector('.pl'),lf=ov.querySelector('.left'),sent=[],okN=0;
 function left(){if(!lf)return;var r=[];for(var i=0;i<n;i++)if(!sent[i])r.push(i+1);lf.className=r.length?'left':'left ok';lf.textContent=!r.length?'全部 '+n+' 張都複製了':(r.length===n?'':'還沒複製：第 '+r.join('、')+' 張');}
 cvs.forEach(function(cv,i){var fn=name+(n>1?'_'+(i+1):'')+'.png',url=cv.toDataURL('image/png');/* data: 網址，站內浮水印腳本不會蓋章 */
  var fig=document.createElement('figure');fig.style.margin='12px 0 18px';
  fig.innerHTML=(n>1?'<b style="display:block;margin:0 0 6px;color:#18181B">第 '+(i+1)+' 張</b>':'')+'<img alt="'+esc(fn)+'" src="'+url+'"><div class="pa"><button type="button" class="cp">複製這張</button><button type="button" class="s2 sh">分享</button><a class="s2" download="'+esc(fn)+'" href="'+url+'">下載</a></div><p class="msg" style="font-size:13.5px;margin:6px 0 0"></p>';
  pl.appendChild(fig);var msg=fig.querySelector('.msg');
  var bp=new Promise(function(res){cv.toBlob(res,'image/png');});
  bp.then(function(b){var f=null;try{f=new File([b],fn,{type:'image/png'});}catch(e){}files[i]=f;okN++;if(okN===n)ready();var sb=fig.querySelector('.sh');
   if(!(f&&navigator.canShare&&navigator.canShare({files:[f]})))sb.style.display='none';else sb.addEventListener('click',function(){navigator.share({files:[f],title:fn}).catch(function(){});});});
  fig.querySelector('.cp').addEventListener('click',function(){if(navigator.clipboard&&window.ClipboardItem){try{navigator.clipboard.write([new ClipboardItem({'image/png':bp})]).then(function(){sent[i]=1;left();msg.textContent='已複製第 '+(i+1)+' 張，到 LINE 貼上';msg.style.color='#16A34A';},function(){msg.textContent='不能直接複製：請長按圖片選「拷貝」';msg.style.color='#DC2626';});return;}catch(e){}}msg.textContent='不能直接複製：請長按圖片選「拷貝」';msg.style.color='#DC2626';});});
 function ready(){var ab=ov.querySelector('.all');if(!ab)return;var fs=files.filter(Boolean),can=fs.length===n&&navigator.canShare&&navigator.canShare({files:fs});
  if(!can){ab.parentNode.style.display='none';lf.textContent='這台裝置不能一次傳 '+n+' 張，請把下面 '+n+' 張都複製或下載。';return;}
  ab.disabled=false;ab.textContent='全部 '+n+' 張一起傳到 LINE';ab.addEventListener('click',function(){navigator.share({files:fs,title:name}).catch(function(e){if(e&&e.name!=='AbortError'){lf.className='left';lf.textContent='沒有傳成功，請把下面 '+n+' 張都複製或下載。';}});});}
 ov.classList.add('on');ov.scrollTop=0;}
var tt=0;
function toast(msg,err){ensureCss();var t=document.getElementById('psh-toast');
 if(!t){t=document.createElement('div');t.id='psh-toast';t.setAttribute('role','status');document.body.appendChild(t);
  t.addEventListener('click',function(e){if(e.target.closest('button')&&lastCv){t.classList.remove('on');show(lastCv,lastName);}});}
 t.innerHTML='<span>'+esc(msg)+'</span><button type="button">看圖片</button>';t.className=err?'err on':'on';clearTimeout(tt);tt=setTimeout(function(){t.classList.remove('on');},6000);}
/* 一鍵複製：一定要在按下去的當下呼叫 clipboard.write（內容晚一點才好也可以） */
function copy(make,name,btn){
 if(btn){btn.disabled=true;}var cvp=fontsReady().then(make).then(function(sp){var cvs=draw(sp);lastCv=cvs;lastName=name;return cvs;});
 var bp=cvp.then(function(cvs){/*r515*/if(cvs.length>1)throw new Error('multi');return new Promise(function(res){cvs[0].toBlob(res,'image/png');});});
 function done(){if(btn)btn.disabled=false;}
 var fin=0;cvp.then(function(cvs){if(cvs.length>1)fail();else setTimeout(fail,6000);},fail);bp.catch(function(){});
 function fail(){if(fin)return;fin=1;cvp.then(function(cvs){done();if(cvs.length>1){show(cvs,name,'一共 '+cvs.length+' 張，要全部傳才完整，少一張就少一段活動。');return;}show(cvs,name,'這個瀏覽器不讓網頁直接複製圖片：手機請長按圖片選「拷貝」，電腦請在圖片上按右鍵「複製圖片」。');}).catch(function(e){done();toast('產生圖片失敗：'+e.message,1);});}
 function ok(){if(fin)return;fin=1;cvp.then(function(cvs){done();toast('已複製圖片，到 LINE 直接貼上');});}
 if(navigator.clipboard&&window.ClipboardItem){try{navigator.clipboard.write([new ClipboardItem({'image/png':bp})]).then(ok,fail);return;}catch(e){}}
 fail();}
/* ---------- 從畫面讀內容 ---------- */
function site(){return /巧克力/.test(document.title)?'巧克力':'酒類';}
function headOf(re){var hs=[].slice.call(document.querySelectorAll('h2'));for(var i=0;i<hs.length;i++){var c=hs[i].cloneNode(true);[].forEach.call(c.querySelectorAll('small,button'),function(e){e.remove();});var t=txt(c);if(re.test(t))return t.replace(/圖牆/,'').trim();}return '';}
function tagColor(t){return t==='新'?NEW:(t==='改'?CHG:'#7C3AED');}
function vis(el){return el.offsetParent!==null&&!el.classList.contains('psh-hide')&&!el.classList.contains('fhide');}
function tileTitle(tile){var h=tile.querySelector('.tile-h h3');if(!h)return {t:'',tags:[]};var c=h.cloneNode(true);var tags=[];
 [].forEach.call(c.querySelectorAll('.tag'),function(e){tags.push(txt(e));e.remove();});[].forEach.call(c.querySelectorAll('button,.tile-n'),function(e){e.remove();});
 return {t:txt(c),tags:tags};}
function priceTxt(pe){if(!pe)return '';return pe.children.length?[].map.call(pe.childNodes,function(n){return (n.textContent||'').trim();}).filter(Boolean).join('　'):txt(pe);}
function liRow(li,withDiff){var ln=li.querySelector('.line')||li,l0=ln.cloneNode(true);[].forEach.call(l0.querySelectorAll('.pr,.tag,.diff,button'),function(e){e.remove();});var nm=txt(ln.querySelector('a.wlk'))||txt(ln.firstElementChild)||txt(l0);
 var tg=[].map.call(ln.querySelectorAll('.tag'),function(e){var t=txt(e);return [t,tagColor(t)];});var pr=priceTxt(ln.querySelector('.pr'));
 var df=withDiff?txt(li.querySelector('.diff')):'';var gi=li.querySelector('.gal img');return {u:gi?gi.getAttribute('src'):'',b:nm,c:[pr,df].filter(Boolean).join('　｜　'),cc:df&&!pr?CHG:INK2,tags:tg.length?tg:null};}
function giftRows(tile){return [].map.call(tile.querySelectorAll(':scope > ol > li'),function(li){var th=txt(li.querySelector('.th')),gw=txt(li.querySelector('.gw')),nt=txt(li.querySelector('.nt'));
 if(!th&&!gw)return {b:txt(li),bold:false};return {a:th,b:gw,c:nt,tags:li.classList.contains('isnew')?[['新',NEW]]:(li.classList.contains('ischg')?[['改',CHG]]:null)};});}
function prods(tile){return [].map.call(tile.querySelectorAll('.gpl .gp'),function(a){var s=a.querySelector('span'),im=a.querySelector('img');return {t:txt(s||a),u:im?(im.currentSrc||im.src):''};});}
function tileBlocks(tile,gift,withDiff,full){var tt=tileTitle(tile),B=[],sub=txt(tile.querySelector('.tile-h p'));
 B.push({cl:tile.getAttribute('data-cl')||'',/*r517 同品牌不拆頁*/gh:tt.t+(tt.tags.length?'（'+tt.tags.map(function(t){return t==='新'?'本月新增':(t==='改'?'和上月不同':t);}).join('、')+'）':''),ghs:sub,ghc:tt.tags.indexOf('新')>=0?NEW:(tt.tags.indexOf('改')>=0?CHG:ACC)});
 if(gift){var pl=prods(tile);B.push({rows:giftRows(tile)});/*r472 金額在前；「只看金額」時不放商品；整頁很多組時，超過 6 支只寫支數*/if(pl.length&&((document.getElementById('fold-gift')||{getAttribute:function(){}}).getAttribute('aria-pressed')!=='true')){if(tile.__many&&pl.length>6)B.push({note:'適用商品 '+pl.length+' 支（單組按「複製」看全部）',ims:/*r489*/pl.filter(function(q){return q.u;}).slice(0,3)});else B.push({h:'適用商品',list:pl});}
  var gd=tile.querySelector('.diff');if(withDiff&&gd&&txt(gd)){var gc=gd.cloneNode(true);[].forEach.call(gc.querySelectorAll('b'),function(e){e.textContent=e.textContent+' ';e.insertAdjacentText('beforebegin','\u3000');});B.push({note:txt(gc).replace(/：\s*/,'：')});}}
 else{var rows=[].filter.call(tile.querySelectorAll(':scope > ol > li'),function(li){return !li.classList.contains('psh-hide');}).map(function(li){return liRow(li,withDiff);});B.push({rows:rows,bold:false});}
 return B;}
function imgsOf(tile,gift){var L=[];if(gift)[].forEach.call(tile.querySelectorAll('.gpl .gp img'),function(im){L.push({u:im.currentSrc||im.src,cap:txt(im.parentNode.querySelector('span'))});});
 else[].forEach.call(tile.querySelectorAll(':scope > ol > li'),function(li){if(li.classList.contains('psh-hide'))return;[].forEach.call(li.querySelectorAll('.gal img'),function(im){L.push({u:im.getAttribute('src'),cap:im.getAttribute('alt')||''});});});
 if(!L.length)[].forEach.call(tile.querySelectorAll('.tile-h ~ .gal img, :scope > .gal img'),function(im){L.push({u:im.getAttribute('src'),cap:im.getAttribute('alt')||''});});
 return L.slice(0,12);}
function withThumbs(sp){var L=[];(sp.blocks||[]).forEach(function(b){(b.rows||[]).forEach(function(r){if(r.u)L.push(r);});(b.list||[]).forEach(function(t){if(t&&t.u)L.push(t);});(b.ims||[]).forEach(function(t){L.push(t);});});
 var i=0;function next(){if(i>=L.length)return Promise.resolve();var o=L[i++];return load(o.u).then(function(im){o.im=im;return next();});}
 var lanes=[];for(var k=0;k<8;k++)lanes.push(next());return Promise.all(lanes).then(function(){return sp;});}
function isGift(host){return host.id==='gifts';}
function cmpOn(host){var cb=document.getElementById(isGift(host)?'cmp-gift':'cmp-disc');return !!(cb&&cb.checked);}
function modeOf(host){if(isGift(host)){var g=document.querySelector('#gfl button.on');var f=g?g.getAttribute('data-f')||'':'';return {f:f==='新'?'n':(f==='新改'?'nc':''),label:host.getAttribute('data-lb')?host.getAttribute('data-lb'):g?txt(g).replace(/\d+$/,'').trim():''};}
 var b=host.parentNode.querySelector('.psh-f.on');var f2=b?b.getAttribute('data-f'):'';return {f:f2,label:b?txt(b).replace(/\d+$/,'').trim():''};}
function qOf(host){var q=document.getElementById(isGift(host)?'q-gift':'q-disc');return q&&q.value.trim()?q.value.trim():'';}
function expBlocks(host){var bd=document.getElementById(isGift(host)?'exp-gift-body':(document.getElementById('exp-disc-body')?'exp-disc-body':'exp-body'));if(!bd)return [];
 var B=[{gh:'上個月有、這個月取消',ghc:RED}],gs=bd.querySelectorAll('.exp-g');
 if(gs.length)[].forEach.call(gs,function(g){B.push({h:txt(g.querySelector('h4')),list:[].map.call(g.querySelectorAll('li'),function(li){return txt(li);})});});
 else B.push({list:[].map.call(bd.querySelectorAll('li'),function(li){return txt(li).replace(/\s*　\s*/g,' ');})});
 return B.length>1&&(B[1].list||[]).length?B:[];}
function sectionSpec(host){var gift=isGift(host),m=modeOf(host),q=qOf(host),head=headOf(gift?/滿額贈/:/折扣圖牆/)||(gift?'滿額贈':'折扣');
 var withDiff=m.f==='nc'||cmpOn(host);
 var tiles=[].filter.call(host.querySelectorAll(':scope > .tile'),vis);
 var sp={kicker:'EVER RICH・TPE　'+site()+'活動速查',title:head+(m.label&&!/^全部/.test(m.label)?'・'+m.label:''),chips:[],blocks:[]};
 var nItems=0;tiles.forEach(function(t){nItems+=gift?1:[].filter.call(t.querySelectorAll(':scope > ol > li'),function(li){return !li.classList.contains('psh-hide');}).length;});
 sp.chips.push([gift?tiles.length+' 組':nItems+' 項',ACC,'#FFF7ED']);
 if(q)sp.chips.push(['搜尋：'+q,INK2]);
 if(gift&&/滿數量可累贈/.test((document.querySelector('#view-gift .sheet-note')||{}).textContent||''))sp.blocks.push({gh:'先看規則',ghs:'',ghc:INK2},{note:'買幾件就送：可以累贈（買 2 件就送 2 次）。滿金額就送：不累贈，只送一次。同一支酒有好幾個門檻，只能選一個，有標「可重複贈」的除外。',nc:INK,nbg:SURF2});
 if(withDiff)sp.chips.push(['附上個月對照',CHG,'#FFEDD5']);
 if(!tiles.length)sp.blocks.push({note:'目前的篩選條件下沒有項目。',nc:INK2,nbg:SURF2});
 tiles.forEach(function(t){t.__many=gift&&tiles.length>20;sp.blocks=sp.blocks.concat(tileBlocks(t,gift,withDiff));t.__many=0;});
 if(m.f==='nc'&&!q)sp.blocks=sp.blocks.concat(expBlocks(host));
 return sp;}
/* ---------- 折扣區的「全部／新增／新增＋異動」篩選（依品項的新／改標籤） ---------- */
function applyFilter(host){var f=host.dataset.pf||'';
 [].forEach.call(host.querySelectorAll(':scope > .tile'),function(t){var any=false;
  [].forEach.call(t.querySelectorAll(':scope > ol > li'),function(li){var n=!!li.querySelector('.tag.n'),c=!!li.querySelector('.tag.c');var ok=!f||(f==='n'?n:(n||c));li.classList.toggle('psh-hide',!ok);if(ok)any=true;});
  t.classList.toggle('psh-hide',!any);});}
function counts(host){var a=0,n=0,c=0;[].forEach.call(host.querySelectorAll(':scope > .tile > ol > li'),function(li){a++;if(li.querySelector('.tag.n'))n++;else if(li.querySelector('.tag.c'))c++;});return [a,n,n+c];}
/* ---------- 掛按鈕 ---------- */
function mount(host){if(!host||host.dataset.psh)return;host.dataset.psh='1';ensureCss();var gift=isGift(host);
 var bar=document.createElement('div');bar.className='psh-bar';
 if(!gift){bar.innerHTML='<button type="button" class="psh-f on" data-f="">全部<b></b></button><button type="button" class="psh-f" data-f="n">本月新增<b></b></button><button type="button" class="psh-f" data-f="nc">新增＋異動<b></b></button>';
  bar.addEventListener('click',function(e){var b=e.target.closest('.psh-f');if(!b)return;[].forEach.call(bar.querySelectorAll('.psh-f'),function(x){x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b?'true':'false');});host.dataset.pf=b.getAttribute('data-f');applyFilter(host);});}
 var cb=document.createElement('button');cb.type='button';cb.className='psh-copy';cb.innerHTML=IC+'複製圖片';
 cb.title='把上面按鈕篩出來的內容（再加搜尋）做成一張圖，直接複製；到 LINE 貼上';
 cb.addEventListener('click',function(){var sp=sectionSpec(host);copy(function(){return withThumbs(sp);},(sp.title||'活動').replace(/[\\\/:*?"<>|]/g,''),cb);});
 bar.appendChild(cb);host.parentNode.insertBefore(bar,host);
 function deco(){if(!gift){var k=counts(host),bs=bar.querySelectorAll('.psh-f b');bs[0].textContent=k[0];bs[1].textContent=k[1];bs[2].textContent=k[2];applyFilter(host);}
  [].forEach.call(host.querySelectorAll(':scope > .tile'),function(t){var h=t.querySelector('.tile-h h3');if(!h||h.querySelector('.psh-btn'))return;
   var x=document.createElement('button');x.type='button';x.className='psh-btn';x.innerHTML=IC+'複製';x.title='只把這一組做成圖片並複製（含小圖）';
   x.addEventListener('click',function(e){e.preventDefault();e.stopPropagation();var wd=cmpOn(host)||modeOf(host).f==='nc';var head=headOf(gift?/滿額贈/:/折扣圖牆/);
    var sp={kicker:'EVER RICH・TPE　'+site()+'活動速查',title:tileTitle(t).t,chips:[[head||'本月',ACC,'#FFF7ED']],blocks:tileBlocks(t,gift,wd).slice(1),sub:txt(t.querySelector('.tile-h p'))};
    tileTitle(t).tags.forEach(function(g){sp.chips.push([g==='新'?'本月新增':(g==='改'?'和上月不同':g),tagColor(g)]);});
    copy(function(){return withThumbs(sp);},(sp.title||'活動').replace(/[\\\/:*?"<>|]/g,'').slice(0,40),x);});
   h.appendChild(x);});}
 deco();new MutationObserver(function(){deco();}).observe(host,{childList:true});}
function boot(){mount(document.getElementById('tiles'));mount(document.getElementById('gifts'));}
window.PSHARE={draw:draw,show:show,copy:copy,boot:boot};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',function(){setTimeout(boot,0);});else setTimeout(boot,0);
})();
