
/* ===== B v2 · one synthetic dataset behind every number (home, stores, workbench agree by construction) ===== */
var VAT=0.19;
function rng(seed){var s=seed>>>0;return function(){s=(s*1664525+1013904223)>>>0;return s/4294967296}}
function hsh(t){var h=2166136261;for(var i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function eur(c){var n=Math.abs(c)/100,s=n.toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2});return (c<0?'−':'')+'€'+s}
function eur0(c){var n=Math.round(Math.abs(c)/100);return (c<0?'−':'')+'€'+n.toLocaleString('en-GB')}
function eurk(c){var n=Math.abs(c)/100,s=n>=1e6?(n/1e6).toFixed(2)+'M':n>=1e4?Math.round(n/1e3)+'k':n>=1e3?(n/1e3).toFixed(1)+'k':Math.round(n)+'';return (c<0?'−':'')+'€'+s}
function pct(x,d){if(x===null||isNaN(x)||!isFinite(x))return 'n/a';return (x*100).toFixed(d==null?1:d)+'%'}
function sgn(x,d){if(x===null||isNaN(x)||!isFinite(x))return 'n/a';return (x>0?'+':x<0?'−':'±')+Math.abs(x*100).toFixed(d==null?1:d)+'%'}
function num(n){return Math.round(n).toLocaleString('en-GB')}

var CATS=[
 {n:'Coats',gm:.62,s:[['Down Parka',495000],['Cashmere Coat',490000],['Trench Coat',445000]],sz:['XS','S','M','L']},
 {n:'Knitwear',gm:.66,s:[['Cashmere Sweater',165000],['Knit Cardigan',149000],['Wool Sweater',150000]],sz:['XS','S','M','L']},
 {n:'Dresses',gm:.64,s:[['Silk Dress',115000],['Linen Shirt Dress',99000],['Midi Dress',145000]],sz:['34','36','38','40']},
 {n:'Bags',gm:.60,s:[['Dior Medium Bag',390000],['Hourglass Bag',275000],['Crossbody Bag',245000]],sz:['One size']},
 {n:'Shoes',gm:.61,s:[['Leather Loafer',135000],['Speed Trainer',89000],['Ankle Boot',115000]],sz:['37','38','39','40']},
 {n:'Accessories',gm:.68,s:[['Cashmere scarf',79000],['Leather belt',59000],['Wool beanie',29000]],sz:['One size']},
 {n:'Ready-to-wear',gm:.63,s:[['Wool Trousers',89000],['Pleated Skirt',69000],['Cotton Cap',28500],['Logo Socks',15000],['Oblique Socks',15000]],sz:['XS','S','M','L']}
];
var COMP={
 fb:{n:'First Boutique',sub:'3 stores · Cyprus',stores:[
  {id:'delmar',n:'Del Mar',a:'Limassol · seafront',w:6200000,ly:.11,md:.12,code:'DM',x:150,y:120},
  {id:'fourseasons',n:'Four Seasons',a:'Limassol · hotel arcade',w:4800000,ly:.06,md:.24,code:'FS',x:270,y:96},
  {id:'parklane',n:'Parklane',a:'Limassol · east',w:7600000,ly:.14,md:.09,code:'PL',x:380,y:74}]},
 demo:{n:'Demo company (synthetic)',sub:'2 stores · test tenant',stores:[
  {id:'harbour',n:'Harbour',a:'Paphos · marina',w:1400000,ly:.02,md:.16,code:'HB',x:110,y:150},
  {id:'oldtown',n:'Old Town',a:'Nicosia · centre',w:1100000,ly:-.04,md:.22,code:'OT',x:330,y:60}]}
};
var COMPANIES=[['fb','First Boutique','3 stores · Cyprus'],['demo','Demo company (synthetic)','2 stores · test tenant · shows how a second company looks'],['all','All companies · aggregated','5 stores · added up, not consolidated']];
var SEASONS=[['FW26','FW26','In season · week 14 of 26'],['SS27','SS27','Buying · no sales yet'],['SS26','SS26','Closed · full season only']];
var PERIODS=[['today','Today (Mon 9 Nov)','Stores open at 10:00'],['yesterday','Yesterday (Sun 8 Nov)','1 day'],['week','Last week (W44)','2–8 Nov · last full week'],['mtd','Month to date','1–8 Nov'],['std','Season to date','FW26 · W31–W44']];
var ROLES_L=[['owner','CEO / Owner','Ilya L. · everything'],['manager','Store manager','Nikos P. · Del Mar'],['advisor','Sales advisor','Anna V. · Del Mar · Sales Assistant OS'],['buyer','Buyer','Aristos · Buying & stock'],['finance','Finance','Elena F. · payables & bank']];
var F={company:'fb',season:'FW26',period:'week',role:'owner'};
function perOf(){if(F.season==='SS26')return {k:'full',l:'Full season SS26 (W10–W35)',short:'SS26'};
 if(F.season==='SS27')return {k:'none',l:'SS27 · no sales yet',short:'SS27'};
 return {today:{k:'today',l:'Today (Mon 9 Nov)',short:'today'},yesterday:{k:'yesterday',l:'Yesterday (Sun 8 Nov)',short:'Sun 8 Nov'},week:{k:'week',l:'Last week (W44)',short:'W44'},mtd:{k:'mtd',l:'Month to date (1–8 Nov)',short:'1–8 Nov'},std:{k:'std',l:'Season to date (W31–W44)',short:'season to date'}}[F.period]}
function storesOf(c){c=c||F.company;return c==='all'?COMP.fb.stores.concat(COMP.demo.stores):COMP[c].stores}
function compOfStore(id){return COMP.fb.stores.some(function(s){return s.id===id})?'fb':'demo'}

/* brands own styles (synthetic names; brands are partners, V-16) */
var BRAND_OF={'Down Parka':'Brunello Cucinelli','Cashmere Coat':'Brunello Cucinelli','Trench Coat':'Loro Piana','Cashmere Sweater':'Brunello Cucinelli','Knit Cardigan':'Loro Piana','Wool Sweater':'Dior','Silk Dress':'Zimmermann','Linen Shirt Dress':'Zimmermann','Midi Dress':'Zimmermann','Dior Medium Bag':'Dior','Hourglass Bag':'Balenciaga','Crossbody Bag':'Balenciaga','Leather Loafer':'Dior','Speed Trainer':'Balenciaga','Ankle Boot':'Balenciaga','Cashmere scarf':'Loro Piana','Leather belt':'Dior','Wool beanie':'Loro Piana','Wool Trousers':'Brunello Cucinelli','Pleated Skirt':'Zimmermann','Cotton Cap':'Balenciaga','Logo Socks':'Balenciaga','Oblique Socks':'Dior'};
var LYGM={delmar:.598,fourseasons:.585,parklane:.601,harbour:.6,oldtown:.61};
/* --- one ledger of receipt lines per store and season; every period is a filter over it, so periods nest exactly --- */
var MON=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],DOW=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],W44MON=Date.UTC(2026,10,2);
function dayLab(wk,dow,yr){var d=new Date(W44MON+((wk-44)*7+dow)*864e5-(yr?364*864e5:0));return DOW[dow]+' '+d.getUTCDate()+' '+MON[d.getUTCMonth()]}
function lineOf(r,cat,sty,units,md){var list=sty[1],disc=r()<md?[.2,.3,.4][Math.floor(r()*3)]:0,gross=Math.round(units*list*(1-disc)),net=Math.round(gross/(1+VAT)),cost=Math.round(units*list/(1+VAT)*(1-cat.gm-(r()-.5)*.03));
 return {units:units,full:units*list,gross:gross,net:net,cost:cost,disc:disc,list:list}}
var LEDGER={};
function seasonLines(st,season){var key=st.id+season;if(LEDGER[key])return LEDGER[key];var out=[];if(season==='SS27'){LEDGER[key]=out;return out}
 var r=rng(hsh('ledger'+key)),w0=season==='SS26'?10:31,w1=season==='SS26'?35:44,yr=season==='SS26',flat=[];CATS.forEach(function(c){c.s.forEach(function(s){flat.push([c,s])})});
 var DW=[.11,.11,.12,.14,.16,.22,.14],n=0;
 for(var wk=w0;wk<=w1;wk++){var target=(!yr&&wk===44)?st.w:Math.round(st.w*(yr?.9:1)*(.78+.34*r())),sum=0,g=0,late=(w1-wk)<4,pin=(st.id==='delmar'&&!yr&&wk===44);if(pin)target-=741500;
  while(sum<target-20000&&g<400){g++;var pick=flat[Math.floor(r()*flat.length)],rem=target-sum;
   if(pick[1][1]*.6>rem){var cheap=flat.filter(function(p){return p[1][1]*.6<=rem});if(!cheap.length)break;pick=cheap[Math.floor(r()*cheap.length)]}
   var u=r()<.88?1:2;if(u*pick[1][1]>rem*1.05)u=1;var ln=lineOf(r,pick[0],pick[1],u,late?st.md*1.25:st.md*.75);if(ln.gross>rem+8000)continue;
   var x=r(),dow=0,acc=0;for(var d=0;d<7;d++){acc+=DW[d];if(x<=acc){dow=d;break}}if(pin&&dow===6)dow=5;
   n++;sum+=ln.gross;ln.wk=wk;ln.dow=dow;ln.cat=pick[0].n;ln.style=pick[1][0];ln.brand=BRAND_OF[pick[1][0]];ln.store=st.n;ln.sid=st.id;
   ln.lab='R-'+st.code+'-'+(yr?'S':'')+String(wk*1000+n).slice(-5);ln.day=dayLab(wk,dow,yr);ln.size=pick[0].sz[Math.floor(r()*pick[0].sz.length)];ln.sub=ln.day+' · '+ln.size+(ln.disc?' · −'+Math.round(ln.disc*100)+'%':'');out.push(ln)}}
 if(st.id==='delmar'&&season==='FW26'){/* SEAMS v6: Del Mar Sun 8 Nov = POS end of day, 8 receipts, €7,415.00 by till (€2,465.00 confirmed + €4,950.00 awaiting transfer); the €1,314.00 basket with unknown outcome is not a sale */
  var byN={};CATS.forEach(function(c){c.s.forEach(function(x){byN[x[0]]=[c,x]})});
  [['R-1108-0178','Down Parka',1,'S','bank transfer · awaiting confirmation · Sofia M. (VIP)'],['R-DM-44901','Pleated Skirt',1,'38','card'],['R-DM-44902','Wool Trousers',1,'40','card'],['R-DM-44903','Cotton Cap',1,'M','card'],['R-DM-44904','Oblique Socks',1,'One size','card'],['R-DM-44905','Logo Socks',1,'One size','cash'],['R-DM-44906','Logo Socks',1,'One size','cash'],['R-DM-44907','Logo Socks',1,'One size','cash']].forEach(function(q){var cs=byN[q[1]],c=cs[0],list=cs[1][1],u=q[2],gross=u*list,net=Math.round(gross/(1+VAT));
   out.push({units:u,full:gross,gross:gross,net:net,cost:Math.round(net*(1-c.gm)),disc:0,list:list,wk:44,dow:6,cat:c.n,style:q[1],brand:BRAND_OF[q[1]],store:st.n,sid:st.id,lab:q[0],day:dayLab(44,6,false),size:q[3],sub:dayLab(44,6,false)+' · '+q[3]+' · '+q[4]})})}
 LEDGER[key]=out;return out}
function linesFor(st){var L=seasonLines(st,F.season),p=perOf().k;
 if(p==='full'||p==='std')return L;if(p==='none'||p==='today')return [];
 return L.filter(function(l){return p==='week'?l.wk===44:p==='yesterday'?(l.wk===44&&l.dow===6):(l.wk===44||(l.wk===43&&l.dow===6))})}
function leafOf(l){return node(l.lab,l.sub,[],{units:l.units,full:l.full,gross:l.gross,net:l.net,cost:l.cost,leaf:1,level:'Receipt line',disc:l.disc,list:l.list,store:l.store,style:l.style,brand:l.brand,day:l.day})}

/* --- tree helpers --- */
function node(lab,sub,kids,extra){var n={lab:lab,sub:sub||'',kids:kids||[]};for(var k in extra)n[k]=extra[k];return n}
function sumUp(n,keys){if(!n.kids.length&&!n.leaf){keys.forEach(function(k){if(n[k]==null)n[k]=0})}if(n.kids.length){n.kids.forEach(function(c){sumUp(c,keys)});keys.forEach(function(k){n[k]=n.kids.reduce(function(a,c){return a+(c[k]||0)},0)})}return n}
function derive(root){(function d(n){n.gp=n.net-n.cost;n.gm=n.net?n.gp/n.net:null;n.mk=n.full?(n.full-n.gross)/n.full:null;n.kids.forEach(d)})(root);
 (function ly(n){n.kids.forEach(ly);if(n.sid){n.lyg=Math.round(n.gross/(1+n.ly));n.lyn=Math.round(n.lyg/(1+VAT));n.lygp=Math.round(n.lyn*LYGM[n.sid])}
  else if(n.kids.length&&n.kids.every(function(k){return k.lyg!=null})){['lyg','lyn','lygp'].forEach(function(f){n[f]=n.kids.reduce(function(a,k){return a+k[f]},0)})}
  if(n.lyn)n.lygm=n.lygp/n.lyn})(root);return root}

/* --- dataset: Sales & margin --- */
function salesStoreNode(st){var L=linesFor(st),cats=[];
 CATS.forEach(function(cat){var styles=cat.s.map(function(s){return node(s[0],(BRAND_OF[s[0]]||'')+' · '+eur(s[1])+' full price incl. VAT',L.filter(function(l){return l.style===s[0]}).map(leafOf),{level:'Style',store:st.n,brand:BRAND_OF[s[0]]})}).filter(function(s){return s.kids.length});
  if(styles.length)cats.push(node(cat.n,'',styles,{level:'Category',store:st.n}))});
 return node(st.n,st.a,cats,{level:'Store',sid:st.id,ly:st.ly})}
function buildSales(){var keys=['units','full','gross','net','cost'],root,p=perOf();
 if(F.season==='SS27')root=node('SS27 · no sales yet','Buying season — sales start in February',[],{level:'Company',empty:'SS27 is a buying season: there are no sales yet. Open-to-buy for SS27 is in “Open-to-buy”.'});
 else if(F.company==='all')root=node('All companies · aggregated','Added up, not consolidated · intercompany not eliminated',['fb','demo'].map(function(c){return node(COMP[c].n,COMP[c].sub,COMP[c].stores.map(salesStoreNode),{level:'Company'})}),{level:'Group'});
 else root=node(COMP[F.company].n,COMP[F.company].sub,COMP[F.company].stores.map(salesStoreNode),{level:'Company'});
 if(p.k==='today'&&!root.empty)root.empty='No sales yet today — stores open at 10:00. ORVUM shows nothing rather than an estimate.';
 sumUp(root,keys);return derive(root)}
var SALES_COLS=[{k:'gross',l:'Sales incl. VAT',f:eur},{k:'net',l:'Net sales',f:eur},{k:'units',l:'Units',f:num},{k:'gp',l:'Gross profit',f:eur},{k:'gm',l:'GM %',f:function(x){return pct(x)},ratio:1},{k:'mk',l:'Markdown %',f:function(x){return pct(x)},ratio:1},{k:'vly',l:'vs LY',f:function(x,n){return n.lyg?sgn(n.gross/n.lyg-1):'—'},calc:1}];
function weekly(st){var L=seasonLines(st,F.season),W={};L.forEach(function(l){var w=W[l.wk]||(W[l.wk]={g:0,n:0,c:0});w.g+=l.gross;w.n+=l.net;w.c+=l.cost});return Object.keys(W).map(Number).sort(function(a,b){return a-b}).map(function(k){return {wk:k,g:W[k].g,gm:W[k].n?(W[k].n-W[k].c)/W[k].n:null}})}

/* --- dataset: Brands (season to date, same ledger as the Brand performance page) --- */
function buildBrands(){var keys=['soldFull','recvFull','net','cost','recvCost','oh','sold','recv','ohFull'];var se=MDPOL[F.season]?F.season:null;
 if(!se){var e=node('Brands · '+F.season,'No sales yet',[],{level:'All brands',empty:F.season+' has no sales yet. Brand plans are in Open-to-buy.'});keys.forEach(function(k){e[k]=0});return finB(e)}
 var asof=BPS.asof||MDPOL[se].now,stl=storesOf().filter(function(s){return BPS.store==='all'||s.id===BPS.store}),items=bpItems(se,stl,asof),by=function(arr,k){var g={};arr.forEach(function(x){(g[x[k]]=g[x[k]]||[]).push(x)});return g};
 var B=by(items,'brand');var brands=Object.keys(B).map(function(b){var G=by(B[b],'gender');return node(b,'partner brand',Object.keys(G).map(function(g){var C=by(G[g],'cat');return node(g,'',Object.keys(C).map(function(c){var Sy=by(C[c],'style');return node(c,'',Object.keys(Sy).map(function(s){return node(s,eur(Sy[s][0].list)+' full price',Sy[s].map(function(it){return node(it.store,it.recv+' received · '+it.sold+' sold · '+it.oh+' left',[],{leaf:1,level:'Store',soldFull:it.soldFull,recvFull:it.recvFull,net:it.net,cost:it.cost,recvCost:it.recvCost,oh:it.oh,sold:it.sold,recv:it.recv,ohFull:it.ohFull,style:s})}),{level:'Item'})}),{level:'Category'})}),{level:'Gender'})}),{level:'Brand'})});
 var root=node('Brands · '+se+' · '+(BPS.store==='all'?'all stores':stl[0].n)+' · to W'+asof,'Sell-out = value sold at full price ÷ value received at full price · season to date',brands,{level:'All brands'});sumUp(root,keys);return finB(root)}
function finB(root){(function d(n){n.kids.forEach(d);n.so=n.recvFull?n.soldFull/n.recvFull:null;n.gp=n.net-n.cost;n.gm=n.net?n.gp/n.net:null;n.res=n.net-n.recvCost})(root);return root}
var BRAND_COLS=[{k:'so',l:'Sell-out €',f:function(x){return x==null?'—':pct(x)},ratio:1},{k:'net',l:'Net sales',f:eur},{k:'gp',l:'Gross profit',f:eur},{k:'gm',l:'GM %',f:function(x){return pct(x)},ratio:1},{k:'res',l:'Sales − stock cost',f:function(x){return x>=0?'+'+eur0(x):'−'+eur0(-x)}},{k:'oh',l:'On hand',f:num}];

/* --- dataset: Stock --- */
var PEND_PL=38;/* DLV-0413: 39 on the packing list, 38 scanned; scanned units wait for acceptance and are not stock */
function buildStock(){var keys=['onhand','sell','resv','quar','pend','val'];
 /* core audit 28 Nov: DLV-0413 waits at Central warehouse (SEAMS v7.3), not at Parklane; the warehouse holds no sellable stock */
 var mk=function(st){var wh=st.id==='warehouse',r=rng(hsh('stk'+st.id)),left=PEND_PL-1,L=wh?[]:seasonLines(st,'FW26'),cats=CATS.map(function(cat){return node(cat.n,'',cat.s.map(function(s){var unit=Math.round(s[1]/(1+VAT)*(1-cat.gm)),sold=L.reduce(function(a,l){return a+(l.style===s[0]?l.units:0)},0),oh=wh?0:recvOf('FW26',st,s[0])-sold,nz=cat.sz.length;
   var skus=cat.sz.map(function(z,zi){var o=Math.floor(oh/nz)+(zi<oh%nz?1:0),rs=o&&r()<.12?1:0,q=0,p=0;
    if(wh&&s[0]==='Speed Trainer'&&z==='39'){q=1;p=1}
    else if(wh&&(cat.n==='Shoes'||cat.n==='Knitwear')&&left>0){p=Math.min(left,1+(z==='38'||z==='M'?2:1));left-=p}
    return node(s[0]+' · '+z,BRAND_OF[s[0]]+' · unit cost '+eur(unit),[],{onhand:o,sell:Math.max(0,o-rs),resv:rs,quar:q,pend:p,val:o*unit,leaf:1,level:'SKU',unit:unit,store:st.n,style:s[0]})});
   if(wh)skus=skus.filter(function(k){return k.pend>0});
   return node(s[0],BRAND_OF[s[0]],skus,{level:'Style',store:st.n})}).filter(function(x){return !wh||x.kids.length}),{level:'Category',store:st.n})});
  if(wh&&left>0){var c0=cats.filter(function(c){return c.kids.length})[0];if(c0)c0.kids[0].kids[0].pend+=left}
  if(wh)cats=cats.filter(function(c){return c.kids.length});
  return node(st.n,st.a,cats,{level:'Store',sid:st.id})};
 var WH={id:'warehouse',n:'Central warehouse',a:'DLV-0413 · not a shop'},places=function(c){return COMP[c].stores.map(mk).concat(c==='fb'?[mk(WH)]:[])};
 var root=F.company==='all'?node('All companies · aggregated','Added up, not consolidated',['fb','demo'].map(function(c){return node(COMP[c].n,'',places(c),{level:'Company'})}),{level:'Group'}):node(COMP[F.company].n,'Inventory ledger · 09 Nov 07:00',places(F.company),{level:'Company'});
 return sumUp(root,keys)}
var STOCK_COLS=[{k:'onhand',l:'On hand',f:num},{k:'sell',l:'Sellable',f:num},{k:'resv',l:'Reserved',f:num},{k:'pend',l:'Pending',f:num},{k:'quar',l:'Set aside',f:num},{k:'val',l:'Value at cost',f:eur}];

/* --- dataset: Open-to-buy --- */
var OTB={FW26:[['Brunello Cucinelli',42000000,38000000,[['PO-HV-FW26-01','Main collection',.62],['PO-HV-FW26-02','Re-order coats',.16]]],['Loro Piana',18000000,17500000,[['PO-MI-FW26-01','Knitwear',.44]]],['Zimmermann',16000000,15000000,[['PO-SK-FW26-01','Dresses',.52]]],['Dior',54000000,51000000,[['PO-FE-FW26-01','Shoes',.42],['PO-AK-FW26-01','Knitwear',.64]]],['Balenciaga',14000000,13500000,[['PO-NO-FW26-01','Accessories',.75]]]],
 SS27:[['Balenciaga',6000000,5500000,[['Balenciaga Pre-SS27','JOOR 40217736 · NOT CONFIRMED',0,1]]],['Brunello Cucinelli',40000000,36000000,[]],['Loro Piana',17000000,16000000,[]],['Dior',20000000,18500000,[]]],
 SS26:[['Brunello Cucinelli',39000000,37000000,[['PO-HV-SS26-01','Closed',.97]]],['Loro Piana',16000000,15500000,[['PO-MI-SS26-01','Closed',.95]]],['Dior',19000000,18000000,[['PO-FE-SS26-01','Closed',.99]]]]};
var PRESS27=[['Logo sweatshirt, Grey',6,28000],['Logo sweatshirt, Black',6,28000],['Speed trainer, White',10,27100],['Logo T-shirt, Black',7,15100],['16 more lines',46,0,1387300]]; /* Balenciaga Pre-SS27 = Buying a6675b189: 4 drawn lines + 16 more, 75 units, €21,000 at cost (SEAMS v7.1) */
function buildOTBFW26(){var it=bpItems('FW26',storesOf(F.company==='all'?'fb':F.company),MDPOL.FW26.now),G={};it.forEach(function(x){(G[x.brand]=G[x.brand]||{})[x.style]=(G[x.brand][x.style]||{u:0,unit:x.unit});G[x.brand][x.style].u+=x.recv});
 var brands=Object.keys(G).map(function(b){var lines=Object.keys(G[b]).map(function(s){var g=G[b][s],ord=g.u+Math.ceil(g.u*.08);return node(s,ord+' ordered · '+g.u+' received · '+eur(g.unit)+' wholesale',[],{leaf:1,level:'Line',units:ord,amt:ord*g.unit,reg:ord*g.unit,recv:g.u*g.unit})});
  var o=node('PO-'+b.slice(0,2).toUpperCase()+'-FW26-01','Confirmed · '+lines.length+' styles',lines,{level:'Order'});sumUp(o,['units','amt','reg','recv']);o.committed=o.reg;
  var com=Math.round(o.amt*1.3/100000)*100000,cash=Math.round(o.amt*1.2/100000)*100000,exe=Math.min(com,cash);return node(b,'',[o],{level:'Brand',com:com,cash:cash,exe:exe})});
 var root=node('Open-to-buy · FW26',(F.company==='all'?'First Boutique only · ':'')+'Executable = smaller of commercial and cash-safe · orders match what was received',brands,{level:'Season'});sumUp(root,['units','amt','reg','recv']);
 brands.forEach(function(b){b.committed=b.reg;b.rem=b.exe-b.reg});root.com=brands.reduce(function(a,b){return a+b.com},0);root.cash=brands.reduce(function(a,b){return a+b.cash},0);root.exe=brands.reduce(function(a,b){return a+b.exe},0);root.committed=root.reg;root.rem=root.exe-root.reg;return root}
function buildOTB(){if(F.season==='FW26'&&F.company!=='demo')return buildOTBFW26();if(F.company==='demo'){var e=node('Open-to-buy · '+F.season,'Not drawn for the demo company',[],{level:'Season',empty:'Open-to-buy is drawn for First Boutique only in this preview.'});['com','cash','exe','amt','reg','committed','rem','units'].forEach(function(k){e[k]=0});return e}var r=rng(hsh('otb'+F.season)),brands=(OTB[F.season]||[]).map(function(b){var exe=Math.min(b[1],b[2]);
  var orders=b[3].map(function(o){var lines=[];
   if(o[3]){lines=PRESS27.map(function(k){var a=k[3]||k[1]*k[2];return node(k[0],k[3]?k[1]+' units · '+eur(a)+' (wholesale)':k[1]+' × '+eur(k[2])+' (wholesale)',[],{leaf:1,level:'Line',units:k[1],amt:a,reg:0})});}
   else{var tgt=Math.round(exe*o[2]),sum=0,i=0;var pool=[];CATS.forEach(function(c){c.s.forEach(function(s){pool.push(s)})});
    while(sum<tgt&&i<40){var s=pool[Math.floor(r()*pool.length)],w=Math.round(s[1]/(1+VAT)*.42/100)*100,q=Math.max(1,Math.min(24,Math.floor((tgt-sum)/w)));if(i>8&&q>12)q=12;if(q<1)break;
     lines.push(node(s[0],q+' × '+eur(w)+' (wholesale)',[],{leaf:1,level:'Line',units:q,amt:q*w,reg:q*w}));sum+=q*w;i++;if(tgt-sum<w)break}}
   var n=node(o[0],o[1],lines,{level:'Order'});n.kids.forEach(function(l){if(o[3])l.reg=0});return n});
  var n=node(b[0],F.season==='SS27'?'PROPOSED ceilings':'',orders,{level:'Brand',com:b[1],cash:b[2],exe:exe});return n});
 var root=node('Open-to-buy · '+F.season,(F.company==='all'?'First Boutique only · demo company has none · ':'')+(F.season==='SS27'?'PROPOSED — not a contract':'Executable = smaller of commercial and cash-safe'),brands,{level:'Season'});
 sumUp(root,['units','amt','reg']);
 (function d(n){if(n.level==='Brand'){n.committed=n.reg;n.rem=n.exe-n.reg}n.kids.forEach(d)})(root);
 root.com=brands.reduce(function(a,b){return a+b.com},0);root.cash=brands.reduce(function(a,b){return a+b.cash},0);root.exe=brands.reduce(function(a,b){return a+b.exe},0);root.committed=root.reg;root.rem=root.exe-root.reg;
 brands.forEach(function(b){b.kids.forEach(function(o){o.committed=o.reg})});return root}
var OTB_COLS=[{k:'com',l:'Ceiling',f:eur0},{k:'cash',l:'Cash-safe',f:eur0},{k:'exe',l:'Executable',f:eur0},{k:'amt',l:'On orders',f:eur0},{k:'committed',l:'Committed',f:eur0},{k:'rem',l:'Remaining',f:eur0}];

/* --- dataset: Open supplier invoices (three-way match: order · receipt · invoice) --- */
/* core audit 28 Nov: the same 10 invoices as the Finance module (received 2–8 Nov, €95,640.00 supplier cost excl. VAT, 9 matched €88,920.00);
   INV-LP-5521 line 3 = 12 cashmere scarves, ordered €180.00, invoiced €200.00 (+€240.00), as in Finance and SEAMS v7. Lines: [name, qty, unit cost ordered (cents), unit cost invoiced (cents)] */
var INV=[['Loro Piana',[['INV-LP-5521','24 Nov',1,[['Cashmere beanie',2,24000,24000],['Cashmere gloves',1,30000,30000],['Cashmere scarf',12,18000,20000],['Silk pocket square',1,15000,15000],['Knit cap',1,27000,27000],['Cashmere socks',1,12000,12000],['Card holder',1,36000,36000],['Wool throw',1,120000,120000],['Cashmere stole',2,72000,72000]]],['LP-INV-40921','17 Nov',0,[['Cashmere knitwear',30,41000,41000]]],['LP-INV-40955','9 Dec',0,[['Cashmere caps',12,30000,30000]]],['INV-LP-5534','12 Dec',0,[['Knit polos',9,46000,46000]]]]],
 ['Brunello Cucinelli',[['BC-F-26-1187','16 Nov',0,[['Wool coats',20,123000,123000]]],['BC-F-26-1192','28 Nov',0,[['Wool trousers',15,53000,53000]]]]],
 ['Zimmermann',[['ZIM-INV-77310','20 Nov',0,[['Silk dresses',24,41000,41000]]],['ZIM-INV-88412','29 Nov',0,[['Dresses',30,61500,61500]]],['ZIM-INV-88430','4 Dec',0,[['Silk shirts',24,22000,22000]]],['ZIM-INV-77342','11 Dec',0,[['Swimwear',12,23000,23000]]]]]];
function buildPay(){var empty=function(m){var e=node('Open supplier invoices','Not drawn for the demo company',[],{level:'All',empty:m});['ord','rec','inv','diff'].forEach(function(k){e[k]=0});e.state='—';return e};
 if(F.company==='demo')return empty('Supplier invoices are drawn for First Boutique only in this preview.');
 var sup=INV.map(function(s){return node(s[0],'sample data',s[1].map(function(v){var lines=v[3].map(function(l){return [l[0],l[1],l[2],l[3],l[1],l[1]]});
  var ls=lines.map(function(l){var ord=l[1]*l[2],rec=l[5]*l[2],inv=l[4]*l[3];return node(l[0],l[1]+' ordered · '+l[5]+' received · '+l[4]+' invoiced',[],{leaf:1,level:'Line',ord:ord,rec:rec,inv:inv,diff:inv-rec,op:l[2],ip:l[3],q:l[1],rq:l[5],iq:l[4]})});
  return node(v[0],'due '+v[1]+(v[2]?' · on hold':''),ls,{level:'Invoice',hold:!!v[2],due:v[1]})}),{level:'Supplier'})});
 var root=node('Open supplier invoices',(F.company==='all'?'First Boutique only · ':'')+'received 2–8 Nov · due 16 Nov–12 Dec · supplier cost excl. VAT · none paid',sup,{level:'All'});sumUp(root,['ord','rec','inv','diff']);
 (function st(n){n.kids.forEach(st);if(n.leaf)n.state=n.diff?'mismatch':'matched';else if(n.level==='Invoice')n.state=n.hold?'on hold':n.kids.every(function(k){return k.state==='matched'})?'matched · to approve':'check';
  else{var c=n.kids.filter(function(k){return /hold|check/.test(k.state)}).length;n.state=c?c+' to check':'to approve'}})(root);
 root.count=0;(function c(n){if(n.level==='Invoice')root.count++;n.kids.forEach(c)})(root);
 return root}
var PAY_COLS=[{k:'ord',l:'Per order',f:eur},{k:'rec',l:'Per receipt',f:eur},{k:'inv',l:'Invoiced',f:eur},{k:'diff',l:'Invoice − receipt',f:function(x){return x?eur(x):'—'}},{k:'state',l:'State',f:function(x){return x},txt:1}];

var DATASETS={sales:{t:'Sales & margin',b:buildSales,c:SALES_COLS,lv:['Company','Store','Category','Style','Receipt line']},
 stock:{t:'Stock',b:buildStock,c:STOCK_COLS,lv:['Company','Store','Category','Style','SKU']},
 otb:{t:'Open-to-buy',b:buildOTB,c:OTB_COLS,lv:['Season','Brand','Order','Line']},
 pay:{t:'Supplier invoices',b:buildPay,c:PAY_COLS,lv:['All','Supplier','Invoice','Line']},
 brands:{t:'Brands',b:buildBrands,c:BRAND_COLS,lv:['All brands','Brand','Gender','Category','Item','Store']},
 sales_brand:{t:'Sales by brand',b:function(){return buildSalesBy('brand')},c:SALES_COLS,lv:['Company','Brand','Category','Style','Receipt line']},
 sales_cat:{t:'Sales by category',b:function(){return buildSalesBy('cat')},c:SALES_COLS,lv:['Company','Category','Brand','Style','Receipt line']},
 sales_gender:{t:'Sales by gender',b:function(){return buildSalesBy('gender')},c:SALES_COLS,lv:['Company','Gender','Category','Style','Receipt line']}};
var BPS={store:'all',asof:null},SBY={store:null};var CACHE={};function ds(id){var key=id+'|'+F.company+'|'+F.season+'|'+F.period+'|'+BPS.store+'|'+BPS.asof+'|'+(/^sales_/.test(id)?SBY.store:'');if(!CACHE[key])CACHE[key]=DATASETS[id].b();return CACHE[key]}


/* ===== Brand performance: one item × store ledger (received, sold by week, on hand) ===== */
var GENDER={'Down Parka':'Women','Cashmere Coat':'Women','Trench Coat':'Women','Cashmere Sweater':'Women','Knit Cardigan':'Women','Wool Sweater':'Men','Silk Dress':'Women','Linen Shirt Dress':'Women','Midi Dress':'Women','Dior Medium Bag':'Women','Hourglass Bag':'Women','Crossbody Bag':'Women','Leather Loafer':'Men','Speed Trainer':'Men','Ankle Boot':'Women','Cashmere scarf':'Women','Leather belt':'Men','Wool beanie':'Women','Wool Trousers':'Women','Pleated Skirt':'Women','Cotton Cap':'Men','Logo Socks':'Men','Oblique Socks':'Men'};
var PHOTO={'Down Parka':'parka-black','Cashmere Coat':'coat-navy','Trench Coat':'trench-stone','Cashmere Sweater':'knit-oat','Knit Cardigan':'cardigan-ecru','Wool Sweater':'polo-navy','Silk Dress':'dress-silk','Linen Shirt Dress':'dress-shirt','Midi Dress':'dress-knit','Dior Medium Bag':'bag-tan','Hourglass Bag':'bag-black','Crossbody Bag':'bag-black','Leather Loafer':'loafer-black','Speed Trainer':'sneaker-white','Ankle Boot':'boot-ankle','Cashmere scarf':'scarf-sable','Leather belt':'belt-black','Wool beanie':'beanie-grey','Wool Trousers':'jeans-indigo','Pleated Skirt':'dress-shirt','Cotton Cap':'beanie-grey','Logo Socks':'tee-white','Oblique Socks':'tee-white'};
/* markdown start and target sell-out are tenant policy (First Boutique example), never a universal default */
var MDPOL={FW26:{w0:31,md:49,mdl:'W49 · Mon 30 Nov',tgt:.65,now:44},SS26:{w0:10,md:27,mdl:'W27 · Mon 29 Jun',tgt:.60,now:35}};
function catOf(style){for(var i=0;i<CATS.length;i++)for(var j=0;j<CATS[i].s.length;j++)if(CATS[i].s[j][0]===style)return [CATS[i],CATS[i].s[j]];return null}
var RECV={};
function recvOf(season,st,style){var k=season+st.id+style;if(RECV[k]!=null)return RECV[k];
 var sold=seasonLines(st,season).reduce(function(a,l){return a+(l.style===style?l.units:0)},0),r=rng(hsh('recv'+k)),ratio;
 if(style==='Dior Medium Bag'){RECV[k]=sold+(st.id==='delmar'&&season==='FW26'?1:0);return RECV[k]}
 ratio=season==='SS26'?.62+r()*.3:.46+r()*.34;if(/Wool Wrap|Ankle Boot|Tote/.test(style))ratio*=.72;
 RECV[k]=Math.max(sold+(season==='SS26'?0:1),Math.ceil(sold/ratio));return RECV[k]}
/* item × store records for a season, cut at an as-of week */
function bpItems(season,stores,asof){var out=[];if(!MDPOL[season])return out;
 stores.forEach(function(st){var L=seasonLines(st,season);CATS.forEach(function(cat){cat.s.forEach(function(s){var style=s[0],unit=Math.round(s[1]/(1+VAT)*(1-cat.gm)),recv=recvOf(season,st,style);
  var mine=L.filter(function(l){return l.style===style}),cut=mine.filter(function(l){return l.wk<=asof});
  var it={style:style,brand:BRAND_OF[style],gender:GENDER[style],cat:cat.n,store:st.n,sid:st.id,list:s[1],unit:unit,recv:recv,
   sold:0,soldFull:0,gross:0,net:0,cost:0,wk:{},sizes:{}};
  cut.forEach(function(l){it.sold+=l.units;it.soldFull+=l.full;it.gross+=l.gross;it.net+=l.net;it.cost+=l.cost;it.wk[l.wk]=(it.wk[l.wk]||0)+l.full;it.sizes[l.size]=(it.sizes[l.size]||0)+l.units});
  it.first=mine.length?Math.min.apply(0,mine.map(function(l){return l.wk})):null;
  it.recvFull=recv*s[1];it.recvCost=recv*unit;it.oh=recv-it.sold;it.ohFull=it.oh*s[1];it.ohCost=it.oh*unit;out.push(it)})})});
 return out}
function bpAgg(items,season,asof){var a={sold:0,soldFull:0,gross:0,net:0,cost:0,recv:0,recvFull:0,recvCost:0,oh:0,ohFull:0,ohCost:0,wk:{},first:null,n:items.length};
 items.forEach(function(it){['sold','soldFull','gross','net','cost','recv','recvFull','recvCost','oh','ohFull','ohCost'].forEach(function(k){a[k]+=it[k]});for(var w in it.wk)a.wk[w]=(a.wk[w]||0)+it.wk[w];if(it.first!=null&&(a.first==null||it.first<a.first))a.first=it.first});
 var P=MDPOL[season];a.so=a.recvFull?a.soldFull/a.recvFull:null;a.gp=a.net-a.cost;a.gm=a.net?a.gp/a.net:null;a.mk=a.soldFull?(a.soldFull-a.gross)/a.soldFull:null;a.res=a.net-a.recvCost;a.pay=a.recvCost?a.net/a.recvCost:null;
 /* cumulative € sell-out by week, plan to markdown start, projection at current pace */
 var w0=a.first||P.w0,cum=0;a.curve=[];for(var w=P.w0;w<=asof;w++){cum+=a.wk[w]||0;a.curve.push([w,a.recvFull?cum/a.recvFull:0])}
 a.plan=function(w){if(w<w0)return 0;return Math.min(P.tgt,P.tgt*(w-w0+1)/(P.md-w0+1))};a.planNow=a.plan(asof);
 var last=a.curve.slice(-5),slope=last.length>1?(last[last.length-1][1]-last[0][1])/(last.length-1):0;a.slope=slope;
 a.proj=a.so==null?null:Math.min(1,a.so+slope*Math.max(0,P.md-1-asof));a.risk=a.proj==null?0:Math.round(a.recvFull*(1-a.proj));
 a.pace=a.planNow?a.so/a.planNow:null;a.status=a.so==null?'none':a.sold===0?'none':a.pace>=1.05?'ahead':a.pace>=.9?'on':'behind';
 return a}

/* SEAMS v8 · owner 24.11: sell-out target per group = its best historical result (SS26 final); company average 65% (settings) */
var OH_TGT={company:.65},HIST={};
function bestHist(key,val){var k=key+'|'+val;if(HIST[k]!=null)return HIST[k];var P=MDPOL.SS26,its=bpItems('SS26',COMP.fb.stores,P.now).filter(function(it){return it[key]===val});
 var a=its.length?bpAgg(its,'SS26',P.now):null;HIST[k]=a&&a.so?Math.round(a.so*100)/100:OH_TGT.company;return HIST[k]}
function ohRows(key,salesRoot,stl){var se=F.season,P=MDPOL[se],per={},out=[];
 (function w(n){if(n.leaf){var c=catOf(n.style),g=key==='store'?n.store:key==='brand'?n.brand:key==='cat'?(c?c[0].n:'—'):GENDER[n.style];var a=per[g]=per[g]||{gross:0,net:0,cost:0,units:0};a.gross+=n.gross;a.net+=n.net;a.cost+=n.cost;a.units+=n.units}n.kids.forEach(w)})(salesRoot);
 var its=P?bpItems(se,stl||storesOf(),P.now):[],G={};its.forEach(function(it){var g=key==='store'?it.store:it[key];(G[g]=G[g]||[]).push(it)});
 Object.keys(per).concat(Object.keys(G)).filter(function(v,i,A){return A.indexOf(v)===i}).forEach(function(g){var s=per[g]||{gross:0,net:0,cost:0,units:0},r={key:g,gross:s.gross,net:s.net,cost:s.cost,gp:s.net-s.cost,units:s.units};r.gm=s.net?r.gp/s.net:null;
  if(P&&G[g]){var a=bpAgg(G[g],se,P.now);r.so=a.so;r.tgt=se==='SS26'||key==='store'?OH_TGT.company:bestHist(key,g);r.planNow=Math.min(r.tgt,r.tgt*(P.now-P.w0+1)/(P.md-P.w0+1));r.prog=r.so!=null?r.so/r.tgt:null;r.proj=a.proj;
   r.status=r.so==null?'none':r.so>=r.planNow*1.05?'ahead':r.so>=r.planNow*.9?'on':'behind'}out.push(r)});
 return out.sort(function(a,b){return b.gross-a.gross})}
function buildSalesBy(key){var p=perOf(),keys=['units','full','gross','net','cost'],L=[],cn=F.company==='all'?'All companies · aggregated':COMP[F.company].n;
 var lv2={brand:'Category',cat:'Brand',gender:'Category'}[key],lvl={brand:'Brand',cat:'Category',gender:'Gender'}[key];
 if(F.season==='SS27'||p.k==='today'){var e=node(cn,'',[],{level:'Company',empty:F.season==='SS27'?'SS27 is a buying season: there are no sales yet.':'No sales yet today — stores open at 10:00.'});return derive(sumUp(e,keys))}
 storesOf().filter(function(st){return !SBY.store||st.id===SBY.store}).forEach(function(st){linesFor(st).forEach(function(l){L.push(l)})});if(SBY.store)cn=storesOf().filter(function(st){return st.id===SBY.store}).map(function(st){return st.n})[0]||cn;
 function gOf(l,k){var c=catOf(l.style);return k==='brand'?l.brand:k==='cat'?(c?c[0].n:'—'):k==='gender'?GENDER[l.style]:l.style}
 var k2={brand:'cat',cat:'brand',gender:'cat'}[key],A={};L.forEach(function(l){var a=gOf(l,key),b=gOf(l,k2);A[a]=A[a]||{};A[a][b]=A[a][b]||{};(A[a][b][l.style]=A[a][b][l.style]||[]).push(l)});
 var root=node(cn,'by '+lvl.toLowerCase()+' · '+p.l,Object.keys(A).sort().map(function(a){return node(a,'',Object.keys(A[a]).sort().map(function(b){return node(b,'',Object.keys(A[a][b]).sort().map(function(s){return node(s,(BRAND_OF[s]||'')+' · '+GENDER[s],A[a][b][s].map(leafOf),{level:'Style'})}),{level:lv2})}),{level:lvl})}),{level:'Company'});
 sumUp(root,keys);return derive(root)}

/* owner 24.11: «сделай эти Decision… самые главные, которые мы написали на нашем сайте… и покажи очень круто полностью, как он их решает» — the three decisions of orvum.com, with First Boutique brands */
var DECS=[
 {n:'Decision 1 of 3 · Showroom · SS27 open-to-buy',rec:'Keep the overall budget. Rebalance Zimmermann.',sit:'Zimmermann asks for 15% more budget (€480k → €552k), with 35% of the order in seasonal ready-to-wear.',who:'You and the head buyer (Aristos)',
  plan:[['Zimmermann open-to-buy','€480k → €420k','−12.5%'],['Seasonal RTW','35% → 18%','of the order'],['More weight into','Footwear, knitwear','sizes 38–40 and M'],['Freed €60k goes to','Loro Piana','sells 84% at full price']],
  ev:[['Buying','68% → 41%','full-price sell-through of its RTW in two seasons'],['Clients','19 of 34 VIPs','moved their spending to two other houses'],['Pricing','29% vs 62%','realised margin on seasonal RTW vs target'],['Finance','€110k gap','in October if the larger order is accepted']],
  alt:[['Repeat last season’s plan','Puts €117k more into slow RTW (€193k instead of €76k) — stock that cleared only on markdown.'],['Approve the full €552k','Adds €72k of buying, mostly seasonal RTW, and leaves the €110k October gap open.']],
  con:[['Open-to-buy','€60,000','moved from slow RTW to Loro Piana'],['Gross margin','+9%','projected margin on Zimmermann'],['Cash','Covered','October supplier payments, no credit strain']],
  act:['Approve open-to-buy','Adjust split','Reject'],after:['Open-to-buy ceiling locked at €420k for Zimmermann SS27','Brand meeting brief prepared: €420k · RTW 18% (alternative €450k · RTW 25%)','Committed cash updated in Finance'],check:'Week 8 of SS27: full-price sell-through of Zimmermann vs the 62% target'},
 {n:'Decision 2 of 3 · Deliveries · ready goods and cash',rec:'Release the fast sellers today. Hold the winter outerwear.',sit:'€310k of ready goods (at cost) wait for payment at three suppliers. This week’s release budget is €140k.',who:'You, Aristos (buyer) and Elena F. (Finance)',
  plan:[['Pay & release today','€82k','Balenciaga · footwear and denim'],['Pay & release today','€58k','Brunello Cucinelli · core knitwear'],['Next release cycle','€55k','Brunello Cucinelli · knitwear in stock sizes'],['Hold for 18 days','€115k','Brunello Cucinelli · winter outerwear']],
  ev:[['Stores & till','≈ €14k a week','sales lost: footwear sizes 38–41 missing'],['Clients','29 VIPs waiting','for pieces in these two lots'],['Stock','6.5 weeks','of outerwear on hand; it sells from mid-December'],['Finance','€105k back','net cash from the two lots in 18 days']],
  alt:[['Pay by invoice date','Puts €115k into outerwear that sells later and delays fast-selling footwear by three weeks.'],['Split €140k evenly','Breaks size runs in every category and leaves stores with incomplete assortments.']],
  con:[['Full-price sales','+€94k','in three weeks vs paying by invoice date'],['Cash','€105k','net available in 18 days · 91% of the €115k'],['Suppliers','On terms','payment terms and windows kept']],
  act:['Approve release queue','Adjust tranches','Reject'],after:['Finance queues supplier payments for the €82k and €58k lots','Central warehouse prepares priority receiving','Winter outerwear booked for the day-18 cash cycle, only when cleared cash covers the full €115k'],check:'Day 18: cash actually back vs the €105k expected'},
 {n:'Decision 3 of 3 · In-season · margin protection',rec:'Hold the knitwear price. Move the stock to where clients ask for it.',sit:'Knitwear at Four Seasons is 9% below plan, Parklane misses sizes M–L, and a supplier payment is due in 19 days.',who:'You (owner)',
  plan:[['Knitwear price','Hold','two more weeks, no markdown'],['Move','18 pieces','sizes M–L · Four Seasons → Parklane'],['Invite','11 clients','who bought this brand in M–L'],['Check','Week 8','expected vs real result']],
  ev:[['Sales & stock','9% below plan','most unsold knitwear is at Four Seasons'],['Stores & till','23 requests','for M–L at Parklane not served in 3 weeks'],['Clients','11 ready','bought this brand in M–L last season'],['Finance','Due in 19 days','the plan still covers the payment']],
  alt:[['Mark down 30% now','Clears stock faster but gives up margin on knitwear that still has demand.'],['Do nothing','Ageing stock grows, and a later markdown has to be deeper.']],
  con:[['Gross profit','More at full price','if clients respond'],['Stock left','Lower','at season end'],['Cash','Covered','supplier payment; small transfer cost']],
  act:['Approve','Adjust','Reject'],after:['Transfer TR-0931 prepared: 18 pieces Four Seasons → Parklane','Invitation drafts for 11 clients go to their advisors (sent by people, not by ORVUM)','Decision recorded with its evidence and your name'],check:'Week 8: knitwear sold at full price vs the estimate'}];

(function(){
var R=document.documentElement,B=document.body;B.setAttribute('data-view','hub');B.setAttribute('data-side','l');
function $(id){return document.getElementById(id)}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
var I={bars:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',bag:'<path d="M5 7h14l-1 13H6z"/><path d="M9 7a3 3 0 0 1 6 0"/>',box:'<path d="M3 8l9-5 9 5v10l-9 5-9-5z"/><path d="M3 8l9 5 9-5M12 13v10"/>',
 till:'<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>',user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
 coin:'<circle cx="12" cy="12" r="8"/><path d="M9 10h5a2 2 0 0 1 0 4H9M11 8v8"/>',team:'<circle cx="9" cy="9" r="3.5"/><circle cx="17" cy="10" r="2.8"/><path d="M3 20c.8-3 3.2-5 6-5s5.2 2 6 5M15 20c.5-2 2-3.4 4-3.4"/>',
 gear:'<circle cx="12" cy="12" r="3"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1 7 17M17 7l2.1-2.1"/>',
 spark:'<path d="M12 3v6M12 15v6M3 12h6M15 12h6"/>',check:'<rect x="4" y="4" width="16" height="16" rx="3"/><path d="m8 12 3 3 5-6"/>',
 pin:'<path d="M12 21s-7-6.2-7-11a7 7 0 0 1 14 0c0 4.8-7 11-7 11z"/><circle cx="12" cy="10" r="2.5"/>',river:'<path d="M3 6h7M6 12h12M10 18h11"/><circle cx="3" cy="6" r="1"/><circle cx="6" cy="12" r="1"/><circle cx="10" cy="18" r="1"/>',
 net:'<circle cx="5" cy="12" r="2.5"/><circle cx="19" cy="6" r="2.5"/><circle cx="19" cy="18" r="2.5"/><path d="M7.3 11 16.7 7M7.3 13l9.4 4"/>',sell:'<path d="M3 5v14M7 5v14M11 5v14M15 5v14M19 5v14"/>',
 day:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',book:'<path d="M4 4h7a3 3 0 0 1 3 3v13a2 2 0 0 0-2-2H4z"/><path d="M20 4h-4a2 2 0 0 0-2 2"/>',
 msg:'<path d="M4 5h16v11H8l-4 4z"/>',match:'<path d="M4 7h10M10 3l4 4-4 4M20 17H10M14 13l-4 4 4 4"/>',star:'<path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'};
function ic(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+(I[k]||'')+'</svg>'}

/* ---------- what each entry is ---------- */
var IT={
 decroom:{t:'Decision room',ico:'check',page:'decroom',cap:'How ORVUM decides',il:'illustration — not built yet (no dev ticket yet · #930)'},
 home:{t:'Owner Home',ico:'bars',page:'home',cap:'Sales · margin · stores',il:'illustration — not built yet (#829)',dd:['sales',[]]},
 mgrhome:{t:'Store home',ico:'pin',page:'mgrhome',cap:'Del Mar · sales · tasks',il:'illustration — not built yet (#829)',dd:['sales',['Del Mar']]},
 advhome:{t:'My day',ico:'day',page:'advhome',cap:'My clients · promise · commission',il:'illustration — not built yet (#829)'},
 buyhome:{t:'Buying home',ico:'bag',page:'buyhome',cap:'Sell-out · open-to-buy · cover',il:'illustration — not built yet (#829)',dd:['brands',[]]},
 finhome:{t:'Finance home',ico:'coin',page:'finhome',cap:'Net sales · VAT · bank',il:'illustration — not built yet (#829)',dd:['pay',[]]},
 finbank:{t:'Bank lines',ico:'coin',src:'m/finance.html#bare&sec=bank',cap:'October · 3 not matched',il:'module copy · design/finance',dd:['pay',[]],hidden:1},
 finvat:{t:'Close & VAT',ico:'coin',src:'m/finance.html#bare&sec=close',cap:'October · PRELIMINARY',il:'module copy · design/finance',dd:['pay',[]],hidden:1},
 buying:{t:'Buying / OTB',ico:'bag',src:'m/buying.html#bare',cap:'Open-to-buy · orders · brands',il:'module copy · design/buying',dd:['otb',[]]},
 otb:{t:'OTB plan',ico:'bars',src:'m/buying-ws.html#bare&screen=otb',cap:'Ceilings by brand',il:'module copy · design/buying',dd:['otb',[]]},
 logistics:{t:'Receiving & Stock',ico:'box',src:'m/logistics.html#bare&ws=receiving',cap:'Receiving · stock · transfers',il:'module copy · design/logistics',dd:['stock',['Parklane']]},
 stock:{t:'Stock',ico:'box',src:'m/logistics.html#bare&ws=stock',cap:'On hand · sellable · why not',il:'module copy · design/logistics',dd:['stock',[]]},
 sales:{t:'Sales & Till',ico:'till',src:'m/pos.html#bare-till',cap:'Till · returns · end of day',il:'module copy · design/pos',dd:['sales',[]]},
 sell:{t:'Sell',ico:'sell',src:'m/pos.html#bare-till',cap:'Till · one tap from anywhere',il:'module copy · design/pos',dd:['sales',['Del Mar']]},
 customers:{t:'Customers',ico:'user',src:'m/customers.html#bare&screen=card',cap:'Clients · follow-ups · aftercare',il:'module copy · design/customers'},
 clients:{t:'My clients',ico:'user',src:'m/customers.html#bare&screen=clients',cap:'Your client book only',il:'module copy · design/customers'},
 c360:{t:'Client 360',ico:'user',src:'m/customers.html#bare&screen=c360',cap:'Sofia M. · history · sizes',il:'module copy · design/customers'},
 match:{t:'Delivery Match',ico:'match',src:'m/customers.html#bare&screen=match',cap:'New arrivals × your clients',il:'module copy · design/customers'},
 finance:{t:'Finance & Reports',ico:'coin',src:'m/finance.html#bare&sec=invoices',cap:'Payables · bank · VAT',il:'module copy · design/finance',dd:['pay',[]]},
 brandperf:{t:'Brand performance',ico:'bag',page:'brandperf',cap:'Sell-out · margin · break-even',il:'illustration — not built yet (ticket via #930)',dd:['brands',[]],nw:1},
 stores:{t:'Stores',ico:'pin',page:'stores',cap:'Each store: its math and history',il:'illustration — not built yet (#1108)',dd:['sales',[]],nw:1},
 tasks:{t:'Tasks & Jobs',ico:'river',page:'tasks',cap:'Who does what, where, when',il:'illustration — not built yet (#266 → new ticket via #930)',nw:1},
 team:{t:'Team & Academy',ico:'team',src:'m/team.html#bare-rota',cap:'Rota · advisors · Academy',il:'module copy · design/stores-team'},
 network:{t:'Brand Network',ico:'net',page:'network',cap:'Partners · what is shared',il:'illustration — not built yet (#227)',nw:1},
 mydec:{t:'My decisions',ico:'check',page:'mydec',cap:'Prepared for you · nothing sent',il:'role preview · same cards as the dock'},
 decisions:{t:'Decisions',ico:'check',src:'m/intelligence.html#bare&screen=dec',cap:'Prepared · decided · measured',il:'module copy · design/owner-intelligence'},
 intel:{t:'Owner Intelligence',ico:'bars',src:'m/intelligence.html#bare&screen=ask',cap:'Why the numbers moved',il:'module copy · design/owner-intelligence',dd:['sales',['Four Seasons']],hidden:1},
 ask:{t:'Ask ORVUM',ico:'spark',src:'m/voice.html#bare',cap:'Text or voice · with evidence',il:'module copy · design/voice'},
 asks:{t:'Ask ORVUM Sales',ico:'spark',src:'m/voice-sales.html#bare',cap:'Products · sizes · clients',il:'module copy · design/voice'},
 settings:{t:'Settings & Access',ico:'gear',src:'m/settings.html#bare-people',cap:'People · access · rules',il:'module copy · design/settings-access'},
 myday:{t:'My Day',ico:'day',src:'m/team.html#bare-myday',cap:'Shift · appointments · promises',il:'module copy · design/stores-team'},
 academy:{t:'Academy',ico:'book',src:'m/team.html#bare-academy',cap:'Learning · 5 min a day',il:'module copy · design/stores-team'},
 feed:{t:'Team feed',ico:'msg',src:'m/team.html#bare-feed',cap:'Advisors share what worked',il:'module copy · design/stores-team'},
 wall:{t:'Recognition',ico:'star',src:'m/team.html#bare-wall',cap:'Public badges · rewards',il:'module copy · design/stores-team'},
 stmt:{t:'My performance',ico:'coin',src:'m/team.html#bare-perf',cap:'Sales · commission (draft)',il:'module copy · design/stores-team'}
};
var ROLES={
 owner:{av:'IL',who:'Ilya',gk:'ORVUM Intelligence Core · CEO / Owner',L:['Operations',['home','brandperf','buying','logistics','sales','customers','finance']],Rt:['People · Intelligence',['stores','tasks','team','network','decisions','ask','settings']],
  D:[{m:'decroom',room:0,k:'Showroom · open-to-buy',t:'Keep the SS27 budget. Rebalance Zimmermann.',p:'Zimmermann asks +15% (€480k → €552k), 35% in seasonal ready-to-wear.',f:[['Brand open-to-buy','€480k → €420k','−12.5%',0],['Seasonal RTW','35% → 18%','OF THE ORDER',0],['Freed','€60k','TO LORO PIANA',0]],a:'See how ORVUM decides',w:'Who decides: you and the head buyer. Nothing is sent to the brand.',dd:['otb',[]]},
   {m:'decroom',room:1,k:'Deliveries · cash',t:'Release fast sellers today. Hold winter outerwear.',p:'€310k of ready goods wait for payment; €140k can be paid this week.',f:[['Pay & release today','€140k','2 LOTS',0],['Hold 18 days','€115k','WINTER OUTERWEAR',0],['Cash back','€105k','IN 18 DAYS',0]],a:'See how ORVUM decides',w:'Who decides: you, the buyer and Finance. ORVUM pays nothing.',dd:['pay',[]]},
   {m:'decroom',room:2,k:'In-season · margin',t:'Hold the knitwear price. Move stock to Parklane.',p:'Knitwear at Four Seasons is 9% below plan; Parklane misses sizes M–L.',f:[['Move','18 pieces','FOUR SEASONS → PARKLANE',0],['Invite','11 clients','BOUGHT M–L',0],['Price','Hold 2 weeks','NO MARKDOWN',0]],a:'See how ORVUM decides',w:'Who decides: you. Store tasks start only after approval.',dd:['sales',['Four Seasons']],store:'fourseasons'}],
  S:[{m:'logistics',t:'Delivery DLV-0413: 38 of 39 scanned',s:'Central warehouse · 1 short · 1 extra set aside',who:'warehouse lead',dd:['stock',['Central warehouse']]},{m:'home',t:'__GM__',s:'__GMS__',who:'you · information',dd:['sales',[]]}]},
 manager:{av:'NP',who:'Nikos',gh:'3 things need you today at Del Mar.',gk:'ORVUM · Store manager · Del Mar',L:['My store',['mgrhome','stores','stock','sales','customers']],Rt:['Team · Intelligence',['tasks','team','mydec','ask']],
  D:[{m:'sales',k:'Till · close of day',t:'Terminal and ORVUM differ by €1,314.00 for Sunday',p:'Sun 8 Nov: terminal report €8,279.00. €4,950.00 of the gap is explained; €1,314.00 is still open.',f:[['Still open','€1,314.00','INCL. VAT 19%',1],['Terminal report','€8,279.00','SUN 8 NOV · CARD TOTAL',0],['In ORVUM','1 sale missing','CONFIRMED BY HAND',0]],a:'Find the sale',w:'The advisor confirms their own card sale. The store manager reviews the close-of-day check.',dd:['sales',['Del Mar']],store:'delmar'},
   {m:'team',k:'Rota · next week',t:'Approve next week’s rota — 6 h uncovered on Saturday',p:'Saturday 12–18 at Del Mar needs one more advisor who can do alterations.',f:[['Uncovered','6 h','SAT 12–18',1],['Appointments','3','BOOKED',0],['Leave requests','2','TO DECIDE',0]],a:'Review rota',w:'ORVUM proposes; you approve. No one is rated by sales alone.',store:'delmar'},
   {m:'myday',k:'Client promise',t:'Maria C. was promised a gift wrap by Wed 11 Nov',p:'Anna owns the promise. Nothing is prepared yet.',f:[['Due','Wed 11 Nov','2 DAYS LEFT',0],['Prepared','Not yet','',1],['Owner','Anna V.','ADVISOR',0]],a:'Open My Day',w:'Client Promise Guard is a proposal — not built, needs owner approval.',store:'delmar'}],
  S:[{m:'customers',t:'7 follow-up drafts for Anna',s:'Nothing is sent · client messages are OFF',who:'advisor Anna'}]},
 advisor:{av:'AV',who:'Anna',gh:'2 clients and 1 promise today.',gk:'Sales Assistant OS · Del Mar · my day',L:['Selling',['advhome','sell','clients','c360','match','myday']],Rt:['Me · Academy',['tasks','academy','feed','wall','stmt','asks']],
  D:[{m:'c360',k:'Clients · your visit',t:'Show Sofia M. two pieces before her birthday on Sat 14 Nov',h:'Sofia M.: two pieces before her birthday, Sat 14 Nov',p:'Dior Medium Bag and Cashmere scarf are ready at Del Mar, with a short message draft.',f:[['Last purchase','€650','14 AUG · INCL. VAT 19%',0],['Pieces prepared','2','AVAILABLE HERE · 07:00',0],['May contact','WhatsApp','EMAIL: NO',0]],a:'Open client',w:'You decide. Client messages are OFF (owner decision): you contact Sofia yourself.'},
   {m:'myday',k:'Client promise · proposal',t:'Maria C. was promised a gift wrap by Wed 11 Nov',p:'The promise has an owner (you) and a date, but nothing is prepared yet.',f:[['Due','Wed 11 Nov','2 DAYS LEFT',0],['Prepared','Not yet','NO RESERVATION',1],['Who','You','ADVISOR · DEL MAR',0]],a:'Open My Day',w:'Client Promise Guard is a proposal (Sales Assistant OS §H) — not built, needs owner approval.'},
   {m:'match',k:'Delivery Match',t:'New Balenciaga arrivals fit 3 of your clients',p:'The order is not confirmed yet and the goods are not here: it is not sellable stock until received.',f:[['Arrives','from 15 Nov','NOT RECEIVED',0],['Clients','3','SIZE CONFIDENCE: MEDIUM',0],['May contact','2 of 3','CONSENT CHECKED',0]],a:'See matched clients',w:'Expected stock is not sellable until received. You decide whom to contact.'}],
  S:[{m:'sell',t:'Card sale €1,314.00 missing from Sunday',s:'terminal shows it, ORVUM does not · manager is checking',who:'store manager'},{m:'stmt',t:'October commission €1,464.00',s:'DRAFT · not payroll · disputes until 12 Nov',who:'you'}]},
 buyer:{av:'AR',who:'Aristos',gk:'ORVUM · Buyer',L:['Buying',['buyhome','brandperf','buying','otb','stock']],Rt:['Partners · Intelligence',['network','tasks','ask']],
  D:[{m:'buying',k:'Buying · order confirmation',t:'Prepare the Balenciaga Pre-SS27 order confirmation — 3 items to settle',h:'Balenciaga Pre-SS27 confirmation: 3 items to settle',p:'Brand confirmation and JOOR order differ by €280.00. Confirming it needs the owner or a senior buyer.',f:[['Brand confirmation','€21,000.00','75 UNITS',0],['Difference','−€280.00','1 LINE',1],['Your right','Prepare only','OWNER CONFIRMS',0]],a:'Review 3 items',w:'You prepare; the owner confirms. Nothing is sent to Balenciaga.',dd:['otb',['Balenciaga','Balenciaga Pre-SS27'],{season:'SS27'}]},
   {m:'brandperf',k:'Brand performance',t:'Brunello Cucinelli coats — the re-order decision is due 23 Nov',h:'Brunello Cucinelli coats: re-order decision by 23 Nov',p:'The coats re-order window closes on 23 Nov. Check sell-out by store first.',f:[['Decision due','23 Nov','RE-ORDER WINDOW',1],['Sell-out','by store','OPEN BRAND PERFORMANCE',0],['Agreed with Brunello Cucinelli','50% by W46','JOINT PLAN · 2 SEP',0]],a:'Open brand performance',w:'You prepare the meeting; the owner decides the re-order. Brands are partners.',dd:['brands',['Brunello Cucinelli']]},
   {m:'stock',k:'Stock',t:'Dior Medium Bag: 1 left at Del Mar',p:'Del Mar has the last one; Parklane and Four Seasons have none.',f:[['Del Mar','1','SELLABLE',1],['Other stores','0','',0],['Re-order','not open','BRAND WINDOW CLOSED',0]],a:'Open stock',w:'ORVUM prepares; nothing moves until a person confirms.',dd:['stock',['Del Mar','Bags','Dior Medium Bag']]}],
  S:[{m:'network',t:'Brunello Cucinelli shared its FW26 delivery dates',s:'Brand Network · illustration',who:'partner'}]},
 finance:{av:'EF',who:'Elena',gk:'ORVUM · Finance',L:['Money',['finhome','finance']],Rt:['Intelligence',['tasks','mydec','ask']],
  D:[{m:'finance',k:'Finance · supplier invoice',t:'Prepare the dispute for INV-LP-5521 line 3 (+€240.00)',p:'Invoice line 3 is €20.00 per unit above the order. The draft is ready; it is not sent.',f:[['Extra cost','€240.00','EXCL. VAT',1],['Status','On hold','NOT PAID',0],['Due','24 Nov','',0]],a:'Review dispute draft',w:'You or the owner decide. ORVUM sends nothing.',dd:['pay',['Loro Piana','INV-LP-5521']]},
   {m:'finance',k:'Bank',t:'3 October bank lines not matched (net −€1,636.20)',p:'188 lines read, 185 matched. Three card settlements have no receipt yet.',f:[['Unmatched','3','OF 188',1],['Amount net','−€1,636.20','',0],['VAT October','PRELIMINARY','',0]],a:'Open bank',w:'Matching is a proposal until you confirm.'}],
  S:[{m:'finance',t:'Payment run Sat 14 Nov · €76,490.00',s:'5 invoices · you approved 6 Nov · the owner approves next',who:'owner',dd:['pay',[]]}]}
};
function role(){return ROLES[F.role]}
function getD(){return F.company==='demo'?[]:role().D}
function getS(){return F.company==='demo'?[]:role().S}
var ACCESS={owner:{ds:['sales','brands','stock','otb','pay']},manager:{ds:['sales','stock'],store:'Del Mar',sid:'delmar',hide:['gp','gm','cost','val']},advisor:{ds:[]},buyer:{ds:['brands','otb','stock','sales']},finance:{ds:['pay','sales']}};
function acc(){return ACCESS[F.role]}
function canWK(spec){return !!spec&&acc().ds.indexOf(/^sales_/.test(spec[0])?'sales':spec[0])>=0}
function scoped(){return !!acc().sid}
var EXTRA={owner:['intel','decroom'],manager:['myday'],advisor:[],buyer:[],finance:['finbank','finvat']};
function allowed(id){var r=role();if(F.role==='owner')return true;return r.L[1].indexOf(id)>=0||r.Rt[1].indexOf(id)>=0||EXTRA[F.role].indexOf(id)>=0}
var LATER={};

/* ---------- filter menus ---------- */
var menu=$('menu'),menuFor=null;
function opts(k){if(k==='company'&&(F.role==='advisor'||F.role==='manager'))return [['fb','First Boutique · Del Mar','your store only']];if(k==='jump'){var r=role();return r.L[1].concat(r.Rt[1]).map(function(id){return [id,IT[id].t,IT[id].cap]})}return k==='company'?COMPANIES:k==='season'?SEASONS:k==='period'?(F.season==='SS26'?[['week','Full season SS26','Closed season · weekly rows']]:PERIODS):ROLES_L}
function openMenu(btn){var k=btn.dataset.menu;if(menuFor===btn){closeMenu();return}closeMenu();menuFor=btn;btn.setAttribute('aria-expanded','true');
 var h='<div class="mh">'+{company:'Company',season:'Season',period:'Period',role:'Preview as',jump:'Go to'}[k]+'</div>'+opts(k).map(function(o){return '<button role="menuitemradio" data-k="'+k+'" data-v="'+o[0]+'" aria-checked="'+(k==='jump'?cur===o[0]:F[k]===o[0])+'">'+o[1]+'<small>'+o[2]+'</small></button>'}).join('');
 if(k==='company'&&(F.role==='advisor'||F.role==='manager'))h+='<div class="mn">Other stores and companies are outside this role’s access.</div>';if(k==='role')h+='<div class="mn">Preview only: shows what each role sees. Real access is checked on the server.</div>';
 if(k==='jump')h+='<div class="mn">Or press ⌘K to jump to a client, product or order.</div>';if(k==='company')h+='<div class="mn">Companies are separate tenants. “Aggregated” adds them up; it is not a consolidation.</div>';
 menu.innerHTML=h;var r=btn.getBoundingClientRect();menu.classList.add('on');menu.style.top=(r.bottom+6)+'px';menu.style.left=Math.max(8,Math.min(r.left,innerWidth-menu.offsetWidth-8))+'px';var f=menu.querySelector('[aria-checked="true"]')||menu.querySelector('button');if(f)f.focus()}
function closeMenu(){menu.classList.remove('on');if(menuFor)menuFor.setAttribute('aria-expanded','false');menuFor=null}
menu.addEventListener('click',function(e){var b=e.target.closest('button[data-k]');if(!b)return;closeMenu();if(b.dataset.k==='jump'){open(b.dataset.v,sideOf(b.dataset.v));return}setF(b.dataset.k,b.dataset.v)});
menu.addEventListener('keydown',function(e){var bs=[].slice.call(menu.querySelectorAll('button')),i=bs.indexOf(document.activeElement);if(e.key==='ArrowDown'){e.preventDefault();bs[(i+1)%bs.length].focus()}else if(e.key==='ArrowUp'){e.preventDefault();bs[(i-1+bs.length)%bs.length].focus()}});
document.querySelectorAll('[data-menu]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();openMenu(b)})});
document.addEventListener('click',function(e){if(menuFor&&!menu.contains(e.target))closeMenu()});
function setF(k,v,quiet){if(F[k]===v)return;F[k]=v;setTimeout(function(){try{orvRefresh()}catch(_){}},0);if(k==='season'&&v==='SS26')F.period='week';if(k==='role'){LATER={};if(B.getAttribute('data-view')==='work')back(true);closeSheet()}
 paintPicks();renderHub();if(B.getAttribute('data-view')==='work')renderWork();if(WK.on)wkRender();if(!quiet)toast(({company:'Company',season:'Season',period:'Period',role:'Preview'})[k]+': '+lab(k,v)+' — numbers recalculated from the same data')}
function lab(k,v){var o=opts(k).filter(function(x){return x[0]===v})[0];return o?o[1]:v}
function paintPicks(){try{$('wpkC').textContent=lab('company',F.company);$('wpkS').textContent=F.season;$('wpkP').textContent=F.season==='SS26'?'Full season':lab('period',F.period).replace(/ \(.*\)/,'')}catch(_){}if(F.role==='advisor'||F.role==='manager')F.company='fb';$('pkC').textContent=lab('company',F.company);$('pkS').textContent=F.season;$('pkP').textContent=F.season==='SS26'?'Full season':lab('period',F.period).replace(/ \(.*\)/,'');$('pkR').textContent=lab('role',F.role);$('avt').textContent=role().av}
function chips(){return lab('company',F.company)+' · '+F.season+' · '+perOf().l}

/* ---------- hub ---------- */
function sales(){return ds('sales')}
function val(id){var s=sales(),per=perOf();
 switch(id){
 case 'brandperf':if(!MDPOL[F.season])return ['—','no sales yet',''];var bq=bpAgg(bpItems(F.season,storesOf(),MDPOL[F.season].now),F.season,MDPOL[F.season].now);return [pct(bq.so,0)+' sold',(bq.status==='behind'?'behind':'plan')+' '+pct(bq.planNow,0),bq.status==='behind'?'neg':''];
 case 'home':return s.empty?['—',perOf().k==='today'?'opens 10:00':'no sales','']:[eurk(s.gross),s.lyg?sgn(s.gross/s.lyg-1)+' vs LY':per.short,s.lyg&&s.gross<s.lyg?'neg':'pos'];
 case 'mgrhome':var dm=s.empty?null:findStore(s,'delmar');return dm?[eurk(dm.gross),'Del Mar · '+per.short,'']:['—',per.k==='today'?'opens 10:00':'no sales',''];
 case 'advhome':return ['2','clients today',''];
 case 'buyhome':return val('brandperf');
 case 'finhome':return s.empty?['—',per.k==='today'?'opens 10:00':'no sales','']:[eurk(s.net),'net sales · '+per.short,''];
 case 'sell':return ['Sell','Del Mar · counter 1',''];case 'stmt':return ['€1,464','commission draft',''];
 case 'sales':if(scoped()){var dn=findStore(s,'delmar');return s.empty?['—',per.k==='today'?'opens 10:00':'no sales','']:[eurk(dn.gross),'Del Mar · '+per.short,'']}return s.empty?['—',per.k==='today'?'opens 10:00':'no sales','']:[num(countLeaves(s)),'receipt lines · '+per.short,''];
 case 'buying':case 'otb':if(F.company==='demo')return ['—','not drawn for this company',''];var o=ds('otb');return [eurk(o.rem*1),(F.season==='SS27'?'proposed · not a budget':'remaining · '+F.season)+(F.company==='all'?' · FB only':''),''];
 case 'logistics':return F.company==='demo'?['—','not drawn','']:['38/39','scanned · warehouse',''];
 case 'stock':var k=ds('stock');if(scoped())k=findStore(k,acc().sid)||k;return [num(k.sell),'sellable'+(scoped()?' at Del Mar':' units'),''];
 case 'customers':return F.company==='demo'?['—','not drawn','']:['7','follow-ups',''];
 case 'finance':if(F.company==='demo')return ['—','not drawn for this company',''];var p=ds('pay');return [eurk(p.inv),p.count+' open invoices'+(F.company==='all'?' · FB only':''),''];
 case 'stores':return scoped()?['Del Mar','opens 10:00','']:[String(storesOf().length),'open 10:00',''];
 case 'tasks':var mt=TASKS.filter(function(t){return t.st!=='done'&&taskVisible(t)});return [String(mt.length),'today · '+mt.filter(function(t){return t.st==='risk'||t.st==='block'}).length+' at risk',''];
 case 'team':return F.company==='demo'?['—','not drawn','']:['6 h','uncovered Sat',''];
 case 'network':return F.company==='demo'?['—','not drawn','']:['4','partners · after v1',''];
 case 'decisions':return [String(getD().length),'for you · 6 in the inbox',''];case 'mydec':return [String(getD().length),'open',''];
 case 'settings':return ['2','invites',''];
 case 'myday':return ['10:00','shift starts',''];
 case 'clients':return ['3','to see today',''];case 'c360':return ['Sofia M.','Sat 14 Nov',''];case 'match':return ['3','clients',''];
 case 'academy':return ['5 min','today',''];case 'feed':return ['4','new',''];case 'wall':return ['2','badges',''];
 default:return ['','open ›','']}}
function card(id,side){var m=IT[id],v=val(id);return '<button class="mc panel'+(m.nw?' new':'')+'" data-open="'+id+'" data-side="'+side+'"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8">'+I[m.ico]+'</svg><span><b class="nm">'+m.t+'</b><span class="tg">proposal · new</span></span><span class="v"><b>'+v[0]+'</b><small class="'+v[2]+'">'+v[1]+'</small></span></button>'}
function narrow(){return innerWidth<=1180}
function renderHub(){var r=role(),s=sales();
 $('gk').textContent=r.gk;
 var nD=getD().length;$('gh').innerHTML='Good morning, '+r.who+'. <span class="lg">'+(r.gh&&nD?r.gh:nD?nD+' decision'+(nD>1?'s':'')+' need'+(nD>1?'':'s')+' you.':'Nothing needs you right now.')+'</span>';
 $('gp').textContent=F.role==='advisor'?'Selling always comes first: Sell is one tap away. ORVUM prepares; you decide what to say and to whom.':'One governed business, seen from your role. '+chips()+' · sample scenario, synthetic data.';
 if(narrow()){colL.innerHTML='<div class="h">'+r.L[0]+'</div>'+r.L[1].map(function(i){return card(i,'l')}).join('')+'<div class="h">'+r.Rt[0]+'</div>'+r.Rt[1].map(function(i){return card(i,'l')}).join('');colR.innerHTML=''}
 else{colL.innerHTML='<div class="h">'+r.L[0]+'</div>'+r.L[1].map(function(i){return card(i,'l')}).join('');colR.innerHTML='<div class="h">'+r.Rt[0]+'</div>'+r.Rt[1].map(function(i){return card(i,'r')}).join('')}
 renderDock();mark();frame();dockH()}
function dockH(){var dk=$('dock');if(dk)R.style.setProperty('--dockh',dk.offsetHeight+'px')}
function gmSig(){var s=sales();if(s.empty)return ['Sales: '+(perOf().k==='today'?'stores open at 10:00':'none in this period'),'nothing to compare yet'];var lygm=s.lygm;return ['Gross margin '+pct(s.gm)+' · '+sgn(s.gm-lygm)+' vs last year',num(countLeaves(s))+' sales lines · last year '+pct(lygm)]}
function countLeaves(n){return n.leaf?1:n.kids.reduce(function(a,k){return a+countLeaves(k)},0)}
function sigs(){return getS().map(function(x){if(x.t==='__GM__'){var g=gmSig();return Object.assign({},x,{t:g[0],s:g[1]})}return x})}
function ordered(){var D=getD().slice();return D.filter(function(d,i){return !LATER[d.t]}).concat(D.filter(function(d){return LATER[d.t]}))}
function renderDock(){var D=ordered(),S=sigs(),n=D.length+S.length;
 $('dockk').textContent=F.company==='demo'?'No decisions drawn for the demo company':D.length+' decision'+(D.length===1?'':'s')+' need you'+(S.length?' · '+S.length+' signal'+(S.length>1?'s':''):'');
 $('dockall').innerHTML='All '+n+' <span aria-hidden="true">▴</span>';
 $('drow').innerHTML=D.slice(0,3).map(function(d,i){return '<button class="dc panel" data-dix="'+i+'" title="'+esc(d.t)+'"><i></i><span><b>'+esc(d.h||d.t)+'</b><small>'+esc(d.k.split(' · ')[0])+(LATER[d.t]?' · later today':'')+'</small></span></button>'}).join('');
 $('dsh').textContent=D.length+' decision'+(D.length===1?'':'s')+' and '+S.length+' signal'+(S.length===1?'':'s')+' · '+chips();
 $('dsl').innerHTML=(D.length?'<div class="grp">Decisions · most urgent first</div>':'')+D.map(function(d,i){return '<article class="dcard'+(i===0&&!LATER[d.t]?' top':'')+'" id="dk'+i+'"><div class="k">'+esc(d.k.split(' · ')[0])+' · '+(i+1)+'/'+D.length+(LATER[d.t]?'<span class="badge">later today</span>':'')+'</div><h4>'+esc(d.t)+'</h4><p>'+esc(d.p)+'</p><details class="more"><summary>Details</summary><div class="facts">'+d.f.map(function(x){return '<div class="fact"><div class="l">'+x[0]+'</div><div class="n'+(x[3]?' neg':'')+'">'+x[1]+'</div><div class="s">'+x[2]+'</div></div>'}).join('')+'</div><div class="who">'+esc(d.w)+'</div><div class="row" style="margin-top:8px">'+(canWK(d.dd)?'<button class="btn s o" data-wk="'+i+'">Deep Dive ⤢</button>':'')+'<button class="btn s" data-later="'+i+'">'+(LATER[d.t]?'Back to top':'Later today')+'</button></div></details><div class="row"><button class="btn '+(i===0?'p':'o')+' s" data-open="'+d.m+'"'+(d.room!=null?' data-dec="'+d.room+'"':'')+' data-side="'+(sideOf(d.m))+'">'+esc(d.a)+'</button></div></article>'}).join('')
 +(S.length?'<div class="grp">Signals · for information</div>':'')+S.map(function(x,i){return '<button class="sig" data-sig="'+i+'"><i></i><span><b>'+esc(x.t)+'</b><small>'+esc(x.s)+' · '+esc(x.who)+'</small></span><em>'+(canWK(x.dd)?'Deep Dive ⤢':'Open ›')+'</em></button>'}).join('')}
function sideOf(id){var r=role();return r.Rt[1].indexOf(id)>=0&&!narrow()?'r':'l'}
function openSheet(ix){B.classList.add('dsheet');$('dsheet').setAttribute('aria-hidden','false');$('dockall').setAttribute('aria-expanded','true');setTimeout(function(){var el=ix!=null&&$('dk'+ix);if(el)el.scrollIntoView({block:'nearest'});var f=(el||$('dsl')).querySelector('button');if(f)f.focus()},380)}
function closeSheet(){B.classList.remove('dsheet');$('dsheet').setAttribute('aria-hidden','true');$('dockall').setAttribute('aria-expanded','false')}
$('dockall').onclick=function(){B.classList.contains('dsheet')?closeSheet():openSheet()};$('dsx').onclick=closeSheet;
$('drow').addEventListener('click',function(e){var b=e.target.closest('[data-dix]');if(b)openSheet(+b.dataset.dix)});
$('dsl').addEventListener('click',function(e){var b=e.target.closest('[data-later]');if(b){var d=ordered()[+b.dataset.later];LATER[d.t]=!LATER[d.t];renderDock();toast(LATER[d.t]?'Moved to later today · it stays in the list':'Back at the top');return}
 b=e.target.closest('[data-wk]');if(b){var d2=ordered()[+b.dataset.wk];openWK(d2.dd,b);return}
 b=e.target.closest('[data-sig]');if(b){var x=sigs()[+b.dataset.sig];if(canWK(x.dd))openWK(x.dd,b);else{closeSheet();open(x.m,sideOf(x.m))}}});

/* ---------- workspace (mirrored) ---------- */
var cur=null,dens='c';
function open(id,side){if(!IT[id])return;if(/^\/app\//.test(location.pathname)&&window.fetch){fetch('/api/session',{credentials:'same-origin',cache:'no-store'}).then(function(r){if(r.status===401)signedOut()}).catch(function(){})}if(!allowed(id)){toast('“'+IT[id].t+'” is outside this role’s access — the owner sets access in Settings & Access.');return}closeSheet();cur=id;side=side||sideOf(id);B.setAttribute('data-side',side);
 mnu(false);if(B.getAttribute('data-view')!=='work'){B.setAttribute('data-view','work')}renderWork();shift();mark();
 if(window.CONN&&CONN.pulse&&!R.hasAttribute('data-simple'))CONN.pulse()}
function back(quiet){mnu(false);B.setAttribute('data-view','hub');cur=null;$('wb').innerHTML='';$('wb').dataset.pgid='';B.classList.remove('mod');shift();mark()}
function mark(){document.querySelectorAll('[data-open].mc').forEach(function(c){c.setAttribute('aria-current',(B.getAttribute('data-view')==='work'&&c.dataset.open===cur)?'true':'false')})}
function renderWork(){var m=IT[cur];$('wt').textContent=m.t;rdyRender();$('wf').textContent=chips();$('wdd').style.display=canWK(m.dd)?'':'none';$('dens').style.display=m.src?'':'none';
 var wb=$('wb');
 if(m.src){B.classList.add('mod');if(wb.dataset.m!==cur){wb.dataset.m=cur;wb.innerHTML='<div class="mf"><iframe title="'+esc(m.t)+'" src="'+m.src+'"></iframe></div>';var mf=wb.querySelector('.mf'),f=mf.querySelector('iframe');
   f.addEventListener('load',function(){densify(f);requestAnimationFrame(function(){mf.classList.add('in')})})}}
 else{B.classList.remove('mod');wb.dataset.m='';var ent=wb.dataset.pgid!==cur;wb.dataset.pgid=cur;var st0=wb.scrollTop;wb.innerHTML='<div class="pg'+(ent?' enter':'')+'">'+PAGES[m.page]()+'</div>';wb.scrollTop=ent?0:st0;afterPage(m.page)}
 if(m.src)wb.dataset.pgid='';}
$('close').onclick=function(){back()};$('wback').onclick=function(){back()};
$('wdd').onclick=function(e){var m=IT[cur];if(m&&m.dd)openWK(m.dd,e.currentTarget)};
$('dens').addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;dens=b.dataset.d;$('dens').querySelectorAll('button').forEach(function(x){x.setAttribute('aria-pressed',x===b?'true':'false')});var f=$('wb').querySelector('iframe');if(f)densify(f,true)});
document.addEventListener('click',function(e){var o=e.target.closest('[data-open]');if(!o||o.closest('#ov'))return;e.preventDefault();if(o.dataset.dec!=null){PG.dec=+o.dataset.dec;PG.decst=null}open(o.dataset.open,o.dataset.side)});
function shift(){if(!window.CONN||!CONN.ok)return;var w=innerWidth,work=B.getAttribute('data-view')==='work';if(true){CONN.setShift(0);return}
 CONN.setShift(B.getAttribute('data-side')==='r'?Math.round(w*0.36):-Math.round(w*0.36))}
function frame(){if(!(window.CONN&&CONN.setFrame))return;var t=parseInt(getComputedStyle(R).getPropertyValue('--top'));if(innerWidth<760)CONN.setFrame(t+96,innerHeight-430);else{var g=document.querySelector('.greet .gact')||document.querySelector('.greet'),gb=g?Math.round(g.getBoundingClientRect().bottom):0;/* core audit 28 Nov: the globe starts below the greeting and its links, so a two-line greeting never runs into it */CONN.setFrame(Math.max(t+150,gb+16),innerHeight-230)}}

/* module type: compact and calm (owner: "слишком большой шрифт … тяжело") — compresses only sizes above 15 px, never below 12.5 px */
var MODDS={buying:'otb','buying-ws':'otb',logistics:'stock',pos:'sales',customers:'sales',finance:'pay',intelligence:'sales',team:'sales',settings:'sales',voice:'sales','voice-sales':'sales'};
function unifyDD(f){try{var d=f.contentDocument;if(!d||!d.body||f._dd)return;f._dd=1;var st=d.createElement('style');st.textContent='aside#dd,#dd.on,#dd.open{display:none!important}';d.head.appendChild(st);
 var mod=((f.getAttribute('src')||'').match(/m\/([a-z-]+)\.html/)||[])[1],fire=function(){var t=d.querySelector('#dd h4,#ddt,#dd .ddh h4');var spec=(IT[cur]&&IT[cur].dd)||[MODDS[mod]||'sales',[]];if(!canWK(spec)){toast('Deep Dive for this module is outside this role’s access.');return}
  openWK(spec,f);if(t&&t.textContent.trim().length>3)toast('Deep Dive · '+t.textContent.trim()+' — opened in the ORVUM platform')};
 var watch=function(){var dd=d.getElementById('dd');if(!dd||dd._w)return;dd._w=1;new d.defaultView.MutationObserver(function(){var on=/\b(on|open)\b/.test(dd.className)||dd.getAttribute('aria-hidden')==='false';if(on&&!WK.on){dd.classList.remove('on','open');fire()}}).observe(dd,{attributes:true,attributeFilter:['class','aria-hidden','style']})};
 watch();new d.defaultView.MutationObserver(watch).observe(d.body,{childList:true,subtree:true});
 d.addEventListener('click',function(e){var x=e.target.closest('button,[role=tab],a');if(x&&/^\s*Deep Dive/.test(x.textContent)){e.preventDefault();e.stopImmediatePropagation();fire()}},true)}catch(_){}}
function densify(f,force){unifyDD(f);rdyWatch(f);try{var d=f.contentDocument;if(!d||!d.body)return;var W=d.defaultView;
 var run=function(all){var els=[].slice.call(d.body.querySelectorAll('*'));
  if(all){els.forEach(function(el){if(el.dataset.ofs!=null){el.style.removeProperty('font-size');el.style.removeProperty('font-weight');delete el.dataset.ofs}delete el.dataset.dn})}
  if(dens==='m')return;
  var todo=els.filter(function(el){return el.dataset.dn==null});
  var base=todo.map(function(el){var cs=W.getComputedStyle(el),p=el.parentElement;return [parseFloat(cs.fontSize),parseInt(cs.fontWeight,10),p?parseFloat(W.getComputedStyle(p).fontSize):16]});
  todo.forEach(function(el,i){var fs=base[i][0],fw=base[i][1],pfs=base[i][2];el.dataset.dn='1';
   if(fs>16&&Math.abs(fs-pfs)>.1){el.dataset.ofs=fs;el.style.setProperty('font-size',(16+(fs-16)*.68).toFixed(1)+'px','important')}
   if(fw>=700&&fs>13){el.dataset.ofs=el.dataset.ofs||fs;el.style.setProperty('font-weight','600','important')}})};
 run(!!force);if(!f._mo){var t;f._mo=new W.MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){run(false)},60)});f._mo.observe(d.body,{childList:true,subtree:true})}}catch(_){}}

/* ---------- pages ---------- */
function fixCharts(root){(root||document).querySelectorAll('svg.chart').forEach(function(s){var vb=s.viewBox&&s.viewBox.baseVal;if(!vb||!vb.width)return;var w=s.getBoundingClientRect().width;if(!w)return;var k=w/vb.width;s.querySelectorAll('text').forEach(function(t){if(t.dataset.fs==null)t.dataset.fs=t.getAttribute('font-size')||'13.5';var base=Math.max(13.5,parseFloat(t.dataset.fs));t.setAttribute('font-size',(base/k).toFixed(2))})})}
addEventListener('resize',function(){clearTimeout(fixCharts.t);fixCharts.t=setTimeout(function(){fixCharts(document)},120)});
function ring(p){if(p==null)return '<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="5"/><text x="28" y="32" text-anchor="middle" fill="#AEAEAB" font-size="13.5" font-family="Manrope,system-ui,sans-serif">—</text></svg>';var c=2*Math.PI*22,v=Math.max(0,Math.min(1.2,p));return '<svg class="ring" viewBox="0 0 56 56" aria-hidden="true"><circle cx="28" cy="28" r="22" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="5"/><circle cx="28" cy="28" r="22" fill="none" stroke="#fc5609" stroke-width="5" stroke-linecap="round" stroke-dasharray="'+(c*Math.min(1,v)).toFixed(1)+' '+c.toFixed(1)+'" transform="rotate(-90 28 28)"/><text x="28" y="32" text-anchor="middle" fill="#f4f1ec" font-size="13.5" font-family="Manrope,system-ui,sans-serif" font-weight="600">'+Math.round(p*100)+'%</text></svg>'}
function withF(o,fn){var keep={};for(var k in o){keep[k]=F[k];F[k]=o[k]}try{return fn()}finally{for(var k2 in keep)F[k2]=keep[k2]}}
function kpi(l,n,d,f,wk,alert){return '<button class="k4'+(alert?' alert':'')+'"'+(wk?' data-wkp=\''+JSON.stringify(wk)+'\'':'')+'><span class="l">'+l+(wk?'<i>⤢</i>':'')+'</span><span class="n">'+n+'</span><span class="d">'+d+'</span><span class="f">'+f+'</span></button>'}
function findStore(root,id){var hit=null;(function w(n){if(n.sid===id)hit=n;n.kids.forEach(w)})(root);return hit}
function storeStats(id){var s=sales(),n=findStore(s,id);return n}
var PAGES={
 decroom:function(){var i=PG.dec==null?0:PG.dec,d=DECS[i],st=PG.decst;
  function card(x){return '<div class="drc"><span class="l">'+esc(x[0])+'</span><b>'+esc(x[1])+'</b><small>'+esc(x[2])+'</small></div>'}
  var h='<div class="ph2"><div><div class="eyebrow">'+esc(d.n)+' · prepared by ORVUM</div><h2>'+esc(d.rec)+'</h2><p class="lead">'+esc(d.sit)+'</p></div><div class="tabs" role="group" aria-label="Decision">'+DECS.map(function(x,k){return '<button data-decgo="'+k+'" aria-pressed="'+(k===i)+'">'+(k+1)+'</button>'}).join('')+'</div></div>';
  h+='<div class="drs"><span class="on">1 Evidence</span><span class="on">2 Alternatives</span><span class="on">3 Consequences</span><span class="'+(st?'on':'')+'">4 Approval & outcome</span></div>';
  h+='<div class="pan"><h3>The recommendation<small>for '+esc(d.who)+'</small></h3><div class="drg">'+d.plan.map(card).join('')+'</div></div>';
  h+='<div class="pan"><h3>1 · Evidence<small>read together from four modules</small></h3><div class="drg">'+d.ev.map(card).join('')+'</div></div>';
  h+='<div class="two"><div class="pan"><h3>2 · Alternatives ORVUM weighed<small>and why not</small></h3><div class="dral">'+d.alt.map(function(a){return '<div><b>'+esc(a[0])+'</b><p>'+esc(a[1])+'</p></div>'}).join('')+'</div></div>';
  h+='<div class="pan"><h3>3 · Consequences<small>each in its own unit</small></h3><div class="drg c3">'+d.con.map(card).join('')+'</div></div></div>';
  if(!st)h+='<div class="next drap"><div><span class="e">4 · Your decision</span><b>'+esc(d.rec)+'</b><p>Nothing runs until you approve. Mockup: nothing is sent or paid.</p></div><div class="row">'+d.act.map(function(a,k){return '<button class="btn '+(k?'s':'p')+'" data-decact="'+k+'">'+esc(a)+'</button>'}).join('')+'</div></div>';
  else h+='<div class="pan drdone"><h3>4 · '+(st==='approved'?'Approved by you · Mon 9 Nov 2026, 09:14':st==='adjust'?'Sent back to adjust':'Rejected · recorded')+'<small>mockup · nothing was executed</small></h3>'+(st==='approved'?'<ol class="drafter">'+d.after.map(function(a){return '<li>'+esc(a)+'</li>'}).join('')+'</ol><div class="drchk"><b>Outcome check</b><span>'+esc(d.check)+'</span></div>':'<p class="lead">'+(st==='adjust'?'ORVUM reopens the plan with your changes. The recommendation stays recorded.':'Recorded with its evidence and your name. ORVUM will not repeat it this week.')+'</p>')+'<div class="row"><button class="btn s" data-decact="undo">Back to the decision</button>'+(i<DECS.length-1?'<button class="btn p" data-decgo="'+(i+1)+'">Next decision ›</button>':'')+'</div></div>';
  return h},
 home:function(){var s=sales(),per=perOf();
  var h='<div class="ph2"><div><div class="eyebrow">Owner Home · '+esc(per.l)+'</div><h2>'+esc(lab('company',F.company))+(s.empty?'':' sold '+eur0(s.gross)+' incl. VAT')+'</h2><p class="lead">'+(s.empty?esc(s.empty):'Gross margin <b>'+pct(s.gm)+'</b> on net sales of '+eur0(s.net)+' (excl. VAT 19% · company setting). '+(s.lyg?'Sales '+sgn(s.gross/s.lyg-1)+' vs the same period last year.':''))+'</p></div><button class="btn s o" data-wkp=\'["sales",[]]\'>Open all math in Workbench ⤢</button></div>';
  if(!s.empty){h+='<div class="kp">'+kpi('Sales incl. VAT',eurk(s.gross),s.lyg?'<b class="'+(s.gross<s.lyg?'neg':'posc')+'">'+sgn(s.gross/s.lyg-1)+'</b> vs LY':'',num(countLeaves(s))+' LINES · '+num(s.units)+' UNITS',['sales',[],null,{chart:'gross'}])+kpi('Gross profit',eurk(s.gp),'excl. VAT','NET − COST',['sales',[],null,{chart:'gp'}])+kpi('Gross margin',pct(s.gm),'gross profit ÷ net sales','NEVER AVERAGED',['sales',[],null,{chart:'gm'}])+kpi('Markdown',pct(s.mk),'of full-price value','PRICE REDUCTIONS',['sales',[],null,{chart:'mk'}])+'</div>';
   var d=getD()[0];if(d&&F.role==='owner')h+='<div class="next"><div><span class="e">ORVUM prepared · decision 1 of 3</span><b>'+esc(d.t)+'</b><p>'+esc(d.p)+'</p></div><button class="btn p" data-open="'+d.m+'"'+(d.room!=null?' data-dec="'+d.room+'"':'')+' data-side="r">'+esc(d.a)+'</button></div>';
   var v=PG.ohv||'brand',R0=ohRows(v,s),noGM=scoped(),ds0={store:null,brand:'sales_brand',cat:'sales_cat',gender:'sales_gender'}[v],se=F.season,P=MDPOL[se];
   var head='<div class="ohtabs tabs" role="group" aria-label="Break down by">'+[['brand','Brands'],['cat','Categories'],['gender','Gender'],['store','Stores']].map(function(x){return '<button data-ohv="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>';
   var tg=v==='store'||se==='SS26'?'company target '+pct(OH_TGT.company,0)+' (Settings)':'target = best season so far (SS26), average '+pct(OH_TGT.company,0);
   var colh=noGM?'':'<div class="ohr ohcol" aria-hidden="true"><span>'+({brand:'Brand',cat:'Category',gender:'Gender',store:'Store'})[v]+'</span><span>Net sales</span><span>Cost</span><span>Gross profit</span><span>Sell-out toward target</span><span></span></div>';
   h+='<div class="pan ohb"><div class="ohh"><h3>'+({brand:'By brand',cat:'By category',gender:'By gender',store:'By store'})[v]+'<small>'+esc(per.l)+' sales · season sell-out vs '+tg+'</small></h3>'+head+'</div><div class="ohl">'+colh+R0.map(function(r){var pr=r.prog==null?0:Math.min(1,r.prog),pn=r.tgt?Math.min(1,r.planNow/r.tgt):0,spec=ds0?JSON.stringify([ds0,[r.key]]):JSON.stringify(['sales',[r.key]]);
     return '<button class="ohr'+(noGM?' nogm':'')+'" data-wkp=\''+spec.replace(/'/g,'&#39;')+'\'><span class="nm"><b>'+esc(r.key)+'</b><small>'+eur0(r.gross)+' incl. VAT</small></span>'+(noGM?'':'<span class="mo"><em>'+eur0(r.net)+'</em><small>net sales</small></span><span class="mo"><em>'+eur0(r.cost)+'</em><small>cost</small></span><span class="mo pf"><em>'+eur0(r.gp)+'</em><small>profit · GM '+pct(r.gm)+'</small></span>')+
      (r.so==null?'<span class="pg none">No sell-out yet</span>':'<span class="pg"><span class="pgb"><i class="'+r.status+'" style="width:'+(pr*100).toFixed(1)+'%"></i><b style="left:'+(pn*100).toFixed(1)+'%" title="plan for this week"></b></span><span class="pgt"><em>'+pct(r.so,0)+'</em> of '+pct(r.tgt,0)+' target · <span class="'+STAT[r.status][1]+'">'+(r.status==='ahead'?'ahead':r.status==='on'?'on plan':'behind')+'</span></span></span>')+'<span class="go">›</span></button>'}).join('')+(noGM?'':'<div class="ohr ohtot"><span class="nm"><b>Total</b><small>'+eur0(s.gross)+' incl. VAT</small></span><span class="mo"><em>'+eur0(s.net)+'</em><small>net sales</small></span><span class="mo"><em>'+eur0(s.cost)+'</em><small>cost</small></span><span class="mo pf"><em>'+eur0(s.gp)+'</em><small>profit · GM '+pct(s.gm)+'</small></span><span></span><span></span></div>')+'</div><span class="note">Net sales = sales ÷ 1.19. Profit = net − cost. Rows add up. White mark = plan this week.</span></div>';
   var cats={};(function w(n){if(n.leaf){var c=catOf(n.style);if(c)cats[c[0].n]=(cats[c[0].n]||0)+n.gross}n.kids.forEach(w)})(s);var mx=Math.max.apply(0,Object.keys(cats).map(function(k){return cats[k]}));
   h+='<div class="pan"><h3>By category<small>sales incl. VAT · click a category</small></h3><div class="bars">'+Object.keys(cats).sort(function(a,b){return cats[b]-cats[a]}).map(function(k){return '<button class="barb" data-wkp=\''+JSON.stringify(['sales_cat',[k]])+'\'><span>'+k+'</span><i style="width:'+(cats[k]/mx*100).toFixed(1)+'%"></i><em>'+eurk(cats[k])+'</em></button>'}).join('')+'</div></div>';}
  return h},
 stores:function(){var all=scoped()?storesOf().filter(function(s){return s.id===acc().sid}):storesOf(),sel=PG.store&&all.some(function(s){return s.id===PG.store})?PG.store:(scoped()?all[0].id:'all');PG.store=sel;var s=sales(),per=perOf();
  var mm='<svg class="mm" viewBox="0 0 480 190" aria-label="Stylised outline — not a real map"><path d="M30 120 C90 60 170 70 240 82 S390 50 460 90 L440 140 C360 156 300 132 220 146 S90 160 40 142 Z" fill="rgba(255,255,255,.03)" stroke="rgba(255,255,255,.2)"/>'+all.map(function(t){var n=findStore(s,t.id),p=n&&n.lyg?n.gross/n.lyg:null;return '<g data-store="'+t.id+'" style="cursor:pointer"><circle cx="'+t.x+'" cy="'+t.y+'" r="'+(sel===t.id?11:8)+'" fill="#FF6A24" opacity="'+(sel==='all'||sel===t.id?1:.45)+'"/><circle cx="'+t.x+'" cy="'+t.y+'" r="18" fill="none" stroke="rgba(252,86,9,.45)"/><text x="'+t.x+'" y="'+(t.y-24)+'" text-anchor="middle" fill="#F3F1ED" font-size="13.5" font-family="Manrope,system-ui,sans-serif">'+t.n+'</text><text x="'+t.x+'" y="'+(t.y+34)+'" text-anchor="middle" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">'+(n&&!s.empty?eurk(n.gross):'—')+'</text></g>'}).join('')+'<text x="470" y="182" text-anchor="end" fill="#AEAEAB" font-size="13.5" font-family="Manrope,system-ui,sans-serif">stylised · not a real map</text></svg>';
  var h='<div class="ph2"><div><div class="eyebrow">Stores · '+esc(per.l)+'</div><h2>'+(sel==='all'?all.length+' stores · '+esc(lab('company',F.company)):esc(all.filter(function(x){return x.id===sel})[0].n))+'</h2><p class="lead">'+(scoped()?'Every number below':'Pick a store: every number below')+' is recomputed from that store’s own sales lines and opens in the Workbench.</p></div></div>';
  h+=scoped()?'<div class="banner">Your store only. Gross margin and cost are hidden for this role — the owner can change that in Settings & Access.</div>':'<div class="tabs" role="group" aria-label="Store"><button data-store="all" aria-pressed="'+(sel==='all')+'">All stores</button>'+all.map(function(t){return '<button data-store="'+t.id+'" aria-pressed="'+(sel===t.id)+'">'+t.n+'</button>'}).join('')+(scoped()?'':'</div>');
  if(sel==='all'){h+='<div class="two"><div class="pan">'+mm+'</div><div class="sgrid">'+all.map(function(t){var n=findStore(s,t.id);var p=n&&n.lyg&&!s.empty?n.gross/n.lyg:null;return '<button class="stc" data-store="'+t.id+'">'+ring(p)+'<span><b>'+t.n+'</b><small>'+t.a+'</small><small>'+(s.empty?'no sales in period':eur0(n.gross)+' · GM '+pct(n.gm))+'</small><span class="a">'+(t.id==='fourseasons'?'Margin gap €14,300 · season to date':t.id==='parklane'?'TR-0907 from the warehouse · in transit':t.id==='delmar'?'Sofia M. visit — 2 pieces prepared':'no open decisions')+'</span></span></button>'}).join('')+'</div></div><span class="note">Ring = sales vs the same period last year (100% = equal).</span>';return h}
  var t=all.filter(function(x){return x.id===sel})[0],n=findStore(s,sel),stk=findStore(ds('stock'),sel);
  if(!s.empty){h+='<div class="kp">'+kpi('Sales incl. VAT',eurk(n.gross),'<b class="'+(n.gross<n.lyg?'neg':'posc')+'">'+sgn(n.gross/n.lyg-1)+'</b> vs LY',num(countLeaves(n))+' LINES · INCL. VAT',['sales',[t.n]])+(scoped()?'':kpi('Gross margin',pct(n.gm),eurk(n.gp)+' gross profit','NEVER AVERAGED',['sales',[t.n]]))+kpi('Markdown',pct(n.mk),'of full-price value','',['sales',[t.n]])+kpi('Average sale line',eur0(n.gross/Math.max(1,countLeaves(n))),num(n.units)+' units','',['sales',[t.n]])+kpi('Conversion','n/a',t.id==='fourseasons'?'footfall missing since 3 Nov':'no footfall counter','NEVER ESTIMATED','')+'</div>'}
  else h+='<div class="banner">'+esc(s.empty)+'</div>';
  h+='<div class="two"><div class="pan"><h3>12-week history<small>'+(scoped()?'sales incl. VAT':'sales incl. VAT · gross margin')+'</small></h3>'+histChart(t)+'<div class="legend"><span><i style="background:#fc5609"></i>Sales incl. VAT</span>'+(scoped()?'':'<span><i style="background:#9cc0f2"></i>Gross margin</span>')+'<span>Weekly totals from the same sales lines as the Workbench</span></div></div>';
  h+='<div class="pan"><h3>Stock health<small>inventory ledger · 07:00</small></h3><div class="kv" style="display:grid;grid-template-columns:1fr auto;gap:6px 12px;font-size:13.5px"><span>On hand</span><b>'+num(stk.onhand)+'</b><span>Sellable</span><b>'+num(stk.sell)+'</b><span>Reserved for clients</span><b>'+num(stk.resv)+'</b><span>Pending receipt (not in stock)</span><b>'+num(stk.pend)+'</b><span>· of which quarantine</span><b>'+num(stk.quar)+'</b>'+(scoped()?'':'<span>Value at cost</span><b>'+eur0(stk.val)+'</b>')+'</div><button class="btn s o" data-wkp=\''+JSON.stringify(['stock',[t.n]])+'\'>Stock in Workbench ⤢</button></div></div>';
  if(!s.empty&&scoped()){h+='<div class="pan"><h3>The math<small>'+esc(per.l)+'</small></h3><div style="overflow:auto"><table><thead><tr><th>Category</th><th class="r">Sales incl. VAT</th><th class="r">Units</th><th class="r">Markdown</th></tr></thead><tbody>'+n.kids.map(function(c){return '<tr class="click" data-wkp=\''+JSON.stringify(['sales',[t.n,c.lab]])+'\'><td>'+c.lab+'</td><td class="r">'+eur(c.gross)+'</td><td class="r">'+num(c.units)+'</td><td class="r">'+pct(c.mk)+'</td></tr>'}).join('')+'</tbody></table></div></div>'}
  else if(!s.empty){h+='<div class="pan"><h3>The math<small>'+esc(per.l)+' · each row opens its lines</small></h3><div style="overflow:auto"><table><thead><tr><th>Category</th><th class="r">Sales incl. VAT</th><th class="r">Net sales</th><th class="r">Cost</th><th class="r">Gross profit</th><th class="r">GM %</th><th class="r">Markdown</th></tr></thead><tbody>'+n.kids.map(function(c){return '<tr class="click" data-wkp=\''+JSON.stringify(['sales',[t.n,c.lab]])+'\'><td>'+c.lab+'</td><td class="r">'+eur(c.gross)+'</td><td class="r">'+eur(c.net)+'</td><td class="r">'+eur(c.cost)+'</td><td class="r">'+eur(c.gp)+'</td><td class="r">'+pct(c.gm)+'</td><td class="r">'+pct(c.mk)+'</td></tr>'}).join('')+'<tr><td><b>'+t.n+'</b></td><td class="r"><b>'+eur(n.gross)+'</b></td><td class="r"><b>'+eur(n.net)+'</b></td><td class="r"><b>'+eur(n.cost)+'</b></td><td class="r"><b>'+eur(n.gp)+'</b></td><td class="r"><b>'+pct(n.gm)+'</b></td><td class="r"><b>'+pct(n.mk)+'</b></td></tr></tbody></table></div><span class="note">Net sales = sales ÷ 1.19 per line (VAT 19% · company setting). Gross profit = net sales − cost. Rows add up to the store total to the cent.</span></div>'}
  var dec=(scoped()?ROLES.manager.D:ROLES.owner.D).filter(function(d){return d.store===sel}).concat(ROLES.owner.S.filter(function(x){return x.store===sel}));
  h+='<div class="two"><div class="pan"><h3>Needs attention here<small>'+dec.length+'</small></h3>'+(dec.length?dec.map(function(d){return '<button class="er" data-open="'+d.m+'"'+(d.room!=null?' data-dec="'+d.room+'"':'')+' data-side="r"><i class="w"></i><span><b>'+esc(d.t)+'</b><span>'+esc(d.k||d.s)+'</span></span><em>Open ›</em></button>'}).join(''):'<span class="note">Nothing open for this store.</span>')+'</div>';
  h+='<div class="pan"><h3>On shift today<small>rota · Mon 9 Nov</small></h3>'+((TEAM[sel]||[]).map(function(p){return '<div class="sig" style="cursor:default"><i></i><span><b>'+p[0]+'</b><small>'+p[1]+'</small></span><em style="color:var(--muted)">'+p[2]+'</em></div>'}).join('')||'<span class="note">No rota for this store in the preview.</span>')+'</div></div>';
  return h},
 tasks:function(){return riverHTML()},
 network:function(){return networkHTML()}
};
var PG={store:null,tday:'day',tstore:'all',tsel:null};
var TEAM={delmar:[['Nikos P.','Store manager','09:00–18:00'],['Anna V.','Advisor · alterations','09:30–18:00'],['Marina T.','Advisor','10:00–18:00']],fourseasons:[['Dora S.','Store manager','09:30–18:30'],['Petros A.','Advisor','10:00–19:00']],parklane:[['Eleni K.','Store manager · receiving','06:00–15:00'],['Yiannis M.','Advisor','10:00–19:00'],['Sara L.','Advisor','12:00–20:00']]};
function histChart(t){var noGM=scoped();if(F.season==='SS27')return '<div class="banner">SS27 has no sales yet — history starts when the season does.</div>';
 var Wk=weekly(t).slice(-12);if(!Wk.length)return '<div class="banner">No sales history for this store.</div>';var n=Wk.length,W=520,H=170,mx=Math.max.apply(0,Wk.map(function(w){return w.g}))*1.1||1,bw=W/n,cur=perOf().k==='week'?44:null;
 var h='<svg class="chart" viewBox="0 0 '+W+' '+(H+26)+'" role="img" aria-label="Weekly sales'+(noGM?'':' and margin')+'">';
 Wk.forEach(function(w,j){var bh=w.g/mx*H,last=j===n-1;h+='<rect class="gb" style="animation-delay:'+(j*40)+'ms" x="'+(j*bw+6)+'" y="'+(H-bh)+'" width="'+(bw-12)+'" height="'+bh+'" rx="3" fill="'+(last||w.wk===cur?'#fc5609':'rgba(252,86,9,.45)')+'"><title>W'+w.wk+' · '+eur0(w.g)+(noGM?'':' · GM '+pct(w.gm))+'</title></rect><text x="'+(j*bw+bw/2)+'" y="'+(H+18)+'" text-anchor="middle" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">'+(j%2?'':'W'+w.wk)+'</text>'});
 if(!noGM)h+='<polyline fill="none" stroke="#9cc0f2" stroke-width="2" points="'+Wk.map(function(w,j){return (j*bw+bw/2).toFixed(1)+','+(H-(w.gm-.45)/.3*H).toFixed(1)}).join(' ')+'"/>';
 var L=Wk[n-1];h+='<text x="'+(W-4)+'" y="14" text-anchor="end" fill="#f4f1ec" font-size="13.5" font-family="Manrope,system-ui,sans-serif">W'+L.wk+' '+eur0(L.g)+(noGM?'':' · GM '+pct(L.gm))+'</text></svg>';return h}
function afterPage(p){var wb=$('wb');requestAnimationFrame(function(){fixCharts(wb)});
 wb.querySelectorAll('[data-store]').forEach(function(b){b.addEventListener('click',function(e){e.stopPropagation();PG.store=b.dataset.store;if(cur!=='stores'){open('stores',sideOf('stores'))}else renderWork()})});
 wb.querySelectorAll('[data-decgo]').forEach(function(b){b.onclick=function(e){e.stopPropagation();PG.dec=+b.dataset.decgo;PG.decst=null;renderWork();$('wb').scrollTop=0}});
 wb.querySelectorAll('[data-decact]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var a=b.dataset.decact;PG.decst=a==='undo'?null:a==='0'?'approved':a==='1'?'adjust':'rejected';renderWork()}});
 wb.querySelectorAll('[data-ohv]').forEach(function(b){b.onclick=function(e){e.stopPropagation();PG.ohv=b.dataset.ohv;renderWork()}});
 wb.querySelectorAll('[data-mhv]').forEach(function(b){b.onclick=function(e){e.stopPropagation();PG.mhv=b.dataset.mhv;renderWork()}});
 wb.querySelectorAll('[data-bhv]').forEach(function(b){b.onclick=function(e){e.stopPropagation();PG.bhv=b.dataset.bhv;renderWork()}});
 wb.querySelectorAll('[data-tday]').forEach(function(b){b.onclick=function(){PG.tday=b.dataset.tday;renderWork()}});
 wb.querySelectorAll('[data-tstore]').forEach(function(b){b.onclick=function(){PG.tstore=b.dataset.tstore;renderWork()}});
 wb.querySelectorAll('[data-task]').forEach(function(b){b.onclick=function(){PG.tsel=+b.dataset.task;renderWork()}});
 if(p==='tasks'){var rv=wb.querySelector('.rv');if(rv)rv.scrollLeft=96}}
document.addEventListener('click',function(e){var b=e.target.closest('[data-wkp]');if(!b)return;e.stopPropagation();openWK(JSON.parse(b.dataset.wkp),b)},true);

/* ---------- Tasks & Jobs (River) ---------- */
var PEOPLE=[['dir','Management'],['IL','Ilya L.','Owner · all stores','all'],['NP','Nikos P.','Store manager · Del Mar','delmar'],['DS','Dora S.','Store manager · Four Seasons','fourseasons'],
 ['dir','Sales floor'],['AV','Anna V.','Advisor · Del Mar','delmar'],['PA','Petros A.','Advisor · Four Seasons','fourseasons'],['YM','Yiannis M.','Advisor · Parklane','parklane'],
 ['dir','Stock & receiving'],['WL','Warehouse lead','Central warehouse','warehouse'],
 ['dir','Buying'],['AR','Aristos','Buyer','all'],['dir','Finance'],['EF','Elena F.','Finance','all'],
 ['dir','Not assigned yet'],['?','Unassigned','a manager assigns','all'],['dir','ORVUM overnight'],['OR','ORVUM agents','prepare only · read-only','all']];
var TASKS=[
 {w:'OR',s:5.6,e:6.2,t:'Four Seasons gap explained',d:'3 drivers · read-only',st:'done'},{w:'OR',s:6.6,e:7.05,t:'Sales & stock refreshed',d:'Atelier98 · read-only',st:'done'},
 {w:'IL',s:9,e:9.5,t:'Four Seasons discount rule',d:'your price authority',st:'dec',m:'intel'},{w:'IL',s:11,e:11.5,t:'Confirm Balenciaga Pre-SS27 order',d:'3 items first',st:'dec',m:'buying'},{w:'IL',s:16,e:16.5,t:'INV-LP-5521 dispute',d:'+€240.00 · draft ready',st:'dec',m:'finance'},
 {w:'NP',s:7,e:7.5,t:'Terminal vs ORVUM: €1,314.00',d:'Sunday card total differs by one sale',st:'risk',m:'sales',store:'delmar'},{w:'NP',s:10,e:11,t:'Approve next week’s rota',d:'6 h uncovered Sat',st:'plan',m:'team',store:'delmar'},
 {w:'DS',s:10,e:10.5,t:'Brief: discounts come to Ilya',d:'only if the rule is approved',st:'block',m:'intel',store:'fourseasons'},{w:'DS',s:14,e:15,t:'Count bags (cycle count)',d:'12 SKUs',st:'plan',m:'stock',store:'fourseasons'},
 {w:'AV',s:17.25,e:18,t:'Sofia M. visit — 2 pieces',d:'prepared · nothing put aside',st:'plan',m:'customers',store:'delmar'},{w:'AV',s:15,e:15.5,t:'Gift wrap for Maria C.',d:'promise · due Wed',st:'risk',m:'myday',store:'delmar'},
 {w:'PA',s:12,e:13,t:'3 follow-up drafts',d:'nothing is sent',st:'plan',m:'customers',store:'fourseasons'},{w:'YM',s:13,e:14,t:'Display: new knitwear',d:'photo as evidence',st:'plan',store:'parklane'},
 {w:'WL',s:7.5,e:8.5,t:'Accept 38 of 39 · DLV-0413',d:'1 short · 1 extra set aside',st:'dec',m:'logistics',store:'warehouse'},{w:'WL',s:8.5,e:9,t:'Check the extra unit',d:'set aside · not for sale',st:'plan',m:'logistics',store:'warehouse'},
 {w:'AR',s:9.5,e:10.5,t:'Read Dior line sheet',d:'38 styles → draft',st:'plan',m:'otb'},{w:'AR',s:13,e:14,t:'Balenciaga lines to settle',d:'for Ilya to confirm',st:'plan',m:'buying'},
 {w:'EF',s:9,e:10,t:'Match 3 bank lines',d:'net −€1,636.20 · October',st:'plan',m:'finance'},{w:'EF',s:12,e:13,t:'Prepare payment run',d:'Sat 14 Nov · 1 held',st:'plan',m:'finance'},
 {w:'?',s:17,e:18,t:'Steam & re-hang returns',d:'Four Seasons · no owner yet',st:'risk',store:'fourseasons'}];
function riverHTML(){var H0=5,H1=21,span=H1-H0,now=7,stf=PG.tstore;
 var tasks=TASKS.filter(function(t){return stf==='all'||t.store===stf||(t.w==='OR'&&false)}).filter(taskVisible);
 var ppl=PEOPLE.filter(function(p){return p[0]==='dir'||tasks.some(function(t){return t.w===p[0]})});ppl=ppl.filter(function(p,i){return p[0]!=='dir'||(ppl[i+1]&&ppl[i+1][0]!=='dir')});
 var h='<div class="ph2"><div><div class="eyebrow">Tasks & Jobs · River</div><h2>Who does what, where and when</h2><p class="lead">People on the left, time left to right. Each task says where it came from: a decision, a delivery or a client promise. Now: Mon 9 Nov 07:00.</p></div>'+
  '<div class="tabs"><button data-tday="day" aria-pressed="'+(PG.tday==='day')+'">Today</button><button data-tday="week" aria-pressed="'+(PG.tday==='week')+'">Week</button></div></div>'+
  (F.role!=='owner'?'<div class="nav-note">Showing only the tasks this role owns or manages.</div><div style="display:none">':'')+'<div class="tabs" aria-label="Store"><button data-tstore="all" aria-pressed="'+(stf==='all')+'">All stores</button>'+COMP.fb.stores.map(function(s){return '<button data-tstore="'+s.id+'" aria-pressed="'+(stf===s.id)+'">'+s.n+'</button>'}).join('')+'</div>'+(F.role!=='owner'?'</div>':'');
 if(PG.tday==='week'){var days=['Mon 9','Tue 10','Wed 11','Thu 12','Fri 13','Sat 14','Sun 15'],r=rng(hsh('wk'+stf));
  h+='<div class="wk7"><div class="h">Person</div>'+days.map(function(d){return '<div class="h">'+d+'</div>'}).join('');
  ppl.forEach(function(p){if(p[0]==='dir'){h+='<div class="h" style="grid-column:1/-1;color:var(--ort)">'+p[1]+'</div>';return}
   h+='<div><b>'+p[1]+'</b><br><span class="nav-note">'+p[2]+'</span></div>'+days.map(function(d,i){var mine=i===0?tasks.filter(function(t){return t.w===p[0]}):[];var c=i===0?mine.length:Math.floor(r()*3);if(p[0]==='OR')c=i===0?mine.length:0;
    var extra=(p[0]==='AV'&&i===3?'<span class="d">Maria C. gift wrap</span>':'')+(p[0]==='IL'&&i===5?'<span class="d">Payment run approval</span>':'')+(p[0]==='NP'&&i===5?'<span class="d">6 h uncovered</span>':'');
    return '<div class="c">'+(c?'<span>'+c+' task'+(c>1?'s':'')+'</span>':'')+extra+'</div>'}).join('')});
  h+='</div><span class="note">Week view counts tasks per person per day; open a day in the product to see its river. Synthetic data.</span>';return h}
 var HP=124,W0=264,px=function(t){return Math.round((t-H0)*HP)},GW=span*HP;
 h+='<div class="rv"><div class="grid" style="min-width:'+(W0+GW)+'px"><div class="hd" style="grid-template-columns:'+W0+'px '+GW+'px"><div class="who" style="font:500 13.5px/1 var(--mono);color:var(--muted)">PEOPLE · '+tasks.length+' TASKS</div><div class="hrs">';for(var t=H0+1;t<H1;t+=1)h+='<span style="left:'+px(t)+'px">'+(t<10?'0':'')+t+':00</span>';h+='</div></div>';
 ppl.forEach(function(p){if(p[0]==='dir'){h+='<div class="lane dir" style="grid-template-columns:'+W0+'px '+GW+'px"><div class="who">'+p[1]+'</div><div></div></div>';return}
  var mine=tasks.filter(function(t){return t.w===p[0]}).sort(function(a,b){return a.s-b.s}),ends=[],rows=0;
  var bars=mine.map(function(t){var x=px(t.s),w=Math.max(px(t.e)-x-4,272),row=0;while(ends[row]!=null&&ends[row]>x)row++;ends[row]=x+w+4;rows=Math.max(rows,row+1);var ix=TASKS.indexOf(t);
   return '<button class="tk '+t.st+'" data-task="'+ix+'" aria-pressed="'+(PG.tsel===ix)+'" style="left:'+x+'px;width:'+w+'px;top:'+(7+row*52)+'px" title="'+esc(t.t+' · '+fmtH(t.s)+' · '+t.d)+'"><b>'+esc(t.t)+'</b><small>'+fmtH(t.s)+' · '+esc(t.d)+'</small></button>'}).join('');
  h+='<div class="lane" style="grid-template-columns:'+W0+'px '+GW+'px"><div class="who"><span class="av">'+p[0]+'</span><span style="min-width:0"><b>'+p[1]+'</b><small>'+p[2]+'</small></span></div><div class="tr" style="min-height:'+(14+Math.max(1,rows)*52)+'px">'+bars+'</div></div>'});
 h+='<div class="now" style="left:'+(W0+px(now))+'px"><span>Now · 07:00</span></div></div></div>';
 h+='<div class="legend"><span><i style="background:#fc5609"></i>Decision</span><span><i style="background:#f0b45a"></i>At risk</span><span><i style="border:1px dashed #ff9a86;background:none"></i>Blocked · waits for something</span><span><i style="border:1px dashed #b3ada5;background:none"></i>Done</span><span><i style="background:#2a2725;border:1px solid #555"></i>Planned</span></div>';
 var s=PG.tsel!=null?TASKS[PG.tsel]:null;
 if(s){var who=PEOPLE.filter(function(p){return p[0]===s.w})[0];h+='<div class="tkd"><div class="k">'+({dec:'Decision',risk:'At risk',block:'Blocked',done:'Done',plan:'Planned'})[s.st]+' · '+fmtH(s.s)+'–'+fmtH(s.e)+'</div><b>'+esc(s.t)+'</b><p>'+esc(who[1])+' · '+esc(who[2])+' · '+esc(s.d)+'</p><p>Done means evidence is attached (a scan, a photo, a decision record) — ticking a box alone is not done. Reassigning is a manager’s act.</p>'+(s.m?'<div><button class="btn s o" data-open="'+s.m+'" data-side="'+sideOf(s.m)+'">Open where it lives ›</button></div>':'')+'</div>'}
 else h+='<span class="note">Click a task to see who owns it, why it exists and what counts as done.</span>';
 return h}
function taskVisible(t){var r=F.role;if(r==='owner')return true;if(r==='advisor')return t.w==='AV';if(r==='manager')return t.w==='NP'||t.store==='delmar';if(r==='buyer')return t.w==='AR';if(r==='finance')return t.w==='EF';return false}
function fmtH(x){var hh=Math.floor(x),mm=Math.round((x-hh)*60);return (hh<10?'0':'')+hh+':'+(mm<10?'0':'')+mm}

/* ---------- Brand Network ---------- */
function networkHTML(){var P=[['Brunello Cucinelli','Connected since Sep 2026','on','Line sheets · confirmations · ship dates','Weekly sell-through by style (FW26)'],['Loro Piana','Connected since Oct 2026','on','Line sheets · confirmations','Nothing yet'],['Dior','Invited 4 Nov','inv','—','—'],['Zimmermann','Not connected','off','e-mail and PDF, read by ORVUM','—']];
 var h='<div class="ph2"><div><div class="eyebrow">Brand Network · partners</div><h2>Build the season together with your brands</h2><p class="lead">Brands are partners. Each sees only what you choose to share; you see what they share back. Every share is listed, dated and can be stopped.</p></div></div>';
 h+='<div class="pan"><h3>Partners<small>4 brands · 2 connected</small></h3>'+P.map(function(p){return '<div class="pt"><div><b>'+p[0]+'</b><small>'+p[1]+'</small></div><div><small>They share</small>'+p[3]+'</div><div><small>You share</small>'+p[4]+'</div><span class="pill '+p[2]+'">'+({on:'connected',inv:'invited',off:'not connected'})[p[2]]+'</span></div>'}).join('')+'</div>';
 h+='<div class="two"><div class="pan"><h3>Joint season plan · Brunello Cucinelli FW26<small>shared view · both sides see the same numbers</small></h3>'+jointChart()+'<div class="legend"><span><i style="background:#fc5609"></i>Brunello Cucinelli sell-out in euros, all First Boutique stores — the same number as Brand performance</span></div><p class="note">'+(function(){var so=bpAgg(bpItems('FW26',storesOf('fb'),44).filter(function(i){return i.brand==='Brunello Cucinelli'}),'FW26',44).so;return 'Agreed together on 2 Sep: coats re-order only if sell-out passes 50% by W46. Today '+pct(so,1)+' at W44 — '+(so>=0.5?'already above 50%':'below 50% so far')+'; the decision is due on 23 Nov.'})()+'</p></div>';
 h+='<div class="pan"><h3>What you share — and never share</h3><div class="share"><span>Weekly sell-through by style, Brunello Cucinelli only</span><span class="pill on">on · since 2 Sep</span><span>Stock by style and size, Brunello Cucinelli only</span><span class="pill off">off</span><span class="no">Client names, phones or purchase history</span><span class="pill off">never</span><span class="no">Prices you pay other brands · your margins</span><span class="pill off">never</span><span class="no">Staff and sales by person</span><span class="pill off">never</span></div><p class="note">Turning a share on needs the owner’s approval and is recorded with date, scope and who approved.</p></div></div>';
 h+='<div class="lockbox"><b>Network insight · not available yet</b><span>Later, with enough retailers and passed privacy checks: anonymised patterns across stores. No retailer or client is ever visible. (#227)</span></div>';
 return h}
function jointChart(){var se='FW26',P=MDPOL[se],it=bpItems(se,storesOf('fb'),P.now).filter(function(i){return i.brand==='Brunello Cucinelli'}),A=bpAgg(it,se,P.now),W=520,H=150,w0=P.w0,w1=P.md,x=function(w){return 20+(w-w0)/(w1-w0)*(W-60)},y=function(v){return H-v/.8*H},tg=.5;
 var pts=A.curve.map(function(p){return x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)}).join(' ');
 return '<svg class="chart" viewBox="0 0 '+W+' '+(H+24)+'" role="img" aria-label="Brunello Cucinelli sell-out against the agreed target"><line x1="20" x2="'+(W-40)+'" y1="'+y(tg)+'" y2="'+y(tg)+'" stroke="rgba(255,255,255,.3)" stroke-dasharray="4 4"/><text x="'+(W-40)+'" y="'+(y(tg)-6)+'" text-anchor="end" fill="#AEAEAB" font-size="13.5" font-family="Manrope,system-ui,sans-serif">agreed 50% by W46</text><line x1="'+x(46)+'" x2="'+x(46)+'" y1="0" y2="'+H+'" stroke="rgba(255,255,255,.15)"/><polyline fill="none" stroke="#fc5609" stroke-width="2.4" points="'+pts+'"/><circle cx="'+x(P.now)+'" cy="'+y(A.so)+'" r="4" fill="#fc5609"/><text x="'+(x(P.now)-12)+'" y="'+(y(A.so)-8)+'" text-anchor="end" fill="#f4f1ec" font-size="13.5" font-family="Manrope,system-ui,sans-serif">W44 · '+pct(A.so,1)+'</text><text x="20" y="'+(H+20)+'" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">W'+w0+'</text><text x="'+(W-40)+'" y="'+(H+20)+'" text-anchor="end" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">W'+w1+'</text></svg>'}

/* ---------- Workbench ---------- */
var WK={view:'t',on:false,ds:'sales',path:[],sel:0,sort:null,dir:-1,tab:'s',q:''};
function wkRoot(){var r=ds(WK.ds);if(scoped()&&(WK.ds==='sales'||WK.ds==='stock')){var n=findStore(r,acc().sid);if(n){n.empty=r.empty;return n}}return r}
function wkNode(){var n=wkRoot();for(var i=0;i<WK.path.length;i++){var k=n.kids.filter(function(c){return c.lab===WK.path[i]})[0];if(!k){WK.path=WK.path.slice(0,i);break}n=k}return n}
var WKPREV=null;
function openWK(spec,from){if(spec&&spec[0]==='brands'&&cur!=='brandperf'){BPS.store=scoped()?acc().sid:'all';BPS.asof=null}SBY.store=(spec&&spec[3]&&spec[3].store)||(scoped()?acc().sid:null);if(!canWK(spec)){toast('This role has no Workbench for '+(spec&&DATASETS[spec[0]]?DATASETS[spec[0]].t:'this')+' — access is set by the owner.');return}var id=spec[0],path=(spec[1]||[]).slice(),over=spec[2];if(scoped()&&path[0]===acc().store)path.shift();if(over)for(var k in over){if(F[k]!==over[k]){WKPREV=WKPREV||{};WKPREV[k]=F[k];F[k]=over[k];paintPicks();renderHub();toast(k[0].toUpperCase()+k.slice(1)+' switched to '+over[k]+' for this item')}}
 WK.ds=id;WK.path=path.slice();WK.sel=0;WK.sort=null;WK.q='';$('wkq').value='';var fo=spec[3];if(fo){WK.view=fo.view||'c';WK.chartKey=fo.chart;WK.sort=fo.chart;WK.dir=-1;document.querySelectorAll('.wkview button').forEach(function(y){y.setAttribute('aria-pressed',y.dataset.wv===WK.view)})}
 if(F.company==='all'&&id!=='otb'&&id!=='pay'&&path.length&&storesOf().some(function(s){return s.n===path[0]})){WK.path=[COMP[compOfStore(storesOf().filter(function(s){return s.n===path[0]})[0].id)].n].concat(path)}
 var r=from&&from.getBoundingClientRect?from.getBoundingClientRect():{left:innerWidth/2,top:innerHeight/2,width:0,height:0};var px=r.left+r.width/2,py=r.top+r.height/2;
 var w=$('wkb');w.style.setProperty('--px',px+'px');w.style.setProperty('--py',py+'px');wkRender();
 var simple=!from||R.hasAttribute('data-simple')||R.getAttribute('data-motion')==='reduce';
 B.classList.add('diving');B.classList.add('wkon');try{if(window.CONN&&CONN.pause)CONN.pause(true)}catch(_){}
 WK.on=true;w.classList.add('on');w.setAttribute('aria-hidden','false');setTimeout(function(){var t=$('wkg').querySelector('tbody tr');(t||$('wkx')).focus({preventScroll:true})},simple?0:420)}
function closeWK(){if(WK.on){try{if(window.CONN&&CONN.pause&&!R.hasAttribute('data-simple'))CONN.pause(false)}catch(_){}}WK.on=false;B.classList.remove('wkon');if(WKPREV){for(var k in WKPREV)F[k]=WKPREV[k];WKPREV=null;paintPicks();renderHub();if(B.getAttribute('data-view')==='work')renderWork();toast('Back to '+F.season+' · '+perOf().l)}var w=$('wkb');w.classList.remove('on');w.setAttribute('aria-hidden','true');B.classList.remove('diving')}
$('wkx').onclick=closeWK;(function(){var bt=$('wkrdy'),pp=$('wkrdyp');function op(v){pp.classList.toggle('on',v);pp.setAttribute('aria-hidden',v?'false':'true');bt.setAttribute('aria-expanded',v?'true':'false');if(v)$('wkrdyx').focus();else bt.focus()}bt.addEventListener('click',function(e){e.stopPropagation();op(!pp.classList.contains('on'))});$('wkrdyx').addEventListener('click',function(){op(false)});document.addEventListener('click',function(e){if(pp.classList.contains('on')&&!pp.contains(e.target)&&e.target!==bt)op(false)});document.addEventListener('keydown',function(e){if(e.key==='Escape'&&pp.classList.contains('on')){e.stopImmediatePropagation();op(false)}},true)})();document.querySelector('.wkview').addEventListener('click',function(e){var x=e.target.closest('[data-wv]');if(!x)return;WK.view=x.dataset.wv;document.querySelectorAll('.wkview button').forEach(function(y){y.setAttribute('aria-pressed',y===x)});wkRender()});
function cols(){var h=acc().hide||[];return DATASETS[WK.ds].c.filter(function(c){return h.indexOf(c.k)<0})}
function cell(c,n){var v=c.calc?null:n[c.k];if(!c.calc&&(v===undefined||v===null))return '—';if(!n.leaf&&c.f===eur)return eur0(v);return c.f(c.calc?null:v,n)}
function clsOf(c,n){if(c.k==='diff'&&n.diff)return ' neg';if(c.k==='vly'&&n.lyg)return n.gross<n.lyg?' neg':' pos';if(c.k==='rem'&&n.rem<0)return ' neg';if(c.k==='quar'&&n.quar)return ' warn';if(c.k==='state'&&/hold|check|mismatch/.test(n.state||''))return ' warn';return ''}
function wkRender(){var d=DATASETS[WK.ds],root=wkRoot(),n=wkNode(),C=cols();
 $('wkf').textContent='';void(WK.ds==='brands'?lab('company',F.company)+' · '+F.season+' · season to date':chips());
 $('wkr').innerHTML='<div class="rh">Modules'+(scoped()?' · Del Mar only':'')+'</div>'+acc().ds.map(function(k){var r=ds(k);if(scoped()&&(k==='sales'||k==='stock'))r=findStore(r,acc().sid)||r;return '<button data-ds="'+k+'" aria-current="'+(WK.ds===k)+'">'+DATASETS[k].t+'<small>'+(k==='brands'?(r.empty?'—':eurk(r.net)):k==='sales'?(r.empty?'—':eurk(r.gross)):k==='stock'?num(r.onhand)+' u':k==='otb'?(r.empty?'—':eurk(r.rem)+' left'):(r.empty?'—':eurk(r.inv)))+'</small></button>'}).join('')+
  '<div class="rh">Not drawn yet</div>'+['Clients','Commission','Transfers','Bank lines','VAT'].map(function(x){return '<button disabled>'+x+'<small>later</small></button>'}).join('')+
  '<div class="rh">Saved views</div><button disabled>Four Seasons markdown<small>preview</small></button><button disabled>Coats by week<small>preview</small></button>';
 var trail=[root].concat((function(){var a=[],m=root;WK.path.forEach(function(p){m=m.kids.filter(function(c){return c.lab===p})[0];if(m)a.push(m)});return a})());
 $('wkc').innerHTML=trail.map(function(t,i){return (i?'<span>›</span>':'')+'<button data-up="'+i+'">'+esc(t.lab)+'</button>'}).join('');
 var depth=WK.path.length,key=WK.ds+'|'+WK.path.join('/')+'|'+F.company+F.season+F.period,ent=key!==WK.lastKey;WK.lastKey=key;$('wkh').innerHTML='<div class="wkt"><nav class="wk-crumbs in" aria-label="Drill path">'+$('wkc').innerHTML+'</nav><h3>'+esc(n.lab)+'</h3><p>'+esc(n.sub||'')+(n.kids.length?' · '+n.kids.length+' rows · click a row to open it · ← back':'')+'</p></div><div class="wksum">'+(root.empty&&!n.kids.length?'':cols().filter(function(c){return !c.txt}).slice(0,4).map(function(c){return '<div><span>'+c.l+'</span><b>'+cell(c,n)+'</b></div>'}).join(''))+'</div><div class="lvls">'+d.lv.map(function(l,i){var off=F.company==='all'&&(WK.ds==='sales'||WK.ds==='stock')?1:0;var lv=i+(i?off:0);var rl=n.kids.length?(n.kids[0].level||d.lv[d.lv.length-1]):(n.leaf?d.lv[d.lv.length-1]:n.level);return '<span class="'+(l===rl?'on':'')+'">'+l+'</span>'}).join('')+'</div>';
 var rows=n.kids.slice();if(WK.q)rows=rows.filter(function(r){return (r.lab+' '+r.sub).toLowerCase().indexOf(WK.q.toLowerCase())>=0});
 if(WK.sort){var c=C.filter(function(x){return x.k===WK.sort})[0];rows.sort(function(a,b){var av=c.calc?(a.lyg?a.gross/a.lyg:0):a[c.k],bv=c.calc?(b.lyg?b.gross/b.lyg:0):b[c.k];if(typeof av==='string')return WK.dir*String(av).localeCompare(bv);return WK.dir*((av||0)-(bv||0))})}
 WK.rows=rows;if(WK.sel>=rows.length)WK.sel=0;
 var g='';
 if(root.empty)g='<div class="empty">'+esc(root.empty)+'</div>';
 else if(!n.kids.length)g='<div class="empty">This is the source line itself. Its proof is on the right: where it came from, how it is calculated and who touched it.</div>';
 else{g='<table class="'+(ent?'enter':'')+'"><thead><tr><th data-sort="lab">'+(n.kids[0].level||(n.kids[0].leaf?d.lv[d.lv.length-1]:'Row'))+'</th>'+C.map(function(c){return '<th class="r" data-sort="'+c.k+'"'+(WK.sort===c.k?' aria-sort="'+(WK.dir>0?'ascending':'descending')+'"':'')+'>'+c.l+'</th>'}).join('')+'<th></th></tr></thead><tbody>'+
  rows.map(function(r,i){var sty=r.style||(r.level==='Style'?r.lab:null),pic=sty&&PHOTO[sty]?'<img class="wkph" src="m/assets/'+PHOTO[sty]+'.jpg" alt="'+esc(sty)+' — sample photo" loading="lazy">':'';return '<tr data-i="'+i+'" tabindex="-1" aria-selected="'+(i===WK.sel)+'"><td'+(pic?' class="wkpc"':'')+'>'+pic+'<span class="wkpt">'+esc(r.lab)+'<span class="sub">'+esc(r.sub)+'</span></span></td>'+C.map(function(c){return '<td class="r num'+clsOf(c,r)+'">'+cell(c,r)+'</td>'}).join('')+'<td class="go">'+(r.kids.length?'›':'')+'</td></tr>'}).join('')+
  '</tbody><tfoot><tr><td>Total · '+esc(n.lab)+'</td>'+C.map(function(c){return '<td class="r num'+clsOf(c,n)+'">'+cell(c,n)+'</td>'}).join('')+'<td></td></tr></tfoot></table>'}
 if(WK.view==='c'&&n.kids.length&&!root.empty)g=wkChart(n);$('wkg').innerHTML=g;fixCharts($('wkg'));
 var ok=check(root);$('wkft').innerHTML='<span>Rows add up: '+(ok?'<b>Σ children = parent at every level ✓</b>':'<b class="bad">mismatch found</b>')+'</span><span>Ratios recomputed from sums, never averaged</span><span>As of Mon 9 Nov 2026 07:00 · synthetic data · read-only</span>';
 inspector()}
function wkChart(n){var C=cols().filter(function(c){return !c.txt&&!c.calc}),k=WK.chartKey&&C.some(function(c){return c.k===WK.chartKey})?WK.chartKey:C[0].k,col=C.filter(function(c){return c.k===k})[0];
 var rows=(WK.rows||n.kids).slice().sort(function(x,y){return (y[k]||0)-(x[k]||0)}),mx=Math.max.apply(0,rows.map(function(r){return Math.abs(r[k]||0)}))||1;
 var unit=col.ratio?'%':(col.f===eur?'€':(/unit/i.test(col.l)?'units':'value')),SRC={sales:'till receipt lines',brands:'receipts and sales lines',stock:'stock ledger and receipts',otb:'orders and receipts',pay:'invoices, orders and receipts'},per=F.season==='SS26'?'full season':lab('period',F.period).replace(/ \(.*\)/,'');return '<div class="wkc"><div class="wkch"><div class="t">'+esc(col.l)+' · '+unit+' · '+esc(F.season+' · '+per)+'</div><div class="b">Basis: '+(SRC[WK.ds]||'source records')+' · '+(scoped()?'Del Mar only · ':'')+'as of Mon 9 Nov 2026 07:00 · synthetic</div><div class="lg"><span><i class="sw a"></i>Actual, largest first</span>'+(rows.some(function(r){return (r[k]||0)<0})?'<span><i class="sw n"></i>Below zero</span>':'')+'<span class="hint">Click a bar to select it, click again to open the next level</span></div></div><div class="tabs" role="group" aria-label="Measure">'+C.map(function(cc){return '<button data-ck="'+cc.k+'" aria-pressed="'+(cc.k===k)+'">'+cc.l+'</button>'}).join('')+'</div><div class="wkbars">'+rows.map(function(r,i){var v=r[k]||0;return '<button class="wkb'+(WK.rows&&WK.rows.indexOf(r)===WK.sel?' on':'')+'" data-ci="'+(WK.rows?WK.rows.indexOf(r):i)+'"><span class="nm">'+esc(r.lab)+'</span><span class="tr"><i style="width:'+(Math.abs(v)/mx*100).toFixed(1)+'%" class="'+(v<0?'neg':'')+'"></i></span><span class="vl">'+cell(col,r)+'</span></button>'}).join('')+'</div></div>'}
function check(root){var keys=WK.ds==='brands'?['net','cost','soldFull','recvFull','oh']:/^sales/.test(WK.ds)?['gross','net','cost','units']:WK.ds==='stock'?['onhand','sell','val','pend']:WK.ds==='otb'?['amt','reg']:['inv','ord','rec'];var ok=true;(function w(n){if(n.kids.length){keys.forEach(function(k){var s=n.kids.reduce(function(a,c){return a+(c[k]||0)},0);if(s!==n[k])ok=false});n.kids.forEach(w)}})(root);return ok}
function inspector(){var n=wkNode(),r=WK.rows&&WK.rows[WK.sel]||n,ds0=WK.ds,h='<div><div class="k">'+(r===n?'Total':r.level||(r.leaf?'Source line':'Row'))+'</div><h4>'+esc(r.lab)+'</h4><div class="nav-note">'+esc(r.sub)+'</div></div>';
 var kv=cols().map(function(c){return '<span>'+c.l+'</span><span>'+cell(c,r)+'</span>'}).join('');h+='<div class="kv">'+kv+'</div>';
 if(r.kids&&r.kids.length){var key=ds0==='brands'?'net':/^sales/.test(ds0)?'gross':ds0==='stock'?'onhand':ds0==='otb'?'amt':'inv',mx=Math.max.apply(0,r.kids.map(function(k){return k[key]||0}))||1;
  h+='<div class="bars">'+r.kids.slice().sort(function(a,b){return (b[key]||0)-(a[key]||0)}).slice(0,8).map(function(k){return '<div><span>'+esc(k.lab)+'</span><i style="width:'+((k[key]||0)/mx*100).toFixed(1)+'%"></i><em>'+(ds0==='stock'?num(k[key]):eurk(k[key]||0))+'</em></div>'}).join('')+'</div>'}
 h+='<div class="ddt" role="tablist"><button role="tab" data-tab="s" aria-selected="'+(WK.tab==='s')+'">Sources</button><button role="tab" data-tab="c" aria-selected="'+(WK.tab==='c')+'">Calculation</button><button role="tab" data-tab="h" aria-selected="'+(WK.tab==='h')+'">History</button></div>';
 if(WK.tab==='s')h+=srcOf(r);else if(WK.tab==='c')h+='<div class="calc">'+calcOf(r)+'</div>';else h+='<div class="tl">'+histOf(r).map(function(x){return '<div><span>'+x[0]+'</span><span>'+x[1]+'</span></div>'}).join('')+'</div><span class="note">Every action records who, when and on what evidence.</span>';
 if(/^sales/.test(ds0)&&r.lab==='Four Seasons')h+='<div class="why"><b>Why this matters:</b> markdown here is '+pct(r.mk)+' of full-price value, the highest of the three stores. The decision “Four Seasons discounts above 5% come to you” is prepared from these lines.</div>';
 if(ds0==='stock'&&r.leaf&&(r.quar||r.resv||r.pend))h+='<div class="why"><b>Why not all sellable:</b> '+[r.resv?r.resv+' reserved for a client':'',r.quar?r.quar+' in quarantine (extra unit on DLV-0413, not accepted, not in on hand)':'',r.pend?r.pend+' pending receipt — not stock until accepted':''].filter(Boolean).join(' · ')+'</div>';
 $('wki').innerHTML=h}
function srcOf(r){var S={sales:[['Sales export · Atelier98','read-only · daily 07:00','fresh'],['Item master','cost and full price per style','approved']],stock:[['Inventory ledger','09 Nov 07:00 · movements','fresh'],['Receiving · DLV-0413','38 of 39 scanned · not accepted','open']],otb:F.season==='SS27'?[['Buying plan SS27 · draft','ceilings by brand','proposed'],['JOOR orders','read-only','read']]:[['Buying plan v3','ceilings by brand','approved'],['JOOR orders','read-only','read']],brands:[['Sales export · Atelier98','read-only · daily 07:00','fresh'],['Item master','brand, cost and full price per style','approved'],['Inventory ledger','on hand now · for sell-through','fresh']],pay:[['Supplier invoices','PDF · read by ORVUM','read'],['Purchase orders','three-way match','matched'],['Receipts','received quantities','ledger']]}[/^sales_/.test(WK.ds)?'sales':WK.ds];
 var h=S.map(function(s){return '<div class="src"><b>'+s[0]+'</b><span>'+s[1]+'</span><em>'+s[2]+'</em></div>'}).join('');
 if(r.leaf&&WK.ds==='sales')h+='<div class="src"><b>Row '+esc(r.lab)+'</b><span>'+esc(r.store)+' · '+esc(r.style)+' · '+r.units+' × '+eur(r.list)+(r.disc?' − '+Math.round(r.disc*100)+'%':'')+'</span><em>source row</em></div>';
 return h+'<span class="note">Missing data is shown as missing, never as zero.</span>'}
function calcOf(r){var d=WK.ds;if(scoped()&&/^sales/.test(d))return '<b>Sales incl. VAT</b> = Σ '+num(countLeaves(r))+' lines = <b>'+eur(r.gross)+'</b><br><b>Net sales</b> = sales ÷ 1.19 = '+eur(r.net)+'<br><b>Markdown</b> = (full price − sold) ÷ full price = <b>'+pct(r.mk)+'</b><br>Cost and margin are hidden for this role.';if(scoped()&&d==='stock')return '<b>Sellable</b> = on hand − reserved<br>= '+num(r.onhand)+' − '+num(r.resv)+' = <b>'+num(r.sell)+'</b><br><b>Pending</b> = scanned, not yet accepted ('+num(r.pend)+', of which '+num(r.quar)+' set aside in quarantine); it is not stock until accepted.<br>Value at cost is hidden for this role.';
 if(/^sales/.test(d))return r.leaf?'<b>Sales incl. VAT</b> = '+r.units+' × '+eur(r.list)+(r.disc?' × (1 − '+Math.round(r.disc*100)+'%)':'')+' = <b>'+eur(r.gross)+'</b><br><b>Net sales</b> = '+eur(r.gross)+' ÷ 1.19 = <b>'+eur(r.net)+'</b><br><b>Cost</b> = '+eur(r.cost)+' (item master)<br><b>Gross profit</b> = '+eur(r.net)+' − '+eur(r.cost)+' = <b>'+eur(r.gp)+'</b><br><b>GM</b> = '+eur(r.gp)+' ÷ '+eur(r.net)+' = <b>'+pct(r.gm)+'</b>'
  :'<b>Sales incl. VAT</b> = Σ '+num(countLeaves(r))+' lines = <b>'+eur(r.gross)+'</b><br><b>Gross profit</b> = Σ net − Σ cost<br>= '+eur(r.net)+' − '+eur(r.cost)+' = <b>'+eur(r.gp)+'</b><br><b>GM</b> = '+eur(r.gp)+' ÷ '+eur(r.net)+' = <b>'+pct(r.gm)+'</b><br><b>Markdown</b> = (full price − sold) ÷ full price<br>= '+eur(r.full-r.gross)+' ÷ '+eur(r.full)+' = <b>'+pct(r.mk)+'</b>'+(r.lyg?'<br><b>vs LY</b> = '+eur(r.gross)+' ÷ '+eur(r.lyg)+' − 1 = <b>'+sgn(r.gross/r.lyg-1)+'</b>':'')+'<br>Percentages are recomputed from sums at every level.';
 if(d==='stock')return '<b>Sellable</b> = on hand − reserved<br>= '+num(r.onhand)+' − '+num(r.resv)+' = <b>'+num(r.sell)+'</b><br><b>Pending</b> = scanned, not yet accepted ('+num(r.pend)+', of which '+num(r.quar)+' set aside in quarantine); it is not stock until accepted.<br><b>Value at cost</b> = Σ on hand × unit cost = <b>'+eur(r.val)+'</b>';
 if(d==='otb')return r.level==='Brand'||r.level==='Season'?'<b>Executable</b> = min(commercial, cash-safe)<br>= min('+eur0(r.com)+', '+eur0(r.cash)+') = <b>'+eur0(r.exe)+'</b><br><b>Committed</b> = confirmed orders only = '+eur(r.committed||0)+'<br><b>Remaining</b> = '+eur0(r.exe)+' − '+eur(r.committed||0)+' = <b>'+eur0(r.rem)+'</b><br>Drafts and unconfirmed orders count in nothing.':'<b>Line / order</b> = Σ quantity × wholesale cost = <b>'+eur(r.amt||0)+'</b><br>'+(r.reg?'Confirmed: counts as committed.':'Not confirmed: counts in nothing yet.');
 if(d==='brands')return '<b>Sell-out €</b> = full-price value sold ÷ full-price value received<br>= '+eur(r.soldFull)+' ÷ '+eur(r.recvFull)+' = <b>'+pct(r.so)+'</b><br><b>Gross profit</b> = '+eur(r.net)+' − '+eur(r.cost)+' = <b>'+eur(r.gp)+'</b> · GM <b>'+pct(r.gm)+'</b><br><b>Money back vs paid</b> = net sales − purchase cost of everything received<br>= '+eur(r.net)+' − '+eur(r.recvCost)+' = <b>'+(r.res>=0?'+'+eur(r.res):eur(r.res))+'</b><br><b>On hand</b> = received − sold = '+num(r.recv)+' − '+num(r.sold)+' = <b>'+num(r.oh)+'</b>';
 return r.leaf?'<b>Per order</b> = '+r.q+' × '+eur(r.op)+' = '+eur(r.ord)+'<br><b>Per receipt</b> = '+r.rq+' received × '+eur(r.op)+' = '+eur(r.rec)+'<br><b>Invoiced</b> = '+r.iq+' × '+eur(r.ip)+' = '+eur(r.inv)+'<br><b>Invoice − receipt</b> = <b>'+(r.diff?eur(r.diff):'none')+'</b><br>Expected price comes from the order, quantity from the receipt — never from the invoice.':'<b>Three-way match</b>: order · receipt · invoice, line by line<br><b>Per receipt</b> Σ = '+eur(r.rec)+' · <b>invoiced</b> Σ = '+eur(r.inv)+'<br><b>Difference</b> = <b>'+(r.diff?eur(r.diff):'none')+'</b>'}
function histOf(r){if(WK.ds==='pay'&&/JS-5521|Jil/.test(r.lab))return [['06 Nov','Invoice received by e-mail · read'],['06 Nov','Line 3 does not match PO-2026-00398'],['07 Nov','Put on hold · dispute draft prepared · not sent'],['—','Awaiting you or Finance']];
 if(WK.ds==='otb'&&/Balenciaga/.test(r.lab))return [['07 Nov','Balenciaga confirmation SOC-2026-04417 read'],['07 Nov','JOOR order 40217736 read · −€280.00 between them'],['—','Awaiting registration by the owner']];
 return [['07:00','Refreshed from source · read-only'],['07:01','Totals recomputed and reconciled'],['—','No manual changes']]}
$('wkr').addEventListener('click',function(e){var b=e.target.closest('[data-ds]');if(!b)return;WK.ds=b.dataset.ds;WK.path=[];WK.sel=0;WK.sort=null;wkRender()});
$('wkh').addEventListener('click',function(e){var b=e.target.closest('[data-up]');if(!b)return;WK.path=WK.path.slice(0,+b.dataset.up);WK.sel=0;wkRender()});
$('wkc').addEventListener('click',function(e){var b=e.target.closest('[data-up]');if(!b)return;WK.path=WK.path.slice(0,+b.dataset.up);WK.sel=0;wkRender()});
$('wkg').addEventListener('click',function(e){var ck=e.target.closest('[data-ck]');if(ck){WK.chartKey=ck.dataset.ck;wkRender();return}var cb=e.target.closest('[data-ci]');if(cb){var ci=+cb.dataset.ci;if(ci===WK.sel&&WK.rows[ci]&&WK.rows[ci].kids.length)drill(ci);else{WK.sel=ci;wkRender()}return}var th=e.target.closest('th[data-sort]');if(th){var k=th.dataset.sort;if(WK.sort===k)WK.dir=-WK.dir;else{WK.sort=k;WK.dir=k==='lab'?1:-1}wkRender();return}
 var tr=e.target.closest('tbody tr');if(!tr)return;var i=+tr.dataset.i;if(i===WK.sel&&WK.rows[i].kids.length){drill(i)}else{WK.sel=i;wkRender();focusRow()}});
$('wkg').addEventListener('dblclick',function(e){var tr=e.target.closest('tbody tr');if(tr)drill(+tr.dataset.i)});
function drill(i){var r=WK.rows[i];if(!r||!r.kids.length)return;WK.path.push(r.lab);WK.sel=0;WK.sort=null;WK.q='';$('wkq').value='';wkRender();focusRow()}
function up(){if(!WK.path.length)return;var last=WK.path.pop();wkRender();var i=WK.rows.map(function(r){return r.lab}).indexOf(last);if(i>=0){WK.sel=i;wkRender()}focusRow()}
function focusRow(){var t=$('wkg').querySelector('tr[aria-selected="true"]');if(t){t.focus({preventScroll:true});t.scrollIntoView({block:'nearest'})}}
$('wki').addEventListener('click',function(e){var b=e.target.closest('[data-tab]');if(b){WK.tab=b.dataset.tab;inspector();focusRow()}});
$('wkq').addEventListener('input',function(){WK.q=this.value;WK.sel=0;wkRender()});
$('wkexp').onclick=function(){toast('Export CSV — illustration, not built yet. It would export exactly these rows with their totals.')};
$('wkb').addEventListener('keydown',function(e){if(e.target.id==='wkq')return;var n=WK.rows?WK.rows.length:0;
 if(e.key==='ArrowDown'){e.preventDefault();WK.sel=Math.min(n-1,WK.sel+1);wkRender();focusRow()}else if(e.key==='ArrowUp'){e.preventDefault();WK.sel=Math.max(0,WK.sel-1);wkRender();focusRow()}
 else if(e.key==='Enter'||e.key==='ArrowRight'){e.preventDefault();drill(WK.sel)}else if(e.key==='ArrowLeft'||e.key==='Backspace'){e.preventDefault();up()}});

/* ---------- Ask or jump (H v3.1, same behaviour) ---------- */
var CLIENTS=[['Sofia M.','Del Mar · birthday Sat 14 Nov · 2 pieces prepared','c360','anna'],['Maria C.','Del Mar · gift wrap promised Wed 11 Nov','myday','anna'],['Katerina M.','Del Mar · Balenciaga match once delivered (date not stated)','match','anna'],['Elena Marsh','Private client · advisor Anna V.','customers','anna'],['Georgios L.','Parklane · resole promise','customers','other']];
var PRODUCTS0=[['Dior Medium Bag, Tan','€3,900.00 incl. VAT · 1 unit at Del Mar','sales','delmar',['stock',['Del Mar','Bags','Dior Medium Bag']]],['Brunello Cucinelli Cashmere scarf, Sable','€790.00 incl. VAT · 3 units at Del Mar','sales','delmar',['stock',['Del Mar','Accessories','Cashmere scarf']]],['Brunello Cucinelli Down Parka, Black','€4,950.00 · Del Mar','sales','delmar',['sales',['Del Mar','Coats','Down Parka']]],['Speed trainer, White','Parklane · 1 extra unit in quarantine (pending receipt)','logistics','parklane',['stock',['Parklane','Shoes','Speed Trainer']]]];
var ORDERS=[['DLV-0413','Central warehouse · 38 of 39 scanned','logistics'],['Balenciaga Pre-SS27','order · not confirmed · needs review','buying'],['INV-LP-5521','supplier invoice · on hold','finance']];
var PREP={owner:[['Prepare the dispute draft for INV-LP-5521','Finance · a draft only · nothing is sent','finance'],['Prepare the Four Seasons discount rule','Owner Intelligence · nothing changes until you approve','intel'],['Prepare acceptance review for DLV-0413','Receiving · review only · nothing enters stock','logistics']],
 advisor:[['Prepare a message draft for Sofia M.','Client messages are OFF · you send it yourself','c360'],['Prepare a gift-wrap reminder for Maria C.','My Day · nothing is sent','myday']],
 manager:[['Prepare next week’s rota changes','Team · nothing is published until you approve','team']],buyer:[['Prepare a draft order from the Dior line sheet','Buying · drafts count in nothing','otb']],finance:[['Prepare the payment run for Sat 14 Nov','Finance · nothing is paid by ORVUM','finance']]};
var items=[],sel=0,qi=$('q'),res=$('res'),ov=$('ov');
function hl(t,q){t=esc(t);if(!q)return t;var i=t.toLowerCase().indexOf(q.toLowerCase());return i<0?t:t.slice(0,i)+'<mark>'+t.slice(i,i+q.length)+'</mark>'+t.slice(i+q.length)}
function mt(t,q){return !q||t.toLowerCase().indexOf(q.toLowerCase())>=0}
function search(q){q=(q||'').trim();var G=[],adv=F.role==='advisor',r=role(),mine=r.L[1].concat(r.Rt[1]);
 var nav=mine.filter(function(id){return mt(IT[id].t+' '+IT[id].cap,q)}).slice(0,q?6:4).map(function(id){return {g:'Navigate',t:IT[id].t,s:'Module · '+IT[id].cap,k:id,a:'open'}});
 storesOf().filter(function(s){return q&&mt(s.n+' store',q)}).forEach(function(s){if(allowed('stores')&&(!scoped()||s.id===acc().sid))nav.push({g:'Navigate',t:s.n,s:'Store · its math and history',k:'stores',st:s.id,a:'store'});else nav.push({g:'Navigate',t:s.n,s:'Store · outside your access',lock:1})});
 var canCl=allowed('customers')||allowed('clients')||allowed('c360');var cl=CLIENTS.filter(function(c){return canCl&&mt(c[0]+' '+c[1],q)}),my=cl.filter(function(c){return (!adv&&!scoped())||c[3]==='anna'}),out=(adv||scoped())?cl.filter(function(c){return c[3]!=='anna'}):[];
 my.forEach(function(c){nav.push({g:'Navigate',t:c[0],s:'Client · '+c[1],k:allowed(c[2])?c[2]:allowed('customers')?'customers':'c360',a:'open'})});
 if(q&&out.length)nav.push({g:'Navigate',t:out.length+' client'+(out.length>1?'s':'')+' outside your book',s:'Ask the store manager · no details shown',lock:1});
 PRODUCTS0.filter(function(p){return (!adv&&!scoped()||p[3]==='delmar')&&q&&mt(p[0]+' '+p[1],q)}).forEach(function(p){var w=canWK(p[4]),k=adv?'sell':allowed(p[2])?p[2]:null;if(w||k)nav.push({g:'Navigate',t:p[0],s:'Product · '+p[1],k:k,a:w?'wk':'open',wk:p[4]})});
 if(!adv)ORDERS.filter(function(o){return q&&allowed(o[2])&&mt(o[0]+' '+o[1],q)}).forEach(function(o){nav.push({g:'Navigate',t:o[0],s:o[1],k:o[2],a:'open'})});
 if(!adv&&q&&mt('workbench deep dive sales margin stock payables open-to-buy',q))acc().ds.forEach(function(k){nav.push({g:'Navigate',t:'Workbench · '+DATASETS[k].t,s:'Every number down to its source line',a:'wk',wk:[k,[]]})});
 G=G.concat(nav);
 if(q)G.push({g:'Ask',t:'Ask ORVUM: “'+q+'”',q:q,s:'Answers with sources · cannot change a price, discount, order or approval',k:adv?'asks':'ask',a:'ask'});
 (PREP[F.role]||[]).filter(function(p){return allowed(p[2])&&mt(p[0]+' '+p[1],q)}).slice(0,q?3:2).forEach(function(p){G.push({g:'Prepare',t:p[0],s:p[1],k:p[2],a:'prep'})});
 return G}
function prender(){var q=qi.value;items=search(q);if(sel>=items.length)sel=0;var last='',h='';items.forEach(function(it,ix){if(it.g!==last){h+='<div class="g k">'+it.g+'</div>';last=it.g}
 h+='<button class="it'+(it.lock?' lock':'')+'" role="option" data-ix="'+ix+'" aria-selected="'+(ix===sel&&!it.lock)+'"><span><b>'+hl(it.t,q)+'</b><small>'+esc(it.s)+'</small></span><em>'+(it.lock?'restricted':it.a==='prep'?'prepare':it.a==='ask'?'ask':it.a==='wk'?'deep dive':'open')+'</em></button>'});
 res.innerHTML=h||'<div class="g">No results in your scope.</div>'}
function openCmd(dict){ov.classList.add('on');qi.value='';sel=0;prender();setTimeout(function(){qi.focus()},20);if(dict)dictate()}
function closeCmd(){ov.classList.remove('on');$('mic').classList.remove('rec');try{qi.blur()}catch(_){}}
function act(it){if(!it||it.lock)return;closeCmd();if(it.a==='prep')toast('Opens where it is prepared · nothing is created, approved or sent yet');if(it.a==='ask'){openTalk(qi.value.trim());return}
 if(it.a==='wk'){openWK(it.wk,$('cmdbtn'));return}if(it.a==='talk'){openTalk(it.q);return}if(it.a==='store'){PG.store=it.st}if(it.k)open(it.k,sideOf(it.k))}
function dictate(){var m=$('mic');m.classList.add('rec');qi.value='';var say=F.role==='advisor'?'Is the Dior bag in stock at Del Mar?':'Dior bag',i=0;clearInterval(dictate.t);dictate.t=setInterval(function(){qi.value=say.slice(0,++i);sel=0;prender();if(i>=say.length){clearInterval(dictate.t);m.classList.remove('rec');toast('Voice — illustration, not built yet. Words are not stored; voice never sets a price, discount, order or approval.')}},45)}
qi.addEventListener('input',function(){sel=0;prender()});
qi.addEventListener('keydown',function(e){var n=items.length;if(e.key==='ArrowDown'){e.preventDefault();do{sel=(sel+1)%n}while(items[sel]&&items[sel].lock&&n>1);prender()}else if(e.key==='ArrowUp'){e.preventDefault();do{sel=(sel-1+n)%n}while(items[sel]&&items[sel].lock&&n>1);prender()}else if(e.key==='Enter'){e.preventDefault();act(items[sel])}else if(e.key==='Escape'){e.stopPropagation();closeCmd()}});
res.addEventListener('click',function(e){var b=e.target.closest('.it');if(b)act(items[+b.dataset.ix])});
ov.addEventListener('click',function(e){if(e.target===ov)closeCmd()});
$('cmdbtn').onclick=function(){openCmd()};$('ask').onclick=function(e){if(e.target.closest('#askmic')){e.stopPropagation();openTalk();return}openCmd()}; /* owner 23 Nov: one voice entry — the mic in Ask opens the conversation */$('mic').onclick=dictate;
var toastT;window.addEventListener('message',function(e){if(e.origin!==location.origin)return;var d=e.data;if(!d||typeof d!=='object')return;if(d.orvum==='open'){d={orvum:'open',id:({pos:'sales',till:'sales',clients:'customers',buy:'buying'})[d.id]||d.id,dec:d.dec,side:d.side}}
 if(d.orvum==='open'&&IT[d.id]){if(d.dec!=null){PG.dec=+d.dec;PG.decst=null}open(d.id,d.side)}
 else if(d.orvum==='wk'&&d.spec)openWK(d.spec);
 else if(d.orvum==='close'&&typeof closeWork==='function')closeWork()});
function signedOut(){if($('sgo'))return;var d=document.createElement('div');d.id='sgo';d.setAttribute('role','alertdialog');d.setAttribute('aria-label','Session ended');d.innerHTML='<div class="sgb"><b>Your demo session has ended</b><p>For safety the sign-in ends after a while. Enter the access code again to continue.</p><a class="btn p" href="/?locked=1">Sign in again</a></div>';document.body.appendChild(d)}
function toast(t){var x=$('toast');x.textContent=t;x.classList.add('on');clearTimeout(toastT);toastT=setTimeout(function(){x.classList.remove('on')},3600)}

/* ---------- keys ---------- */
addEventListener('keydown',function(e){var t=e.target.tagName;
 if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openCmd();return}
 if(e.key==='/'&&t!=='INPUT'&&t!=='TEXTAREA'&&!ov.classList.contains('on')){e.preventDefault();openCmd();return}
 if(e.key!=='Escape')return;
 if($('wkrdyp')&&$('wkrdyp').classList.contains('on')){$('wkrdyp').classList.remove('on');$('wkrdyp').setAttribute('aria-hidden','true');$('wkrdy').setAttribute('aria-expanded','false');$('wkrdy').focus();return}
 if(ov.classList.contains('on')){closeCmd();return}
 if(menuFor){closeMenu();return}
 if(WK.on){closeWK();return}
 if(B.classList.contains('mnu')){mnu(false);$('wmenu').focus();return}
 if(B.classList.contains('dsheet')){closeSheet();$('dockall').focus();return}
 if(B.getAttribute('data-view')==='work')back()},true);

/* ---------- Simple view & entrance ---------- */
function setSimple(on,save){if(on)R.setAttribute('data-simple','1');else R.removeAttribute('data-simple');$('simple').setAttribute('aria-pressed',on?'true':'false');
 try{if(window.CONN&&CONN.pause)CONN.pause(!!on)}catch(_){}
 if(save)try{localStorage.setItem('orvum-b2-simple',on?'1':'')}catch(_){};if(save)toast(on?'Simple view: no globe, no animation. Everything else is the same.':'Cinema view back on')}
$('simple').onclick=function(){setSimple(!R.hasAttribute('data-simple'),true)};
function enter(){var intro=$('intro');B.classList.add('arrive');B.classList.remove('entering');intro.classList.add('off');if(window.CONN&&CONN.arrive)try{CONN.arrive()}catch(_){};setTimeout(function(){B.classList.remove('arrive')},1800)}
$('introSkip').onclick=enter;$('intro').addEventListener('click',enter);

/* ---------- start ---------- */
var simpleSaved=false;try{simpleSaved=localStorage.getItem('orvum-b2-simple')==='1'}catch(_){}
if(matchMedia('(prefers-reduced-motion: reduce)').matches)R.setAttribute('data-motion','reduce');
var hq=location.hash.replace('#','').split('&');var H={};hq.forEach(function(p){var kv=p.split('=');if(kv[0])H[kv[0]]=kv[1]===undefined?'1':decodeURIComponent(kv[1])});
['company','season','period','role'].forEach(function(k){if(H[k])F[k]=H[k]});
if(simpleSaved||H.simple)setSimple(true);
paintPicks();renderHub();
var skipIntro=H.nointro||H.open||H.wk||R.hasAttribute('data-simple')||R.getAttribute('data-motion')==='reduce';
if(skipIntro){$('intro').classList.add('off')}else{B.classList.add('entering');setTimeout(enter,2300)}
setTimeout(function(){frame();shift();if(skipIntro&&window.CONN&&CONN.skip)CONN.skip();
 if(H.store)PG.store=H.store;if(H.open&&IT[H.open])open(H.open,H.side||sideOf(H.open));if(H.sheet)openSheet();if(H.wk&&DATASETS[H.wk])openWK([H.wk,H.path?H.path.split('/'):[]],null)},80);
[600,1500,3000].forEach(function(t){setTimeout(function(){frame();shift()},t)});
addEventListener('resize',function(){var was=colR.innerHTML==='';if(was!==narrow())renderHub();frame();shift();dockH()});

/* ================= ORVUM Intelligence: talk, show, prove ================= */
PAGES.mydec=function(){var D=ordered();return '<div class="ph2"><div><div class="eyebrow">My decisions · prepared by ORVUM</div><h2>'+D.length+' thing'+(D.length===1?'':'s')+' for you</h2><p class="lead">Each card says why, why now, based on what, and what happens if nothing is done. Nothing is sent or changed until you decide.</p></div></div>'+(D.length?D.map(function(d,i){return decCard(d,i,D.length)}).join(''):'<div class="banner">Nothing needs you right now.</div>')};
function decCard(d,i,n){return '<article class="dcard'+(i===0&&!LATER[d.t]?' top':'')+'"><div class="k">'+esc(d.k)+' · '+(i+1)+' of '+n+'</div><h4>'+esc(d.t)+'</h4><p>'+esc(d.p)+'</p><div class="facts">'+d.f.map(function(x){return '<div class="fact"><div class="l">'+x[0]+'</div><div class="n'+(x[3]?' neg':'')+'">'+x[1]+'</div><div class="s">'+x[2]+'</div></div>'}).join('')+'</div><div class="row"><button class="btn p s" data-open="'+d.m+'"'+(d.room!=null?' data-dec="'+d.room+'"':'')+'>'+esc(d.a)+'</button>'+(canWK(d.dd)?'<button class="btn s o" data-wkp=\''+JSON.stringify(d.dd)+'\'>Deep Dive ⤢</button>':'')+'</div><div class="who">'+esc(d.w)+'</div></article>'}

var NOTES={brandperf:function(){if(!MDPOL[F.season])return 'No sales in this season yet.';var it=bpItems(F.season,bpScope(),bpAsof()),G={};it.forEach(function(x){(G[x.brand]=G[x.brand]||[]).push(x)});var rows=Object.keys(G).map(function(k){var a=bpAgg(G[k],F.season,bpAsof());a.k=k;return a}).sort(function(x,y){return (x.pace||0)-(y.pace||0)});var bh=rows.filter(function(r){return r.status==='behind'});return bh.length?bh.length+' of '+rows.length+' brands are behind plan; the slowest is '+rows[0].k+' at '+pct(rows[0].so,0)+' sold against '+pct(rows[0].planNow,0)+' planned. Click it and I will show you which items.':'Every brand is on or ahead of plan.'},home:function(){var s=sales();if(s.empty)return 'Nothing sold yet in this period — I will not estimate it.';var st=[];(function w(n){if(n.sid)st.push(n);n.kids.forEach(w)})(s);st.sort(function(a,b){return b.mk-a.mk});return 'Margin is '+pct(s.gm)+'. Most price reductions are at '+st[0].lab+' ('+pct(st[0].mk)+' of full-price value). I prepared one decision about it.'},
 stores:function(){return 'Pick any store — I recompute everything from its own sales lines, nothing is averaged.'},
 tasks:function(){return 'Every task here came from a decision, a delivery or a client promise. I mark the ones at risk; people decide who does what.'},
 network:function(){return 'Brunello Cucinelli sees only the weekly sell-out you agreed to share. Client data, prices and margins are never shared.'},
 mydec:function(){return 'These are prepared for you only; other roles see their own.'}};
/* ===== Role homes (owner 27 Nov 2026: «2 да») — one home per role, built like Owner Home. Each role sees only its own numbers; every number opens its breakdown. ===== */
function kpo(l,n,d,f,id,alert){return '<button class="k4'+(alert?' alert':'')+'" data-open="'+id+'" data-side="r"><span class="l">'+l+'<i>›</i></span><span class="n">'+n+'</span><span class="d">'+d+'</span><span class="f">'+f+'</span></button>'}
function rhNext(rk){var d=F.company==='demo'?null:ROLES[rk].D[0];if(!d)return '';var wc=function(x){return (String(x).match(/\S+/g)||[]).length},e='ORVUM prepared · 1 of '+ROLES[rk].D.length,n=wc(e)+wc(d.t)+wc(d.a),ex=n+wc(d.p)<=28?'<p>'+esc(d.p)+'</p>':n+wc(d.w)<=28?'<p>'+esc(d.w)+'</p>':'';/* P-22: one block stays at 28 words or fewer */
 return '<div class="next"><div><span class="e">'+e+'</span><b>'+esc(d.t)+'</b>'+ex+'</div><button class="btn p" data-open="'+d.m+'" data-side="r">'+esc(d.a)+'</button></div>'}
function rhTabs(v,T){return '<div class="ohtabs tabs" role="group" aria-label="Break down by">'+T.map(function(x){return '<button data-ohv="'+x[0]+'" aria-pressed="'+(v===x[0])+'">'+x[1]+'</button>'}).join('')+'</div>'}
function rhRow(r,spec,noGM){var pr=r.prog==null?0:Math.min(1,r.prog),pn=r.tgt?Math.min(1,r.planNow/r.tgt):0;
 return '<button class="ohr'+(noGM?' nogm':'')+'" data-wkp=\''+JSON.stringify(spec).replace(/'/g,'&#39;')+'\'><span class="nm"><b>'+esc(r.key)+'</b><small>'+eur0(r.gross)+' incl. VAT · '+num(r.units)+' units</small></span>'+(noGM?'':'<span class="mo"><em>'+eur0(r.net)+'</em><small>net sales</small></span><span class="mo"><em>'+eur0(r.cost)+'</em><small>cost</small></span><span class="mo pf"><em>'+eur0(r.gp)+'</em><small>profit · GM '+pct(r.gm)+'</small></span>')+
  (r.so==null?'<span class="pg none">No sell-out yet</span>':'<span class="pg"><span class="pgb"><i class="'+r.status+'" style="width:'+(pr*100).toFixed(1)+'%"></i><b style="left:'+(pn*100).toFixed(1)+'%" title="plan for this week"></b></span><span class="pgt"><em>'+pct(r.so,0)+'</em> of '+pct(r.tgt,0)+' target · <span class="'+STAT[r.status][1]+'">'+(r.status==='ahead'?'ahead':r.status==='on'?'on plan':'behind')+'</span></span></span>')+'<span class="go">›</span></button>'}
var RH_L={brand:'By brand',cat:'By category',gender:'By gender'};
PAGES.mgrhome=function(){var s=sales(),per=perOf(),st=COMP.fb.stores.filter(function(x){return x.id==='delmar'})[0],n=s.empty?null:findStore(s,'delmar');
 var h='<div class="ph2"><div><div class="eyebrow">Store home · Del Mar · '+esc(per.l)+'</div><h2>'+(n?'Del Mar sold '+eur0(n.gross)+' incl. VAT':'Del Mar')+'</h2><p class="lead">Your store only. Click any number to see its lines.</p></div></div>';
 if(!n)return h+'<div class="banner">'+esc(s.empty||'Del Mar is part of First Boutique. Switch the company to First Boutique.')+'</div>';
 var so=ohRows('store',s).filter(function(r){return r.key==='Del Mar'})[0]||{},open=TASKS.filter(function(t){return t.st!=='done'&&(t.w==='NP'||t.store==='delmar')}),risk=open.filter(function(t){return t.st==='risk'||t.st==='block'}).length;
 h+='<div class="kp">'+kpi('Sales incl. VAT',eurk(n.gross),n.lyg?'<b class="'+(n.gross<n.lyg?'neg':'posc')+'">'+sgn(n.gross/n.lyg-1)+'</b> vs LY':'Del Mar',num(countLeaves(n))+' LINES',['sales',['Del Mar'],null,{chart:'gross'}])
  +kpi('Units sold',num(n.units),'pieces · '+esc(per.short),'',['sales',['Del Mar'],null,{chart:'units'}])
  +kpi('Sell-out toward target',so.so==null?'—':pct(so.so,0),so.so==null?'no sell-out yet':'of '+pct(so.tgt,0)+' target · season','STOCK LEFT ⤢',['stock',['Del Mar']],so.status==='behind')
  +kpo('Open tasks · promises',String(open.length),risk+' at risk · 1 client promise','TASKS & JOBS','tasks',risk>0)+'</div>';
 h+=rhNext('manager');
 var v=RH_L[PG.mhv]?PG.mhv:'brand',R0=ohRows(v,n,[st]);
 h+='<div class="pan ohb"><div class="ohh"><h3>'+RH_L[v]+'<small>Del Mar · '+esc(per.l)+' · sell-out vs target</small></h3>'+rhTabs(v,[['brand','Brands'],['cat','Categories'],['gender','Gender']]).replace(/data-ohv=/g,'data-mhv=')+'</div><div class="ohl">'
  +R0.map(function(r){var spec=v==='cat'?['sales',['Del Mar',r.key]]:[v==='brand'?'sales_brand':'sales_gender',[r.key],null,{view:'t',store:'delmar'}];return rhRow(r,spec,true)}).join('')
  +'</div><span class="note">Del Mar sales only. Bar = season sell-out toward the target; white mark = plan this week. Click a row.</span></div>';
 return h};
PAGES.advhome=function(){var A=ROLES.advisor,D=F.company==='demo'?[]:A.D,S=F.company==='demo'?[]:A.S;
 var h='<div class="ph2"><div><div class="eyebrow">My day · Anna V. · Del Mar · Mon 9 Nov</div><h2>2 clients and 1 promise today</h2><p class="lead">Your own figures only. ORVUM prepares; you decide what to say and to whom.</p></div><button class="btn p" data-open="sell" data-side="l">Sell ›</button></div>';
 h+='<div class="kp">'+kpo('Pieces prepared today','2','for Sofia M. · at Del Mar','CLIENT 360','c360')
  +kpo('Clients to contact today','2','Sofia M. · Maria C.','MY CLIENTS','clients')
  +kpo('Open client promise','1','Maria C. · gift wrap by Wed 11 Nov','NOTHING PREPARED YET','myday',1)
  +kpo('Commission · October','€1,464.00','DRAFT · not payroll','NIKOS IS REVIEWING','stmt')+'</div>';
 h+=rhNext('advisor');
 var L=D.slice(1).map(function(d){return [d.m,d.t,d.k]}).concat(S.map(function(x){return [x.m,x.t,x.s]}));
 h+='<div class="pan"><h3>Also today<small>'+L.length+' · click to open</small></h3>'+L.map(function(x){return '<button class="er" data-open="'+x[0]+'" data-side="r"><i class="w"></i><span><b>'+esc(x[1])+'</b><span>'+esc(x[2])+'</span></span><em>Open ›</em></button>'}).join('')+'<span class="note">My sales this week: illustration — not built yet (#829). Your October statement is in My performance.</span></div>';
 return h};
PAGES.buyhome=function(){var s=sales(),per=perOf(),se=F.season,P=MDPOL[se],bq=P?bpAgg(bpItems(se,storesOf(),P.now),se,P.now):null,o=F.company==='demo'?null:ds('otb'),ords=0;
 if(o)(function c(n){if(n.level==='Order')ords++;n.kids.forEach(c)})(o);
 var G={};if(P)bpItems(se,storesOf(),P.now).forEach(function(it){(G[it.brand]=G[it.brand]||[]).push(it)});var BR=Object.keys(G).map(function(k){return bpAgg(G[k],se,P.now)}),bh=BR.filter(function(a){return a.status==='behind'}).length;
 var wks=P?P.now-P.w0+1:0,cover=bq&&bq.sold?bq.oh/(bq.sold/wks):null;
 var h='<div class="ph2"><div><div class="eyebrow">Buying home · '+esc(se)+' · '+esc(per.l)+'</div><h2>'+(bq?pct(bq.so,0)+' sold · plan '+pct(bq.planNow,0)+' by now':esc(se)+' · buying season, no sales yet')+'</h2><p class="lead">Sell-out, open-to-buy, orders and stock in one place. Click any number.</p></div></div>';
 h+='<div class="kp">'+kpi('Sell-out vs plan',bq?pct(bq.so,0):'—',bq?'plan '+pct(bq.planNow,0)+' by now · season':'no sales in '+esc(se),'BY BRAND ⤢',['brands',[]],bq&&bq.status==='behind')
  +(o?kpi('Open-to-buy',eurk(o.rem),se==='SS27'?'proposed · not a budget':'remaining · '+esc(se),'BY BRAND ⤢',['otb',[]]):kpo('Open-to-buy','—','not drawn for this company','BUYING / OTB','buying'))
  +(o?kpo('Open orders',String(ords),eurk(o.amt)+' at cost · '+esc(se),'BUYING / OTB','buying'):kpo('Open orders','—','not drawn for this company','BUYING / OTB','buying'))
  +kpi('Stock cover',cover==null?'—':cover.toFixed(1)+' wks',cover==null?'no sales pace yet':num(bq.oh)+' units at the season pace','ON HAND ⤢',['stock',[]])+'</div>';
 h+=rhNext('buyer');
 if(!s.empty){var v=RH_L[PG.bhv]?PG.bhv:'brand',R0=ohRows(v,s),tg=se==='SS26'?'company target '+pct(OH_TGT.company,0):'target = best season so far (SS26)';
  h+='<div class="pan ohb"><div class="ohh"><h3>'+RH_L[v]+'<small>'+esc(per.l)+' sales · sell-out vs '+tg+'</small></h3>'+rhTabs(v,[['brand','Brands'],['cat','Categories'],['gender','Gender']]).replace(/data-ohv=/g,'data-bhv=')+'</div><div class="ohl"><div class="ohr ohcol" aria-hidden="true"><span>'+({brand:'Brand',cat:'Category',gender:'Gender'})[v]+'</span><span>Net sales</span><span>Cost</span><span>Gross profit</span><span>Sell-out toward target</span><span></span></div>'
   +R0.map(function(r){return rhRow(r,[{brand:'sales_brand',cat:'sales_cat',gender:'sales_gender'}[v],[r.key]],false)}).join('')
   +'<div class="ohr ohtot"><span class="nm"><b>Total</b><small>'+eur0(s.gross)+' incl. VAT</small></span><span class="mo"><em>'+eur0(s.net)+'</em><small>net sales</small></span><span class="mo"><em>'+eur0(s.cost)+'</em><small>cost</small></span><span class="mo pf"><em>'+eur0(s.gp)+'</em><small>profit · GM '+pct(s.gm)+'</small></span><span></span><span></span></div></div><span class="note">Net sales = sales ÷ 1.19. Profit = net sales − cost. Rows add up to the total. Click a row.</span></div>'}
 else h+='<div class="banner">'+esc(s.empty)+'</div>';
 return h};
PAGES.finhome=function(){var s=sales(),per=perOf();
 var h='<div class="ph2"><div><div class="eyebrow">Finance home · '+esc(per.l)+'</div><h2>'+(s.empty?esc(lab('company',F.company)):'Net sales '+eur0(s.net)+' excl. VAT')+'</h2><p class="lead">Money that needs you first. ORVUM prepares; people approve and pay.</p></div></div>';
 h+='<div class="kp">'+(s.empty?kpo('Net sales excl. VAT','—','no sales in period','FINANCE & REPORTS','finance'):kpi('Net sales excl. VAT',eurk(s.net),eurk(s.gross)+' incl. VAT 19%','SALES ÷ 1.19',['sales',[],null,{chart:'net'}]))
  +(s.empty?kpo('Gross profit · margin','—','no sales in period','FINANCE & REPORTS','finance'):kpi('Gross profit · margin',eurk(s.gp),'gross margin '+pct(s.gm),'NET − COST',['sales',[],null,{chart:'gp'}]))
  +kpo('VAT due · preliminary','€177,650.00','October · not filed','ACCOUNTANT FILES','finvat')
  +kpo('Unmatched bank lines','3','net −€1,636.20 · October','185 OF 188 MATCHED','finbank',1)+'</div>';
 h+=rhNext('finance');
 h+='<div class="pan"><h3>Also today</h3>'
  +'<button class="er" data-wkp=\'["pay",[]]\'><i class="w"></i><span><b>Payment run Sat 14 Nov · €76,490.00</b><span>5 invoices · you approved 6 Nov · the owner approves next · INV-LP-5521 held</span></span><em>Open ⤢</em></button>'
  +'<button class="er" data-wkp=\'["sales",["Del Mar","Coats","Down Parka"]]\'><i class="n"></i><span><b>Awaiting payment €4,950.00</b><span>Del Mar · bank transfer · Sun 8 Nov</span></span><em>Open ⤢</em></button>'
  +'</div>';
 return h};
NOTES.mgrhome=function(){var s=sales(),n=s.empty?null:findStore(s,'delmar');if(!n)return 'Nothing sold at Del Mar in this period — I will not estimate it.';var o=TASKS.filter(function(t){return t.st!=='done'&&(t.w==='NP'||t.store==='delmar')}).length;return 'Del Mar sold '+eur0(n.gross)+'. '+o+' tasks are open today; the terminal difference comes first.'};
NOTES.advhome=function(){return 'Sofia M. visits today at 17:15. Maria C.’s gift wrap is due Wed 11 Nov and nothing is prepared yet.'};
NOTES.buyhome=function(){var P=MDPOL[F.season];if(!P)return F.season+' is a buying season: open-to-buy is the number to watch.';var G={};bpItems(F.season,storesOf(),P.now).forEach(function(x){(G[x.brand]=G[x.brand]||[]).push(x)});var rows=Object.keys(G).map(function(k){var a=bpAgg(G[k],F.season,P.now);a.k=k;return a}).sort(function(x,y){return (x.pace||0)-(y.pace||0)});return rows.length?'The slowest brand is '+rows[0].k+' at '+pct(rows[0].so,0)+' sold against '+pct(rows[0].planNow,0)+' planned.':'No sell-out yet.'};
NOTES.finhome=function(){return '3 bank lines and 1 invoice line wait for you. October VAT stays PRELIMINARY until your accountant files it.'};
function orvNote(page){var f=NOTES[page];if(!f)return '';return '<div class="orvnote"><span class="orb sm" aria-hidden="true"></span><span><b>ORVUM:</b> '+esc(f())+'</span><button class="lnk" data-talk="'+page+'">Ask me about this ›</button></div>'}
var _renderWork=renderWork;renderWork=function(){_renderWork();var m=IT[cur];if(m&&m.page){var pg=$('wb').querySelector('.pg');if(pg){pg.insertAdjacentHTML('afterbegin',orvNote(m.page));}}};

/* count-up numbers: things should feel alive */
function countUp(root){if(R.hasAttribute('data-simple')||R.getAttribute('data-motion')==='reduce')return;root.querySelectorAll('.k4 .n').forEach(function(el){var t=el.textContent,m=t.match(/^([^0-9−-]*)([−-]?)([0-9][0-9,]*\.?[0-9]*)(.*)$/);if(!m)return;var v=parseFloat(m[3].replace(/,/g,'')),dec=(m[3].split('.')[1]||'').length,comma=m[3].indexOf(',')>=0,t0=performance.now();
 (function f(now){var k=Math.min(1,(now-t0)/700),e=1-Math.pow(1-k,3),x=v*e,s=dec?x.toFixed(dec):Math.round(x)+'';if(comma)s=Number(s).toLocaleString('en-GB',{minimumFractionDigits:dec,maximumFractionDigits:dec});el.textContent=m[1]+m[2]+s+m[4];if(k<1)requestAnimationFrame(f);else el.textContent=t})(t0)})}

/* ---------- spotlight + voice ---------- */
var spot=$('spot');
function spotOn(el,pad){if(!el){spotOff();return}var r=el.getBoundingClientRect();pad=pad==null?6:pad;spot.style.left=(r.left-pad)+'px';spot.style.top=(r.top-pad)+'px';spot.style.width=(r.width+pad*2)+'px';spot.style.height=(r.height+pad*2)+'px';spot.classList.add('on')}
function spotOff(){spot.classList.remove('on')}
var voiceOn=false,VOICE=null;
function pickVoice(){try{var vs=speechSynthesis.getVoices();VOICE=vs.filter(function(v){return /en-GB/i.test(v.lang)&&/female|Serena|Kate|Martha|Google UK English Female|Libby|Sonia/i.test(v.name)})[0]||vs.filter(function(v){return /^en/i.test(v.lang)})[0]||null}catch(_){}}
try{speechSynthesis.onvoiceschanged=pickVoice;pickVoice()}catch(_){}
function speak(text){var plain0=String(text).replace(/<[^>]+>/g,''),minT=R.hasAttribute('data-simple')?0:Math.min(9000,900+plain0.length*42);return Promise.all([speak0(text),new Promise(function(r){setTimeout(r,minT)})])}
function speak0(text){return new Promise(function(res){var plain=String(text).replace(/<[^>]+>/g,'');var est=1400+plain.length*55;
 if(!voiceOn||!window.speechSynthesis){setTimeout(res,est);return}
 try{speechSynthesis.cancel();var u=new SpeechSynthesisUtterance(plain);if(VOICE)u.voice=VOICE;u.rate=1.02;u.pitch=1;var done=false,fin=function(){if(!done){done=true;res()}};u.onend=fin;u.onerror=fin;setTimeout(fin,est+4000);speechSynthesis.speak(u)}catch(_){setTimeout(res,est)}})}
function wait(ms){return new Promise(function(r){setTimeout(r,R.hasAttribute('data-simple')?Math.min(ms,250):ms)})}

/* ---------- talk panel ---------- */
var talk=$('talk'),tlog=$('tlog'),tin=$('tin'),busy=false;
function openTalk(q,ctx){closeCmd();talk.classList.add('on');talk.setAttribute('aria-hidden','false');B.classList.add('talking');if(!tlog.children.length)hello();chipsFor(ctx);if(q){tin.value=q;send()}else setTimeout(function(){tin.focus()},50)}
function closeTalk(){talk.classList.remove('on');talk.setAttribute('aria-hidden','true');B.classList.remove('talking');spotOff();try{speechSynthesis.cancel()}catch(_){}}
function say(html,ev){var d=document.createElement('div');d.className='msg o';d.innerHTML='<span class="orb sm" aria-hidden="true"></span><div><div class="tx">'+html+'</div>'+(ev?'<div class="proof"><span class="pk">Proof</span>'+ev.split(' · ').map(function(x){return '<span class="src">'+x+'</span>'}).join('')+'<span class="asof">as of Mon 9 Nov 07:00</span></div>':'')+'</div>';tlog.appendChild(d);tlog.scrollTop=tlog.scrollHeight;return speak(html)}
function you(t){var d=document.createElement('div');d.className='msg u';d.textContent=t;tlog.appendChild(d);tlog.scrollTop=tlog.scrollHeight}
function hello(){var r=role();say('Hi '+r.who+'. Ask me anything about the business — I will open the report and show you the proof myself. I can explain, compare and prepare; I never change a price, a discount, an order or a payment.')}
var CH={owner:['How is Brunello Cucinelli performing?','Prove Brunello Cucinelli’s profitability','Why is margin down?','Show Four Seasons','Which brand earns the most?','Show the invoice dispute','What needs me today?','Show me everything (demo)'],
 manager:['Show my store','What is at risk today?','Show stock at Del Mar','Who is on shift?'],advisor:['What do I have today?','Show my clients','Is the Dior bag in stock?'],
 buyer:['Brand performance','Which brand earns the most?','Prove Dior’s profitability','Show open-to-buy','Show stock of coats'],finance:['Show the invoice dispute','Show open invoices','What needs me today?']};
function chipsFor(ctx){var c=(CH[F.role]||CH.owner).slice();if(ctx==='stores')c.unshift('Compare the stores');if(ctx==='network')c.unshift('What do we share with Brunello Cucinelli?');if(ctx==='tasks')c.unshift('What is at risk today?');
 $('tchips').innerHTML=c.slice(0,6).map(function(x){return '<button>'+esc(x)+'</button>'}).join('')}
$('tchips').addEventListener('click',function(e){var b=e.target.closest('button');if(b){tin.value=b.textContent;send()}});
$('tform').addEventListener('submit',function(e){e.preventDefault();send()});
$('tx').onclick=closeTalk;
$('tvoice').onclick=function(){voiceOn=!voiceOn;this.setAttribute('aria-pressed',voiceOn);this.textContent=voiceOn?'Voice on':'Voice off';if(!voiceOn)try{speechSynthesis.cancel()}catch(_){}};
$('tmic').onclick=function(){var b=this;b.classList.add('rec');var s=F.role==='advisor'?'Is the Dior bag in stock?':'Prove Brunello Cucinelli’s profitability',i=0;tin.value='';var t=setInterval(function(){tin.value=s.slice(0,++i);if(i>=s.length){clearInterval(t);b.classList.remove('rec');setTimeout(send,300)}},40)};
$('talkbtn').onclick=function(e){e.stopPropagation();openTalk()};
document.addEventListener('click',function(e){var b=e.target.closest('[data-talk]');if(b){e.stopPropagation();openTalk(null,b.dataset.talk)}},true);
function send(){var q=tin.value.trim();if(!q||busy)return;tin.value='';you(q);busy=true;$('tst').textContent='showing you…';var fin=function(){busy=false;$('tst').textContent='ready · shows you the evidence';chipsFor()};try{Promise.resolve(run(q)).then(fin,function(){fin();say('I could not show that one — try another question.')})}catch(e){fin();say('I could not show that one — try another question.')}}

/* helpers to drive the UI */
function hub(){closeWK();closeSheet();if(B.getAttribute('data-view')==='work')back()}
function selRow(label){var i=(WK.rows||[]).map(function(r){return r.lab}).indexOf(label);if(i<0)return null;WK.sel=i;wkRender();var tr=$('wkg').querySelector('tr[data-i="'+i+'"]');if(tr){tr.scrollIntoView({block:'nearest'});spotOn(tr,2)}return WK.rows[i]}
function drillTo(label){var i=(WK.rows||[]).map(function(r){return r.lab}).indexOf(label);if(i>=0)drill(i)}
var BRANDS=['Brunello Cucinelli','Loro Piana','Zimmermann','Dior','Balenciaga','Dior','Dior'];
function deny(what){return say('<span class="refuse">Not shown · outside this role</span> '+'That is outside what the '+lab('role',F.role)+' role can see — I won’t show it. The owner can change access in Settings & Access.')}

function run(q){var t=q.toLowerCase(),brand=BRANDS.filter(function(b){return t.indexOf(b.toLowerCase())>=0})[0],store=storesOf().filter(function(s){return t.indexOf(s.n.toLowerCase())>=0})[0];
 if(/demo|everything|tour|покажи всё|покажи все/.test(t))return Promise.resolve(closeTalk()).then(function(){startTour()});
 if(/perform|sell-?out|селлаут|break-?even|брейк/.test(t)||(brand&&/how|как|show|покажи/.test(t)&&!/prove|profit/.test(t))){if(!allowed('brandperf'))return deny();return showBP(brand)}
 if(brand||/brand|бренд/.test(t)){if(!canWK(['brands']))return deny();return showBrands(brand)}
 if(/margin|маржа|why|почему/.test(t)&&!store){if(!canWK(['sales'])||scoped())return deny();return showMargin()}
 if(/hello|hi |привет/.test(t+' '))return say('Hello '+role().who+'. Ask me to show or prove anything — sales, a brand, a store, stock, open-to-buy or an invoice.');
 if(/cash|деньги на счет|cash flow/.test(t))return say('A cash calendar is not drawn yet in this mockup, so I won’t guess. I can show open supplier invoices and the payment run.');
 if(/pre-?ss27|balenciaga pre/.test(t)){if(!canWK(['otb']))return deny();return say('Balenciaga is an SS27 order that is not confirmed yet — it counts in nothing until it is.').then(function(){openWK(['otb',['Balenciaga','Balenciaga Pre-SS27'],{season:'SS27'}],$('askmic'))})}
 if(/stock|склад|остат/.test(t)){if(!canWK(['stock'])){if(F.role==='advisor')return say('Yes — the Dior Medium Bag has 1 sellable unit at Del Mar right now, and none at the other stores. Nothing is reserved for you until you put it aside at the till.','inventory ledger at 07:00');return deny()}return showStock(t,store)}
 if(store&&scoped()&&store.id!==acc().sid)return deny();
 if(/shift|rota|смен/.test(t)){if(allowed('stores')){var mys=scoped()?storesOf().filter(function(s){return s.id===acc().sid})[0]:(store||storesOf()[0]);return showStore(mys)}return showTasks()}
 if(store&&/margin|маржа|why|почему/.test(t)){if(!canWK(['sales'])||scoped())return deny();return showMargin(store)}
 if(store||/store|магазин|compare/.test(t)){if(!allowed('stores'))return deny();return showStore(store||(scoped()?storesOf().filter(function(s){return s.id===acc().sid})[0]:null))}
 if(/invoice|dispute|payab|supplier|счёт|счет/.test(t)){if(!canWK(['pay']))return deny();return showInvoice(/open invoices/.test(t))}
 if(/stock|marcie|parka|trainer|coat|склад|остат/.test(t)){if(!canWK(['stock'])){if(F.role==='advisor')return say('Yes — the Dior Medium Bag has 1 sellable unit at Del Mar right now, and none at the other stores. Nothing is reserved for you until you put it aside at the till.','inventory ledger at 07:00');return deny()}return showStock(t)}
 if(/otb|open-to-buy|budget|бюджет/.test(t)){if(!canWK(['otb']))return deny();return showOTB()}
 if(/task|risk|shift|today|who|задач|смен/.test(t)&&!/need/.test(t))return showTasks();
 if(/need|decid|priorit|что делать|решен/.test(t))return showDecisions();
 if(/share|network|partner|партн/.test(t)){if(!allowed('network'))return deny();return showNetwork()}
 if(/client|клиент/.test(t)){var k=allowed('clients')?'clients':allowed('customers')?'customers':null;if(!k)return deny();open(k);return say('Here is your client book. I only show clients you are allowed to see, and contact permissions are checked again at the moment of use.')}
 return say('<span class="refuse">Not built yet</span> I can’t answer that in this mockup — free questions are illustration only (no dev ticket yet). I can show you sales and margin, a brand’s profitability, any store, stock, open-to-buy, supplier invoices, tasks, or what needs you today. Try one of the suggestions below.')}

function showBrands(b){var r=ds('brands');if(r.empty)return say(esc(r.empty));
 var list=r.kids.slice().sort(function(a,c){return c.gp-a.gp});
 return say(b?'Let me prove '+b+'’s profitability from your own sales and stock.':'Here are your brands ranked by gross profit — '+F.season+' season to date.').then(function(){openWK(['brands',[]],$('askmic'));return wait(900)})
 .then(function(){WK.sort='gp';WK.dir=-1;wkRender();if(!b){selRow(list[0].lab);var top=list[0],low=list[list.length-1];
   return say('<b>'+top.lab+'</b> earns the most: '+eur0(top.gp)+' gross profit at '+pct(top.gm)+' margin, '+pct(top.so,0)+' of its value sold. <b>'+low.lab+'</b> earns the least: '+eur0(low.gp)+'. Company margin is '+pct(r.gm)+'.','every item and store this season · sell-out in euros at full price')}
  var n=selRow(b);if(!n)return say(b+' has no sales in this season.');
  return wait(500).then(function(){var rank=list.map(function(x){return x.lab}).indexOf(b)+1;
   return say('<b>'+b+'</b>: '+eur0(n.net)+' net sales, <b>'+eur0(n.gp)+' gross profit</b> at <b>'+pct(n.gm)+'</b> margin — company margin '+pct(r.gm)+', rank '+rank+' of '+list.length+'. '+pct(n.so,0)+' of the value is sold. '+(n.res>=0?'Its sales are already '+eur0(n.res)+' above what we paid for its stock — before running costs.':'Its sales still need '+eur0(-n.res)+' to cover what we paid for its stock.')+' '+num(n.oh)+' pieces are still on hand.','received, sold and on hand per item and store · item-master cost')})
  .then(function(){drillTo(b);return wait(700)}).then(function(){var best=WK.rows.slice().sort(function(x,y){return y.gp-x.gp})[0];if(best)selRow(best.lab);WK.tab='c';inspector();
   return say('The proof is on the right: every number adds up to the cent. Open gender, category and item to see exactly where it earns and where it does not.')})
  .then(function(){return say(n.res>=0?'My read: '+b+' is covering its stock. I can prepare a re-order view for its best items — nothing is ordered until you decide.':'My read: '+b+' has not covered its stock yet; the slow items are the reason. I can prepare a joint season plan for your next meeting with them — as partners, with the numbers both sides see.')})})}
function showBP(b){BP.brand=b||'all';BP.path=[];BP.store=scoped()?acc().sid:'all';BP.asof=null;hub();open('brandperf','l');return wait(900).then(function(){spotOn($('wb').querySelector('.bpk'));if(!MDPOL[F.season])return say('No sales in '+F.season+' yet.');
  var A=bpAgg(bpAll().filter(function(i){return !b||i.brand===b}),F.season,bpAsof());
  return say((b||'All brands')+': '+pct(A.so,0)+' of the value is sold, against '+pct(A.planNow,0)+' planned by now — '+STAT[A.status][0].toLowerCase()+'. '+(A.res>=0?'Sales are already '+eur0(A.res)+' above what we paid for the stock.':'Sales still need '+eur0(-A.res)+' to cover what we paid for the stock.')+' At this pace '+pct(A.proj,0)+' will be sold when markdowns start.','received, sold and on hand per item and store · value at full price')})
 .then(function(){var c=$('wb').querySelector('.bpchart');if(c){c.scrollIntoView({block:'center'});spotOn(c)}return say('The orange line is what we sold, week by week; the dashed line is the plan to markdown start. Click a brand, then gender, category and item — the slowest come first.')})}
function showMargin(only){var s=sales();if(s.empty)return say(esc(s.empty));var st=[];(function w(n){if(n.sid)st.push(n);n.kids.forEach(w)})(s);st.sort(function(a,b){return b.mk-a.mk});var top=st[0],rest=st.slice(1);
 return say('Margin is '+pct(s.gm)+' for '+esc(perOf().l)+', '+(s.lygm?sgn(s.gm-s.lygm)+' against last year':'')+'. Let me show you where it goes.').then(function(){hub();open('home','l');return wait(900)})
 .then(function(){spotOn($('wb').querySelectorAll('.k4')[2]);return say('This is gross profit divided by net sales — recomputed from every line, never an average of store percentages.')})
 .then(function(){openWK(['sales',[]],$('wb').querySelectorAll('.k4')[2]);return wait(900)}).then(function(){WK.sort='mk';WK.dir=-1;wkRender();selRow(top.lab);
   return say('<b>'+top.lab+'</b> gives away '+pct(top.mk)+' of full-price value in price reductions, against '+rest.map(function(x){return pct(x.mk)+' at '+x.lab}).join(' and ')+'. That is the main driver.','Σ '+num(countLeaves(s))+' sales lines · markdown = (full price − sold) ÷ full price')})
 .then(function(){drillTo(only?only.n:top.lab);return wait(700)}).then(function(){WK.sort='mk';WK.dir=-1;wkRender();var c=WK.rows[0];if(c)selRow(c.lab);
   return say(c?'Inside '+top.lab+', '+c.lab+' carries the deepest reductions ('+pct(c.mk)+'). I prepared a rule so every discount there comes to you until 30 Nov. If we do nothing, I estimate about €6,000 more gross profit is lost by then.':'')})}
function showStore(st){if(!st){hub();open('stores');return say('Here are your stores side by side. Pick one and I’ll show you its math and history.')}
 PG.store=st.id;hub();open('stores',sideOf('stores'));return wait(800).then(function(){spotOn($('wb').querySelector('.kp'));var n=findStore(sales(),st.id);
  return say(n&&!sales().empty?'<b>'+st.n+'</b>: '+eur0(n.gross)+' sales'+(scoped()?'':', margin '+pct(n.gm))+', '+sgn(n.gross/n.lyg-1)+' against last year. Below: twelve weeks of history and the math by category.':'No sales for '+st.n+' in this period.','sales lines of '+st.n+' only')})
 .then(function(){var c=$('wb').querySelector('.chart');if(c){c.scrollIntoView({block:'center'});spotOn(c)}return wait(1800)})}
function showInvoice(all){var p=ds('pay');if(p.empty)return say(esc(p.empty));
 if(all)return say('These are your '+p.count+' open supplier invoices — '+eur(p.inv)+' excluding VAT. One is on hold.').then(function(){openWK(['pay',[]],$('askmic'));return wait(900)}).then(function(){selRow('Loro Piana')});
 return say('Here is the dispute, line by line.').then(function(){openWK(['pay',['Loro Piana','INV-LP-5521']],$('askmic'));return wait(900)}).then(function(){selRow('Cashmere scarf');WK.tab='c';inspector();
  return say('Line 3: 12 cashmere scarves ordered at €180.00, received 12, invoiced at €200.00. That is <b>€240.00</b> more than the order. I kept the invoice on hold and prepared a dispute draft — I have not sent it.','purchase order · receipt of 12 · supplier invoice PDF')})}
function showStock(t,st){var path=/marcie/.test(t)?['Del Mar','Bags','Dior Medium Bag']:/trainer/.test(t)?['Parklane','Shoes','Speed Trainer']:/coat|parka/.test(t)?[(st||storesOf()[0]).n,'Coats']:st?[st.n]:[];
 if(scoped())path=path.length&&path[0]===acc().store?path:[];
 return say('Opening the inventory ledger.').then(function(){openWK(['stock',path],$('askmic'));return wait(900)}).then(function(){var r=WK.rows&&WK.rows[0];if(r)selRow(r.lab);
  return say('Sellable is on hand minus what is reserved for clients. Goods that are scanned but not yet accepted — like DLV-0413 at the Central warehouse — are shown as pending, never as stock.','inventory ledger 09 Nov 07:00')})}
function showOTB(){var o=ds('otb');if(o.empty)return say(esc(o.empty));return say('Open-to-buy for '+F.season+': '+eur0(o.exe)+' executable, '+eur0(o.committed)+' committed, '+eur0(o.rem)+' left'+(F.season==='SS27'?' — these ceilings are still proposed.':'.')).then(function(){openWK(['otb',[]],$('askmic'));return wait(900)}).then(function(){WK.sort='rem';WK.dir=-1;wkRender();selRow(WK.rows[0].lab);return say('Executable is the smaller of the commercial and the cash-safe ceiling. Orders count only once they are confirmed.','buying plan · JOOR orders read-only')})}
function showTasks(){hub();open('tasks',sideOf('tasks'));return wait(900).then(function(){var risk=$('wb').querySelector('.tk.risk,.tk.block');if(risk){risk.scrollIntoView({block:'nearest',inline:'center'});spotOn(risk)}
 var mt=TASKS.filter(function(x){return x.st!=='done'&&taskVisible(x)}),rk=mt.filter(function(x){return x.st==='risk'||x.st==='block'});
 return say(mt.length+' tasks today'+(rk.length?', '+rk.length+' at risk: '+rk.map(function(x){return x.t}).join('; ')+'.':'.')+' Each one says where it came from.')})}
function showDecisions(){hub();var D=getD();if(!D.length)return say('Nothing needs you right now.');openSheet(0);return wait(700).then(function(){spotOn($('dk0'));return say(D.length+' things need you. First: '+esc(D[0].t)+'. '+esc(D[0].p))})}
function showNetwork(){hub();open('network',sideOf('network'));return wait(900).then(function(){var s=$('wb').querySelector('.share');if(s)spotOn(s.closest('.pan'));return say('You share one thing with Brunello Cucinelli: weekly sell-through by style, agreed on 2 Sep. Client names, prices you pay other brands, margins and staff numbers are never shared.')})}

/* ---------- the guided demo: ORVUM takes over ---------- */
var TOUR=null;
function startTour(){if(TOUR)return;if(F.role!=='owner'){setF('role','owner',true)}hub();closeTalk();voiceOn=true;$('tvoice').setAttribute('aria-pressed','true');$('tvoice').textContent='Voice on';
 TOUR={i:0,stop:false,pause:false};B.classList.add('touring');$('tourbar').classList.add('on');step()}
function endTour(msg){if(!TOUR)return;TOUR.stop=true;TOUR=null;try{speechSynthesis.cancel()}catch(_){}spotOff();closeWK();closeTalk();closeSheet();if(B.getAttribute('data-view')==='work')back();B.classList.remove('touring');$('tourbar').classList.remove('on');if(msg)toast(msg)}
var STEPS=[
 {t:'Good morning, Ilya. I am ORVUM — your operating partner. Let me show you how we work together. It takes about two minutes, and nothing here changes your business.',run:function(){spotOn($('gh'),10)}},
 {t:'On the left is how the business runs today: sales, buying, receiving, customers and money. On the right: your stores, your people, your brand partners — and me.',run:function(){spotOn($('colL'))},after:function(){spotOn($('colR'))}},
 {t:'Every morning I prepare what needs you. Today that is three decisions and two signals. I prepare; you decide.',run:function(){spotOn($('dock'))}},
 {t:'Here is the first one. Four Seasons is fourteen thousand three hundred euros of gross profit behind plan. I explain why, why now, based on what — and what happens if we do nothing.',run:function(){openSheet(0);return wait(600).then(function(){spotOn($('dk0'))})}},
 {t:'Never trust a number you cannot open. Watch — I take you inside, to the source.',run:function(){var b=$('dsl').querySelector('[data-wk="0"]');spotOn(b);return wait(900).then(function(){spotOff();openWK(ROLES.owner.D[0].dd,b);return wait(900)}).then(function(){WK.sort='mk';WK.dir=-1;wkRender();selRow('Four Seasons')})}},
 {t:'Four Seasons gives away the most in price reductions. Let me go one level deeper.',run:function(){drillTo('Four Seasons');return wait(700).then(function(){WK.sort='mk';WK.dir=-1;wkRender();var c=WK.rows[0];if(c)selRow(c.lab)})}},
 {t:'Every total on this screen adds up to the cent, and every percentage is recomputed — never averaged. The proof is on the right: sources, the calculation, and who touched it.',run:function(){WK.tab='c';inspector();spotOn($('wki'))}},
 {t:'Each store has its own math and history. Here is Four Seasons, week by week.',run:function(){closeWK();return wait(500).then(function(){PG.store='fourseasons';open('stores','r');return wait(900)}).then(function(){spotOn($('wb').querySelector('.chart'))})}},
 {t:'Decisions become tasks — with an owner, a time, and proof when they are done. This is your team’s day as a river.',run:function(){open('tasks','r');return wait(900).then(function(){spotOn($('wb').querySelector('.rv'))})}},
 {t:'Your brands are partners. You decide exactly what each one sees — and some things are never shared.',run:function(){open('network','r');return wait(900).then(function(){spotOn($('wb').querySelector('.share').closest('.pan'))})}},
 {t:'And you can simply talk to me. Ask me to prove a brand’s profitability — I will open the report and show you myself.',run:function(){back();return wait(500).then(function(){openTalk();return wait(400)}).then(function(){tin.value='Prove Brunello Cucinelli’s profitability';return wait(600)}).then(function(){var q=tin.value;tin.value='';you(q);return showBrands('Brunello Cucinelli')})}},
 {t:'That is how we work: I watch the numbers, prepare and prove; you decide. Ask me anything, any time. Nothing changes until you say so.',run:function(){closeWK();closeTalk();return wait(500).then(function(){spotOn($('ask'),8)})}}];
function step(){if(!TOUR||TOUR.stop)return;var s=STEPS[TOUR.i];if(!s){endTour('Demo finished · you can ask ORVUM anything');return}
 $('tourtxt').textContent=s.t;$('tourn').textContent=(TOUR.i+1)+' / '+STEPS.length;$('tourp').style.width=((TOUR.i+1)/STEPS.length*100)+'%';
 var my=TOUR;Promise.resolve(s.run&&s.run()).then(function(){if(my.stop)return;return Promise.all([speak(s.t),s.after?wait(2200).then(function(){if(!my.stop)s.after()}):0])}).then(function(){return wait(500)}).then(function(){if(my.stop||my!==TOUR)return;if(my.pause){my.waiting=true;return}my.i++;step()})}
$('tourstop').onclick=function(){endTour('Demo stopped')};
$('tournext').onclick=function(){if(!TOUR)return;var now=Date.now();if(TOUR.lastNext&&now-TOUR.lastNext<700)return;try{speechSynthesis.cancel()}catch(_){};TOUR.stop=true;spotOff();var i=TOUR.i+1;TOUR={i:i,stop:false,pause:false,lastNext:now};step()};
$('tourpause').onclick=function(){if(!TOUR)return;TOUR.pause=!TOUR.pause;this.textContent=TOUR.pause?'Resume':'Pause';try{TOUR.pause?speechSynthesis.pause():speechSynthesis.resume()}catch(_){}if(!TOUR.pause&&TOUR.waiting){TOUR.waiting=false;TOUR.i++;step()}};
document.addEventListener('click',function(e){var b=e.target.closest('[data-tour]');if(b){e.stopPropagation();startTour()}},true);
addEventListener('keydown',function(e){if(e.key==='Escape'&&TOUR){e.stopImmediatePropagation();endTour('Demo stopped')}},true);
addEventListener('resize',function(){spotOff()});
if(H.tour)setTimeout(startTour,1500);if(H.talk)setTimeout(function(){openTalk(H.talk==='1'?null:H.talk)},900);

/* ================= Brand performance page ================= */
var BP={brand:'all',store:'all',asof:null,path:[],hover:null};
function bpSeason(){return MDPOL[F.season]?F.season:null}
function bpScope(){var stores=storesOf().filter(function(s){return BP.store==='all'||s.id===BP.store});if(scoped())stores=stores.filter(function(s){return s.id===acc().sid});return stores}
function bpAsof(){var P=MDPOL[bpSeason()];if(!P)return null;if(BP.asof==null||BP.asof>P.now||BP.asof<P.w0)BP.asof=P.now;return BP.asof}
function bpAll(){BPS.store=BP.store;BPS.asof=bpAsof();var se=bpSeason();if(!se)return [];return bpItems(se,bpScope(),bpAsof())}
function photo(style,cls){return '<img class="'+(cls||'ph')+'" src="m/assets/'+PHOTO[style]+'.jpg" alt="'+esc(style)+' — sample photo" loading="lazy">'}
var STAT={ahead:['Ahead of plan','ok'],on:['On plan','on'],behind:['Behind plan','bad'],none:['No sales yet','none']};
function sob(a){var P=MDPOL[bpSeason()];var so=a.so||0,pl=a.planNow||0;return '<span class="sob" title="Sold '+pct(so)+' of the full-price value received · plan '+pct(pl)+' by now"><i style="width:'+Math.min(100,so*100).toFixed(1)+'%" class="'+a.status+'"></i><b style="left:'+Math.min(100,pl*100).toFixed(1)+'%"></b></span><em>'+pct(so,0)+'</em>'}
function resCell(a){if(a.res>=0)return '<span class="pos">+'+eur0(a.res)+'</span><small>sales above the stock cost</small>';return '<span class="neg">−'+eur0(-a.res)+' to cover the stock cost</span><span class="pb"><i style="width:'+Math.min(100,(a.pay||0)*100).toFixed(1)+'%"></i></span><small>'+pct(a.pay,0)+' of the stock cost covered</small>'}
function groupBy(items,key){var g={};items.forEach(function(it){(g[it[key]]=g[it[key]]||[]).push(it)});return g}

PAGES.brandperf=function(){var se=bpSeason(),P=MDPOL[se];
 if(!se)return '<div class="ph2"><div><div class="eyebrow">Brand performance</div><h2>'+esc(F.season)+' has no sales yet</h2><p class="lead">Brand performance starts when the season’s first goods are sold. Switch Season to FW26 to see the current season.</p></div></div>';
 var asof=bpAsof(),all=bpAll(),brands=Object.keys(groupBy(all,'brand'));
 var items=all.filter(function(it){return BP.brand==='all'||it.brand===BP.brand});
 var lvl=BP.brand==='all'?'brand':BP.path.length===0?'gender':BP.path.length===1?'cat':BP.path.length===2?'item':'detail';
 if(BP.path[0])items=items.filter(function(it){return it.gender===BP.path[0]});if(BP.path[1])items=items.filter(function(it){return it.cat===BP.path[1]});
 var A=bpAgg(items,se,asof),sel=BP.brand==='all'?'All brands':BP.brand;
 var h='<div class="ph2"><div><div class="eyebrow">Brand performance · '+se+' · from each brand’s first sale to '+(asof===P.now?'today':'W'+asof)+'</div><h2>'+esc(sel)+(BP.path.length?' · '+BP.path.map(esc).join(' · '):'')+'</h2><p class="lead">Sell-out in euros at full price. Plan: '+pct(P.tgt,0)+' sold by markdown start ('+P.mdl+'), a First Boutique setting'+(F.company!=='fb'?' (example)':'')+'. Season to date: use “As of”.</p></div><button class="btn s o" data-wkp=\''+JSON.stringify(['brands',BP.brand==='all'?[]:[BP.brand].concat(BP.path.slice(0,3))])+'\'>Prove it in Deep Dive ⤢</button></div>';
 /* filters */
 h+='<div class="bpf"><div class="tabs" role="group" aria-label="Brand"><button data-bpb="all" aria-pressed="'+(BP.brand==='all')+'">All brands</button>'+brands.map(function(b){return '<button data-bpb="'+esc(b)+'" aria-pressed="'+(BP.brand===b)+'">'+esc(b)+'</button>'}).join('')+'</div>'+
  '<div class="tabs" role="group" aria-label="Store">'+(scoped()?'':'<button data-bps="all" aria-pressed="'+(BP.store==='all')+'">All stores</button>')+storesOf().filter(function(s){return !scoped()||s.id===acc().sid}).map(function(s){return '<button data-bps="'+s.id+'" aria-pressed="'+(BP.store===s.id||scoped())+'">'+s.n+'</button>'}).join('')+'</div>'+
  '<label class="asof">As of <b>W'+asof+(asof===P.now?' · today':'')+'</b><input type="range" id="bpAsof" min="'+P.w0+'" max="'+P.now+'" value="'+asof+'" aria-label="As of week"></label></div>';
 if(!items.length)return h+'<div class="banner">No goods of '+esc(sel)+' in this scope.</div>';
 /* key numbers */
 h+='<div class="kp bpk">'+
  '<div class="k4 big"><span class="l">Sell-out in euros</span><span class="n">'+pct(A.so,1)+'</span>'+sob(A)+'<span class="d"><span class="st '+STAT[A.status][1]+'">'+STAT[A.status][0]+'</span></span><span class="f">PLAN BY NOW '+pct(A.planNow,0)+' · AT FULL PRICE</span></div>'+
  '<div class="k4"><span class="l">Net sales</span><span class="n">'+eurk(A.net)+'</span><span class="d">'+num(A.sold)+' of '+num(A.recv)+' pieces sold</span><span class="f">EXCL. VAT 19% · COMPANY SETTING</span></div>'+
  (scoped()?'':'<div class="k4"><span class="l">Gross margin</span><span class="n">'+pct(A.gm)+'</span><span class="d">'+eurk(A.gp)+' gross profit</span><span class="f">MARKDOWN '+pct(A.mk)+' OF FULL PRICE</span></div>'+
  '<div class="k4 '+(A.res<0?'warnb':'okb')+'"><span class="l">Sales vs stock bought</span><span class="n">'+pct(A.pay,0)+'</span><span class="d">'+(A.res>=0?'+'+eur0(A.res)+' above the stock cost':'−'+eur0(-A.res)+' to cover the stock cost')+'</span><span class="pb"><i style="width:'+Math.min(100,(A.pay||0)*100).toFixed(1)+'%"></i></span><span class="f">BEFORE RUNNING COSTS AND MARKDOWNS</span></div>')+
  '<div class="k4"><span class="l">Stock on hand</span><span class="n">'+num(A.oh)+'</span><span class="d">'+eurk(A.ohFull)+' at full price</span><span class="f">'+(scoped()?'UNITS':eurk(A.ohCost)+' AT COST')+'</span></div>'+
  (se==='SS26'?'<div class="k4"><span class="l">Season closed · final</span><span class="n">'+pct(A.so,0)+'</span><span class="d">'+num(A.oh)+' pieces left · '+eurk(A.ohFull)+' at full price</span><span class="f">MARKDOWN '+pct(A.mk)+' OF FULL PRICE</span></div>':'<div class="k4"><span class="l">Forecast at markdown start ('+P.mdl.split(' ·')[0]+')</span><span class="n">'+pct(A.proj,0)+'</span><span class="d">'+eurk(A.risk)+' of value likely left for markdown</span><span class="f">AT THE PACE OF THE LAST 4 WEEKS</span></div>')+'</div>';
 /* chart */
 h+='<div class="pan bpchart"><h3>Sell-out week by week<small>actual vs the plan to '+pct(P.tgt,0)+' by '+P.mdl.split(' ·')[0]+' · hover for a week</small></h3><div class="bpcw">'+bpChart(A,se,asof)+'<div class="tip" id="bptip"></div></div><div class="legend"><span><i style="background:#fc5609"></i>Actual sell-out</span><span><i style="background:none;border-top:2px dashed #f4f1ec;height:0;margin-top:4px"></i>Plan</span><span><i style="background:none;border-top:2px dotted #fc5609;height:0;margin-top:4px"></i>At this pace</span>'+(BP.brand==='all'?'<span>Pick a brand above to see its own pace</span>':'')+'</div></div>';
 var top=h;h='';
 /* the level below */
 if(lvl==='brand'||lvl==='gender'||lvl==='cat'){var key=lvl==='brand'?'brand':lvl==='gender'?'gender':'cat',G=groupBy(items,key),rows=Object.keys(G).map(function(k){var a=bpAgg(G[k],se,asof);a.key=k;return a}).sort(function(x,y){return (x.pace||0)-(y.pace||0)});
  h+='<div class="pan"><h3>'+({brand:'By brand',gender:'By gender',cat:'By category'})[lvl]+'<small>slowest first · click to go deeper</small></h3><div style="overflow:auto"><table class="bpt"><thead><tr><th>'+({brand:'Brand',gender:'Gender',cat:'Category'})[lvl]+'</th><th>Sell-out € · plan ▏</th><th>Pace</th><th class="r">Net sales</th>'+(scoped()?'':'<th class="r">GM %</th><th>Sales vs stock bought</th>')+'<th class="r">On hand</th><th></th></tr></thead><tbody>'+
   rows.map(function(a){return '<tr class="click '+(a.status==='behind'?'lag':'')+'" data-bpgo="'+esc(a.key)+'"><td><b>'+esc(a.key)+'</b></td><td class="sobc">'+sob(a)+'</td><td><span class="st '+STAT[a.status][1]+'">'+STAT[a.status][0]+'</span></td><td class="r">'+eur0(a.net)+'</td>'+(scoped()?'':'<td class="r">'+pct(a.gm)+'</td><td class="resc">'+resCell(a)+'</td>')+'<td class="r">'+num(a.oh)+' <small>'+eurk(a.ohFull)+'</small></td><td class="go">›</td></tr>'}).join('')+
   '</tbody><tfoot><tr><td>Total</td><td class="sobc">'+sob(A)+'</td><td></td><td class="r">'+eur0(A.net)+'</td>'+(scoped()?'':'<td class="r">'+pct(A.gm)+'</td><td class="resc">'+resCell(A)+'</td>')+'<td class="r">'+num(A.oh)+'</td><td></td></tr></tfoot></table></div><span class="note">Totals are recomputed from the items, never averaged. “Behind plan” = sell-out below 90% of the plan for this week.</span></div>'}
 else if(lvl==='item'){var S=groupBy(items,'style'),cards=Object.keys(S).map(function(k){var a=bpAgg(S[k],se,asof);a.key=k;return a}).sort(function(x,y){return (x.pace||0)-(y.pace||0)});
  h+='<div class="pan"><h3>Items<small>slowest first · '+cards.filter(function(c){return c.status==='behind'}).length+' behind plan</small></h3><div class="icards">'+cards.map(function(a){return '<button class="icard '+a.status+'" data-bpgo="'+esc(a.key)+'">'+photo(a.key)+'<span class="icb"><b>'+esc(a.key)+'</b><small>'+esc(BRAND_OF[a.key])+' · '+esc(GENDER[a.key])+'</small><span class="nums"><span><em>'+num(a.recv)+'</em>received</span><span><em>'+num(a.sold)+'</em>sold</span><span><em>'+num(a.oh)+'</em>left</span></span><span class="sobw">'+sob(a)+'</span><span class="st '+STAT[a.status][1]+'">'+STAT[a.status][0]+'</span>'+(scoped()?'':'<small>GM '+pct(a.gm)+' · '+(a.res>=0?'+'+eur0(a.res)+' above stock cost':'−'+eur0(-a.res)+' to cover stock cost')+'</small>')+'</span></button>'}).join('')+'</div></div>'}
 else{var style=BP.path[2],a=bpAgg(items,se,asof),c=catOf(style),bySt=groupBy(items,'store');
  var sizes={};items.forEach(function(it){for(var z in it.sizes)sizes[z]=(sizes[z]||0)+it.sizes[z]});var szo=c[0].sz.filter(function(z){return sizes[z]});
  h+='<div class="idet"><div class="ip">'+photo(style,'bigimg')+'<span class="note">sample photo · synthetic</span></div><div class="pan"><h3>'+esc(style)+'<small>'+esc(BRAND_OF[style])+' · '+esc(GENDER[style])+' · '+esc(c[0].n)+' · '+eur(c[1][1])+' full price</small></h3>'+
   '<div class="nums big"><span><em>'+num(a.recv)+'</em>received</span><span><em>'+num(a.sold)+'</em>sold</span><span><em>'+num(a.oh)+'</em>left</span><span><em>'+pct(a.so,0)+'</em>sell-out €</span>'+(scoped()?'':'<span><em>'+pct(a.gm)+'</em>margin</span>')+'</div>'+(scoped()?'':'<div class="resbig">'+resCell(a)+'</div>')+
   '<table><thead><tr><th>Store</th><th class="r">Received</th><th class="r">Sold</th><th class="r">Left</th><th>Sell-out €</th></tr></thead><tbody>'+Object.keys(bySt).map(function(s){var b=bpAgg(bySt[s],se,asof);return '<tr><td>'+esc(s)+'</td><td class="r">'+b.recv+'</td><td class="r">'+b.sold+'</td><td class="r">'+b.oh+'</td><td class="sobc">'+sob(b)+'</td></tr>'}).join('')+'</tbody></table>'+
   '<h3 style="margin-top:10px">Sold by size<small>units</small></h3><div class="bars">'+szo.map(function(z){var mx=Math.max.apply(0,Object.keys(sizes).map(function(k){return sizes[k]}));return '<div><span>'+z+'</span><i style="width:'+(sizes[z]/mx*100).toFixed(1)+'%"></i><em>'+sizes[z]+'</em></div>'}).join('')+'</div>'+
   bpAdvice(style,a,bySt,se,asof)+'</div></div>'}
 if(lvl==='detail'){var hd=top.indexOf('<div class="kp bpk">');return top.slice(0,hd)+h+top.slice(hd)}
 return top+h};
function bpAdvice(style,a,bySt,se,asof){var P=MDPOL[se],rows=Object.keys(bySt).map(function(s){var b=bpAgg(bySt[s],se,asof);b.s=s;b.wks=Math.max(1,asof-(b.first||P.w0)+1);b.rate=b.sold/b.wks;return b}).sort(function(x,y){return (y.so||0)-(x.so||0)});var best=rows[0],worst=rows[rows.length-1],left=Math.max(0,P.md-1-asof),c=catOf(style),t;
 if(se!=='FW26')t='Season closed: '+pct(a.so,0)+' of the value was sold; '+a.oh+' pieces went to markdown or stayed.';
 else if(a.status==='behind'&&best&&worst&&best!==worst&&worst.oh>2){var need=Math.max(0,Math.round(best.rate*left)-best.oh),mv=Math.min(Math.max(0,worst.oh-2),need);
  t=mv>0?'Why: '+worst.s+' sold '+pct(worst.so,0)+' of its value, '+best.s+' '+pct(best.so,0)+'. Why now: '+left+' selling weeks to markdowns. At its pace '+best.s+' can sell about '+Math.round(best.rate*left)+' more and holds '+best.oh+'. I prepared a transfer of '+mv+' piece'+(mv>1?'s':'')+' from '+worst.s+' to '+best.s+' — transfer cost is not in the data yet. If nothing is done: about '+Math.max(0,Math.round(worst.oh-worst.rate*left))+' pieces at '+worst.s+' reach markdown. Nothing moves until you approve.'
   :'Behind plan, but '+best.s+' already holds enough for its pace — a transfer would not help. If nothing changes, about '+pct(1-(a.proj||0),0)+' of the value reaches markdown; options: window styling, a client follow-up, or an earlier price step.'}
 else if(a.status==='ahead'&&a.oh<=a.recv*.15)t='Ahead of plan with only '+a.oh+' left ('+num(Math.round(a.oh/Math.max(.5,rows.reduce(function(x,r){return x+r.rate},0))))+' weeks at this pace). A re-order candidate — I can prepare a partner proposal for '+BRAND_OF[style]+'. Nothing is ordered until you decide.';
 else if(a.status==='behind')t='Behind plan in every store. If nothing changes, about '+pct(1-(a.proj||0),0)+' of the value reaches markdown. Options: window styling, a client follow-up, or an earlier price step — your call.';
 else t='On track. Nothing needs you here.';
 return '<div class="orvnote"><span class="orb sm" aria-hidden="true"></span><span><b>ORVUM:</b> '+esc(t)+'</span></div>'}
function bpChart(A,se,asof){var P=MDPOL[se],W=760,H=230,L=40,Rr=44,T=14,Bt=26,w0=P.w0,w1=P.md,x=function(w){return L+(w-w0)/(w1-w0)*(W-L-Rr)},y=function(v){return T+(1-Math.min(1,v)/.8)*(H-T-Bt)};
 var g='<svg class="chart" id="bpsvg" viewBox="0 0 '+W+' '+H+'" role="img" aria-label="Sell-out by week vs plan">';
 [0,.2,.4,.6,.8].forEach(function(v){g+='<line x1="'+L+'" x2="'+(W-Rr)+'" y1="'+y(v)+'" y2="'+y(v)+'" stroke="rgba(255,255,255,.07)"/><text x="'+(L-6)+'" y="'+(y(v)+4)+'" text-anchor="end" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">'+Math.round(v*100)+'%</text>'});
 for(var w=w0;w<=w1;w+=2)g+='<text x="'+x(w)+'" y="'+(H-6)+'" text-anchor="middle" fill="#AEAEAB" font-size="13.5" font-family="JetBrains Mono,ui-monospace,monospace">W'+w+'</text>';
 g+='<line x1="'+x(P.md)+'" x2="'+x(P.md)+'" y1="'+T+'" y2="'+(H-Bt)+'" stroke="rgba(252,86,9,.5)" stroke-dasharray="3 4"/><text x="'+(x(P.md)-6)+'" y="'+(T+12)+'" text-anchor="end" fill="#FF8A52" font-size="13.5" font-family="Manrope,system-ui,sans-serif">markdowns start</text>';
 var pl=[];for(w=w0;w<=w1;w++)pl.push(x(w).toFixed(1)+','+y(A.plan(w)).toFixed(1));g+='<polyline fill="none" stroke="#f4f1ec" stroke-opacity=".7" stroke-width="1.6" stroke-dasharray="6 5" points="'+pl.join(' ')+'"/>';
 var ac=A.curve.map(function(p){return x(p[0]).toFixed(1)+','+y(p[1]).toFixed(1)});
 g+='<polygon fill="rgba(252,86,9,.12)" points="'+x(w0)+','+y(0)+' '+ac.join(' ')+' '+x(asof)+','+y(0)+'"/><polyline class="draw" fill="none" stroke="#fc5609" stroke-width="2.6" stroke-linejoin="round" points="'+ac.join(' ')+'"/>';
 if(A.proj!=null&&asof<P.md)g+='<line x1="'+x(asof)+'" y1="'+y(A.so)+'" x2="'+x(P.md)+'" y2="'+y(A.proj)+'" stroke="#fc5609" stroke-width="2" stroke-dasharray="2 5"/><circle cx="'+x(P.md)+'" cy="'+y(A.proj)+'" r="4" fill="none" stroke="#fc5609" stroke-width="2"/><text x="'+(x(P.md)+6)+'" y="'+(y(A.proj)+4)+'" fill="#f4f1ec" font-size="13.5" font-family="Manrope,system-ui,sans-serif">'+pct(A.proj,0)+'</text>';
 g+='<circle cx="'+x(P.md)+'" cy="'+y(P.tgt)+'" r="4" fill="#f4f1ec"/><circle cx="'+x(asof)+'" cy="'+y(A.so||0)+'" r="5" fill="#fc5609"/><line id="bpguide" x1="0" x2="0" y1="'+T+'" y2="'+(H-Bt)+'" stroke="rgba(255,255,255,.35)" style="display:none"/>';
 g+='<rect id="bphit" x="'+L+'" y="'+T+'" width="'+(W-L-Rr)+'" height="'+(H-T-Bt)+'" fill="transparent"/></svg>';
 BP.chart={x:x,w0:w0,w1:w1,W:W,L:L,Rr:Rr,A:A,asof:asof};return g}
function bpWire(){var wb=$('wb');requestAnimationFrame(function(){fixCharts(wb)});
 wb.querySelectorAll('[data-bpb]').forEach(function(b){b.onclick=function(e){e.stopPropagation();BP.brand=b.dataset.bpb;BP.path=[];renderWork()}});
 wb.querySelectorAll('[data-bps]').forEach(function(b){b.onclick=function(e){e.stopPropagation();BP.store=b.dataset.bps;renderWork()}});
 wb.querySelectorAll('[data-bpgo]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var k=b.dataset.bpgo;if(BP.brand==='all'){BP.brand=k;BP.path=[]}else BP.path.push(k);renderWork();var t=$('wb').querySelector('.bpchart');if(t)$('wb').scrollTo({top:0})}});
 var r=$('bpAsof');if(r){r.oninput=function(){BP.asof=+r.value;var s=$('wb').scrollTop;renderWork();$('wb').scrollTop=s;var n=$('bpAsof');if(n)n.focus()}}
 var svg=$('bpsvg'),tip=$('bptip');if(svg&&BP.chart){var C=BP.chart;svg.addEventListener('mousemove',function(ev){var bx=svg.getBoundingClientRect(),sx=(ev.clientX-bx.left)/bx.width*C.W,w=Math.round(C.w0+(sx-C.L)/(C.W-C.L-C.Rr)*(C.w1-C.w0));w=Math.max(C.w0,Math.min(C.w1,w));
  var g=$('bpguide');g.setAttribute('x1',C.x(w));g.setAttribute('x2',C.x(w));g.style.display='';var act=C.A.curve.filter(function(p){return p[0]===w})[0];
  tip.innerHTML='<b>W'+w+'</b><br>'+(act?'Sold '+pct(act[1],1)+' of value':'Not yet')+'<br>Plan '+pct(C.A.plan(w),1);tip.style.left=Math.min(bx.width-150,(C.x(w)/C.W)*bx.width+10)+'px';tip.classList.add('on')});
  svg.addEventListener('mouseleave',function(){tip.classList.remove('on');var g=$('bpguide');if(g)g.style.display='none'})}}
/* crumbs inside the page: show path as clickable steps */
var _rw2=renderWork;renderWork=function(){_rw2();try{rdyRender()}catch(_){};if(cur==='brandperf'){var pg=$('wb').querySelector('.pg');if(pg&&(BP.brand!=='all')){var c='<nav class="bpc" aria-label="Brand path"><button data-bpup="-1">All brands</button>'+[BP.brand].concat(BP.path).map(function(p,i){return '<span>›</span><button data-bpup="'+i+'">'+esc(p)+'</button>'}).join('')+'</nav>';pg.insertAdjacentHTML('afterbegin',c);pg.querySelectorAll('[data-bpup]').forEach(function(b){b.onclick=function(e){e.stopPropagation();var i=+b.dataset.bpup;if(i<0){BP.brand='all';BP.path=[]}else BP.path=BP.path.slice(0,i);renderWork()}})}bpWire()}};


/* ===== P-19 (approved 16 Nov): one readiness marker per panel instead of scattered chips.
   Every element keeps its issue link — the list under the marker maps element → issue (C-06 kept). ===== */
var RDY_RE=/^\s*illustration\s*[—-]\s*not built yet/i;
function rdyIssues(t){var m=String(t).match(/#\d{2,5}/g)||[];return m}
function rdyLink(t){return esc(t).replace(/#(\d{2,5})/g,'<a href="https://github.com/loshakilya-web/millya-one/issues/$1" target="_blank" rel="noopener">#$1</a>')}
function rdyName(el,fallback){var H='h1,h2,h3,h4,h5,.t,.ttl,.title,.eyebrow,th,legend,summary';var n=el;for(var i=0;i<8&&n&&n.parentElement;i++){n=n.parentElement;var cs=n.querySelectorAll(H),best=null;for(var j=0;j<cs.length;j++){var h=cs[j];if(h===el||h.contains(el)||el.contains(h))continue;if(h.compareDocumentPosition(el)&4)best=h}if(best){var t=(best.textContent||'').replace(/\s+/g,' ').trim();if(t&&/[A-Za-zА-Яа-яЁё]{2}/.test(t)&&!RDY_RE.test(t)&&t.length<90)return t}}return fallback}
function rdyWatch(f){try{var d=f.contentDocument;if(!d||!d.body||f._rdy)return;f._rdy=1;var st=d.createElement('style');st.textContent='[data-orvready="chip"]{display:none!important}';d.head.appendChild(st);
 var t;new d.defaultView.MutationObserver(function(){clearTimeout(t);t=setTimeout(function(){rdyScan(f);if(f.isConnected&&IT[cur]&&$('wb').contains(f))rdyRender(true)},250)}).observe(d.body,{childList:true,subtree:true,characterData:true});rdyScan(f);rdyRender(true)}catch(_){}}
function rdyScan(f){var out=[];try{var d=f.contentDocument;if(!d||!d.body)return out;var mod=(IT[cur]&&IT[cur].t)||'Module';
 d.querySelectorAll('body *').forEach(function(el){if(el.children.length>2)return;var own=(el.textContent||'').replace(/\s+/g,' ').trim();if(!own||own.length>220)return;
  var cellLike=/^(TD|TH|P|LI|DD|DT)$/.test(el.tagName),hasIss=/#\d|issue|FND-|M\d\d-T/i.test(own);if(RDY_RE.test(own)&&own.length<140&&(cellLike||!hasIss)){var tr=el.closest('tr');if(tr&&tr.children.length>1){var cells=[].map.call(tr.children,function(x){return (x.textContent||'').replace(/\s+/g,' ').trim()});var nm=cells[0].length>70?cells[0].slice(0,68)+'…':cells[0];var isc=cells.filter(function(t,ix){return ix>0&&/#\d|M\d\d-T|FND-|issue/i.test(t)}).join(' · ')||own;out.push({k:'text',el:nm||rdyName(el,mod),iss:isc.length>140?isc.slice(0,138)+'…':isc});return}var row=el.closest('li,p')||el.parentElement;var rt=(row&&row.textContent||own).replace(/\s+/g,' ').trim();out.push({k:'text',el:rdyName(el,mod),iss:rt.length>140?rt.slice(0,138)+'…':rt});return}
  if(RDY_RE.test(own)&&own.length<140){if(el.parentElement&&RDY_RE.test((el.parentElement.textContent||'').trim())&&el.parentElement.textContent.trim().length<140)return;el.setAttribute('data-orvready','chip');out.push({k:'chip',el:rdyName(el,mod),iss:own.replace(RDY_RE,'').replace(/^[\s(·]+|[\s)]+$/g,'')||'no dev ticket yet'})}
  else if(/not built|not implemented|illustration/i.test(own)&&rdyIssues(own).length&&!el.querySelector('[data-orvready]')&&![].some.call(el.children,function(ch){return /not built|not implemented|illustration/i.test(ch.textContent)})){out.push({k:'text',el:rdyName(el,mod),iss:own.length>110?own.slice(0,108)+'…':own})}});
}catch(_){}f._rdyItems=out;return out}
function rdyItems(){var m=IT[cur],L=[];if(!m)return L;
 if(m.src){L.push({k:'panel',el:m.t+' (whole panel)',iss:m.il+' · a copy of the module mockup, shown inside the Core'});if(F.role!=='owner')L.push({k:'panel',el:'Role preview inside this copy',iss:'shows the owner view — role preview is not wired into module copies yet'})}
 else L.push({k:'panel',el:m.t+' (whole panel)',iss:(m.il||'').replace(RDY_RE,'').replace(/^[\s(·]+|[\s)]+$/g,'')||m.il});
 var wb=$('wb');if(wb){wb.querySelectorAll('iframe').forEach(function(f){(f._rdyItems||rdyScan(f)).forEach(function(x){L.push(x)})});
  wb.querySelectorAll('.pg *').forEach(function(el){if(el.children.length)return;var t=(el.textContent||'').replace(/\s+/g,' ').trim();if(/illustration|not built/i.test(t)&&t.length<260)L.push({k:'text',el:rdyName(el,m.t),iss:t.length>110?t.slice(0,108)+'…':t})})}
 return L}
function rdyRender(quiet){var L=rdyItems(),n=L.length,w=$('wi');if(!w)return;
 w.innerHTML='<span class="dot" aria-hidden="true"></span>Mockup · '+n+' item'+(n===1?'':'s')+' not built yet <span class="i" aria-hidden="true">ⓘ</span>';
 w.setAttribute('aria-label','Mockup: '+n+' items not built yet — show the list with their issues');
 if($('rdyp').getAttribute('aria-hidden')==='false')rdyFill(L)}
function rdyFill(L){L=L||rdyItems();var p=$('rdyp');
 p.innerHTML='<div class="rh"><div><b>Not built yet in this mockup</b><small>'+L.length+' item'+(L.length===1?'':'s')+' · each one keeps its issue · synthetic data</small></div><button class="x" data-rdyx aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
 +'<ol id="readiness-list">'+L.map(function(x){return '<li class="'+x.k+'"><span class="e">'+esc(x.el)+'</span><span class="s">'+rdyLink(x.iss)+'</span></li>'}).join('')+'</ol>'
 +'<div class="rf">P-19 (owner, 16 Nov): one quiet marker per panel instead of a label on every element. Nothing loses its issue — it moves into this list.</div>';
 p.querySelector('[data-rdyx]').onclick=rdyClose}
function rdyOpen(){var p=$('rdyp');rdyFill();p.setAttribute('aria-hidden','false');p.classList.add('on');$('wi').setAttribute('aria-expanded','true')}
function rdyClose(){var p=$('rdyp');p.setAttribute('aria-hidden','true');p.classList.remove('on');$('wi').setAttribute('aria-expanded','false')}
$('wi').addEventListener('click',function(e){e.stopPropagation();$('rdyp').classList.contains('on')?rdyClose():rdyOpen()});
document.addEventListener('click',function(e){if($('rdyp').classList.contains('on')&&!e.target.closest('#rdyp,#wi'))rdyClose()});
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&$('rdyp').classList.contains('on')){e.stopPropagation();rdyClose()}},true);

/* ===== P-18 (approved 16 Nov): the sphere is ORVUM — its state. Store rings removed by the owner on 22 Nov. ===== */
var ORV={st:'',mood:'',hov:null,raf:0};
var ORV_MOOD={calm:'calm',attention:'attentive',thinking:'thinking',speaking:'listening'};
var ORV_WORD={calm:'Calm',attention:'Needs you',thinking:'Thinking',speaking:'Speaking'};
function orvState(){if(TOUR||(window.speechSynthesis&&speechSynthesis.speaking))return 'speaking';var t=$('tst');if(t&&/showing/.test(t.textContent))return 'thinking';return orvDec()?'attention':'calm'}
function orvDec(){try{return F.company==='demo'?0:ordered().length}catch(_){return 0}}
function orvRings(){/* owner 22.11.2026: no store rings around the planet — the sphere is the core alone */return [];var all=scoped()?storesOf().filter(function(s){return s.id===acc().sid}):storesOf(),s=sales();
 return all.map(function(t){var n=findStore(s,t.id),p=n&&n.lyg&&!s.empty?n.gross/n.lyg:null;return {id:t.id,n:t.n,p:p,g:n&&!s.empty?n.gross:null}})}
function orvCaption(R){var st=ORV.st,d=orvDec(),ahead=R.filter(function(r){return r.p!=null&&r.p>=1}).length,known=R.filter(function(r){return r.p!=null}).length;
 var tail=st==='attention'||st==='calm'?(d?' · '+d+' decision'+(d===1?'':'s')+' waiting for you':' · nothing waiting for you'):st==='thinking'?' · preparing the evidence':' · explaining out loud';
 return '<i class="st '+st+'" aria-hidden="true"></i><b>'+ORV_WORD[st]+'</b><span>'+tail+(known===1?' · '+R.filter(function(r){return r.p!=null})[0].n+' '+Math.round(R.filter(function(r){return r.p!=null})[0].p*100)+'% of last year':known?' · '+ahead+' of '+known+' stores ahead of last year':'')+'</span>'}
function orvDraw(){var R=orvRings(),svg=$('orvr');if(!svg)return R;
 svg.innerHTML='<g id="orvg">'+R.map(function(r,i){var ok=r.p!=null&&r.p>=1,fr=r.p==null?0:Math.max(0,Math.min(1,r.p));
  return '<g class="rg '+(r.p==null?'nd':ok?'ok':'bh')+'" data-ri="'+i+'" tabindex="0" role="button" aria-label="'+esc(r.n)+': '+(r.p==null?'no sales in this period':Math.round(r.p*100)+'% of last year')+' — open Stores"><circle class="tr" r="10"/><circle class="ar" r="10" pathLength="100" stroke-dasharray="'+(fr*100).toFixed(1)+' 100"/><circle class="hit" r="10"/></g>'}).join('')+'</g>';
 return R}
function orvTick(){ORV.raf=requestAnimationFrame(orvTick);var hubOn=B.getAttribute('data-view')==='hub'&&!B.classList.contains('wkon')&&!B.classList.contains('entering'),svg=$('orvr'),cap=$('orvcap');if(!svg)return;
 var st=orvState(),ck=st+'|'+orvDec()+'|'+F.company+F.season+F.period+F.role;if(ck!==ORV.ck){ORV.ck=ck;ORV.st=st;cap.innerHTML=orvCaption(ORV.R||[]);var mo=ORV_MOOD[st];if(mo!==ORV.mood&&window.CONN&&CONN.ok&&CONN.mood&&!R.hasAttribute('data-simple')){ORV.mood=mo;try{CONN.mood(mo)}catch(_){}}}
 var glob=hubOn&&window.CONN&&CONN.ok&&!R.hasAttribute('data-simple')&&getComputedStyle($('stage')).display!=='none',p=glob?CONN.project():null;
 if(!hubOn){svg.style.display='none';cap.style.display='none';return}
 cap.style.display='';
 if(!p||!p.r){svg.style.display='none';cap.classList.add('static');var g=document.querySelector('.greet .gact')||document.querySelector('.greet');var gb=g?g.getBoundingClientRect():{bottom:120};cap.style.left='50%';cap.style.top=Math.round(gb.bottom+10)+'px';orvFit(cap);var dk=$('dock');if(dk&&R.hasAttribute('data-simple')){var cb=cap.getBoundingClientRect();dk.style.top=Math.round(cb.bottom+16)+'px'}return}
 cap.classList.remove('static');svg.style.display='';var dk0=$('dock');if(dk0&&dk0.style.top)dk0.style.top='';orvFit(cap);var g2=$('orvg');if(!g2)return;
 var gap=Math.max(10,Math.min(15,p.r*0.075)),nR0=(ORV.R||[]).length,gEl=document.querySelector('.greet'),gB=gEl?gEl.getBoundingClientRect().bottom:0,r0=Math.max(p.r*1.04,Math.min(p.r*1.2,p.y-gB-Math.max(0,nR0-1)*gap-8));g2.setAttribute('transform','translate('+p.x.toFixed(1)+' '+p.y.toFixed(1)+')');
 g2.querySelectorAll('.rg').forEach(function(g,i){var rr=(r0+i*gap).toFixed(1);g.querySelectorAll('circle').forEach(function(ci){ci.setAttribute('r',rr)})});
 var nR=g2.querySelectorAll('.rg').length;cap.style.left=Math.round(p.x)+'px';cap.style.top=Math.round(Math.min(innerHeight-60,p.y+r0+nR*gap+12))+'px'}
function orvFit(cap){var l=$('colL'),r=$('colR'),lb=l&&l.getBoundingClientRect(),rb=r&&r.getBoundingClientRect();var w=(lb&&rb&&lb.width&&rb.width)?rb.left-lb.right-24:innerWidth-32;cap.style.maxWidth=Math.max(260,Math.round(w))+'px'}
function orvRefresh(){ORV.R=orvDraw();ORV.ck='';}
function orvTipAt(i,x,y){var r=(ORV.R||[])[i],t=$('orvtip');if(!r)return;t.innerHTML='<b>'+esc(r.n)+'</b><span>'+(r.p==null?'No sales in this period':eur0(r.g)+' gross · '+Math.round(r.p*100)+'% of last year')+'</span><small>'+esc(chips())+' · as of Mon 9 Nov 07:00 · synthetic</small><small class="go">Click to open Stores ›</small>';t.style.left=Math.round(x+14)+'px';t.style.top=Math.round(y+14)+'px';t.classList.add('on');t.setAttribute('aria-hidden','false')}
function orvTipOff(){var t=$('orvtip');t.classList.remove('on');t.setAttribute('aria-hidden','true')}
function orvGo(i){var r=(ORV.R||[])[i];if(!r)return;orvTipOff();if(!allowed('stores')){toast('Stores is outside this role’s access.');return}PG.store=r.id;open('stores',sideOf('stores'))}
(function(){var svg=$('orvr');if(!svg)return;
 svg.addEventListener('mousemove',function(e){var g=e.target.closest('.rg');if(!g){orvTipOff();return}orvTipAt(+g.dataset.ri,e.clientX,e.clientY)});
 svg.addEventListener('mouseleave',orvTipOff);
 svg.addEventListener('click',function(e){var g=e.target.closest('.rg');if(g)orvGo(+g.dataset.ri)});
 svg.addEventListener('focusin',function(e){var g=e.target.closest('.rg');if(!g)return;var b=g.getBoundingClientRect();orvTipAt(+g.dataset.ri,b.left+b.width/2,b.top)});
 svg.addEventListener('focusout',orvTipOff);
 svg.addEventListener('keydown',function(e){var g=e.target.closest('.rg');if(g&&(e.key==='Enter'||e.key===' ')){e.preventDefault();orvGo(+g.dataset.ri)}});
 orvRefresh();orvTick()})();

})();

/* 22 Nov 2026 · core fix: the orange spotlight never stays behind on the hub (owner screenshot 22.11) */
(function(){var sp=document.getElementById('spot');if(!sp)return;var last=document.body.getAttribute('data-view');
 new MutationObserver(function(){var v=document.body.getAttribute('data-view');if(v!==last){last=v;if(v!=='work')sp.classList.remove('on')}}).observe(document.body,{attributes:true,attributeFilter:['data-view']});
 document.addEventListener('click',function(e){var t=document.getElementById('talk');if(e.target.closest&&e.target.closest('#talk [aria-label="Close"], #talk .x, #wclose, [data-close]'))sp.classList.remove('on')},true)})();
/* 22 Nov 2026 · owner: each hub card is joined to the planet by a thread, as on orvum.com */
(function(){var svg=document.getElementById('wires');if(!svg)return;var NS='http://www.w3.org/2000/svg',W=[],hov=null,next=performance.now()+3000,RM=matchMedia('(prefers-reduced-motion: reduce)');
 function cards(){return [].slice.call(document.querySelectorAll('#colL .mc.panel,#colR .mc.panel'))}
 function sync(){var cs=cards();if(W.length===cs.length&&W.every(function(w,i){return w.el===cs[i]}))return;svg.innerHTML='';W=cs.map(function(el){var w=document.createElementNS(NS,'path'),p=document.createElementNS(NS,'path'),d=document.createElementNS(NS,'circle');w.setAttribute('class','w');p.setAttribute('class','p');d.setAttribute('r','2.4');svg.appendChild(w);svg.appendChild(p);svg.appendChild(d);
  el.addEventListener('mouseenter',function(){hov=el;pulse(o)});el.addEventListener('mouseleave',function(){if(hov===el)hov=null});el.addEventListener('focus',function(){hov=el;pulse(o)});el.addEventListener('blur',function(){if(hov===el)hov=null});
  var o={el:el,w:w,p:p,d:d,t0:-1};return o})}
 function pulse(o){if(!RM.matches)o.t0=performance.now()}
 function globe(){var c=window.CONN,p=null;try{p=c&&c.ok&&c.project?c.project():null}catch(_){}if(p&&p.r)return p;var st=document.getElementById('stage');if(!st)return null;var b=st.getBoundingClientRect();if(!b.width)return null;return {x:b.left+b.width/2,y:b.top+b.height*0.45,r:Math.min(b.width,b.height)*0.22}}
 function tick(now){requestAnimationFrame(tick);if(document.body.getAttribute('data-view')!=='hub'||innerWidth<1100||document.documentElement.hasAttribute('data-simple'))return;sync();var G=globe();if(!G){svg.style.display='none';return}svg.style.display='';
  var span=Math.max(1,innerHeight*0.42);
  W.forEach(function(o){var el=o.el,L=!!el.closest('#colL'),side=L?1:-1;
   var r=el.getBoundingClientRect(),cy=r.top+r.height/2,k=Math.min(1,Math.abs(cy-G.y)/span),shift=0;/* arc off: the columns scroll and would clip */if(o.sh!==shift){el.style.transform='translateX('+shift+'px)';o.sh0=o.sh||0;o.sh=shift}
   var dx=(o.sh||0)-(o.sh0||0);o.sh0=o.sh;var ax=(L?r.right-6:r.left+6)+dx,ay=r.top+r.height/2,vx=ax-G.x,vy=ay-G.y,Lh=Math.hypot(vx,vy)||1,bx=G.x+vx/Lh*G.r*1.02,by=G.y+vy/Lh*G.r*1.02;
   var d='M'+ax.toFixed(1)+','+ay.toFixed(1)+' C'+(ax+side*70).toFixed(1)+','+ay.toFixed(1)+' '+((ax+bx)/2).toFixed(1)+','+by.toFixed(1)+' '+bx.toFixed(1)+','+by.toFixed(1);
   o.w.setAttribute('d',d);o.p.setAttribute('d',d);o.d.setAttribute('cx',bx.toFixed(1));o.d.setAttribute('cy',by.toFixed(1));
   var lit=hov===el;el.classList.toggle('lit',lit);o.w.style.opacity=hov&&!lit?'.3':lit?'1':'.8';o.w.style.strokeWidth=lit?'1.9':'1';o.d.style.opacity=lit?'1':'.45';
   if(o.t0>0){var len=o.w.getTotalLength()||1,q=(now-o.t0)/900;if(q>=1){o.t0=-1;o.p.style.opacity='0'}else{o.p.style.opacity=String(Math.min(1,Math.sin(q*Math.PI)*1.6));o.p.style.strokeDasharray='34 '+(len+80);o.p.style.strokeDashoffset=String(-q*len)}}});
  if(!hov&&now>next&&W.length&&!RM.matches){pulse(W[(Math.random()*W.length)|0]);next=now+2600+Math.random()*2600}}
 requestAnimationFrame(tick)})();
/* K-06 · H v3 shell: ☰ Menu overlay while a module is open */
function mnu(on){on=!!on&&document.body.getAttribute('data-view')==='work';document.body.classList.toggle('mnu',on);var b=document.getElementById('wmenu');if(b)b.setAttribute('aria-expanded',on?'true':'false')}
(function(){var b=document.getElementById('wmenu');if(!b)return;
 b.addEventListener('click',function(e){e.stopPropagation();if(innerWidth<=760){document.getElementById('wjump').click();return}mnu(!document.body.classList.contains('mnu'))});
 document.getElementById('hub').addEventListener('click',function(e){if(document.body.classList.contains('mnu')&&e.target.id==='hub')mnu(false)})})();

