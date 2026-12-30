/* 折扣只改一個地方：活動速查頁。其他頁都用這支去讀，數字不同就以速查頁為準。
   巧克力來源：chocolatepromo/（index.html 或 jan.html 這類月份頁，看裡面 CMP 的 month 是不是這個月）
   酒類來源：promotion/（index.html 或 jan.html 這類月份頁，DATA.tiles）
   用在：巧克力百科、巧克力挑選頁、酒類百科（數字不同會直接換成新的）；折扣小卡、負責人折扣圖（是圖，換不了，會提醒哪幾項不同）
   ?now=2027-01-05 可預覽其他日期。改版時檔名後面的 ?v= 要加一號。 */
(function(){'use strict';
if(window.DEALS)return;
var D=document,L=location,NOW=new Date();try{var q=/[?&]now=(\d{4})-(\d{2})-(\d{2})/.exec(L.search);if(q)NOW=new Date(+q[1],+q[2]-1,+q[3],12);}catch(e){}
var M=NOW.getMonth()+1,YM=NOW.getFullYear()+'-'+M,MN=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
var TX={T0:['任 2 件 7 折／任 3 件 65 折',.7,.65],T1:['任 2 件 85 折／任 3 件 75 折',.85,.75],A2:['任 2 件 85 折／任 3 件 8 折',.85,.8],T2:['任 3 件 8 折',0,.8],T3:['任 2 件 85 折',.85,0]};
function rd(x){return Math.floor(x+.5+1e-9).toLocaleString('en-US');}
function esc(s){return String(s==null?'':s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]});}
function get(k){try{return JSON.parse(localStorage.getItem(k)||'null')}catch(e){return null}}
function put(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function label(x){return x.t==='FIX'?'單一促銷價 NT$'+Number(x.s).toLocaleString('en-US'):(TX[x.t]||[x.t])[0];}
function sub(x){if(x.t==='FIX')return '原價 NT$'+Number(x.p).toLocaleString('en-US')+'・單件即享';var a=TX[x.t];if(!a)return '';return [a[1]?'2 件 NT$'+rd(x.p*a[1]):'',a[2]?'3 件 NT$'+rd(x.p*a[2]):''].filter(Boolean).join('　');}
/* 一定要拿網路上最新的：網址加時間避開手機快取，讀完把這份從快取刪掉 */
function text(u){u=u+(u.indexOf('?')<0?'?':'&')+'deals='+Date.now();return fetch(u,{cache:'no-store'}).then(function(r){if(!r.ok)throw 0;return r.text()}).then(function(h){setTimeout(function(){try{caches.keys().then(function(ks){ks.forEach(function(k){caches.open(k).then(function(c){c['delete'](u)})})})}catch(e){}},5000);return h;});}
/* ── 讀速查頁 ── */
function choc(m){m=m||M;var us=['/chocolatepromo/','/chocolatepromo/'+MN[m-1]+'.html'],i=0;
 function go(){if(i>=us.length)return Promise.resolve(null);return text(us[i++]).then(function(h){var a=/<script[^>]*id="CMP"[^>]*>([\s\S]*?)<\/script>/.exec(h),d=a&&JSON.parse(a[1]);if(!d||d.month!==m)return go();
  var o={};['new','tchg','pchg','same'].forEach(function(g){(d[g]||[]).forEach(function(x){o[x.code]={t:x.tier,s:x.tier==='FIX'?x.sale:null,p:x.price,no:x.no||'',n:x.name,b:x.brand};});});return Object.keys(o).length?o:null;},go);}
 return go()['catch'](function(){return null});}
function cut(h,k,open){var i=h.indexOf(k);if(i<0)return null;i=h.indexOf(open,i+k.length-1);var j=i,d=0,s=0,c;for(;j<h.length;j++){c=h[j];if(s){if(c==='\\')j++;else if(c==='"')s=0;}else if(c==='"')s=1;else if(c==='{'||c==='[')d++;else if(c==='}'||c===']'){if(!--d)break;}}try{return JSON.parse(h.slice(i,j+1))}catch(e){return null}}
/* 酒類也有月份頁：index.html 過期就讀 jan.html 這類；m＝指定月份頁 */
function liq(m){return m?liq1('/promotion/'+m+'.html',1):liq1('/promotion/').then(function(r){return r||liq1('/promotion/'+MN[M-1]+'.html')});}
function liq1(u,any){return text(u).then(function(h){var e=/END=new Date\((\d{4}),(\d{1,2}),(\d{1,2})/.exec(h);if(!any&&e&&NOW>=new Date(+e[1],+e[2],+e[3]))return null;
 var d=cut(h,'const DATA = ','{'),w=cut(h,'WIKILINK','{');if(!d||!d.tiles||!w)return null;var o={},n={};
 d.tiles.forEach(function(t){n[t.t]=t.items.length;t.items.forEach(function(x){var k=w[x[0]];(k instanceof Array?k:k?[k]:[]).forEach(function(id){o[id]={t:t.t,sub:t.sub||'',n:x[0]};});});});return {id:o,n:n};})['catch'](function(){return null});}
/* ── 提醒條 ── */
function bar(html,btn){if(D.getElementById('dealsbar'))return;var b=D.createElement('div');b.id='dealsbar';b.setAttribute('role','status');
 b.style.cssText='position:relative;z-index:5;margin:10px auto;max-width:760px;width:calc(100% - 24px);box-sizing:border-box;padding:12px 14px;border:1px solid #C9973F;border-radius:12px;background:#FFF6E3;color:#4A3310;font:600 14px/1.65 system-ui,-apple-system,"PingFang TC","Noto Sans TC",sans-serif;text-align:left';
 b.innerHTML=html;if(btn){var k=D.createElement('button');k.type='button';k.textContent=btn;k.style.cssText='display:block;width:auto;min-height:44px;margin:8px 0 0;padding:0 18px;border:0;border-radius:10px;background:#4A3310;color:#fff;font:700 15px/1 inherit;cursor:pointer';k.onclick=function(){L.reload()};b.appendChild(k);}
 var s=D.createElement('style');s.textContent='@media print{#dealsbar{display:none!important}}';D.head.appendChild(s);return b;}
function ready(f){if(D.readyState==='loading')D.addEventListener('DOMContentLoaded',f);else f();}
/* ── 百科、挑選頁：在頁面讀資料之前先換 ── */
function patchChoc(P,S){var n=0;P.forEach(function(p){if(!p.code)return;var x=S[p.code],pr=p.promo||[],gw=pr.filter(function(q){return /滿額贈/.test(q.k||'')}),cur=pr.filter(function(q){return !/滿額贈/.test(q.k||'')})[0];
  if(!x){if(cur&&/促銷表/.test(cur.k||'')){p.promo=gw;p.tier=null;p.sale=null;n++;}return;}
  if(cur&&cur.t===label(x)&&cur.sub===sub(x))return;p.promo=[{t:label(x),sub:sub(x),k:M+' 月促銷表'}].concat(gw);p.tier=x.t==='FIX'?null:x.t;p.sale=x.s;n++;});return n;}
function patchZone(Z,S){if(!Z||!Z.tiers)return;var all={},T={};Z.tiers.forEach(function(g){T[g.key]=g;g.items=g.items.filter(function(i){all[i.code]=i;var x=S[i.code];return x&&x.t===g.key;});});
 var F=Z.fix instanceof Array?Z.fix:(Z.fix&&Z.fix.items instanceof Array?Z.fix.items:null);
 if(F){for(var j=F.length-1;j>=0;j--){all[F[j].code]=F[j];var y=S[F[j].code];if(!y||y.t!=='FIX')F.splice(j,1);else if('sale' in F[j])F[j].sale=y.s;}}
 Object.keys(S).forEach(function(c){var x=S[c],to=x.t==='FIX'?F:(T[x.t]&&T[x.t].items);if(!to||to.some(function(i){return i.code===c}))return;var o=all[c]||{no:x.no,code:c,brand:x.b,name:x.n,price:x.p};if(x.t==='FIX')o.sale=x.s;to.push(o);});}
function patchPick(R,S){var n=0;R.forEach(function(r){var x=S[String(r.i).replace(/^c/,'')],k=x&&x.t!=='FIX'?x.t:'',s=x?x.s:null,m=x?label(x):'';
  if(!x&&!r.k&&!r.s)return;if((r.k||'')===k&&(r.s||null)===(s||null))return;r.k=k;r.s=s;r.m=m;n++;});return n;}
function patchLiq(P,S){var n=0;P.forEach(function(p){var x=S.id[p.id];if(!x)return;var pr=p.promo||[],i=-1;pr.forEach(function(q,j){if(i<0&&/活動辦法|國籍限定/.test(q.k||''))i=j;});
  if(i>=0&&same(pr[i].t,x.t))return;var o={k:'本月活動辦法',t:x.t,sub:x.sub,src:'活動速查'};if(i>=0)pr[i]=o;else pr.unshift(o);p.promo=pr;n++;});return n;}
function same(a,b){function z(s){return String(s).replace(/\s|同品項|（.*?）|系列|大摩|限定|顧客|旅客/g,'').replace(/件/g,'瓶');}a=z(a);b=z(b);return a===b||a.indexOf(b)>=0||b.indexOf(a)>=0||/日、?韓/.test(a)&&/日、?韓/.test(b);}
function live(key,read,apply,elId,save){var c=get(key),n=0,el=D.getElementById(elId),J=null;
 function parse(){try{return JSON.parse(D.getElementById(elId).textContent)}catch(e){return null}}
 if(c&&c.d&&c.ym===YM&&Date.now()-c.at<864e5){J=parse();if(J){n=apply(J,c.d);if(n)try{el.textContent=JSON.stringify(J)}catch(e){}}J=null;}
 function chk(){read().then(function(d){if(!d)return;put(key,{ym:YM,at:Date.now(),d:d});var j=parse();if(j&&apply(j,d))ready(function(){var b=bar('折扣剛更新過，重新整理就會換成新的。','重新整理');if(b)D.body.insertBefore(b,D.body.firstChild);});});}
 if(!c||c.ym!==YM||Date.now()-c.at>6e5)addEventListener('load',function(){setTimeout(chk,2500)});}
var A=window.DEALS={choc:choc,liq:liq,label:label,sub:sub,_:{patchChoc:patchChoc,patchPick:patchPick,patchLiq:patchLiq,patchZone:patchZone}},H=L.pathname;
if(/\/chocolatewiki\/(index\.html)?$/.test(H))live('deals_c',choc,function(J,S){var n=patchChoc(J.P,S);if(n)patchZone(J.PROMO,S);return n;},'DATA');
else if(/\/chocolatewiki\/pick\.html$/.test(H))live('deals_c',choc,function(J,S){return patchPick(J.rows,S)},'PICK');
else if(/\/dutyliquorwiki\/(index\.html)?$/.test(H))live('deals_l',liq,function(J,S){return patchLiq(J instanceof Array?J:J.P,S)},'DATA');
/* ── 折扣小卡：和速查頁逐項比對 ── */
else if(/\/chocolatepromo\/card/.test(H))ready(function(){var c=D.querySelector('section.card'),mt=c&&/(\d{1,2})月巧克力/.exec(c.textContent);if(!mt)return;choc(+mt[1]).then(function(S){if(!S)return;
  var by={},t='',out=[],k;for(k in S)if(S[k].no)by[S[k].no]=S[k];
  [].forEach.call(c.querySelectorAll('.top li'),function(li){if(li.classList.contains('h')){t=li.textContent.replace('（續）','').replace('（單件即享）','').trim();return;}var no=(li.querySelector('b')||{}).textContent,i=li.querySelector('i'),x=by[no],now=x?(x.t==='FIX'?'單一促銷價 $'+Number(x.s).toLocaleString('en-US'):label(x)):'已經沒有折扣',was=t+(i?' '+i.textContent:'');
   if(now.replace(/\s/g,'')!==was.replace(/\s/g,''))out.push('<li>'+esc(no)+(x?' '+esc(x.n):'')+'：現在是<b>'+esc(now)+'</b>，小卡印的是'+esc(was)+'</li>');});
  if(!out.length)return;var b=bar('這張小卡有 '+out.length+' 項還沒跟上活動速查，報價以活動速查為準。<ul style="margin:6px 0 0;padding-left:20px">'+out.join('')+'</ul>');if(b)c.parentNode.insertBefore(b,c.parentNode.firstChild);});});
else if(/\/promotion\/card/.test(H))ready(function(){var c=D.querySelector('section.card');if(!c)return;var cm=/card_([a-z]{3})\.html/.exec(H);liq(cm&&cm[1]).then(function(S){if(!S)return;var n={},t='',out=[];
  function z(s){return s.replace(/（續）|・.*$|系列|大摩/g,'').replace(/\s/g,'');}
  [].forEach.call(c.querySelectorAll('.top li'),function(li){if(li.classList.contains('h')){t=z(li.textContent);n[t]=n[t]||0;}else if(t)n[t]++;});
  Object.keys(S.n).forEach(function(k){var a=z(k);if(n[a]!=null&&n[a]!==S.n[k])out.push('<li>'+esc(k)+'：活動速查 '+S.n[k]+' 支，小卡 '+n[a]+' 支</li>');});
  if(!out.length)return;var b=bar('這張小卡還沒跟上活動速查，報價以活動速查為準。<ul style="margin:6px 0 0;padding-left:20px">'+out.join('')+'</ul>');if(b)c.parentNode.insertBefore(b,c.parentNode.firstChild);});});
/* ── 負責人折扣圖：圖做好那天的折扣記在 poster-deals.json（用圖檔網址的 ?v= 對），現在不同就在圖下面寫出來 ── */
else if(/\/promotion\/owner/.test(H))ready(function(){var out=D.getElementById('r124out');if(!out)return;var B=null,C={};
  function mark(){if(!B)return;[].forEach.call(out.querySelectorAll('figure.r124pf:not([data-dl])'),function(f){f.setAttribute('data-dl','1');var a=f.querySelector('a[href*="?v="]'),v=a&&a.getAttribute('href').split('?v=')[1],o=v&&B[v];if(!o)return;
    (C[o.m]=C[o.m]||choc(o.m)).then(function(S){if(!S)return;var L2=[],br=o.b;Object.keys(S).forEach(function(k){var x=S[k];if(br.indexOf(x.b)<0)return;var w=o.d[k];if(!w)L2.push([x.n,label(x),'圖上沒有']);else if(w!==x.t+(x.s||''))L2.push([x.n,label(x),'圖還沒換']);});Object.keys(o.d).forEach(function(k){if(!S[k])L2.push([o.n[k]||k,'已經沒有折扣','圖還沒換']);});
     if(!L2.length)return;var d=D.createElement('div');d.className='r124dl';d.style.cssText='margin:8px 0 0;padding:10px 12px;border:1px solid #C9973F;border-radius:10px;background:#FFF6E3;color:#4A3310;font-size:14px;line-height:1.65;text-align:left';d.innerHTML='這張圖有 '+L2.length+' 項不同，報價以這裡為準：<br>'+L2.map(function(x){return esc(x[0])+'：<b>'+esc(x[1])+'</b>（'+x[2]+'）'}).join('<br>');f.querySelector('figcaption').after(d);});});}
  text('/promotion/poster-deals.json').then(function(j){B=JSON.parse(j);mark();new MutationObserver(mark).observe(out,{childList:true});})['catch'](function(){});});
})();
