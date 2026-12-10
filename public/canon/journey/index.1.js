
(function(){
'use strict';
/* ---------- synthetic catalog (products.json v3, Balenciaga) ----------
   retail = catalog retailEUR (incl. VAT 19%); cost is chosen so that
   cost × 2.75 × 1.19, rounded up to €5, gives exactly that catalog retail. */
var P=[
 {sku:'BA-WSHO-WHI-020',name:'Speed trainer',colour:'White',sizes:['EU 36','EU 37','EU 38','EU 39','EU 40','EU 41'],img:'../m/assets/sneaker-white.jpg',cat:89000},
 {sku:'BA-WSHO-BLA-018',name:'Ankle boot',colour:'Black',sizes:['EU 36','EU 37','EU 38','EU 39','EU 40','EU 41'],img:'../m/assets/boot-ankle.jpg',cat:115000},
 {sku:'BA-WBAG-BLA-024',name:'Hourglass bag',colour:'Black',sizes:['One size'],img:'../m/assets/bag-black.jpg',cat:275000}
];
var PO_NO='PO-2026-01207', TR_NO='TR-0921', RC_NO='R-PL-2611', RT_NO='RT-PL-0412', CARD='•••• 7731';
var CLIENT={name:'Daria L.',ini:'DL',mask:'+357 •• ••• 214',digits:'35799000214'};
var CH=[
 {k:'pos',n:'Store (POS)',sync:'live at the till',ok:1},
 {k:'web',n:'Own website',sync:'synced via API · 09:14',ok:1},
 {k:'ff',n:'Farfetch',sync:'synced via API · 09:14',ok:1},
 {k:'mkt',n:'Other marketplaces (API)',sync:'not connected yet',ok:0}
];
var ROUNDS=['5','10','50','100'];
var STEPS=[
 {t:'Start',s:'What will happen'},
 {t:'New order',s:'Aristos orders by hand'},
 {t:'Goods arrive',s:'Scan at the warehouse'},
 {t:'Parklane receives',s:'Transfer reaches the shop'},
 {t:'Sale at the till',s:'Daria L. buys one piece'},
 {t:'Return',s:'Three days later'},
 {t:'Check',s:'Everything adds up'}
];
var KEY='orvum-journey-v2';

function fresh(){return {v:2,step:0,max:0,
 lines:[
  {q:{'EU 36':0,'EU 37':1,'EU 38':1,'EU 39':1,'EU 40':1,'EU 41':0},cost:27100,man:null,why:''},
  {q:{'EU 36':0,'EU 37':0,'EU 38':1,'EU 39':1,'EU 40':0,'EU 41':0},cost:35000,man:null,why:''},
  {q:{'One size':4},cost:84000,man:null,why:''}],
 round:'5',roundC:'',adj:{web:'0',ff:'0',mkt:'0'},ed:{},pl:{},
 po:null,scanned:0,tr:null,recv:false,st:{wh:{},tr:{},pl:{},sold:{}},
 phone:'',client:false,pick:null,size:null,basket:null,pay:'card',charged:false,sale:null,
 open:false,ret:0,refunded:false,refund:0,det:false};}
var S=load();

function load(){try{var r=localStorage.getItem(KEY);if(r){var o=JSON.parse(r);if(o&&o.v===2&&o.st&&o.lines&&o.lines.length===P.length)return o}}catch(e){}return fresh()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}

/* ---------- parsing / validation ---------- */
function money(v){v=String(v==null?'':v).trim().replace(',','.');if(!/^\d{1,7}(\.\d{1,2})?$/.test(v))return -1;return Math.round(parseFloat(v)*100)}
function qtyOk(v){return /^\d{1,2}$/.test(String(v).trim())}
function adjV(k){var v=String(S.adj[k]==null?'0':S.adj[k]).trim().replace(',','.').replace('−','-');if(v==='')return 0;if(!/^-?\d{1,3}(\.\d)?$/.test(v))return NaN;var n=parseFloat(v);return n<-50||n>100?NaN:n}
function roundErr(){return S.round==='c'&&!(money(S.roundC)>0)}
function Rc(){if(S.round==='c'){var v=money(S.roundC);return v>0?v:500}return +S.round*100}
function plain(c){return c%100?(c/100).toFixed(2):String(c/100)}

/* ---------- math: everything derives from S ---------- */
function sum(m){var t=0;for(var k in m)t+=m[k];return t}
function add(m,k,n){m[k]=(m[k]||0)+n;if(m[k]===0)delete m[k]}
function key(i,s){return i+'|'+s}
function ceilTo(x,r){return Math.ceil(x/r-1e-9)*r}
function rawC(cost){return Math.round(cost*32725/10000)}           /* cost × 2.75 × 1.19, in cents */
function ruleC(cost){return ceilTo(cost*32725/10000,Rc())}          /* rounded up to the selected step */
function retail(i){var l=S.lines[i];return l.man!=null?l.man:ruleC(l.cost)}
function chanC(i,k){var b=retail(i);if(k==='pos')return b;var a=adjV(k);if(isNaN(a)||a===0)return b;return ceilTo(b*(100+a)/100,Rc())}
function lineUnits(i){return sum(S.lines[i].q)}
function totalUnits(){var t=0;P.forEach(function(p,i){t+=lineUnits(i)});return t}
function costC(){var t=0;P.forEach(function(p,i){t+=lineUnits(i)*S.lines[i].cost});return t}
function retailC(){var t=0;P.forEach(function(p,i){t+=lineUnits(i)*retail(i)});return t}
function units(){var u=[];P.forEach(function(p,i){p.sizes.forEach(function(s){for(var n=0;n<(S.lines[i].q[s]||0);n++)u.push({i:i,s:s})})});return u}
function vatC(c){return c-Math.round(c/1.19)}
function eur(c,dec){var d=dec===false?0:2;return (c<0?'−':'')+'€'+(Math.abs(c)/100).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d})}
function eurS(c){return eur(c,c%100?true:false)}
function rLabel(){return eurS(Rc())}
function locked(){return S.scanned>0}
function L(){var wh=sum(S.st.wh),tr=sum(S.st.tr),pl=sum(S.st.pl),sold=sum(S.st.sold);var ord=S.po?S.po.units:0;
 var sales=S.sale?S.sale.c:0,ref=S.refunded?S.refund:0;
 return {ord:ord,wh:wh,tr:tr,pl:pl,sold:sold,away:Math.max(0,ord-wh-tr-pl-sold),cost:S.po?S.po.c:costC(),ret:S.po?S.po.r:retailC(),sales:sales,refunds:ref,net:sales-ref,
  purchases:(S.charged?1:0)-(S.refunded?1:0),credit:0}}

function lineErrs(i){var e=S.ed[i],o=[];
 if(e){if(P[i].sizes.some(function(s){return !qtyOk(e.q[s])}))o.push('Sizes: whole numbers 0–99');
  if(!(money(e.cost)>0))o.push('Cost: above €0, max 2 decimals');
  if(e.mode==='manual'){if(!(money(e.retail)>0))o.push('Retail: above €0, max 2 decimals');if(!String(e.why).trim())o.push('Manual price needs a short reason')}}
 if(lineUnits(i)===0)o.push('Add at least 1 piece');
 return o}
function allErrs(){var o=[];P.forEach(function(p,i){lineErrs(i).forEach(function(x){o.push(p.name+': '+x)})});if(roundErr())o.unshift('Rounding: a number above €0');return o}

/* keep edit buffers and the registered order in step with the lines */
function sync(){for(var i in S.ed){var e=S.ed[i];if(e.mode==='rule')e.retail=plain(ruleC(S.lines[i].cost))}
 if(S.po&&!locked()){S.po.units=totalUnits();S.po.c=costC();S.po.r=retailC()}}
function commit(i){var e=S.ed[i],l=S.lines[i];if(!e)return;
 P[i].sizes.forEach(function(s){if(qtyOk(e.q[s]))l.q[s]=parseInt(e.q[s],10)});
 var c=money(e.cost);if(c>0)l.cost=c;
 if(e.mode==='rule'){l.man=null;l.why=''}else{var r=money(e.retail);if(r>0)l.man=r;else if(l.man==null)l.man=retail(i);l.why=String(e.why).trim().slice(0,60)}}

/* ---------- helpers ---------- */
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function card(l,n,f,cls,ncls){return '<div class="k4 '+(cls||'')+'"><div class="l">'+l+'</div><div class="n '+(ncls||'')+'">'+n+'</div><div class="f">'+f+'</div></div>'}
function mono(t){return '<span class="mono">'+t+'</span>'}
function done(t){return '<div class="done" role="status"><span class="tk" aria-hidden="true">✓</span><span>'+t+'</span></div>'}
function img(i,cls){var p=P[i];return '<img class="'+cls+'" src="'+p.img+'" alt="'+p.name+' — sample photo" loading="eager" decoding="async">'}

/* ---------- screens ---------- */
var main=null; /* {label, act, disabled, hint} */
function scr(){var s=S.step;main=null;
 return s===0?s0():s===1?s1():s===2?s2():s===3?s3():s===4?s4():s===5?s5():s6()}
function head(eyb,title,sub){return '<p class="eyb">'+eyb+'</p><h2 id="sh">'+title+'</h2><p class="sub">'+sub+'</p>'}
/* the heading takes focus after a step change, then drops its tabindex so it is not a click target */
function focusEl(el){if(el.id==='sh'){el.setAttribute('tabindex','-1');el.addEventListener('blur',function(){el.removeAttribute('tabindex')},{once:true})}el.focus({preventScroll:true})}
function eyb(){return 'Step '+S.step+' of 6'}

function s0(){main={label:'Start the scenario',act:'next'};var n=totalUnits();
 return head('Workbench','Follow '+n+' pieces from order to return','Aristos orders '+n+' Balenciaga pieces. They reach Parklane, one sells, comes back, and every number still adds up.')+
 '<div class="body"><div class="cards c3">'+card('Pieces',String(n),'one Balenciaga order')+card('Places','4','warehouse, road, shop, sold')+card('Steps','6','about two minutes')+'</div>'+
 '<div class="path" aria-label="Route"><span class="pn">Order</span><span class="ar" aria-hidden="true">→</span><span class="pn">Central warehouse</span><span class="ar" aria-hidden="true">→</span><span class="pn">Parklane</span><span class="ar" aria-hidden="true">→</span><span class="pn">Till</span><span class="ar" aria-hidden="true">→</span><span class="pn">Return</span><span class="ar" aria-hidden="true">→</span><span class="pn">Check</span></div></div>'}

function det(rows){return '<div class="det'+(S.det?' open':'')+'" id="det"><dl>'+rows.map(function(r){return '<dt>'+r[0]+'</dt><dd>'+r[1]+'</dd>'}).join('')+'</dl></div>'}

function ruleBlock(){var lk=locked(),cur=S.round;
 var h='<div class="blk rule" id="rule"><h3>Price rule</h3><div class="fx" id="rulefx">cost × 2.75 → +19% VAT → round up to '+rLabel()+'</div>';
 h+='<div class="row"><div class="seg" role="group" aria-label="Round up to">'+ROUNDS.map(function(r){return '<button type="button" data-act="round" data-r="'+r+'" aria-pressed="'+(cur===r)+'"'+(lk?' disabled':'')+'>€'+r+'</button>'}).join('')+
  '<button type="button" data-act="round" data-r="c" aria-pressed="'+(cur==='c')+'"'+(lk?' disabled':'')+'>Custom</button></div>';
 if(cur==='c')h+='<div class="fld"><label for="rcust">Custom step, €</label><input class="in" id="rcust" type="text" inputmode="decimal" autocomplete="off" placeholder="e.g. 20" value="'+esc(S.roundC)+'" data-act="rcust"'+(roundErr()?' aria-invalid="true"':'')+(lk?' disabled':'')+'></div>';
 h+='</div>'+(roundErr()?'<p class="err" role="alert">Rounding: a number above €0</p>':'')+
  '<span class="hint">'+(lk?'Locked · goods are arriving':'Owner default: up to €5 (21 Nov)')+'</span></div>';
 return h}

function plistBlock(i){var h='<div class="plist" id="pl'+i+'" aria-label="'+P[i].name+' price lists">';
 CH.forEach(function(c){var id='adj'+i+c.k,a=c.k==='pos'?0:adjV(c.k);
  h+='<div class="pr" data-ch="'+c.k+'"><b>'+c.n+'</b>'+
   (c.k==='pos'?'<span class="base">base price</span>':'<span class="aj"><input class="in" id="'+id+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(S.adj[c.k])+'" data-act="adj" data-k="'+c.k+'" aria-label="'+c.n+' adjustment, percent"'+(isNaN(a)?' aria-invalid="true"':'')+'>%</span>')+
   '<span class="pv" data-cp="'+i+c.k+'">'+eurS(chanC(i,c.k))+'</span><span class="tag '+(c.ok?'rule':'off')+'">'+c.sync+'</span></div>'});
 var bad=CH.filter(function(c){return c.k!=='pos'&&isNaN(adjV(c.k))}).length;
 if(bad)h+='<p class="err" role="alert">Adjustment: −50% to 100%</p>';
 h+='<p class="pnote">Mockup · channel sync is not built yet (no dev ticket yet). Adjustment applies to all lines.</p></div>';
 return h}

function lineBlock(i){var p=P[i],l=S.lines[i],e=S.ed[i],lk=locked(),r=retail(i),rr=ruleC(l.cost);
 var h='<div class="line" data-line="'+i+'"><div class="lh">'+img(i,'ph')+'<div class="nm"><b>'+p.name+'</b><small>'+p.colour+' · '+mono(p.sku)+'</small></div><div class="act">'+
  (lk?'<span class="lock">Locked · goods arriving</span>':(e?'':'<button class="btn s" type="button" data-act="edit" data-i="'+i+'" aria-label="Edit '+p.name+'">Edit</button>'))+
  '<button class="btn s dt" type="button" data-act="pl" data-i="'+i+'" aria-expanded="'+!!S.pl[i]+'" aria-controls="pl'+i+'">Price lists</button></div></div>';
 h+='<div class="pst"><span>Cost<b data-cost="'+i+'">'+eur(l.cost)+'</b></span><span>Retail price<b data-ret="'+i+'">'+eurS(r)+'</b></span>'+
  '<span class="rl" data-rule="'+i+'">by rule '+eur(rawC(l.cost))+' → '+eurS(rr)+'</span>'+
  (l.man!=null?'<span class="tag man" data-mode="'+i+'">manual'+(l.why?' · '+esc(l.why):'')+'</span>':'<span class="tag rule" data-mode="'+i+'">by rule</span>')+'</div>';
 if(e){var er=lineErrs(i);
  h+='<div class="edf" data-edit="'+i+'"><div class="sizes">'+p.sizes.map(function(s){var id='q'+i+'-'+s.replace(/\s/g,'');return '<div class="sz"><label for="'+id+'">'+s+'</label><input id="'+id+'" type="text" inputmode="numeric" autocomplete="off" value="'+esc(e.q[s])+'" data-act="qty" data-i="'+i+'" data-s="'+s+'" aria-label="'+p.name+' size '+s+' quantity"'+(qtyOk(e.q[s])?'':' aria-invalid="true"')+'></div>'}).join('')+'</div>';
  h+='<div class="row"><div class="fld"><label for="c'+i+'">Cost per unit, €</label><input class="in" id="c'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(e.cost)+'" data-act="cost" data-i="'+i+'"'+(money(e.cost)>0?'':' aria-invalid="true"')+'></div>'+
   '<div class="fld"><label for="r'+i+'">Retail price, €</label><input class="in" id="r'+i+'" type="text" inputmode="decimal" autocomplete="off" value="'+esc(e.retail)+'" data-act="retail" data-i="'+i+'"'+(e.mode==='manual'&&!(money(e.retail)>0)?' aria-invalid="true"':'')+'></div>'+
   (e.mode==='manual'?'<div class="fld wide"><label for="w'+i+'">Reason for manual price</label><input class="in w" id="w'+i+'" type="text" autocomplete="off" maxlength="60" placeholder="e.g. brand RRP" value="'+esc(e.why)+'" data-act="why" data-i="'+i+'"'+(String(e.why).trim()?'':' aria-invalid="true"')+'></div><button class="btn s" type="button" data-act="userule" data-i="'+i+'">Use rule '+eurS(rr)+'</button>':'')+
   '</div>';
  if(er.length)h+='<div class="errs" role="alert">'+er.map(function(x){return '<p class="err">'+x+'</p>'}).join('')+'</div>';
  h+='<div class="row"><button class="btn s" type="button" data-act="done" data-i="'+i+'"'+(er.length?' disabled':'')+'>Done</button></div></div>'}
 else h+='<div class="sizes">'+p.sizes.filter(function(s){return l.q[s]>0}).map(function(s){return '<span class="szv">'+s+' <b>×'+l.q[s]+'</b></span>'}).join('')+'</div>';
 if(S.pl[i])h+=plistBlock(i);
 h+='<div class="lf"><span><b data-lu="'+i+'">'+lineUnits(i)+'</b> pcs</span><span>At cost <b data-lt="'+i+'">'+eur(lineUnits(i)*l.cost)+'</b></span><span>Retail <b data-lr="'+i+'">'+eurS(lineUnits(i)*r)+'</b></span></div></div>';
 return h}

function s1(){var reg=!!S.po,n=totalUnits(),er=allErrs();
 main=reg?{label:'Next: goods arrive',act:'next',disabled:er.length>0,hint:er[0]||''}:{label:'Confirm order',act:'register',disabled:er.length>0,hint:er[0]||''};
 var h=head(eyb(),'New order','Aristos adds three Balenciaga lines by hand. Edit any line; totals update.');
 h+='<div class="body"><div class="meta"><span>Supplier <b>Balenciaga</b></span><span>Season <b class="mono">SS27</b></span><span>Ship to <b>Central warehouse</b></span><span>Buyer <b>Aristos</b></span></div>';
 h+='<div class="cards">'+card('Pieces','<span id="cpcs">'+n+'</span>','across '+P.length+' lines')+card('Order at cost','<span id="ccost">'+eur(costC(),false)+'</span>','what we pay')+card('Retail value','<span id="cret">'+eur(retailC(),false)+'</span>','prices incl. VAT 19%')+
   card('Status',reg?'Confirmed':'Draft',reg?mono(PO_NO):'not sent yet',reg?'ok':'','t')+'</div>';
 if(reg)h+=done('Order '+mono(PO_NO)+' confirmed'+(locked()?'':' · editable until goods arrive'));
 h+=ruleBlock();
 P.forEach(function(p,i){h+=lineBlock(i)});
 h+='<div class="tot"><span>Order total at cost</span><b id="ordtot">'+eur(costC())+'</b></div>';
 h+='<div class="tot"><span>Retail value · incl. VAT 19%</span><b id="rettot">'+eur(retailC())+'</b></div></div>';
 h+=det([['Order type','Manual order, typed by the buyer. No supplier document attached.'],['Buyer','Aristos'],['Order number',reg?mono(PO_NO)+' · Confirmed':'Given on confirm: '+mono(PO_NO)]].concat(P.map(function(p,i){var l=S.lines[i],rr=ruleC(l.cost);
   return [p.name+' price',mono(eur(l.cost)+' × 2.75 × 1.19 = '+eur(rawC(l.cost))+' → up to '+rLabel()+' = '+eurS(rr))+(l.man!=null?' · manual '+mono(eurS(l.man))+' ('+esc(l.why||'no reason yet')+')':'')+(retail(i)===p.cat?' · matches catalog':' · catalog '+mono(eurS(p.cat)))]})).concat([
   ['Line totals at cost',P.map(function(p,i){return mono(lineUnits(i)+' × '+eur(S.lines[i].cost)+' = '+eur(lineUnits(i)*S.lines[i].cost))}).join('<br>')],
   ['Retail prices','Include VAT 19%. Cost is before VAT. Retail price is the store (POS) price.'],
   ['Price lists','Store, own website, Farfetch, other marketplaces. Each channel: retail × (1 + adjustment), same rounding. Mockup · channel sync is not built yet (no dev ticket yet).']]));
 return h}

function s2(){var n=S.po.units,k=S.scanned,u=units();
 if(k<n)main={label:'Scan next ('+(k+1)+' of '+n+')',act:'scan'};else if(!S.tr)main={label:'Accept and send to the shops',act:'accept'};else main={label:'Next: Parklane receives',act:'next'};
 var h=head(eyb(),'Goods arrive at Central warehouse','Scan each piece as it comes off the truck. When all '+n+' are in, send them on.');
 h+='<div class="body"><div class="cards">'+card('Scanned',k+' of '+n,k<n?'keep scanning':'all pieces here',k===n?'ok':'')+card('At warehouse',String(sum(S.st.wh)),'Central warehouse')+card('Left to scan',String(n-k),k<n?'still on the truck':'nothing missing')+card('Goes to','Parklane','Balenciaga rule','','t')+'</div>';
 h+='<div class="progress" aria-hidden="true"><i style="width:'+Math.round(k/n*100)+'%"></i></div>';
 if(S.tr)h+=done('Transfer '+mono(TR_NO)+' · '+n+' pieces on the way to Parklane');
 h+='<div class="scan" aria-label="Pieces">'+u.map(function(x,j){var on=j<k;return '<div class="su" data-on="'+(on?1:0)+'"'+(j===k-1?' data-last="1"':'')+'><span class="bx" aria-hidden="true">'+(on?'✓':'')+'</span><span class="ix">'+(j+1)+'</span>'+img(x.i,'th')+'<span>'+P[x.i].name+' <span class="s">'+x.s+'</span></span><span class="s">'+(on?'in':'')+'</span></div>'}).join('')+'</div></div>';
 h+=det([['Order',mono(PO_NO)],['Where','Central warehouse. Shops only get goods by transfer.'],['Scanned per line',P.map(function(p,i){var c=u.slice(0,k).filter(function(x){return x.i===i}).length;return p.name+': '+mono(c+' of '+lineUnits(i))}).join('<br>')],
  ['Shop rule','Brand → shop: Balenciaga → Parklane, all '+n+' pieces.'],['Transfer',S.tr?mono(TR_NO)+' · Central warehouse → Parklane · in transit':'Created on accept: '+mono(TR_NO)],['Prices','Locked from the first scan.']]);
 return h}

function s3(){var n=S.po.units;var tr=sum(S.st.tr),pl=sum(S.st.pl);
 main=S.recv?{label:'Next: sale at the till',act:'next'}:{label:'Receive '+n+' of '+n,act:'receive'};
 var h=head(eyb(),'Parklane receives the transfer','The shop checks the box against the list and takes the pieces in.');
 h+='<div class="body"><div class="cards">'+card('On the road',String(tr),'transfer '+mono(TR_NO))+card('At Parklane',String(S.recv?n:0),S.recv?'received today':'not yet')+card('Can sell',String(S.recv?pl:0),S.recv?'on the shop floor':'after receiving',S.recv?'ok':'')+card('Expected',String(n),'pieces on the list')+'</div>';
 if(S.recv)h+=done(n+' of '+n+' received. Ready to sell.');
 h+='<div class="route"><div class="place"><b>Central warehouse</b><span>'+sum(S.st.wh)+'</span><small>pieces</small></div><div class="mid"><svg viewBox="0 0 120 20" aria-hidden="true"><path d="M2 10H112" stroke="rgba(252,86,9,.8)" stroke-width="1.4" stroke-dasharray="4 4"/><path d="M108 5l6 5-6 5" fill="none" stroke="rgba(252,86,9,.9)" stroke-width="1.4"/></svg><span>In transit '+mono(String(tr))+'</span></div><div class="place"><b>Parklane</b><span>'+pl+'</span><small>can sell</small></div></div></div>';
 h+=det([['Transfer',mono(TR_NO)+' · Central warehouse → Parklane'],['Status',S.recv?'Received':'In transit'],['Received',S.recv?mono(n+' of '+n)+' · no difference':'Waiting'],['Order',mono(PO_NO)]]);
 return h}

function stockOf(i){var t=0;for(var k in S.st.pl)if(k.indexOf(i+'|')===0)t+=S.st.pl[k];return t}
function s4(){var price=S.basket?retail(S.basket.i):0;
 if(S.charged)main={label:'Next: three days later',act:'next'};
 var h=head(eyb(),'Sale at the till · Parklane','Find Daria L., add one piece, charge her card once.');
 h+='<div class="body"><div class="till"><div style="display:grid;gap:14px;min-width:0">';
 h+='<div class="blk find"><label for="phone">Client phone · type the last digits</label><input id="phone" type="tel" inputmode="numeric" autocomplete="off" placeholder="e.g. 214" value="'+esc(S.phone)+'" data-act="phone"'+(S.charged?' disabled':'')+'>'+
  (S.client?'<div class="cli" id="clientfound"><span class="av">'+CLIENT.ini+'</span><div><b>'+CLIENT.name+'</b><small>'+CLIENT.mask+'</small></div></div>':(S.phone.replace(/\D/g,'').length>=3?'<span class="hint">No client with these digits</span>':''))+'</div>';
 h+='<div class="tiles">'+P.map(function(p,i){return '<button type="button" class="tile" data-act="pick" data-i="'+i+'" aria-pressed="'+(S.pick===i)+'"'+(S.charged?' disabled':'')+'>'+img(i,'tim')+'<span class="tx"><small>Balenciaga</small><b>'+p.name+'</b><span>'+p.colour+' · '+stockOf(i)+' in stock</span><em data-tp="'+i+'">'+eurS(retail(i))+'</em></span></button>'}).join('')+'</div>';
 if(S.pick!==null){var p=P[S.pick];h+='<div class="blk"><h3>'+p.name+' · sizes at Parklane</h3><div class="szs">'+p.sizes.map(function(s){var c=S.st.pl[key(S.pick,s)]||0;return '<button type="button" class="szb" data-act="size" data-s="'+s+'" aria-pressed="'+(S.size===s)+'"'+(c===0||S.charged?' disabled':'')+'><b>'+s+'</b><small>'+c+' left</small></button>'}).join('')+'</div>'+
  (S.charged?'':'<div style="margin-top:12px"><button class="btn s" type="button" data-act="addb"'+(S.size?'':' disabled')+'>Add to basket</button></div>')+'</div>'}
 h+='</div><div class="blk bask"><h3>Basket</h3>';
 if(S.basket){var bp=P[S.basket.i];h+='<div class="bi" id="bline"><span class="it">'+img(S.basket.i,'th l')+'<span><b>'+bp.name+'</b><br><span class="mute">Size '+S.basket.s+' · 1 pc</span></span></span><span class="mono">'+eur(price)+'</span></div><div class="bi"><span>Total</span><span class="mono" id="btotal">'+eur(price)+'</span></div><div class="vat" id="bvat">incl. VAT 19%: '+eur(vatC(price))+'</div>'}
 else h+='<p class="hint" style="margin:0">Pick a piece and a size.</p>';
 h+='<div><div class="seg" role="group" aria-label="Payment"><button type="button" aria-pressed="true" data-act="pay">Card</button></div></div>';
 var ready=S.client&&S.basket;
 h+='<button type="button" class="btn p big charge" id="charge" data-act="charge"'+(S.charged||!ready?' disabled':'')+'>'+(S.charged?'✓ Paid on terminal · recorded once':'Paid on terminal · '+eurS(price))+'</button>';
 if(!S.charged&&ready)h+='<span class="hint">Take the card on the terminal first. ORVUM is not linked to the bank: press only when the terminal says paid.</span>';
 if(!S.charged&&!ready)h+='<span class="hint">'+(!S.client?'Find the client first':'Add a piece to the basket')+'</span>';
 if(S.charged)h+='<div class="rcpt" id="receipt"><span class="it" style="display:flex;gap:10px;align-items:center">'+img(S.sale.i,'th l')+'<span>'+P[S.sale.i].name+' · '+S.sale.s+'</span></span><span>Receipt '+mono(RC_NO)+'</span><span>Paid by card '+mono(CARD)+'</span><span class="mono" id="rcamt">'+eur(S.sale.c)+'</span></div>';
 h+='</div></div></div>';
 h+=det([['Shown here','Only pieces from '+mono(PO_NO)+' at Parklane.'],['Receipt',S.charged?mono(RC_NO):'Given after the charge: '+mono(RC_NO)],['Price',S.basket?mono(eur(price))+' incl. VAT 19% · store (POS) price list':'—'],['Net of VAT',S.basket?mono(eur(price-vatC(price))):'—'],['VAT 19%',S.basket?mono(eur(price)+' − '+eur(price)+' / 1.19 = '+eur(vatC(price))):'—'],['Charge guard','The button locks after the first tap. One sale, one charge.']]);
 return h}

function s5(){var c=S.sale.c,b=S.sale;
 if(!S.open)main={label:'Open client card',act:'open'};else if(!S.ret)main={label:'Return 1 item',act:'ret'};else if(!S.refunded)main={label:'Refund '+eur(c)+' to card',act:'refund'};else main={label:'Next: check',act:'next'};
 var h=head(eyb(),'Three days later · Return','Daria L. brings the piece back. Refund her card and put it back on sale.');
 h+='<div class="body"><div class="cards c3">'+card('She paid',eurS(c),'receipt '+mono(RC_NO))+card('Refund',S.refunded?eurS(S.refund):'€0',S.refunded?'to the same card':'not yet',S.refunded?'ok':'')+card('Can sell again',String(S.st.pl[key(b.i,b.s)]||0),P[b.i].name+' '+b.s)+'</div>';
 if(S.refunded)h+=done('Refunded '+mono(eur(S.refund))+' to card '+mono(CARD)+'. Piece back on sale.');
 if(S.open){h+='<div class="blk" id="clientcard"><div class="cli" style="margin-bottom:12px"><span class="av">'+CLIENT.ini+'</span><div><b>'+CLIENT.name+'</b><small>'+CLIENT.mask+'</small></div></div><h3>History</h3><div class="hist"><div class="hr"><div class="it" style="display:flex;gap:12px;align-items:center">'+img(b.i,'th l')+'<div><b>'+P[b.i].name+' · '+b.s+'</b><small>'+mono(RC_NO)+' · Parklane · '+mono(eur(c))+'</small></div></div><span class="tag '+(S.refunded?'ret':'paid')+'">'+(S.refunded?'Returned':'Paid')+'</span></div></div></div>'}
 if(S.ret&&!S.refunded)h+='<div class="blk" id="refundbox"><h3>Refund</h3><div class="bi"><span>To the same card '+mono(CARD)+'</span><span class="mono">'+eur(c)+'</span></div><div class="vat">incl. VAT 19%: '+eur(vatC(c))+' · the amount she paid</div></div>';
 h+='</div>';
 h+=det([['Return',S.refunded?mono(RT_NO):'Given on refund: '+mono(RT_NO)],['Linked receipt',mono(RC_NO)],['Refund amount','What was actually paid: '+mono(eur(c))],['Refund to','Original card '+mono(CARD)+'. Store credit stays '+mono('€0.00')+'.'],['Stock','Back to Parklane, sellable.']]);
 return h}

function checks(){var l=L(),cost=costC(),ret=retailC(),man=S.lines.filter(function(x){return x.man!=null}).length;
 return [
  {ok:l.ord===totalUnits()&&l.ord===l.wh+l.tr+l.pl+l.sold&&l.away===0,t:'Every piece is accounted for',e:'Ordered '+l.ord+' = warehouse '+l.wh+' + in transit '+l.tr+' + Parklane '+l.pl+' + sold '+l.sold},
  {ok:l.sales-l.refunds===l.net&&l.refunds===(S.sale?S.sale.c:-1)&&l.net===0,t:'Money in equals money out',e:'Sales '+eur(l.sales)+' − refunds '+eur(l.refunds)+' = '+eur(l.net)},
  {ok:!!S.po&&S.po.c===cost&&l.cost===cost,t:'Order value at cost unchanged',e:PO_NO+' · '+eur(l.cost)+' = lines '+eur(cost)},
  {ok:!!S.po&&S.po.r===ret&&S.lines.every(function(x){return x.man==null||!!x.why}),t:'Retail prices are explained',e:'Retail value '+eur(ret)+' · '+(P.length-man)+' by rule, '+man+' manual with reason'},
  {ok:l.purchases===0&&S.refunded,t:'Client card is right',e:CLIENT.name+' · purchases '+l.purchases+' · sale shown as returned'}
 ]}
function s6(){var c=checks(),okn=c.filter(function(x){return x.ok}).length,l=L();
 main={label:'Start again',act:'reset'};
 var h=head(eyb(),'Check · everything adds up','Each piece and each euro is in one place. Nothing lost, nothing counted twice.');
 h+='<div class="body"><div class="cards">'+card('Pieces ordered',String(l.ord),'one order')+card('At Parklane',String(l.pl),'all can sell')+card('Net money',eur(l.net,false),'sale minus refund')+card('Checks passed',okn+' of '+c.length,okn===c.length?'all green':'look below',okn===c.length?'ok':'')+'</div>';
 h+='<div class="chk">'+c.map(function(x,j){return '<div class="cr" data-ok="'+(x.ok?1:0)+'" data-chk="'+j+'"><span class="tk" aria-hidden="true">'+(x.ok?'✓':'✗')+'</span><div><b>'+x.t+' '+(x.ok?'<span class="okc">✓</span>':'')+'</b><div class="eq">'+x.e+'</div></div></div>'}).join('')+'</div></div>';
 h+=det([['Pieces','Ordered '+mono(l.ord)+' across '+P.length+' lines; scanned '+mono(S.scanned)+'; transfer '+mono(TR_NO)+' received '+mono(l.ord)],
  ['Lines',P.map(function(p,i){return p.name+' '+mono(lineUnits(i)+' × '+eur(S.lines[i].cost)+' · retail '+eurS(retail(i)))+(S.lines[i].man!=null?' (manual: '+esc(S.lines[i].why)+')':'')}).join('<br>')],
  ['Money','Sale '+mono(RC_NO)+' '+mono(eur(l.sales))+'; refund '+mono(RT_NO)+' '+mono(eur(l.refunds))],['Cost','Recomputed from the lines: '+mono(eur(costC()))],['Retail value','Recomputed from the lines: '+mono(eur(retailC()))],['VAT','Sale VAT '+mono(eur(S.sale?vatC(S.sale.c):0))+' reversed by the refund']]);
 return h}

/* ---------- rail, bar, ledger ---------- */
function rail(){return '<h2>Steps</h2>'+STEPS.map(function(x,i){var s=i<S.max?'done':(i===S.max?'now':'next');var label=s==='done'?'Done':(s==='now'?'Now':'Next');
 var inner='<strong class="nb" aria-hidden="true">'+(s==='done'?'✓':(i===0?'·':i))+'</strong><b>'+x.t+'</b><small>'+label+' · '+x.s+'</small>';
 /* reached steps are real buttons; later steps are plain, visibly inert items (P-23) */
 if(i>S.max)return '<div class="st" data-s="next" aria-disabled="true">'+inner+'</div>';
 return '<button type="button" class="st" data-act="go" data-i="'+i+'" data-s="'+s+'"'+(i===S.step?' aria-current="step"':'')+' aria-label="'+(i===0?'Start':'Step '+i+' '+x.t)+', '+label+'">'+inner+'</button>'}).join('')}
function bar(){return '<div class="segs">'+STEPS.map(function(x,i){var s=i<S.max?'done':(i===S.max?'now':'next');return '<i data-s="'+s+'"></i>'}).join('')+'</div><p>'+(S.step?'Step <b>'+S.step+' of 6</b> · ':'<b>Before you start</b> · ')+STEPS[S.step].t+'</p>'}
var prevL=null;
function row(k,label,val,cls){return '<div class="lr '+(cls||'')+'" data-k="'+k+'"><span>'+label+'</span><b data-l="'+k+'">'+val+'</b></div>'}
function ledger(){var l=L(),dr=S.po?'':' · draft';
 var h='<div class="lg"><h3>Stock by place</h3>'+row('ord','Ordered',l.ord,'dim')+(S.po&&l.away?row('away','Not arrived yet',l.away,'dim'):'')+row('wh','Central warehouse',l.wh)+row('tr','In transit',l.tr)+row('pl','Parklane',l.pl)+row('sold','Sold',l.sold)+'</div>';
 h+='<div class="lg"><h3>Money</h3>'+row('cost','Order at cost'+dr,eur(l.cost),S.po?'':'dim')+row('ret','Retail value'+dr,eur(l.ret),S.po?'':'dim')+row('sales','Sales incl. VAT',eur(l.sales))+row('refunds','Refunds',eur(l.refunds))+row('net','Net',eur(l.net),'sum')+'</div>';
 h+='<div class="lg"><h3>Client card</h3>'+(S.client||S.charged?'<div class="lc"><span class="av">'+CLIENT.ini+'</span><div><b>'+CLIENT.name+'</b><small>'+CLIENT.mask+'</small></div></div>'+row('pur','Purchases',l.purchases)+row('credit','Store credit',eur(l.credit))+(S.charged?'<p class="lnote">'+RC_NO+' · '+(S.refunded?'returned':'paid')+'</p>':''):'<p class="lnote" style="margin:0">Found at the till in step 4</p>')+'</div>';
 return h}
function bumpChanged(){var l=L();if(prevL){var map={ord:'ord',wh:'wh',tr:'tr',pl:'pl',sold:'sold',cost:'cost',ret:'ret',sales:'sales',refunds:'refunds',net:'net',purchases:'pur'};for(var k in l){if(prevL[k]!==l[k]&&map[k]){var el=document.querySelector('.lr[data-k="'+map[k]+'"]');if(el){el.classList.remove('bump');void el.offsetWidth;el.classList.add('bump')}}}}prevL=l}

function render(focusId){
 var a=document.activeElement,aid=focusId||(a&&a.id),sel=null;try{if(a&&a.selectionStart!=null)sel=a.selectionStart}catch(e){}
 sync();
 document.getElementById('rail').innerHTML=rail();
 document.getElementById('bar').innerHTML=bar();
 var body=scr();
 var f='<div class="foot"><button type="button" class="btn dt" data-act="det" aria-expanded="'+S.det+'" aria-controls="det">Details</button><span class="sp"></span>'+
  (main&&main.hint?'<span class="hint" id="mainhint">'+main.hint+'</span>':'')+
  (main?'<button type="button" class="btn p big" id="main" data-act="'+main.act+'"'+(main.disabled?' disabled':'')+'>'+main.label+'</button>':'')+'</div>';
 var sc=document.getElementById('screen');
 var i=body.lastIndexOf('<div class="det');
 sc.innerHTML=i>=0?body.slice(0,i)+f+body.slice(i):body+f;
 document.getElementById('lgbody').innerHTML=ledger();
 bumpChanged();
 if(aid){var el=document.getElementById(aid);if(el&&!el.disabled){focusEl(el);try{if(sel!=null&&el.setSelectionRange&&el.type==='text')el.setSelectionRange(sel,sel)}catch(e){}}}
 save()}

/* ---------- actions ---------- */
function go(i){if(i<0||i>S.max)return;S.step=i;S.det=false;render();var h=document.getElementById('sh');if(h&&document.activeElement===document.body)focusEl(h);window.scrollTo({top:0})}
var A={
 reset:function(){S=fresh();prevL=null;render('sh');window.scrollTo({top:0})},
 next:function(){if(S.step===1&&allErrs().length)return;var n=S.step+1;if(n>6)return;S.max=Math.max(S.max,n);go(n);var h=document.getElementById('sh');if(h)focusEl(h)},
 go:function(e){go(+e.dataset.i)},
 det:function(){S.det=!S.det;render()},
 edit:function(e){if(locked())return;var i=+e.dataset.i,l=S.lines[i],q={};P[i].sizes.forEach(function(s){q[s]=String(l.q[s]||0)});
  S.ed[i]={q:q,cost:(l.cost/100).toFixed(2),retail:plain(retail(i)),why:l.why||'',mode:l.man!=null?'manual':'rule'};render('c'+i)},
 done:function(e){var i=+e.dataset.i;if(lineErrs(i).length)return;delete S.ed[i];render()},
 userule:function(e){var i=+e.dataset.i,d=S.ed[i];if(!d)return;d.mode='rule';d.why='';commit(i);render('r'+i)},
 pl:function(e){var i=+e.dataset.i;S.pl[i]=!S.pl[i];render()},
 round:function(e){if(locked())return;S.round=e.dataset.r;render(S.round==='c'?'rcust':null)},
 register:function(){if(S.po||allErrs().length)return;S.po={no:PO_NO,units:totalUnits(),c:costC(),r:retailC()};render('main')},
 scan:function(){if(!S.po||S.scanned>=S.po.units)return;S.ed={};var u=units()[S.scanned];add(S.st.wh,key(u.i,u.s),1);S.scanned++;render('main')},
 accept:function(){if(S.tr||S.scanned<S.po.units)return;for(var k in S.st.wh)add(S.st.tr,k,S.st.wh[k]);S.st.wh={};S.tr=TR_NO;render('main')},
 receive:function(){if(S.recv||!S.tr)return;for(var k in S.st.tr)add(S.st.pl,k,S.st.tr[k]);S.st.tr={};S.recv=true;render('main')},
 pick:function(e){if(S.charged)return;var i=+e.dataset.i;if(S.pick!==i){S.pick=i;S.size=null}render()},
 size:function(e){if(S.charged)return;S.size=e.dataset.s;render()},
 addb:function(){if(S.charged||S.pick===null||!S.size)return;if(!(S.st.pl[key(S.pick,S.size)]>0))return;S.basket={i:S.pick,s:S.size};render()},
 pay:function(){S.pay='card';render()},
 charge:function(e){if(S.charged){render();return}if(!S.client||!S.basket)return;e.disabled=true;var k=key(S.basket.i,S.basket.s);if(!(S.st.pl[k]>0))return;
  S.charged=true;add(S.st.pl,k,-1);add(S.st.sold,k,1);S.sale={i:S.basket.i,s:S.basket.s,c:retail(S.basket.i),rc:RC_NO};render('main')},
 open:function(){if(!S.charged)return;S.open=true;render('main')},
 ret:function(){if(!S.open)return;S.ret=1;render('main')},
 refund:function(){if(S.refunded||!S.ret)return;var k=key(S.sale.i,S.sale.s);S.refunded=true;S.refund=S.sale.c;add(S.st.sold,k,-1);add(S.st.pl,k,1);render('main')}
};
document.addEventListener('click',function(ev){var b=ev.target.closest('[data-act]');if(!b||b.tagName==='INPUT')return;if(b.disabled)return;var f=A[b.dataset.act];if(f)f(b)});
document.addEventListener('input',function(ev){var t=ev.target;if(!t.dataset)return;var act=t.dataset.act,i=+t.dataset.i,e=S.ed[i];
 if((act==='qty'||act==='cost'||act==='retail'||act==='why')&&(!e||locked()))return;
 if(act==='qty'){e.q[t.dataset.s]=t.value.slice(0,4);commit(i);render(t.id)}
 else if(act==='cost'){e.cost=t.value.slice(0,12);commit(i);render(t.id)}
 else if(act==='retail'){e.retail=t.value.slice(0,12);e.mode='manual';commit(i);render(t.id)}
 else if(act==='why'){e.why=t.value.slice(0,60);commit(i);render(t.id)}
 else if(act==='rcust'){if(locked())return;S.roundC=t.value.slice(0,10);render(t.id)}
 else if(act==='adj'){S.adj[t.dataset.k]=t.value.slice(0,6);render(t.id)}
 else if(act==='phone'){if(S.charged)return;S.phone=t.value.slice(0,20);var d=S.phone.replace(/\D/g,'');S.client=d.length>=3&&CLIENT.digits.slice(-d.length)===d;render('phone')}});
document.addEventListener('keydown',function(ev){if(ev.key==='Escape'&&S.det){S.det=false;render()}});
/* a photo that fails to load keeps its alt text for screen readers and leaves a neutral box */
document.addEventListener('error',function(ev){var t=ev.target;if(t&&t.tagName==='IMG')t.classList.add('noimg')},true);
/* expose read-only state for the mockup's own checks */
window.__journey={state:function(){return JSON.parse(JSON.stringify(S))},ledger:L,retail:retail,channel:chanC};
render();
})();
