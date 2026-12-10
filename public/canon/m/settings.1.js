
(function(){
var LOGO=document.getElementById('logos').innerHTML,DOC=document.documentElement;
var RU={d:document.getElementById('ru-d').innerHTML,p:document.getElementById('ru-p').innerHTML};
function inPlatform(e){var p=e.composedPath?e.composedPath():[];for(var i=0;i<p.length;i++){var c=p[i].classList;if(c&&(c.contains('orvp')||c.contains('orvp-pop')||c.contains('orvp-refuse')))return true}return !!(window.ORVUMPlatform&&ORVUMPlatform.isOpen())}
function second(){return S.people.filter(function(p){return p.state==='signed'})[0]}
function pendTxt(){var s=second();return '<span class="note">'+(s?'Asked '+esc(s.name)+' on their mPOS (own sign-in)':'Needs a second person with their own sign-in on their mPOS. Invite one in People &amp; access.')+'</span>'}
function plain(t){return String(t).replace(/<[^>]+>/g,'')}
function mposItems(){var it=[];S.rules.forEach(function(r,i){if(r.status!=='on')it.push({a:'confirm',v:i,t:'Discount rule #'+(i+1)+': '+plain(r.text)})});
  if(S.limits.saved&&S.limits.status!=='on')it.push({a:'conflim',t:'Seller limits: sales advisor '+(S.limits.assoc||'0')+'%, store manager '+(S.limits.mgr||'0')+'%'});
  S.log.forEach(function(l,i){if(l.k==='chg'&&!l.ok)it.push({a:'confchg',v:i,t:plain(l.t)});if(l.k==='rm'&&!l.ok){var tg=plain(l.t).replace('Access removal: ','');if(S.people.some(function(q){return q.state==='signed'&&q.name!==tg}))it.push({a:'confremove',v:i,t:plain(l.t)})}});
  S.grants.forEach(function(g,i){if(!g.ok)it.push({a:'confgrant',v:i,t:'Scoped grant: '+g.who+' · '+g.area+' · '+g.lv})});
  (S.cm.drafts||[]).forEach(function(d,i){if(d.st==='wait')it.push({a:'cmapprove',v:i,t:'Commission plan v'+(i+1)+': '+d.type+' · starts '+fmtD(d.from)})});
  return it}
function mposHTML(){var it=mposItems();if(!it.length)return '';var s=second();
  return '<div class="mph"><b>Second person\'s mPOS</b><span class="note">simulation · a different device</span></div>'+(s?'<p class="note">Signed in as <b>'+esc(s.name)+'</b> with their own PIN. They see only what is waiting for them.</p>'+it.map(function(x){return '<div class="mpi"><span>'+esc(x.t)+'</span><button class="btn s p" data-act="'+x.a+'"'+(x.v!==undefined?' data-v="'+x.v+'"':'')+'>Confirm</button></div>'}).join(''):'<p class="note">No second person has signed in on a device yet. Invite one in People &amp; access and open their link.</p><div class="mpi"><span>'+it.length+' waiting</span></div>')}
function mposRender(){var e=document.getElementById('mpos');if(!e){e=document.createElement('aside');e.id='mpos';e.setAttribute('aria-label','Second person mPOS (simulation)');document.body.appendChild(e)}var h=mposHTML();e.innerHTML=h;e.style.display=h&&!S.dd?'':'none'}
function sget(k,d){try{return localStorage.getItem(k)||d}catch(e){return d}}
function sset(k,v){try{localStorage.setItem(k,v)}catch(e){}}
var NOW_LABEL='Mon 9 Nov 2026 · 07:00 Cyprus',NOW_SHORT='9 Nov · 07:00';
var S={tab:'signup',dev:sget('sc-dev','d'),motion:sget('sc-motion','full'),scale:'fit',w:1440,rdy:'',enter:true,
  lv:{start:'ov',people:'ov',disc:'ov'},sub:'levels',open:'',dd:null,ddt:'src',
  f:{},err:{},track:'',created:false,locs:[],people:[{name:'You',role:'Owner',stores:'All',state:'owner'}],sel:0,inviteOpen:false,accessOpen:false,
  loaded:{},levels:[],rules:[],never:[],limits:{},combine:'',testLevel:'',bc:{},bcSel:'',log:[],hist:[],just:''};
if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches&&!sget('sc-motion',''))S.motion='reduced';
(function(){var q=new URLSearchParams(location.search),h=location.hash.replace(/^#/,''),bare=q.get('bare')==='1'||/^bare/.test(h);
  if(!bare)return;DOC.setAttribute('data-bare','');
  var sc=q.get('screen')||(h.match(/^bare-([a-z]+)/)||[])[1];if(sc==='pf'){S.tab=q.get('ctx')&&['start','people','disc','cm','nt','rc','rl','st','ig','ag','pc','ct','dv'].indexOf(q.get('ctx'))>=0?q.get('ctx'):'start';S.dd=q.get('key')||'steps'}else if(['signup','start','people','emp','disc','ru','cm','nt','rc','rl','st','ig','ag','pc','ct','dv'].indexOf(sc)>=0)S.tab=sc;var rl=q.get('role');if(q.get('view')==='c')S.pfView='c';if(rl==='Store manager'||rl==='Sales advisor'||rl==='Owner')S.pfRole=rl;
  var wq=+q.get('w');if(wq===1280||wq===1440||wq===1920)S.w=wq;var dv=q.get('dev');S.dev=dv==='p'||dv==='d'?dv:(window.innerWidth<700?'p':'d');
  var lv=q.get('lv');if(lv==='ov'||lv==='det'){['start','people','disc','cm','nt','rc','rl','st','ig','ag','pc','ct','dv'].forEach(function(k){S.lv[k]=lv})}
  S.scale='fit';if(S.dev==='p')DOC.setAttribute('data-phone','')})();
var TABS=[['signup','1 Sign-up'],['start','2 First steps'],['st','3 Company & stores'],['people','4 People & access'],['emp','5 Employee link'],['rl','6 Roles & rights'],['disc','7 Discounts & loyalty'],['cm','8 Commission plans'],['nt','9 Notifications'],['rc','10 Recognition'],['ig','11 Data sources & Import Lab'],['ag','12 Agents & policies'],['pc','13 Product card'],['ct','14 Contracts (outside v1)'],['dv','15 Developer platform (outside v1)'],['ru','Translation example (RU)']];
var IC={x:'M6 6l12 12M18 6L6 18',bell:'M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4'};
function ic(n){return '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+IC[n]+'"/></svg>'}
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function val(n){return esc(S.f[n]||'')}
function field(n,l,ph,type){return '<div class="field"><label for="f-'+n+'">'+l+'</label><input id="f-'+n+'" data-bind="'+n+'" type="'+(type||'text')+'" value="'+val(n)+'" placeholder="'+(ph||'')+'" autocomplete="off"></div>'}
function select(n,l,opts,ph){var o='<option value="">'+(ph||'Choose')+'</option>';opts.forEach(function(x){var v=Array.isArray(x)?x[0]:x,t=Array.isArray(x)?x[1]:x;o+='<option value="'+esc(v)+'"'+(S.f[n]===v?' selected':'')+'>'+esc(t)+'</option>'});return '<div class="field"><label for="f-'+n+'">'+l+'</label><select id="f-'+n+'" data-bind="'+n+'">'+o+'</select></div>'}
function check(n,l){return '<label class="row" style="gap:8px"><input type="checkbox" data-chk="'+n+'"'+(S.f[n]?' checked':'')+'> '+l+'</label>'}
function errTxt(k){return S.err[k]?'<div class="err" role="alert"><span class="chip dng"><i></i>Needs fixing</span>'+esc(S.err[k])+'</div>':''}
function ill(n){return ''}
function illNo(){return ''}
function rdyItems(id){return ROWS.filter(function(r){return r[0]===id})}
function rdyChip(id){var n=rdyItems(id).length;return n?'<button class="ill rdy" data-rdy="'+id+'" aria-haspopup="dialog">Mockup · '+n+' item'+(n===1?'':'s')+' not built yet ⓘ</button>':''}
function rdyLinks(t){return esc(t).replace(/#(\d+)/g,'<a href="https://github.com/loshakilya-web/millya-one/issues/$1" target="_blank" rel="noopener">#$1</a>')}
function rdyHTML(){if(!S.rdy)return '';var it=rdyItems(S.rdy);return '<div class="rdyov" data-rdyclose="1"><div class="rdypop" role="dialog" aria-label="Not built yet"><header><b>Not built yet in this mockup</b><button data-rdyclose="1" aria-label="Close">✕</button></header><ul>'+it.map(function(r){return '<li><span>'+esc(r[1])+'</span><em>'+rdyLinks(r[4])+'</em></li>'}).join('')+'</ul><p class="note">Each element above has its issue, or "no dev ticket yet" (asked in #930). Esc, ✕ or a click outside closes this list.</p></div></div>'}
function eur(x){return '€'+x.toLocaleString('en-US',{minimumFractionDigits:2,maximumFractionDigits:2})}
function empty(t,s){return '<div class="empty"><b>'+t+'</b><span class="sub">'+s+'</span></div>'}
function btn(a,t,pri,v,cls){return '<button class="btn'+(pri?' p':'')+(cls?' '+cls:'')+'" data-act="'+a+'"'+(v!==undefined?' data-v="'+esc(v)+'"':'')+'>'+t+'</button>'}
function pan(t,small,inner){return '<div class="pan"><h3>'+t+(small?'<small>'+small+'</small>':'')+'</h3>'+inner+'</div>'}
function H(t){S.hist.push(t)}
function oD(k){if(S.open.indexOf(k)<0)S.open+=' '+k}
function vatP(){return S.f.vat0?parseFloat(S.f.vat0):null}
function vatTxt(){return S.f.vat0?'VAT '+S.f.vat0+' · company setting':'VAT rate not set yet'}
function vatFix(s){return String(s).replace(/\{\{VATTXT\}\}/g,vatTxt())}

/* ---------- shell ---------- */
function top(){
  var dev=S.dev==='p'?'p':'d';
  if(S.tab==='signup'||S.tab==='emp')return '<div class="top">'+LOGO+'</div>';
  var co=S.created?(S.f.biz||'Your business'):'—',se=S.created?'FW26':'—';
  if(dev==='p')return '<div class="top"><span class="sp" style="flex:none">'+LOGO+'</span><span class="sp"></span><span class="ib panel">'+ic('bell')+'</span><span class="av panel">IL</span></div>';
  return '<div class="top">'+LOGO+'<span class="pick panel"><span>Company</span><b>'+esc(co)+'</b></span><span class="pick panel"><span>Season</span><b>'+se+'</b></span><span class="pick panel"><span>Today</span><b>'+NOW_LABEL+' · W45</b></span><span class="sp"></span><button class="cmd panel" data-act="menu" aria-haspopup="dialog" aria-label="Ask or jump"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/></svg><span>Ask or jump</span><kbd>⌘K</kbd></button><span class="pick panel prev"><em>PREVIEW</em><span>· as</span><b>Owner</b></span><span class="ib panel">'+ic('bell')+'</span><span class="av panel">IL</span></div>';
}
function ws(o){
  var dev=S.dev==='p'?'p':'d',lv=S.lv[o.id];
  var sw='<div class="lv" role="group" aria-label="Depth"><button data-lv="ov" aria-pressed="'+(lv==='ov'&&!S.dd)+'"><b>Overview</b><small>5 sec</small></button><button data-lv="det" aria-pressed="'+(lv==='det'&&!S.dd)+'"><b>Details</b><small>5 min</small></button><button data-act="ddopen" aria-pressed="'+(!!S.dd)+'"><b>Deep Dive</b><small>proof</small></button></div>';
  var head='<div class="wh"><div><div class="k"><button class="mnub" data-act="menu" aria-haspopup="dialog" aria-expanded="'+(!!S.menu)+'">☰ Menu</button><span>Workspace · '+o.k+'</span>'+o.ill+rdyChip(o.id)+'</div><h2>'+o.title+'</h2><p>'+o.state+'</p></div><div class="wr">'+sw+'<span class="x" aria-hidden="true">'+ic('x')+'</span></div></div>';
  var body='<div class="wb '+(S.enter?'s1':'')+'">'+(lv==='ov'?o.ov:o.det)+'</div>';
  return '<div class="fr '+dev+'" id="fr">'+top()+'<div class="work panel">'+head+body+'</div>'+(S.menu?menuHTML():'')+(S.dd?'':rdyHTML())+'</div>';
}
/* K-06: the hub menu is drawn by ORVUM Core; while a module is open the menu is hidden and "☰ Menu" brings it back. Names only (from the owner menu in b2.html), no values. */
var MENU_L=['Owner Home','Brand performance','Buying / OTB','Receiving & Stock','Sales & Till','Customers','Finance & Reports'],MENU_R=['Stores','Tasks & Jobs','Team & Academy','Brand Network','Decisions','Ask ORVUM','Settings & Access'];
function menuItem(n){var cur=n==='Settings & Access';return '<button class="mnuit" data-act="menuclose"'+(cur?' aria-current="page"':'')+'>'+n+'<small>'+(cur?'open now':'opens in ORVUM Core')+'</small></button>'}
function menuHTML(){return '<div class="mnuov" id="mnuov" role="dialog" aria-label="Menu"><nav class="mnucol panel" aria-label="Operations"><div class="mh">Operations</div>'+MENU_L.map(menuItem).join('')+'</nav><nav class="mnucol panel" aria-label="People and intelligence"><div class="mh">People · Intelligence</div>'+MENU_R.map(menuItem).join('')+'</nav><p class="mnun">The menu is drawn by ORVUM Core. Names only here; the other modules open in Core. Esc or a click outside closes it.</p></div>'}
function kpi(key,l,n,d,f,alert,na){return '<button class="k4'+(alert?' alert':'')+'" data-dd="'+key+'"><span class="l">'+l+'<i>⤢</i></span><span class="n'+(na?' na':'')+'">'+n+'</span><span class="d">'+d+'</span></button>'}
function nextBox(e,t,p,who,btnH){return '<div class="next"><div><div class="e">ORVUM prepared · '+e+'</div><b>'+t+'</b><p>'+p+'</p></div>'+btnH+'<div class="who">'+who+'</div></div>'}
function attn(list){return '<div class="exc"><h3>Needs attention<small>'+list.length+'</small></h3>'+list.map(function(a){return '<button class="er" data-dd="'+a.dd+'"><i class="'+a.c+'"></i><div><b>'+a.t+'</b><span>'+a.s+'</span></div><em>Deep Dive ›</em></button>'}).join('')+'</div>'}

/* ---------- Deep Dive ---------- */
function DDC(key){
  var base={title:'Where this number comes from',src:[['Your actions in this workspace','read-only · synthetic data · as of '+NOW_SHORT,'available']],calc:'The number is computed from what you entered in this workspace.<br>Nothing is taken from an outside system.'};
  var m={
   steps:{title:'Steps done',calc:'<b>done</b> = company + at least 1 place + at least 1 person + accepted datasets<br><b>total</b> = 15 steps on the path<br>Rules and go-live steps are not built yet, so they count as "to do".'},
   sku:{title:'SKUs in the catalogue',src:[S.loaded.products?['Your file "Products, sizes, barcodes, prices"','sample accepted · rows to check: 3','preliminary']:['Your file "Products, sizes, barcodes, prices"','not loaded yet','no data']],calc:'<b>SKUs</b> = file rows that have a size<br>Rows with an error do not count until a person checks them.'},
   stock:{title:'Opening stock',src:[S.loaded.stock?['Your file "Opening stock"','sample accepted','preliminary']:['Your file "Opening stock"','not loaded yet','no data'],['Stock ledger','HOLD #100: writing to the ledger is not open','not connected']],calc:'<b>stock</b> = sum of the counted quantities per place<br>This is not ledger stock: the ledger does not accept entries yet (#100 HOLD).'},
   sales:{title:'Sales',src:[['Till','not used yet','no data']],calc:'There are no sales, so there is no figure. A zero would read as a fact; this is "no data yet".'},
   people:{title:'People',calc:'<b>people</b> = you + accepted invitations + pending links'},
   pin:{title:'Waiting for a PIN',calc:'The person is invited and has not opened the link. They choose their PIN themselves. You and the admin never see it or set it.'},
   pending:{title:'Access changes',calc:'A change takes effect after a second person confirms it. The request and its reason are kept in the log.'},
   levels:{title:'Loyalty levels',calc:'A level does not give a discount by itself. A rule gives the discount, and a rule can have exceptions.'},
   rules:{title:'Discount rules',calc:'<b>active</b> = proposed by the author + confirmed by a second person<br>A rule that is waiting is not applied at the till.'},
   cost:{title:'Selling below cost',src:[['Boutique settings','owner decision 9 Nov: not a block, no PIN','illustration']],calc:'The till only shows a note and, if switched on, asks for "Confirmed" and a name. The cost is never shown to the sales advisor.'},
   basket:{title:'Basket test',calc:'<b>discount</b> = price × rule percentage, capped by the per-receipt limit<br>{{VATTXT}}: prices include VAT; the VAT share is total × 19 / 119.<br>If two rules fit and no combine choice is made, there is no discount: that is a conflict, not a pick by the software.'}
  };
  var x=m[key]||NEWDD[key]||{};var o={};for(var k in base)o[k]=base[k];for(var k2 in x)o[k2]=x[k2];o.calc=vatFix(o.calc);return o;
}
function ddHTML(){
  var d=S.dd;if(!d)return '<aside id="dd" aria-label="Deep Dive"></aside>';
  var c=DDC(d),b='';
  if(S.ddt==='src')b=c.src.map(function(s){return '<div class="src"><b>'+s[0]+'</b><span>'+s[1]+'</span><em>'+s[2]+'</em></div>'}).join('');
  else if(S.ddt==='calc')b='<div class="calc">'+c.calc+'</div>';
  else b='<div class="tl">'+(S.hist.length?S.hist.slice().reverse().map(function(h,i){return '<div><span>#'+(S.hist.length-i)+'</span><span>'+esc(h)+' · '+NOW_SHORT+'</span></div>'}).join(''):'<div><span>—</span><span>No actions yet. The log fills as you work.</span></div>')+'</div>';
  return '<aside id="dd" class="on" aria-label="Deep Dive"><div class="ddh"><div><div class="k">Deep Dive · proof</div><h4>'+c.title+'</h4></div><button class="x" data-act="ddclose" aria-label="Close">'+ic('x')+'</button></div><div class="ddt" role="tablist">'+[['src','Sources'],['calc','Calculation'],['hist','History &amp; audit']].map(function(t){return '<button role="tab" data-ddt="'+t[0]+'" aria-selected="'+(S.ddt===t[0])+'">'+t[1]+'</button>'}).join('')+'</div><div class="ddb">'+b+'</div></aside>';
}

/* ---------- 1 sign-up (showcase page, no hub: the user is not signed in yet) ---------- */
function signup(){
  var ph=S.dev==='p';
  var tile=function(v,t,s){return '<button class="choice" data-act="track" data-v="'+v+'" aria-pressed="'+(S.track===v)+'"><span class="big">'+v+'</span><span><b>'+t+'</b><br><span class="small">'+s+'</span></span></button>'};
  var hero='<div class="hero s1"><div class="e">Welcome to ORVUM</div><h1>Start with a clean sheet.</h1><div class="h1b">We prepare the rest.</div><p>No stores, no people, no rules in advance. You build your business yourself, one step at a time. ORVUM prepares, you decide.</p><div class="steps5"><span class="chip">Company</span><span class="chip">People</span><span class="chip">Data</span><span class="chip">First day</span></div></div>';
  var form='<div class="formcol s2" style="display:grid;gap:12px;align-content:start"><div class="glass panel">'+tile('A','I have a store and a system','I bring files from it.')+tile('B','I am opening a new business','I enter everything myself.')+'</div><div class="glass panel">'
   +'<div class="grid2">'+field('name','Your name')+field('email','E-mail','name@example.test','email')+'</div>'+field('biz','Business name')+errTxt('s1')
   +'<div class="row">'+btn('create','Create workspace',true)+btn('sample1','Fill with a sample')+'</div></div><p class="hint">Demo: no account is created and no e-mail is sent. You choose country, currency and VAT next.</p></div>';
  var tags='<div class="row" style="padding:4px 24px 0">'+rdyChip('signup')+'</div>';
  return '<div class="fr '+(ph?'p':'d')+'" id="fr">'+top()+(ph?'<div style="padding:0 16px">'+rdyChip('signup')+'</div>':tags)+'<div class="show">'+hero+form+'</div>'+rdyHTML()+'</div>';
}

/* ---------- 2 first steps ---------- */
var DS=[
 {k:'brands',n:'Brands and suppliers',d:'CSV or Excel. Needed for products and orders.',need:[],res:'4 brands · 3 suppliers · 0 rows to check'},
 {k:'products',n:'Products, sizes, barcodes, prices',d:'One row per size; ORVUM builds styles and SKUs.',need:['brands'],res:'12 styles · 48 SKUs · 48 barcodes · 3 rows to check'},
 {k:'stock',n:'Opening stock',d:'Counted quantity per place, with the count date.',need:['products','locs'],res:'312 units across 3 places'},
 {k:'clients',n:'Clients and consent',d:'Phone first; consent per channel is kept.',need:[],res:'6 sample clients · consent: 4 yes, 2 no'},
 {k:'pos',n:'Open purchase orders',d:'What is ordered and not yet delivered.',need:['brands'],res:'2 sample orders · 96 units expected'},
 {k:'sales',n:'Sales history',d:'Optional. Helps ORVUM learn faster.',need:['products'],res:'no sample file'}];
function blocked(x){if(!(S.f.country&&S.f.cur&&S.f.vat0))return 'set country, currency and VAT first';for(var i=0;i<x.need.length;i++){var n=x.need[i];if(n==='locs'){if(!S.locs.length)return 'add places'}else if(!S.loaded[n])return 'first: '+DS.filter(function(d){return d.k===n})[0].n}return ''}
function steps(){
  var c=S.f.country&&S.f.cur&&S.f.vat0;
  return [
   ['company','A','Company','Legal data, country, currency, VAT',!!c,'places','FND-AUTH · #305'],
   ['stores','A','Stores, warehouse, online','Places, codes, tills',S.locs.length>0,'places','no ticket'],
   ['people','A','People & access','Team: roles and places',S.people.length>1,'tab:people','FND-AUTH · #305'],
   ['till','B','Till & payments','Payment methods, end of day',false,'','no ticket'],
   ['prices','B','Prices','Rounding when prices are created, markdown paths',false,'','no ticket'],
   ['disc','B','Discounts & loyalty','Levels, rules, limits',S.levels.length>0&&S.rules.some(function(r){return r.status==='on'}),'tab:disc','#826'],
   ['brands','C','Brands and suppliers','',!!S.loaded.brands,'data','#36'],
   ['products','C','Products, sizes, barcodes, prices','',!!S.loaded.products,'data','#36'],
   ['stock','C','Opening stock','',!!S.loaded.stock,'data','#36 · #100 HOLD'],
   ['clients','C','Clients with consent','',!!S.loaded.clients,'data','#36'],
   ['pos','C','Open purchase orders','',!!S.loaded.pos,'data','#36'],
   ['sales','C','Sales history (optional)','',false,'','no sample file'],
   ['sale','D','First till and first sale','',false,'','#1376'],
   ['recv','D','Receive the first delivery','',false,'','#99 STOP'],
   ['eod','D','Close the day','',false,'','no ticket']];
}
function start(){
  var st=steps(),tot=st.length,dn=st.filter(function(x){return x[4]}).length;
  var nx=st.filter(function(x){return !x[4]&&x[5]})[0];
  var sk=!!S.loaded.products,sto=!!S.loaded.stock;
  var ov='<div class="kp s1">'+kpi('steps','Steps done',dn+'<span style="font-size:20px;color:var(--text2)"> of '+tot+'</span>','Path A–Z','Your actions',false)
   +kpi('sku','SKUs in the catalogue',sk?'48':'No data yet',sk?'Sample · from your file':'Load your products','Data · '+(sk?'preliminary':'unknown'),false,!sk)
   +kpi('stock','Opening stock',sto?'312 units':'No data yet',sto?'Sample · from the count':'Load opening stock','Data · '+(sto?'preliminary':'unknown'),false,!sto)
   +kpi('sales','Sales','No data yet','Opens with the first sale','Till · not used yet',false,true)+'</div>';
  var nb=nx?nextBox('next step',nx[2],nx[3]||'This is the nearest thing that unlocks the next.','You decide. Nothing changes until you press the button.',btn('go',nx[5]==='tab:people'?'Open People':nx[5]==='tab:disc'?'Open Discounts':'Start',true,nx[5])):nextBox('done','All available steps are done','The rest needs the till and receiving.','You decide.','');
  var al=[];
  if(!S.locs.length)al.push({c:'d',t:'No places yet',s:'Without a store there is nowhere to sign in staff or put stock',dd:'steps'});
  if(S.people.length<2)al.push({c:'w',t:'You are the only person here',s:'Invite a sales advisor or a store manager',dd:'people'});
  if(!sk)al.push({c:'n',t:'No catalogue yet',s:'Load products: the till and stock wait for them',dd:'sku'});
  if(!sto&&al.length<3)al.push({c:'n',t:'No opening stock',s:'The stock ledger is closed (#100 HOLD), so this stays a sample',dd:'stock'});
  al.push({c:'g',t:'The first sale has not been made',s:'That is normal: figures appear after it',dd:'sales'});
  ov+='<div class="s2">'+nb+'</div><div class="s3">'+attn(al.slice(0,3))+'</div>';
  var rows=st.map(function(x,i){return '<tr><td class="mono">'+(i+1)+'</td><td><b>'+x[2]+'</b><br><span class="note">'+x[3]+'</span></td><td><span class="chip '+(x[4]?'pos':'')+'"><i></i>'+(x[4]?'Done':'To do')+'</span></td><td>'+(x[5]&&!x[4]?'<button class="btn s" data-act="go" data-v="'+x[5]+'">Open</button>':'')+'</td><td><span class="ill">'+x[6]+'</span></td></tr>'}).join('');
  var det='<div class="pan"><h3>The path, in order<small>"Open" goes to the step</small></h3><div style="overflow-x:auto"><table><thead><tr><th>No.</th><th>Step</th><th>State</th><th>Action</th><th>Ticket</th></tr></thead><tbody>'+rows+'</tbody></table></div></div>'
   +'<details data-key="places"'+(S.open.indexOf('places')>=0?' open':'')+'><summary>Company and places</summary>'+places()+'</details>'
   +'<details data-key="data"'+(S.open.indexOf('data')>=0?' open':'')+'><summary>Load data</summary>'+dataPan()+'</details>';
  return ws({id:'start',k:'Settings &amp; Access › First steps',ill:ill('FND-AUTH · #305'),title:'First steps',state:'<b>'+dn+' of '+tot+'</b> steps done. Figures with no data say "no data yet", never zero.',ov:ov,det:det});
}
function places(){
  var rows=S.locs.map(function(l,i){return '<div class="er'+(S.just==='l'+i?' new':'')+'" style="grid-template-columns:1fr auto"><div><b>'+esc(l.name)+'</b><span>'+esc(l.type)+' · code for files: '+esc(l.code)+(l.type!=='Warehouse'?' · tills: '+esc(l.tills):'')+'</span></div><em>Created in the mockup</em></div>'}).join('');
  var vat=S.f.vat0==='19%'?'<p class="hint">'+vatTxt()+'</p>':'';
  return '<div class="pan" style="margin-top:8px"><h3>Company<small>legal name and VAT number can wait</small></h3><div class="grid2">'+select('country','Country',['Cyprus','Greece','Luxembourg','Italy'])+select('cur','Currency',['EUR','GBP','USD'])+'</div>'+select('vat0','Default VAT rate',['0%','5%','9%','19%'])+vat+'<div class="grid2">'+field('legal','Legal name')+field('vatno','VAT number')+'</div></div>'
   +'<div class="pan" style="margin-top:8px"><h3>Stores, warehouse, online<small>'+illNo()+'</small></h3>'+(S.locs.length?rows:empty('Your stores, warehouse and online shop will be here','First action: add your first place. You choose the codes: your files will refer to them.'))
   +'<div class="grid2">'+select('ltype','Type of place',['Boutique','Warehouse','Online shop'])+field('lname','Name')+field('lcode','Code (your files will use it)')+select('ltills','Tills',['0','1','2','3'])+'</div>'+errTxt('s2')+'<div class="row">'+btn('addloc','Add place',true)+btn('sample2','Fill with a sample')+'</div></div>';
}
function dataPan(){
  var warn='<div class="banner warn"><b>This is a test host.</b> Do not upload real client names, phones or e-mails here. Use invented data only.</div>';
  var rows=DS.map(function(x){var b=blocked(x),ok=S.loaded[x.k];
    return '<div class="er'+(S.just===x.k?' new':'')+'" style="grid-template-columns:1fr auto;align-items:start"><div><b>'+x.n+'</b><span>'+x.d+'</span>'+(ok?'<span style="color:var(--text);margin-top:4px"><b>ORVUM understood:</b> '+x.res+'</span>':'')+'</div><div class="row">'+(ok?'<span class="chip pos"><i></i>Sample accepted</span>':b?'<span class="chip"><i></i>Waiting: '+b+'</span>':'<span class="chip info"><i></i>Ready</span>')+(x.k==='sales'?'':'<button class="btn s'+(!ok&&!b?' p':'')+'" data-act="load" data-v="'+x.k+'"'+(b||ok?' disabled':'')+'>Load sample</button>')+'</div></div>'}).join('');
  return '<div class="pan" style="margin-top:8px"><h3>Your data, in order<small>'+ill('#36')+'</small></h3>'+warn+rows+'<p class="hint">CSV templates: illustration — not built yet (#36). A file is as good evidence as a connection when its source, completeness, freshness and identity are known.</p></div>';
}

/* ---------- 3 people ---------- */
function tplLabel(){return S.tpl?'<span class="chip pos"><i></i>Confirmed · version 1 · '+NOW_SHORT+'</span>':'<span class="chip info"><i></i>ORVUM recommendation</span> <span class="note">Not active until you confirm: until then no role has these rights.</span> <button class="btn s" data-act="tplok">Confirm the role templates</button>'}
var ROLES=['Owner','Buyer','Finance','Store manager','Sales advisor'];
var CMTAG='<span class="chip info"><i></i>proposal · awaiting architect</span>';
function areaB(a){return '<b>'+a+'</b>'+(a.indexOf('Client management')===0?' '+CMTAG:'')+(a==='Stock transfers'?'<span class="hint" style="display:block;font-size:13.5px">'+xfNote()+' Set in Company &amp; stores.</span>':'')}
var CMNOTE='<p class="hint">Client management · reassign clients: an ORVUM recommendation for the Store manager and the Owner / Director, not active until you confirm it. Granting it needs a second person on their own device. Proposal · awaiting architect.</p>';
function roleLbl(r){return r==='Owner'?'Owner / Director':r}
function mxv(t){return t.indexOf('€10,000')>=0?t+' <span class="note">(canon example — you set it)</span>':t}
function placeSelect(n,l,ph){return S.locs.length?select(n,l,['All places'].concat(S.locs.map(function(x){return x.name})),ph):'<div class="field"><label>'+l+'</label><p class="hint">No places yet. Add one in First steps first.</p></div>'}
var AREAS=['Prices and markdowns','Discounts at the till','Stock transfers','Purchase orders','Invoices and payments','End-of-day cash and till','Stock write-offs','Cost and margin','Client messages','Agent levels and policies','Client management · reassign clients'];
var MX={'Owner':['Approves','Approves above the limit','Approves','Approves (as buyer)','Approves above €10,000','Sees','Approves','Sees','Switches on and off','Approves','Executes'],
 'Buyer':['Prepares','Sees','Approves (merchandising)','Approves','Sees, prepares supplier queries','No access','Sees','Sees','No access','Sees, proposes','No access'],
 'Finance':['Sees','Sees','Sees','Sees','Approves up to the limit','Sees','Sees','Sees','No access','Sees, proposes','No access'],
 'Store manager':['Executes after approval','Approves in own store','Prepares, executes','Sees deliveries','No access','Approves variance','Prepares','No access','Sees','Sees','Executes in own store'],
 'Sales advisor':['Sees retail price','Asks the store manager','Sees stock','No access','No access','Prepares: till count','No access','No access','Own reviewed messages','No access','No access']};
/* Stock transfers (area 2) follows the tenant setting "Who confirms transfers" (owner decision 25 Nov: the advisor does; Approve only with a store-manager step) */
function xfMode(){var v=S.xf&&S.xf.val;return v==='No confirmation needed'?'none':v==='Store manager of the sending store'?'send':v==='Store manager of the receiving store'?'recv':'adv'}
function mxt(r,i){if(i!==2)return MX[r][i];var m=xfMode(),ap=(m==='send'||m==='recv');
  if(r==='Sales advisor')return 'Executes transfers';
  if(r==='Store manager')return ap?'Approves transfers of the '+(m==='send'?'sending':'receiving')+' store':'Prepares, executes';
  if(r==='Owner')return ap?'Approves':'Executes';
  if(r==='Buyer')return ap?'Approves (merchandising)':'Sees';
  return MX[r][i]}
function xfNote(){var m=xfMode(),set=S.xf&&S.xf.ver;return (set?'':'Not set yet; shown as the recommendation. ')+(m==='send'?'Approve: store manager of the sending store.':m==='recv'?'Approve: store manager of the receiving store.':m==='none'?'No approval step: nobody approves a transfer.':'No approval step: sales advisors confirm their own transfers.')}
function blockedWording(name,items){return '<b>Access cannot be removed yet</b><span>'+esc(name)+' still has '+items.length+' open items: '+items.join(', ')+'. Hand them over first (Stores &amp; Team › Hand over before leaving). Access can be removed when the list is empty.</span>'}
function people(){
  var n=S.people.length,wait=S.people.filter(function(p){return p.state==='invited'}).length,pend=S.log.filter(function(l){return l.k==='chg'&&!l.ok}).length;
  var ov='<div class="kp s1">'+kpi('people','People',n,'including you','Users & roles',false)+kpi('pin','Waiting for a PIN',wait,wait?'Link valid 48 h, until Wed 11 Nov 07:00':'No pending invitations','The person chooses the PIN',false)+kpi('pending','Waiting for confirmation',pend,pend?'A second person confirms':'No change requests','Access · log',pend>0)+kpi('people','Role templates','5',(S.tpl?'Confirmed · version 1':'Recommended · not active'),'Role templates',false)+'</div>';
  var nb=pend?nextBox('waiting for confirmation','Confirm the access change','A second person confirms it on their own device.','A second person decides.',btn('go','Open the log',true,'log'))
    :wait?nextBox('waiting for the employee','Link sent, waiting for a PIN','The employee chooses their own PIN.','They decide.',btn('go','Show what the employee sees',true,'tab:emp'))
    :nextBox('next step','Invite your first employee','Choose name, role and place. They set their own PIN.','You decide.',btn('go','Invite a person',true,'invite'));
  var al=[];if(n<2)al.push({c:'w',t:'You are the only person here',s:'The till cannot open without staff who have a role',dd:'people'});if(wait)al.push({c:'n',t:wait+' waiting for a PIN',s:'Links are one-time and last 48 hours',dd:'pin'});if(pend)al.push({c:'w',t:pend+' access requests waiting',s:'With a reason and a second confirmation',dd:'pending'});
  al.push({c:'g',t:'The admin cannot read or set a PIN',s:'Forgot a PIN: a new link is issued',dd:'pin'});al.push({c:'n',t:'Access by role',s:'Role templates can be changed; the owner decides',dd:'people'});
  ov+='<div class="s2">'+nb+'</div><div class="s3">'+attn(al.slice(0,3))+'</div>';
  var rows=S.people.map(function(p,i){return '<tr class="'+(S.sel===i?'hl':'')+'"><td><b>'+esc(p.name)+'</b><br><span class="note">'+esc(p.role)+' · '+esc(p.stores)+'</span></td>'+(p.state==='invited'?'<td class="note">not set yet</td>':'<td class="mono" aria-label="PIN hidden">••••</td>')+'<td><span class="chip '+(p.state==='invited'?'warn':p.state==='removed'?'':'pos')+'"><i></i>'+(p.state==='invited'?'Invited · waiting for PIN':p.state==='removed'?'Access removed':'Signed in')+'</span></td><td><button class="btn s" data-act="selp" data-v="'+i+'">Open</button></td></tr>'}).join('');
  var inv='<div class="pan"><h3>Invite a person</h3><div class="grid2">'+field('pname','Name')+select('prole','Role',ROLES)+'</div>'+placeSelect('pstores','Where they work')+'<p class="hint">You choose the role and places. The employee chooses their own PIN from a one-time link valid for 48 hours. You and the admin never see it or set it.</p>'+errTxt('inv')+'<div class="row">'+btn('invite','Create invitation',true)+btn('closeinv','Cancel')+'</div></div>';
  var p=S.people[S.sel]||S.people[0],mx=(MX[p.role]||[]).map(function(t,i){return mxt(p.role,i)});
  var chg='<div class="pan"><h3>Change access</h3>'+select('carea','Area',AREAS)+select('clev','Level',['No access','Sees','Prepares','Approves','Executes'])+'<div class="grid2">'+placeSelect('cwhere','Where','Everywhere')+field('cuntil','Until (date)','','date')+'</div>'+field('cwhy','Why (required)')+errTxt('chg')+'<div class="row">'+btn('reqchg','Request the change',true)+btn('closechg','Cancel')+'</div><p class="hint">Takes effect after a second person confirms.</p></div>';
  var rmb=p.state==='owner'?'':pan('Remove access','Settings › People & access',(p.state==='removed'?'<p class="sub">Access removed (simulated).</p>':p.rmReq?'<div class="row"><span class="chip warn"><i></i>Removal waiting for a second person</span><span class="note">'+(S.people.some(function(q){return q.state==='signed'&&q.name!==p.name})?'Asked another signed-in person on their mPOS':'Needs another signed-in person (not '+esc(p.name)+') on their own device')+'</span></div>':(p.open&&p.open.length?'<div class="banner warn" style="display:grid;gap:6px">'+blockedWording(p.name,p.open)+'</div><div class="row"><button class="btn" disabled>Remove access</button></div>':'<p class="sub">Stores &amp; Team reports no open items for '+esc(p.name)+'. Removing access needs a second person on their own device.</p><div class="row"><button class="btn" data-act="reqremove" data-v="'+S.sel+'">Request access removal</button></div>'))+'<p class="hint">Example when Stores &amp; Team reports open items (blocked step):</p><div class="banner warn" style="display:grid;gap:6px">'+blockedWording('Maria Example',['2 client promises','1 appointment','1 task'])+'</div>');
  var det='<div class="pan"><h3>People<small>'+ill('FND-AUTH · #305')+'</small></h3><div style="overflow-x:auto"><table><thead><tr><th>Person</th><th>PIN</th><th>State</th><th></th></tr></thead><tbody>'+rows+'</tbody></table></div>'+(n<2?'<p class="hint">Only you for now. First action: invite a person.</p>':'')+'<div class="row">'+(S.inviteOpen?'':btn('openinv','Invite a person',true))+(p.state==='owner'?'':btn('reset','Send a new link (reset PIN)'))+(S.accessOpen?'':btn('openchg','Change access for: '+esc(p.name)))+'</div></div>'
   +(S.inviteOpen?inv:'')+(S.accessOpen?chg:'')+rmb
   +'<details data-key="mx1"'+(S.open.indexOf('mx1')>=0?' open':'')+'><summary>What '+(p.name==='You'?'you':esc(p.name))+' can do by area (11)</summary><div class="pan" style="margin-top:8px">'+(S.tpl||p.state==='owner'?'':'<p class="hint">Not active: the role templates are a recommendation until you confirm them (Roles &amp; rights).</p>')+AREAS.map(function(a,i){return '<div class="er" style="grid-template-columns:1fr auto"><div>'+areaB(a)+'</div><span class="chip"><i></i>'+mxv(mx[i])+'</span></div>'}).join('')+'</div></details>'
   +'<details data-key="mx2"'+(S.open.indexOf('mx2')>=0?' open':'')+'><summary>What each role can do (role templates)</summary><div class="pan" style="margin-top:8px;overflow-x:auto"><div class="row">'+tplLabel()+'</div>'+(S.dev==='p'?AREAS.map(function(a,i){return '<div class="er" style="grid-template-columns:1fr;gap:4px">'+areaB(a)+''+ROLES.map(function(r){return '<span class="mxr"><span class="note">'+roleLbl(r)+'</span> <span>'+mxv(mxt(r,i))+'</span></span>'}).join('')+'</div>'}).join(''):'<table style="min-width:700px"><thead><tr><th>Area</th>'+ROLES.map(function(r){return '<th>'+roleLbl(r)+'</th>'}).join('')+'</tr></thead><tbody>'+AREAS.map(function(a,i){return '<tr><td>'+areaB(a)+'</td>'+ROLES.map(function(r){return '<td>'+mxv(mxt(r,i))+'</td>'}).join('')+'</tr>'}).join('')+'</tbody></table>')+CMNOTE+'</div></details>'
   +'<details data-key="log"'+(S.open.indexOf('log')>=0?' open':'')+'><summary>Access log ('+S.log.length+')</summary><div class="pan" style="margin-top:8px">'+(S.log.length?S.log.map(function(l,i){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+l.t+'</b><span>'+l.s+' · '+NOW_SHORT+'</span></div>'+((l.k==='chg'||l.k==='rm')?(l.ok?'<span class="chip pos"><i></i>Confirmed by a second person (simulated)</span>':'<span class="row"><span class="chip warn"><i></i>Waiting for confirmation</span>'+pendTxt()+'</span>'):'')+'</div>'}).join(''):empty('The log is empty','Invitations, first sign-ins, resets and access change requests will appear here.'))+'</div></details>'
   +'<details><summary>What an admin cannot do</summary><ul class="sub" style="margin:8px 0 0;padding-left:20px"><li>Read or set a PIN.</li><li>View ORVUM "as" another person in secret: the view is visible and recorded.</li><li>Be a superuser over money or stock: the decision depends on policy, role, agent, module and authority.</li></ul></details>';
  return ws({id:'people',k:'Settings &amp; Access › People &amp; access',ill:ill('FND-AUTH · #305'),title:'People & access',state:'<b>'+n+'</b> '+(n===1?'person':'people')+', waiting for a PIN: <b>'+wait+'</b>. Only the employee knows their PIN.',ov:ov,det:det});
}
function empWho(){var inv=S.people.filter(function(p){return p.state==='invited'||p.state==='signed'}).pop();return inv||{name:'Maria Example',role:'Sales advisor',stores:'a place of yours (example)',state:'example'}}
function emp(){
  var who=empWho(),ph=S.dev==='p';
  var done=S.empDone===who.name;
  var form=done?'<div class="glass panel"><div class="field"><label>Signed in</label><p class="sub"><b>'+esc(who.name)+'</b> · '+esc(who.role)+' · '+esc(who.stores)+'</p><span class="hint">PIN saved. This device signs you out after 2 minutes idle and when the next person signs in.</span></div></div><p class="hint">The mockup keeps no digits. In the product a PIN is stored only as a slow hash and is shown to no one.</p>'
   :'<div class="glass panel"><div class="field"><label for="f-pin">Choose your PIN (exactly 6 digits)</label><input id="f-pin" class="pin" type="password" inputmode="numeric" maxlength="6" autocomplete="off" data-pin aria-describedby="pinh"><span class="hint" id="pinh">This device signs you out after 2 minutes idle and when the next person signs in.</span></div><button class="btn p" data-act="pinsave" id="pinbtn" disabled>Save PIN and sign in</button></div><p class="hint">The link is one-time and valid to 11 Nov 07:00. The mockup keeps no digits; a real PIN is stored only as a slow hash.</p>';
  var inner='<div class="'+(ph?'show s1':'empc s1')+'" style="'+(ph?'padding:8px 16px 28px':'')+'"><div class="hero"><div class="e">Invitation to ORVUM</div><h1 class="h1i" style="margin:10px 0 8px">You are invited to '+esc(S.f.biz||'your business')+'</h1><p>'+esc(who.name)+' · '+esc(who.role)+' · '+esc(who.stores)+(who.state==='example'?' · example, no invitation sent yet':'')+'</p></div>'+form+'</div>';
  return '<div class="fr '+(ph?'p':'d')+'" id="fr">'+top()+'<div style="padding:0 '+(ph?'16':'24')+'px">'+rdyChip('emp')+'</div>'+inner+rdyHTML()+'</div>';
}

/* ---------- 5 discounts & loyalty ---------- */
function sentence(f){
  var who=f.raud?(f.raud==='Everyone'?'<b>all clients</b>':f.raud==='Staff'?'<b>staff</b>':'<b>'+esc(f.raud.replace('level:',''))+' clients</b>'):'<b>…for whom</b>';
  var pct=f.rpct?'<b>'+esc(f.rpct)+'%</b>':'<b>…how much</b>';
  var on=f.ron==='full'?'<b>full-price items</b>':f.ron==='all'?'<b>all items, including marked-down</b>':'<b>…on what</b>';
  var ex=[];(f.rexc||'').split(',').forEach(function(x){x=x.trim();if(x)ex.push(x)});
  var exs=ex.length||f.rgift?', except <b>'+esc(ex.concat(f.rgift?['gift vouchers and services']:[]).join(', '))+'</b>':'';
  var cap=f.rcap?', at most <b>€'+esc(f.rcap)+' per receipt</b>':'';
  var wh=f.rwhere==='all'?'in <b>all boutiques</b>':f.rwhere==='online'?'<b>online</b>':f.rwhere==='both'?'in <b>all boutiques and online</b>':'<b>…where</b>';
  return who+' get '+pct+' on '+on+exs+cap+', '+wh+'. '+(f.rhow?'<b>'+esc(f.rhow)+'.</b>':'<b>…how it is applied</b>.');
}
function ruleBoutique(r){return r.f.rwhere==='all'||r.f.rwhere==='both'}
function compute(items,level){
  var on=S.rules.filter(function(r){return r.status==='on'}),used={},lines=[],total=0;
  items.forEach(function(it){var why='',d=0;
    var nv=S.never.filter(function(n){return n.what.toLowerCase()===it.brand.toLowerCase()})[0];
    if(nv)why='No discount: "'+esc(nv.what)+'" is on the never-discounted list'+(nv.why?' ('+esc(nv.why)+')':'')+'.';
    else{var base=on.filter(function(r){var f=r.f;var aud=(f.raud==='Everyone')||(f.raud==='Staff'&&level==='Staff')||(f.raud==='level:'+level&&level);if(!aud)return false;if(f.ron==='full'&&it.md)return false;var ex=(f.rexc||'').toLowerCase().split(',').map(function(x){return x.trim()});return ex.indexOf(it.brand.toLowerCase())<0});
      var cand=base.filter(ruleBoutique),onl=base.filter(function(r){return !ruleBoutique(r)});
      if(!cand.length&&onl.length)why='No discount: rule'+(onl.length>1?'s ':' ')+onl.map(function(r){return '#'+(S.rules.indexOf(r)+1)}).join(' and ')+(onl.length>1?' are':' is')+' online only.';
      else if(!cand.length)why=it.md?'No discount: the item is already marked down and no rule covers marked-down items.':'No discount: no active rule fits.';
      else if(cand.length>1&&!S.combine)why='Conflict: rules '+cand.map(function(r){return '#'+(S.rules.indexOf(r)+1)}).join(' and ')+' both fit. Choose how they combine. No discount is applied until then.';
      else{var pct=0,names;if(S.combine==='sum'){cand.forEach(function(r){pct+=+r.f.rpct});names=cand}else if(S.combine==='first'||cand.length===1){pct=+cand[0].f.rpct;names=[cand[0]]}else{var b=cand.reduce(function(a,r){return +r.f.rpct>+a.f.rpct?r:a});pct=+b.f.rpct;names=[b]}
        d=Math.round(it.p*pct)/100;var r0=names[0],cap=+r0.f.rcap;
        if(cap){var k=S.rules.indexOf(r0),left=cap-(used[k]||0);if(d>left){d=Math.max(left,0);why='Rule #'+(k+1)+': '+pct+'%, but the '+eur(cap)+' per-receipt limit is reached.'}else why='Rule #'+(k+1)+': '+pct+'% → −'+eur(d);used[k]=(used[k]||0)+d}
        else why='Rule'+(names.length>1?'s ':' ')+names.map(function(r){return '#'+(S.rules.indexOf(r)+1)}).join(' + ')+': '+pct+'% → −'+eur(d)}}
    var fin=it.p-d;total+=fin;lines.push({i:it,d:d,final:fin,why:why})});
  return {lines:lines,total:total};
}
function boutiques(){return S.locs.filter(function(l){return l.type==='Boutique'})}
function bcCfg(code){if(!S.bc[code])S.bc[code]={a:{},b:{}};return S.bc[code]}
function disc(){
  var on=S.rules.filter(function(r){return r.status==='on'}).length,wait=S.rules.length-on,cfg=S.bc;var bcOn=0;Object.keys(cfg).forEach(function(k){['a','b'].forEach(function(r){if(cfg[k][r]&&cfg[k][r].show)bcOn++})});
  var ov='<div class="kp s1">'+kpi('levels','Loyalty levels',S.levels.length,S.levels.length?S.levels.map(function(l){return esc(l.name)}).join(' · '):'No names of your own yet','A rule gives the discount',false)+kpi('rules','Rules active',on,'Waiting for confirmation: '+wait,'Versions are kept',wait>0)+kpi('cost','Below cost',bcOn?'On':'Off',bcOn?'Rows switched on: '+bcOn:(boutiques().length?'Off for every boutique':'No boutique yet'),'Boutique setting',false,true)+kpi('basket','Basket test',S.rules.length?'Ready':'No rules','Explains the price line by line','Computed on this page',false,!S.rules.length)+'</div>';
  var nb=wait?nextBox('waiting for confirmation','Confirm rule #'+(S.rules.findIndex(function(r){return r.status!=='on'})+1),'The rule starts applying at the till after a second person confirms it, not the author.','A second person decides. The author cannot confirm their own rule.',btn('go','Open the rules',true,'rules'))
    :!S.levels.length?nextBox('next step','Add your first loyalty level','You choose the name. A rule sets the discount.','You decide.',btn('go','Add a level',true,'levels'))
    :!S.rules.length?nextBox('next step','Write your first rule','A rule is one sentence: who, what, how much, where.','You decide.',btn('go','New rule',true,'rules'))
    :nextBox('ready','Test your rules on a basket','Pick a client and see every price.','You decide.',btn('go','Test a basket',true,'test'));
  var al=[];if(S.rules.filter(function(r){return r.status==='on'}).length>1&&!S.combine)al.push({c:'d',t:'Two rules can fit the same item',s:'Choose how they combine. Until then fitting items get no discount',dd:'basket'});
  if(!S.never.length)al.push({c:'w',t:'The never-discounted list is empty',s:'Brands under agreement, gift vouchers, services',dd:'rules'});
  al.push({c:'n',t:'Selling below cost: '+(bcOn?'on':'off'),s:'Not a block; each boutique decides; the advisor never sees the cost',dd:'cost'});
  al.push({c:'g',t:'Changes go through a second person',s:'Every version is kept; a receipt remembers the rule version',dd:'rules'});
  ov+='<div class="s2">'+nb+'</div><div class="s3">'+attn(al.slice(0,3))+'</div>';
  var subs=[['levels','Levels'],['rules','Rules'],['limits','Limits and exceptions'],['cost','Below cost'],['test','Test a basket']];
  var tabs='<div class="tabs2" role="tablist">'+subs.map(function(s){return '<button role="tab" data-sub="'+s[0]+'" aria-selected="'+(S.sub===s[0])+'">'+s[1]+'</button>'}).join('')+'</div>';
  return ws({id:'disc',k:'Settings &amp; Access › Discounts &amp; loyalty',ill:ill('#826'),title:'Discounts & loyalty',state:'Your own levels, your own rules, your own exceptions. <b>Nothing is active until you confirm it.</b> Rules active: <b>'+on+'</b>.',ov:ov,det:tabs+discBody()});
}
function discBody(){
  var s=S.sub,c='',f=S.f;
  if(s==='levels'){
    var rows=S.levels.map(function(l,i){return '<div class="er'+(S.just==='lv'+i?' new':'')+'" style="grid-template-columns:1fr auto"><div><b>'+esc(l.name)+'</b><span>'+esc(l.how)+'</span></div><em>The discount is in the rules</em></div>'}).join('');
    c=pan('Loyalty levels','',(S.levels.length?rows:empty('Your business\'s loyalty levels will be here','You choose the names. First action: add your first level.'))+'<div class="grid2">'+field('lvname','Level name')+select('lvhow','How a client gets it',['By spend over a period','By invitation','From the first purchase'])+'</div>'+errTxt('lv')+'<div class="row">'+btn('addlevel','Add a level',true)+'</div>');
  }else if(s==='rules'){
    var opts=[['Everyone','All clients'],['Staff','Staff']].concat(S.levels.map(function(l){return ['level:'+l.name,l.name+' clients']}));
    var rr=S.rules.map(function(r,i){return '<div class="er'+(S.just==='r'+i?' new':'')+'" style="grid-template-columns:1fr;gap:8px"><div class="rt" style="font-size:15px;color:var(--text)"><b>#'+(i+1)+'</b> '+r.text+'</div><div class="row"><span class="chip '+(r.status==='on'?'pos':'warn')+'"><i></i>'+(r.status==='on'?'Active':'Waiting for a second person')+'</span><span class="note">Version 1 · proposed by You · '+NOW_SHORT+(r.status==='on'?' · confirmed by a second person (simulated)':'')+'</span>'+(r.status==='on'?'':pendTxt())+'</div></div>'}).join('');
    var comb='<div class="pan"><h3>When rules meet</h3><p class="note">Your choice is recorded. ORVUM never picks a rule itself.</p>'+['best:The best for the client, one rule per item','sum:Add them up','first:The first in the list'].map(function(x){var p=x.split(':');return '<label class="row" style="gap:8px"><input type="radio" name="cmb" data-comb="'+p[0]+'"'+(S.combine===p[0]?' checked':'')+'> '+p[1]+'</label>'}).join('')+(S.combine?'':'<p class="hint">Not chosen yet: if two rules fit, the till applies neither and shows a conflict.</p>')+'</div>';
    var form=pan('New rule','','<div class="sentence" id="sent" aria-live="polite">'+sentence(f)+'</div><div class="grid2">'+select('raud','For whom',opts)+field('rpct','How much, %','','number')+'</div>'+select('ron','On what',[['full','Full-price items only'],['all','All items, including marked-down']])+'<div class="field"><label for="f-rexc">Except brands and categories (comma-separated)</label><input id="f-rexc" data-bind="rexc" value="'+val('rexc')+'" placeholder="for example: Balenciaga" autocomplete="off"></div>'+check('rgift','Gift vouchers and services')
      +'<div class="grid2">'+field('rcap','Most per receipt, €','','number')+select('rwhere','Where',[['all','All boutiques'],['online','Online'],['both','All boutiques and online']])+'</div>'+select('rhow',f.rwhere==='online'?'How it is applied':'How the till applies it',f.rwhere==='online'?[['The online shop applies it by itself at checkout','By itself at checkout']]:[['The till applies it by itself','By itself, with × to take it off'],['The seller offers it with one tap','Offered: the seller taps it']])+errTxt('rule')+'<div class="row">'+btn('saverule','Propose the rule',true)+'</div><p class="hint">An admin proposes, a second person confirms. Every version is kept; a receipt remembers the rule version it was sold with.</p>');
    c=pan('Discount rules','',S.rules.length?rr:empty('Rules written as sentences will be here','Until there is a rule, the till gives no discount. Write the first one below.'))+comb+form;
  }else if(s==='limits'){
    var nv=S.never.map(function(n){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+esc(n.what)+'</b><span>'+esc(n.why||'no reason given')+'</span></div><span class="chip"><i></i>Never discounted</span></div>'}).join('');
    c=pan('Never discounted','',(S.never.length?nv:empty('The list is empty','Brands under agreement, gift vouchers, services: no rule and no seller may discount them.'))+'<div class="grid2">'+field('nwhat','Brand, category or item')+field('nwhy','Reason (for example, a brand agreement)')+'</div>'+errTxt('nv')+'<div class="row">'+btn('addnever','Add to the list',true)+'</div>')
     +pan('Seller limits','','<p class="sub">How much a person may give by hand beyond the rules. Above the limit: approval on the manager\'s phone. Empty = no discounts by hand.</p><div class="grid2">'+field('limassoc','Sales advisor, up to %','','number')+field('limmgr','Store manager, up to %','','number')+'</div>'+errTxt('lim')+'<div class="row">'+btn('savelim','Propose the limits')+'</div>'+(S.limits.saved?'<div class="er" style="grid-template-columns:1fr;gap:8px"><div class="row"><span class="chip '+(S.limits.status==='on'?'pos':'warn')+'"><i></i>'+(S.limits.status==='on'?'Active':'Waiting for a second person')+'</span><span class="note">Sales advisor '+esc(S.limits.assoc||'0')+'% · store manager '+esc(S.limits.mgr||'0')+'%'+(S.limits.status==='on'?' · confirmed by a second person (simulated)':'')+'</span>'+(S.limits.status==='on'?'':pendTxt())+'</div></div>':''));
  }else if(s==='cost'){
    var bl=boutiques();var cfg=S.bcSel&&S.bc[S.bcSel]?S.bc[S.bcSel]:null;
    var rd=[['a','Price below cost without a discount','Rare: more often a price error. The sale is not blocked.'],['b','Below cost because of a discount (for example, after the season)','Normal in a sale. No confirmation by default.']];
    var tg=function(r,k,l){return '<label class="row" style="gap:10px"><input type="checkbox" role="switch" data-bc="'+r+':'+k+'"'+(cfg[r][k]?' checked':'')+'> '+l+'</label>'};
    var tg=function(r,k,l){return '<label class="row" style="gap:10px"><input type="checkbox" role="switch" data-bc="'+r+':'+k+'"'+(cfg&&cfg[r][k]?' checked':'')+(cfg?'':' disabled')+'> '+l+'</label>'};
    var rowsH=rd.map(function(d){return '<div class="er" style="grid-template-columns:1fr;gap:8px"><div><b>'+d[1]+'</b><span>'+d[2]+'</span></div>'+tg(d[0],'show','Show a note at the till')+tg(d[0],'btn','Require a "Confirmed" button')+tg(d[0],'who','Require who confirmed')+'</div>'}).join('');
    var pv=function(c,t){var one=function(r,name){if(!c[r].show)return '<div class="note">'+name+': the till shows nothing.</div>';return '<div class="banner" style="display:grid;gap:6px"><b>'+name+'</b><span>Price is below cost. The sale is not blocked.</span>'+(c[r].btn?'<span class="chip"><i></i>"Confirmed" button</span>':'')+(c[r].who?'<span class="note">Field: who confirmed (name)</span>':'')+'</div>'};return pan(t,'',one('a','Without a discount')+one('b','Because of a discount'))};
    var off={a:{},b:{}},onn={a:{show:1,btn:1,who:1},b:{show:1,btn:1,who:1}};
    var picker=bl.length?'<div class="field"><label for="f-bcsel">Boutique</label><select id="f-bcsel" data-bcsel><option value=""'+(S.bcSel?'':' selected')+'>Choose</option>'+bl.map(function(l){return '<option value="'+esc(l.code)+'"'+(S.bcSel===l.code?' selected':'')+'>'+esc(l.name)+'</option>'}).join('')+'</select></div>':empty('No boutique yet','Add a boutique in First steps, then choose it here. Each boutique decides for itself.')+'<div class="row">'+btn('go','Add a place',true,'places')+'</div>';
    c=pan('Selling below cost','','<p class="sub">This is not a block: no PIN, no approval from a phone. Each boutique decides. For a new boutique everything is off.</p>'+picker+(bl.length?(cfg?rowsH:'<p class="hint">Choose a boutique to see and change its settings.</p>'):'')+'<p class="hint">The cost is never shown to the sales advisor. The confirmation log is available to the named manager.</p>')
     +'<div style="display:grid;gap:12px">'+(cfg?pv(cfg,'What the advisor sees now'):'')+pv(off,'Example: everything off (default)')+pv(onn,'Example: everything on')+'</div>';
  }else{
    var lv=[['','No level'],['Staff','Staff']].concat(S.levels.map(function(l){return [l.name,l.name]}));
    var items=[{n:'Balenciaga · Logo socks · BA-MACC-WHI-065',brand:'Balenciaga',p:150,md:false},{n:'Zimmermann · Silk shirt · ZM-WSHT-IVO-064 (list €790, marked down 40%)',brand:'Zimmermann',p:474,md:true},{n:'Zimmermann · Pleated skirt · ZM-WTRS-NAV-013',brand:'Zimmermann',p:690,md:false}];
    var res=compute(items,S.testLevel),vat=vatP()?res.total*vatP()/(100+vatP()):0;
    c=pan('Test a basket','','<p class="sub">Choose a client: the till shows the price and the reason on every line. Items are invented; The Zimmermann silk shirt is already marked down. Prices include VAT.</p><div class="field" style="max-width:320px"><label for="tl">Client</label><select id="tl" data-testlevel>'+lv.map(function(o){return '<option value="'+esc(o[0])+'"'+(S.testLevel===o[0]?' selected':'')+'>'+esc(o[1])+'</option>'}).join('')+'</select></div>'
      +res.lines.map(function(x){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+x.i.n+'</b><span>'+x.why+'</span></div><div class="price">'+eur(x.final)+(x.d?'<br><span class="note">'+eur(x.i.p)+' − '+eur(x.d)+'</span>':'')+'</div></div>'}).join('')
      +'<div class="er" style="grid-template-columns:1fr auto"><b>Total</b><div class="price" style="font-size:22px">'+eur(res.total)+'</div></div><div class="er" style="grid-template-columns:1fr auto"><div><b>of which VAT'+(vatP()?' '+vatP()+'%':'')+'</b><span>'+vatTxt()+'</span></div><div class="price">'+(vatP()?eur(vat):'not set')+'</div></div><p class="hint">This page computes the result from the rules you entered: it checks wording, it is not the till. Rules waiting for confirmation are not applied.</p>');
  }
  return c;
}

/* ---------- translation example (RU) ---------- */
function ruFrame(){
  var h=S.dev==='p'?RU.p:RU.d;
  return '<div class="fr '+(S.dev==='p'?'p':'d')+'" id="fr" style="pointer-events:none"><div style="padding:8px 24px 0;position:relative;z-index:2"><span class="ill">translation example · Russian · not the main mockup</span></div>'+h+'</div>';
}

/* ===== v3.1 night task: all remaining screens of the module (dark Cinema) ===== */
var OFFV1='<span class="ill">outside v1 · after launch</span>';
var RCILL='<span class="ill">v1 if no delay to v1 (owner, 10 Nov)</span> <span class="ill">owner-approved guardrails 10 Nov</span>';
var NOTK='';
S.sub2={cm:'plans',nt:'classes',rc:'rules',rl:'matrix',ig:'sources',ag:'agents',ct:'list',dv:'clients'};
S.cm={drafts:[],sim:null};S.xf={val:'',ver:0,log:[]};S.t2={};S.tr={log:[],ret:{val:'',ver:0},rb:{val:'',ver:0},hold:{val:'',ver:0},sale:{from:'',to:'',ver:0},wa:{text:'',ver:0,ok:false,okver:0}};S.nc={};S.rc={wall:false,aw:{},badges:[],mod:{}};S.grants=[];S.ag={};S.pol=[];S.pf={chg:[]};S.cts=[];S.cls=[];
function sub2(id,items){return '<div class="tabs2" role="tablist">'+items.map(function(i){return '<button role="tab" data-sub2="'+id+':'+i[0]+'" aria-selected="'+(S.sub2[id]===i[0])+'">'+i[1]+'</button>'}).join('')+'</div>'}
function scr(o){
  if(!S.lv[o.id])S.lv[o.id]='ov';
  var ov='<div class="kp s1">'+o.kpis.map(function(k){return kpi(k[0],k[1],k[2],k[3],k[4],k[5],k[6])}).join('')+'</div><div class="s2">'+o.next+'</div><div class="s3">'+attn(o.attn)+'</div>';
  return ws({id:o.id,k:o.k,ill:o.ill,title:o.title,state:o.state,ov:ov,det:o.det});
}
function chk3(a,id,l,on){return '<label class="row" style="gap:10px"><input type="checkbox" role="switch" data-t3="'+a+':'+id+'"'+(on?' checked':'')+'> '+l+'</label>'}
var NEWDD={
 cm_active:{title:'Active commission plan',src:[['Settings · Commission Plans','policy version history, read-only','available']],calc:'<b>active plan</b> = the approved version whose start date has passed.<br>OFF means nothing accrues. Commission states: provisional → accrued → approved → adjusted → paid / reconciled. Accrual is not payroll.'},
 cm_draft:{title:'Plan drafts',calc:'A draft has no effect. Submitting asks a second person to approve it; the start date is always in the future, so history is never silently rewritten.'},
 cm_sim:{title:'Commission Simulator (proposal)',src:[['W44 net sales per advisor','synthetic · excl. VAT · as of Mon 9 Nov 07:00','illustration']],calc:'Runs a draft on last week\'s synthetic data. Shows what it would have cost. Pays and changes nothing. Needs overlap review and owner acceptance before any build.'},
 cm_rules:{title:'Controls that always apply',calc:'No double attribution · allocations reconcile · a return adjusts commission exactly once · a rate change never rewrites history · provisional gross-profit commission is never called final.'},
 nt_cfg:{title:'Classes configured',calc:'<b>configured</b> = classes with a recipient group and a channel chosen. Nothing is active until you confirm it (C-05).'},
 nt_crit:{title:'Mandatory security notices',calc:'Security and permission notices cannot be switched off. They always reach the affected person and the owner.'},
 nt_quiet:{title:'Quiet hours',calc:'Non-critical notices wait until quiet hours end. Shift-aware timing uses each person\'s rota.'},
 nt_life:{title:'Lifecycle',calc:'Created, delivered, seen, acknowledged, decided, action started, resolved, expired and delivery failed are separate facts. An unread notice is never proof of negligence.'},
 rc_wall:{title:'Public recognition wall',calc:'Off by default (D30). Switching it on is the owner\'s decision. Badges and posts are visible inside the company only, by store and role.'},
 rc_badges:{title:'Badges',calc:'A badge is given only for a positive, confirmed event. There is no negative badge and no public penalty. A badge is not commission and not pay.'},
 rc_mod:{title:'Feed moderation',calc:'A manager or the owner can hide a post. Every hide is kept in history. ORVUM warns before posting and hides client names, phones, e-mails and cost prices.'},
 rl_roles:{title:'Role templates',calc:'See = reads. Do = prepares or executes inside the role. Approve = decides. Admin by title has no money or stock authority; rights are granted per scope.'},
 rl_grants:{title:'Scoped grants',calc:'A grant names a person, an area, a level, a store scope and an end date, and needs a second person\'s confirmation.'},
 st_places:{title:'Places',calc:'<b>places</b> = boutiques + warehouses + online shops created in this workspace.'},
 ig_sources:{title:'Data sources',calc:'Connect is the mapping and trust engine. An API connector, a structured file, a scheduled export, an extracted document and guided setup are all valid ways in; each is judged by source, completeness, freshness and identity.'},
 ig_rows:{title:'Rows needing a person',calc:'Every row is understood, held back or waiting for a person. Nothing is accepted silently and a missing value is never turned into zero.'},
 ag_agents:{title:'Agents',calc:'An agent prepares; people approve. L1 means prepare only. Higher levels are defined by policy and are not available in this mockup.'},
 ag_pol:{title:'Company policies',calc:'A policy is a versioned rule approved by a named person. The strictest of company policy, role, agent definition, module and domain authority wins.'},
 pc_price:{title:'Retail price',src:[['Product master','price evidence and history','illustration'],['Rounding rule','Settings › Prices: not set yet; when set, it applies when a price is created. The till never rounds','not set']],calc:'<b>retail</b> = price incl. {{VATTXT}}.<br>Net = retail ÷ (1 + the VAT rate).'},
 pc_cost:{title:'Cost and margin',src:[['Supplier cost','owner and finance only; never shown to the sales advisor','illustration']],calc:'<b>margin</b> = (net retail − cost) / net retail, shown in %.'},
 pc_stock:{title:'Stock',src:[['Stock ledger','HOLD #100: no entries accepted yet','not connected']],calc:'No stock figure is shown until the ledger accepts entries. "Not connected" is not zero.'},
 ct_main:{title:'Contracts',calc:'A model quotes the exact words and proposes a term. A named person confirms it. Silence is never acceptance. Notices are drafts only; ORVUM never sends one.'},
 dv_main:{title:'Developer platform',calc:'External clients get narrow, read-only or draft rights. No external model becomes the authority for price, stock, client, order, payment or approval.'}
};
var DDDEF={cm:'cm_active',nt:'nt_cfg',rc:'rc_wall',rl:'rl_roles',st:'st_places',ig:'ig_sources',ag:'ag_agents',pc:'pc_price',ct:'ct_main',dv:'dv_main'};

/* ---- Commission plans ---- */
var TODAY_ISO='2026-11-09';
function fmtD(iso){if(!iso)return '—';var d=new Date(iso+'T00:00:00');return d.toLocaleDateString('en-GB',{weekday:'short',day:'numeric',month:'short',year:'numeric'}).replace(',','')}
var CMT=['OFF / no commission','Individual sales commission','Store / team shared pool','Hybrid: individual + shared pool','Shared-sale split by line','Progressive tiers','Gross-profit based','Target bonus overlay','Brand / category overlay'];
var ADV=[{n:'Advisor A',s:4200,h:30},{n:'Advisor B',s:6800,h:40},{n:'Advisor C',s:2350,h:24}];
function simulate(d){
  var t=d.type,rate=+d.rate||0,rows=[],why='';
  var tot=ADV.reduce(function(a,x){return a+x.s},0),hrs=ADV.reduce(function(a,x){return a+x.h},0);
  if(/^Gross profit/.test(d.basis||'')||t===CMT[6])why='Gross-profit commission is not built in this mockup: it needs an authoritative cost basis and the stock ledger is on HOLD (#100). It is not calculated from sales instead.';
  else if(t===CMT[0]){rows=ADV.map(function(x){return [x.n,x.s,0]})}
  else if(t===CMT[1])rows=ADV.map(function(x){return [x.n,x.s,x.s*rate/100]});
  else if(t===CMT[2])rows=ADV.map(function(x){return [x.n,x.s,tot*rate/100*x.h/hrs]});
  else if(t===CMT[3])rows=ADV.map(function(x){return [x.n,x.s,x.s*rate/200+tot*rate/200*x.h/hrs]});
  else if(t===CMT[5]){var T=+d.t1||0,r2=+d.r2||0;rows=ADV.map(function(x){return [x.n,x.s,Math.min(x.s,T)*rate/100+Math.max(x.s-T,0)*r2/100]})}
  else if(t===CMT[7]){var tg=+d.t1||0,bo=+d.r2||0;rows=ADV.map(function(x){return [x.n,x.s,x.s*rate/100+(x.s>=tg?bo:0)]})}
  else if(t===CMT[4])why='Cannot simulate here: a split needs line-level shared-sale data from Sale (#826, not admitted).';
  else why='Cannot simulate in this mockup: brand and category sales are not in the synthetic data.';
  return {rows:rows,why:why,total:rows.reduce(function(a,r){return a+r[2]},0),sales:tot};
}
function commission(){
  var dr=S.cm.drafts,act=dr.filter(function(x){return x.st==='active'})[0],appr=dr.filter(function(x){return x.st==='appr'})[0],wait=dr.filter(function(x){return x.st==='wait'}).length;
  var f=S.f,nsim=dr.filter(function(x){return x.simmed}).length;
  var next=wait?nextBox('waiting for approval','Approve plan v'+(dr.findIndex(function(x){return x.st==='wait'})+1),'The plan applies from its start date once a second person approves it. History is never rewritten.','A second person decides. The author cannot approve their own plan.',btn('go','Open the plans',true,'cmplans'))
    :dr.length&&!nsim?nextBox('next step','Simulate your draft first','See last week\'s cost. Nothing is paid.','You decide.',btn('go','Open the simulator',true,'cmsim'))
    :dr.length?nextBox('next step','Submit your draft for approval','A second person approves it.','You decide.',btn('go','Open the plans',true,'cmplans'))
    :nextBox('next step','Commission is OFF. Choose a plan type','Nothing accrues until a plan is approved.','You decide.',btn('go','New plan',true,'cmplans'));
  var al=[{c:'g',t:'Returns adjust commission exactly once',s:'A rate change never rewrites history',dd:'cm_rules'},{c:'n',t:'Accrual is not payroll',s:'Payroll is a separate step with its own approval',dd:'cm_rules'},{c:'w',t:'Provisional gross-profit commission is never called final',s:'Needs an authoritative cost basis (stock ledger #100 on HOLD)',dd:'cm_rules'}];
  var det=sub2('cm',[['plans','Plans'],['sim','Simulator (proposal)'],['hist','History']]);var s=S.sub2.cm;
  if(s==='plans'){
    var rows=dr.map(function(x,i){return '<div class="er" style="grid-template-columns:1fr;gap:8px"><div><b>v'+(i+1)+' · '+esc(x.type)+'</b><span>Scope: '+esc(x.scope||'all stores')+' · basis: '+esc(x.basis)+' · rate '+esc(x.rate||'—')+'% · starts '+fmtD(x.from)+' · returns: reversed exactly once</span></div><div class="row"><span class="chip '+(x.st==='active'||x.st==='appr'?'pos':x.st==='wait'?'warn':'')+'"><i></i>'+(x.st==='active'?'Active from '+fmtD(x.from):x.st==='appr'?'Approved · starts '+fmtD(x.from):x.st==='wait'?'Waiting for a second person':'Draft')+'</span>'+(x.st==='draft'?'<button class="btn s" data-act="cmsubmit" data-v="'+i+'">Submit for approval</button>':'')+(x.st==='wait'?pendTxt():'')+'</div></div>'}).join('');
    var tiers=f.cmtype===CMT[5]||f.cmtype===CMT[7];
    det+=pan('Commission plans','',errTxt('cmap')+(dr.length?rows:empty('No plan yet. Commission is OFF','First action: choose a plan type below. Nothing is active until you confirm it.'))
     +'<div class="pan"><h3>New plan draft</h3>'+select('cmtype','Plan type',CMT)+'<div class="grid2">'+'<div class="field"><label for="f-cmrate">Rate, %</label><input id="f-cmrate" data-bind="cmrate" type="number" min="0" max="100" step="0.1" value="'+val('cmrate')+'"></div>'+select('cmbasis','Commission basis',['Eligible net sales excl. VAT','Gross profit (needs authoritative cost)'])+'</div>'+(tiers?'<div class="grid2">'+field('cmt1',f.cmtype===CMT[5]?'First tier up to, € per week':'Target, € per week','','number')+field('cmr2',f.cmtype===CMT[5]?'Rate above the tier, %':'Bonus, €','','number')+'</div>':'')
     +'<div class="grid2">'+select('cmscope','Scope',['All stores'].concat(boutiques().map(function(l){return l.name})),'Choose')+'<div class="field"><label for="f-cmfrom">Valid from (a future date)</label><input id="f-cmfrom" data-bind="cmfrom" type="date" min="2026-11-10" value="'+val('cmfrom')+'"></div>'+'</div>'+select('cmdisc','Discounts, promotions, loyalty and refunds',['Net of discounts; refunds reverse exactly once','Gross of discounts; refunds reverse exactly once'])+errTxt('cm')+'<div class="row">'+btn('cmsave','Save draft',true)+'</div><p class="hint">One versioned policy engine with composable components: no parallel commission ledgers. Staff see their own statements and explanations. '+vatTxt()+'; basis is excl. VAT.</p></div>');
  }else if(s==='sim'){
    var opts=dr.map(function(x,i){return ['d'+i,'v'+(i+1)+' · '+x.type]});
    if(!S.f.cmsimsel)S.f.cmsimsel='d0';
    var r=S.cm.sim;
    det+=pan('Commission Simulator','proposal · needs overlap review',
      '<p class="sub">Choose a draft and run it on last week (W44, synthetic net sales excl. VAT, as of Mon 9 Nov 2026, 07:00). Nothing is paid and nothing changes. The three advisors and their sales are an invented sample, not your data.</p>'+(dr.length?select('cmsimsel','Draft',opts)+'<div class="row">'+btn('cmrun','Run simulation',true)+'</div>':empty('Nothing to simulate','Save a plan draft first.'))
      +(r?(r.why?'<div class="banner warn"><b>'+esc(r.why)+'</b></div>':'<div style="overflow-x:auto"><table><thead><tr><th>Advisor</th><th class="r">Net sales W44</th><th class="r">Commission</th><th class="r">Share of sales</th></tr></thead><tbody>'+r.rows.map(function(x){return '<tr><td>'+x[0]+'</td><td>'+eur(x[1])+'</td><td>'+eur(x[2])+'</td><td>'+(x[1]?(x[2]/x[1]*100).toFixed(1)+'%':'—')+'</td></tr>'}).join('')+'<tr><td><b>Total</b></td><td><b>'+eur(r.sales)+'</b></td><td><b>'+eur(r.total)+'</b></td><td><b>'+(r.sales?(r.total/r.sales*100).toFixed(1)+'%':'—')+'</b></td></tr></tbody></table></div><p class="hint">Before: OFF, €0.00. Provisional until sales are final; accrual is not payroll.</p>'):''));
  }else{
    det+=pan('Policy history','',empty('No versions yet','Every plan version, its start date, approver and reason will be kept here.')+'<p class="hint">States of commission: provisional → accrued → approved → adjusted → paid / reconciled.</p>');
  }
  return scr({id:'cm',k:'Settings &amp; Access › Commission plans',ill:ill('#754 · SA-OS §F'),title:'Commission plans',state:'Active plan: <b>'+(act?esc(act.type):'OFF')+'</b>.'+(appr?' Approved, starts <b>'+fmtD(appr.from)+'</b>: '+esc(appr.type)+'.':' Nothing accrues unless a plan is approved.'),
    kpis:[['cm_active','Active plan',act?'On':'OFF',act?'From '+fmtD(act.from):appr?'Approved, starts '+fmtD(appr.from):'Nothing accrues','Settings · policy',false,!act],['cm_draft','Drafts',dr.length,'Waiting for approval: '+wait,'Versions kept',wait>0],['cm_sim','Simulations run',nsim,'On W44, synthetic','Proposal',false],['cm_rules','Controls','5','No double attribution','Always on',false]],next:next,attn:al,det:det});
}

/* ---- Notifications & Policies ---- */
var NC=[['Mandatory security and permission notices',true],['Payment, POS and reconciliation exceptions'],['Client appointments, responses and promises'],['Delivery Match / new-arrival opportunities'],['Manager instructions and acknowledgements'],['Tasks and deadlines'],['Commission and performance information'],['Training and help updates']];
function lcl(x){x=x.toLowerCase().replace('_',' ');return x.charAt(0).toUpperCase()+x.slice(1)}
var NLC=['GENERATED','DELIVERED','SEEN','ACKNOWLEDGED','DECIDED','ACTION_STARTED','RESOLVED','EXPIRED','DELIVERY_FAILED'];
function notif(){
  var cfg=0;NC.forEach(function(c,i){var x=S.nc[i]||{};if(!c[1]&&x.rec&&x.ch)cfg++});var NCN=NC.filter(function(c){return !c[1]}).length;var q=S.f.qstart&&S.f.qend;
  var next=cfg<2?nextBox('next step','Set who gets the first class','Start with payment exceptions.','You decide.',btn('go','Open the classes',true,'ntclasses')):!q?nextBox('next step','Set quiet hours','Only critical notices skip quiet hours.','You decide.',btn('go','Open quiet hours',true,'ntquiet')):nextBox('ready','Review the escalation rules','Escalation starts only after system causes are ruled out.','You decide.',btn('go','Open the lifecycle',true,'ntlife'));
  var al=[{c:'g',t:'Security and permission notices cannot be switched off',s:'They always reach the affected person and the owner',dd:'nt_crit'},{c:'n',t:'Unread is not negligence',s:'Delivery, seen and acknowledged are separate facts',dd:'nt_life'},{c:'w',t:'No customer details in push previews',s:'Previews show the class and the store only',dd:'nt_crit'}];
  var det=sub2('nt',[['classes','Classes'],['quiet','Quiet hours'],['life','Lifecycle']]),s=S.sub2.nt;
  if(s==='classes'){
    det+=pan('Notification classes','Settings › Notifications & Policies',NC.map(function(c,i){var x=S.nc[i]||{};var rec=c[1]?(x.ver?'<div class="row"><span class="chip pos"><i></i>Confirmed · version '+x.ver+' · '+NOW_SHORT+'</span></div>':'<div class="row"><span class="chip info"><i></i>ORVUM recommendation</span><span class="note">Affected person and owner · Push. Reason: security and permission notices must reach the person concerned and the owner. Applies only after you confirm.</span><button class="btn s" data-act="ncrec" data-v="'+i+'">Confirm the recommendation</button></div>'):'';return '<div class="er" style="grid-template-columns:1fr;gap:8px"><div><b>'+c[0]+'</b>'+(c[1]?'<span><span class="chip pos"><i></i>Always on · cannot be turned off, redirected or grouped</span></span>':'')+'</div>'+rec+(c[1]?'<p class="note">Fixed by the rule: it cannot be turned off, redirected or grouped with other notices.</p>':'<div class="grid2">'+'<div class="field"><label for="nr'+i+'">Recipients</label><select id="nr'+i+'" data-nc="'+i+':rec"><option value="">Choose</option>'+['Owner','Store manager','Sales advisor','Finance','Buyer'].concat(c[1]?['Affected person and owner']:[]).map(function(o){return '<option'+(x.rec===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select></div>'+'<div class="field"><label for="nh'+i+'">Channel</label><select id="nh'+i+'" data-nc="'+i+':ch"><option value="">Choose</option>'+['In app','Push','E-mail'].map(function(o){return '<option'+(x.ch===o?' selected':'')+'>'+o+'</option>'}).join('')+'</select></div></div>')+'</div>'}).join('')+'<p class="hint">Also configurable per class: severity, priority, scope, aggregation, retention and escalation. Staff change their own channels in My Settings › Notifications, never the mandatory class. Deduplicated; stale non-critical notices are suppressed.</p>');
  }else if(s==='quiet'){
    det+=pan('Quiet hours and timing','','<div class="grid2">'+field('qstart','Quiet from (local time)','e.g. 22:00')+field('qend','Quiet until (local time)','e.g. 07:00')+'</div>'+check('qshift','Shift-aware timing: use each person\'s rota')+'<p class="hint">Critical security notices ignore quiet hours. Demo time: Mon 9 Nov 2026, 07:00 Cyprus.</p>');
  }else{
    det+=pan('Lifecycle facts','',NLC.map(function(x,i){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+lcl(x)+'</b><span>'+['A notice was created.','It reached a device or inbox.','The person opened it.','The person confirmed they read it.','The person made the decision it asked for.','Work on the action began.','The matter is finished.','It became stale before anyone acted.','Delivery failed: the cause is a system fact, not the person.'][i]+'</span></div><span class="chip"><i></i>'+(i+1)+'</span></div>'}).join('')+'<p class="hint">These stay distinct. ORVUM escalates repeated, current, material non-response only after delivery, permission, staleness and system causes are ruled out.</p>');
  }
  return scr({id:'nt',k:'Settings &amp; Access › Notifications &amp; policies',ill:ill('#726'),title:'Notifications & policies',state:'<b>'+cfg+' of '+NCN+'</b> classes configured. Security notices are always on.',
    kpis:[['nt_cfg','Classes configured',cfg+'<span style="font-size:20px;color:var(--text2)"> of '+NCN+'</span>','Chosen by you','Nothing active yet',false],['nt_crit','Mandatory classes','1','Cannot be disabled','Security & permission',false],['nt_quiet','Quiet hours',q?esc(S.f.qstart)+'–'+esc(S.f.qend):'Not set',q?'Local time':'Choose start and end','Timing',false,!q],['nt_life','Lifecycle states','9','Kept distinct','Delivery ≠ seen ≠ decided',false]],next:next,attn:al,det:det});
}

/* ---- Recognition ---- */
var BEV=['Course completed','Client promise kept','Verified clienteling result','Helped a colleague (confirmed by the colleague)'];
function recog(){
  var rc=S.rc,aw=Object.keys(rc.aw).filter(function(k){return rc.aw[k]}).length;
  var next=!aw?nextBox('next step','Choose who may give badges','Nothing is active until you confirm it.','You decide.',btn('go','Open the rules',true,'rcrules')):!rc.badges.length?nextBox('next step','Define your first badge','A badge needs a positive, confirmed event.','You decide.',btn('go','Open badges',true,'rcbadges')):nextBox('ready','Decide on the public wall','Visible inside the company only. Off by default.','You decide.',btn('go','Open the rules',true,'rcrules'));
  var al=[{c:'g',t:'A badge is never commission or pay',s:'Money goes only through Commission Plans, with approval',dd:'rc_badges'},{c:'w',t:'No client data in posts',s:'ORVUM warns before posting and hides names, phones, e-mails and cost prices',dd:'rc_mod'},{c:'n',t:'No public penalties',s:'Badges only for positive, confirmed events',dd:'rc_badges'}];
  var det=sub2('rc',[['rules','Rules'],['badges','Badges'],['mod','Academy feed moderation']]),s=S.sub2.rc;
  if(s==='rules'){
    det+=pan('Owner-approved guardrails · 10 Nov','P-15, approved by the owner','<ol class="sub" style="margin:0;padding-left:20px;display:grid;gap:4px"><li>The feed is inside the company only (tenant), visible by store and role.</li><li>No client names, phones, e-mails or cost prices in posts: ORVUM warns before posting and hides them.</li><li>A manager or the owner can hide a post; every hide is kept in history.</li><li>Badges only for a positive, confirmed event; never "worst seller"; no public penalties.</li><li>A badge is not commission and not pay; money only through Commission Plans with approval.</li><li>Who may give badges and the public wall are the owner\'s settings; the wall is OFF by default (D30).</li><li>An unread post or notice is never proof of negligence (#726).</li></ol>')+pan('Recognition rules','Settings › Sales & Staff › Recognition',chk3('wall','wall','Show the public recognition wall (inside the company)',rc.wall)+'<p class="hint">Off by default (D30). Visible by store and role; never outside the company.</p>'
      +'<div class="field"><label>Who may give badges</label>'+['Owner','Store manager','Admin with a scoped right'].map(function(r){return chk3('aw',r,r,rc.aw[r])}).join('')+'</div><p class="hint">Nothing is active until you confirm it: choose who may award.</p>');
  }else if(s==='badges'){
    var rows=rc.badges.map(function(b){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+esc(b.n)+'</b><span>Given for: '+esc(b.e)+'</span></div><span class="chip pos"><i></i>Defined</span></div>'}).join('');
    det+=pan('Badges','',(rc.badges.length?rows:empty('No badges yet','Define the first badge: a name and the confirmed event it recognises.'))+'<div class="grid2">'+field('bname','Badge name')+select('bev','Given for (confirmed positive events only)',BEV)+'</div>'+errTxt('rc')+'<div class="row">'+btn('addbadge','Add badge',true)+'</div><p class="hint">A badge is not commission and not pay. A money award would go only through Commission Plans with approval.</p>');
  }else{
    det+=pan('Academy feed','Academy = learning + community + recognition',empty('The feed has no posts yet','Staff will post, comment, react and ask "how do you sell X?" inside the company. Training, quizzes and help search live beside it.')
      +'<div class="field"><label>Moderators (can hide a post; every hide is kept in history)</label>'+['Owner','Store manager'].map(function(r){return chk3('mod',r,r,rc.mod[r])}).join('')+'</div>'+'<div class="banner"><b>Rule, always on:</b> no client names, phones, e-mails or cost prices in posts. ORVUM warns before posting and hides such data.</div><p class="hint">The feed shows only inside the company, by store and role.</p>');
  }
  return scr({id:'rc',k:'Settings &amp; Access › Recognition',ill:RCILL,title:'Recognition',state:'Public wall: <b>'+(rc.wall?'ON':'OFF')+'</b>. Badges only for positive, confirmed events.',
    kpis:[['rc_wall','Public wall',rc.wall?'On':'Off','Default is off','Inside the company only',false,!rc.wall],['rc_badges','Badges defined',rc.badges.length,'Positive, confirmed events only','Not commission, not pay',false],['rc_badges','Who may award',aw,aw?'Chosen by the owner':'Not chosen yet','Owner decision',false,!aw],['rc_mod','Posts hidden','No posts yet','Moderated by manager or owner','History kept',false,true]],next:next,attn:al,det:det});
}

/* ---- Roles & rights ---- */
function lvl(t){return /^Approves|Switches/.test(t)?'Approve':/^Executes|^Prepares|^Own/.test(t)?'Do':/^Sees|^Asks|^Margin/.test(t)?'See':'—'}
function roles(){
  var g=S.grants,wait=g.filter(function(x){return !x.ok}).length;
  var next=nextBox('next step',g.length?'Confirm the scoped grant':'Grant a scoped right only when needed','Admin by title has no rights.','Owner decides.',btn('go',g.length?'Open grants':'New grant',true,'rlgrants'));
  var al=[{c:'g',t:'An admin is not a money or stock superuser',s:'Rights are granted per scope, never by title',dd:'rl_roles'},{c:'n',t:'Strictest rule wins',s:'Company policy ∩ role ∩ agent definition ∩ module ∩ domain authority',dd:'rl_roles'},{c:'w',t:'Nobody can view ORVUM "as" another person in secret',s:'The view is visible and recorded',dd:'rl_grants'}];
  var det=sub2('rl',[['matrix','Role matrix'],['grants','Scoped grants']]),s=S.sub2.rl;
  if(s==='matrix'){
    det+=pan('What each role may do','See · Do · Approve','<div class="row">'+tplLabel()+'</div>'+(S.dev==='p'?AREAS.map(function(a,i){return '<div class="er" style="grid-template-columns:1fr;gap:4px">'+areaB(a)+''+ROLES.map(function(r){var l=lvl(mxt(r,i));return '<span class="mxr"><span class="note">'+roleLbl(r)+'</span><span class="chip '+(l==='Approve'?'warn':l==='Do'?'info':'')+'"><i></i>'+l+'</span></span>'}).join('')+'</div>'}).join(''):'<div style="overflow-x:auto"><table style="min-width:760px"><thead><tr><th>Area</th>'+ROLES.map(function(r){return '<th>'+roleLbl(r)+'</th>'}).join('')+'</tr></thead><tbody>'+AREAS.map(function(a,i){return '<tr><td>'+areaB(a)+'</td>'+ROLES.map(function(r){var l=lvl(mxt(r,i));return '<td><span class="chip '+(l==='Approve'?'warn':l==='Do'?'info':'')+'"><i></i>'+l+'</span></td>'}).join('')+'</tr>'}).join('')+'</tbody></table></div>')+CMNOTE+'<p class="hint">Roles are starting templates, not a permission layer: rights come from grants, and every grant is confirmed by a second person on their own device. See = reads. Do = prepares or executes inside the role. Approve = decides; approval is not execution. Role templates are a starting point; the owner changes them.</p>');
  }else{
    det+=pan('Scoped grants','',(g.length?g.map(function(x,i){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+esc(x.who)+' · '+esc(x.area)+' · '+esc(x.lv)+'</b><span>Scope: '+esc(x.scope)+' · until '+esc(x.until)+' · why: '+esc(x.why)+'</span></div>'+(x.ok?'<span class="chip pos"><i></i>Confirmed by a second person (simulated)</span>':'<span class="row"><span class="chip warn"><i></i>Waiting for a second person</span>'+pendTxt()+'</span>')+'</div>'}).join(''):empty('No scoped grants','The owner holds policy authority. A named admin may receive scoped See / Do / Approve rights, explicitly.'))
      +'<div class="grid2">'+field('gwho','Person')+select('garea','Area',AREAS)+select('glv','Level',['See','Do','Approve'])+placeSelect('gscope','Store scope','All places')+field('guntil','Until (date)','','date')+field('gwhy','Why (required)')+'</div>'+errTxt('gr')+'<div class="row">'+btn('addgrant','Request the grant',true)+'</div>');
  }
  return scr({id:'rl',k:'Settings &amp; Access › Roles &amp; rights',ill:ill('FND-AUTH · #305'),title:'Roles & rights',state:'See, Do, Approve — by role, store and scope. Admin by title has no money or stock authority.',
    kpis:[['rl_roles','Role templates','5',(S.tpl?'Confirmed · version 1':'Recommended · not active'),'Role templates',false],['rl_grants','Scoped grants',g.length,wait?'Waiting for a second person':'None','Named, dated',wait>0],['rl_roles','Areas','11','Prices to agent levels','Per role',false],['rl_roles','Decided by','5 layers','Strictest rule wins','Policy ∩ role ∩ agent ∩ module ∩ authority',false]],next:next,attn:al,det:det});
}

/* ---- Stores & company ---- */
var XFW=['No confirmation needed','Sales advisors themselves','Store manager of the sending store','Store manager of the receiving store'];

var TRRET=['7 days','14 days','30 days'],TRRB=[['Rule A · Sell from the incoming order','Rule A · Sell from the incoming order'],['Rule B · No sale before receipt','Rule B · No sale before receipt']],TRHOLD=['Until the end of the day','24 hours','48 hours'];
function trChip(ver,txt){return ver?'<span class="chip pos"><i></i>Saved in this mockup · version '+ver+(txt?' · '+esc(txt):'')+'</span>':'<span class="chip"><i></i>Not set</span>'}
function trRule(t,sub,inner,chip){return '<div class="trr"><b>'+t+'</b><p class="hint">'+sub+'</p>'+inner.replace(/<\/div>$/,chip+'</div>')+'</div>'}
function trPan(){
  var T=S.tr,wa=T.wa;
  var waChip=!wa.ver?'<span class="chip"><i></i>Not set · sending is not available</span>':(wa.ok?'<span class="chip pos"><i></i>Approved by the owner · version '+wa.okver+' · sending is available</span>':'<span class="chip warn"><i></i>Draft · version '+wa.ver+' · not approved · sending is not available</span>');
  var h='<p class="sub">Rules for the till, set by the tenant. Nothing is active until you save it. Values marked as a recommendation are only suggestions.</p>'
   +trRule('Return window for advisors','ORVUM recommendation: 14 days. After this period only a store manager can accept a return.',select('trret','Return window',TRRET,'Choose')+errTxt('trret')+'<div class="row">'+btn('trsave','Save',true,'ret')+'</div>',trChip(T.ret.ver,T.ret.val))
   +trRule('Selling before goods are received','Rule A: goods have arrived but are not yet received. ORVUM recommendation: Rule B, no sale before receipt.',select('trrb','Rule',TRRB,'Choose')+errTxt('trrb')+'<p class="hint">Illustration — not built yet (issue #826).</p><div class="row">'+btn('trsave','Save',true,'rb')+'</div>',trChip(T.rb.ver,T.rb.val))
   +trRule('Hold','ORVUM recommendation: until the end of the day.',select('trhold','How long a hold lasts',TRHOLD,'Choose')+errTxt('trhold')+'<div class="row">'+btn('trsave','Save',true,'hold')+'</div>',trChip(T.hold.ver,T.hold.val))
   +trRule('Sale period','During the sale any advisor can sell below cost without approval. Outside it, only a manager can. The owner sees these sales in a report.','<div class="grid2">'+field('trfrom','Starts','','date')+field('trto','Ends','','date')+'</div>'+errTxt('trsale')+'<div class="row">'+btn('trsave','Save',true,'sale')+'</div>',trChip(T.sale.ver,T.sale.ver?(T.sale.from+' to '+T.sale.to):''))
   +trRule('WhatsApp receipt template','The text goes out in the name of the store. The owner approves it before the first send. Without an approved template, sending is not available.','<div class="field"><label for="f-trwa">Message text</label><textarea id="f-trwa" data-bind="trwa" rows="3" placeholder="Example, not saved: Thank you for visiting our store. Your receipt: (link)">'+val('trwa')+'</textarea></div>'+errTxt('trwa')+'<div class="row">'+btn('trsave','Save draft',true,'wa')+btn('trapprove','Approve as owner',false)+'</div>',waChip)
   +'<p class="hint">Other rules: illustration — not built yet, no dev ticket yet. Saving here changes only this mockup.</p>';
  if(T.log.length)h+='<div class="pan" style="margin-top:8px"><h3>Change log</h3>'+T.log.slice().reverse().map(function(l){return '<div class="er" style="grid-template-columns:1fr"><div><b>'+esc(l.what)+': '+esc(l.from||'not set')+' → '+esc(l.to)+'</b><span>Version '+l.ver+' · '+NOW_SHORT+' · by You</span></div></div>'}).join('')+'</div>';
  return pan('Till rules','Settings › Company & stores',h);
}

/* SET-A28-04: more business rules a module shows need a place in Settings (audit 28 Nov, prompt section 3 H). Nothing preset; each has its own Save. */
var SBRANDS=['Zimmermann','Brunello Cucinelli','Dior','Balenciaga','Loro Piana'];
function t2rules(){return [
 {k:'rnd',t:'Rounding step',sub:'One value for Buying and the till. Buying says to €5, the till says up to €10. The owner decides.',f:[['s','Step',['No rounding','To the nearest €5','Up to the next €10']]]},
 {k:'col',t:'Collection types',sub:'The types your buying plan uses, separated by commas.',f:[['t','Types','Example, not saved: Cruise, Main, Flash, Re-order']]},
 {k:'mem',t:'Remembered colours and size grids',sub:'ORVUM remembers a correction you made (WHT = White) and reuses it. You can switch it off and reset it.',f:[['s','Remember my corrections',['On','Off']]],extra:'reset'},
 {k:'ext',t:'External orders',sub:'Who confirms an order placed outside ORVUM (JOOR, showroom) before it is registered.',f:[['s','Confirmed by',['Buyer','Owner','Buyer and owner']]]},
 {k:'sdc',t:'Supplier discount default',sub:'The discount that new supplier orders start with. Each supplier can differ.',f:[['n','Default discount, %']]},
 {k:'att',t:'Attention Budget',sub:'How many decisions ORVUM shows the owner each day. The rest wait in All Notifications.',f:[['n','Decisions per day']]},
 {k:'stt',t:'Sell-through target',sub:'The share of a season or brand you expect to sell. Your own target, not an ORVUM default.',f:[['s','Applies to',['All brands'].concat(SBRANDS)],['n','Target, %']]},
 {k:'cor',t:'Core sizes per style',sub:'Sizes that must always be in stock for a style. Stock by Store uses them.',f:[['s','Set per',['Brand','Category','Style']],['t','Core sizes','Example, not saved: S, M, L']]},
 {k:'xfc',t:'Transfer cost per piece',sub:'What moving one piece between stores costs. Stock by Store uses an assumption of €15 for now.',f:[['n','Cost per piece, €']]},
 {k:'age',t:'Ageing threshold',sub:'Stock older than this many days is called aged. Stock by Store uses 60 days for now.',f:[['n','Days']]},
 {k:'tal',t:'Transfer alert',sub:'How many days a stock transfer may be on its way before ORVUM raises an alert.',f:[['n','Days before an alert']]},
 {k:'hte',t:'Hold end time',sub:'The time of day when a hold ends, together with the hold length in Till rules.',f:[['m','Ends at']]},
 {k:'rel',t:'Release before payment',sub:'Whether a held item may be released again before the client has paid.',f:[['s','Release allowed for',['Nobody','Store manager','Store manager and sales advisor']]]},
 {k:'flt',t:'Till float',sub:'The cash each till starts the day with.',f:[['n','Float per till, €']]},
 {k:'bcc',t:'Blind cash count',sub:'On: the cashier counts the cash before the expected amount is shown.',f:[['s','Blind count',['On','Off']]]},
 {k:'pho',t:'Phone format by country',sub:'How phone numbers are written for a country, so every spelling finds the same client.',f:[['s','Country',['Cyprus','Greece','Luxembourg','Italy']],['t','Format','Example, not saved: +357 XX XXXXXX']]},
 {g:'fin',k:'apl',t:'Approval limit',sub:'Amounts above this need a second approval. The €10,000 in the role example is not preset.',f:[['n','Limit, €']]},
 {g:'fin',k:'umc',t:'Unmatched card payments',sub:'ORVUM raises an alert when a card payment has no match in the bank after this many days.',f:[['n','Days before an alert']]},
 {g:'fin',k:'rfn',t:'Refund without a receipt',sub:'Whether a refund is allowed when the client has no receipt. Amount only for "Up to an amount".',f:[['s','Refund without a receipt',['Not allowed','Allowed','Up to an amount']],['n','Up to, €']]},
 {g:'fin',k:'gcx',t:'Gift card expiry',sub:'Whether gift cards expire, and after how many months.',f:[['s','Gift cards',['Never expire','After a number of months']],['n','Months']]},
 {g:'fin',k:'clm',t:'Supplier claim reminder',sub:'ORVUM reminds you to claim a missing or wrong delivery after this many days.',f:[['n','Days before a reminder']]},
 {k:'rcp',t:'Receipt choice',sub:'What the till offers after a sale. The client chooses.',f:[['s','Default receipt',['Print','E-mail','WhatsApp','No receipt']]]},
 {k:'qrn',t:'Quarantine rule',sub:'Returned or damaged items wait here before they can be sold again.',f:[['s','Goes to quarantine',['Returns only','Returns and damaged items']],['s','Released by',['Store manager','Owner']]]},
 {k:'lbl',t:'Label printing',sub:'When labels are printed for received goods, and who may print them again.',f:[['s','Print labels',['When goods are received','Only on request']],['s','Reprint by',['Store manager','Store manager and sales advisor']]]},
 {k:'sht',t:'Shortage timer',sub:'How long ORVUM waits for missing items. Atelier practice: wait 2–3 days, write to the brand after 5.',f:[['n','Wait, days'],['n','Write to the brand after, days']]},
 {k:'b2s',t:'Brand to store rule',sub:'Where goods of a brand go after receiving.',f:[['s','Brand',SBRANDS],['s','Goes to',['Warehouse'].concat(S.locs.map(function(x){return x.name}))]]},
 {k:'spl',t:'Commission split confirmation',sub:'When a sale is shared between advisors, who confirms each share. Commission plans are not approved yet.',f:[['s','Split confirmed by',['The advisors involved','Store manager','Owner']]]},
 {k:'lev',t:'Leave approval',sub:'Who approves time off. Staff scheduling itself lives in Stores & Team.',f:[['s','Approved by',['Store manager','Owner']]]},
 {k:'mat',t:'Client matching',sub:'How a phone number is compared with existing clients, so every spelling finds the same person.',f:[['n','Minimum digits'],['n','Last digits to compare']]},
 {k:'vip',t:'VIP alarm',sub:'ORVUM warns the store when a VIP client has not bought for this many days.',f:[['n','Days without a purchase']]},
 {k:'con',t:'Consent re-check',sub:'How often a client is asked to confirm their message consent again.',f:[['n','Every, months']]},
 {k:'win',t:'Recent-purchase window',sub:'Days looked back by "Bought in the last N days": a client counts with at least one paid sale in this window. It is a count, not a status.',f:[['n','Window, days']]},
 {k:'dup',t:'Client duplicate rule',sub:'What happens when a phone number already belongs to a client.',f:[['s','New client with a known phone',['Block, open the client','Warn, offer to open it']],['s','Merging two clients needs',['Owner','Store manager']]]}
]}
function t2Pan(g){
  var RL=t2rules().filter(function(r){return g==='fin'?r.g==='fin':r.g!=='fin'});var h='<p class="sub">'+RL.length+(g==='fin'?' finance rules. Each one needs a place here. Nothing is chosen or active until you save it.':' rules other modules show. Each one needs a place here. Nothing is chosen or active until you save it.')+'</p>';
  RL.forEach(function(r){var st=S.t2[r.k]||{ver:0,val:''};
    var inner=r.f.map(function(x,i){var id='t2'+r.k+i;return x[0]==='n'?field(id,x[1],'','number'):x[0]==='t'?field(id,x[1],x[2]||'','text'):x[0]==='m'?field(id,x[1],'','time'):select(id,x[1],x[2],'Choose')}).join('');
    inner='<div class="grid2">'+inner+'</div>'+errTxt('t2'+r.k)+'<div class="row">'+btn('t2save','Save',true,r.k)+(r.extra==='reset'?btn('t2reset','Reset remembered values',false,r.k):'')+(st.ver?'<span class="chip pos"><i></i>Saved in this mockup · version '+st.ver+' · '+esc(st.val)+'</span>':'<span class="chip"><i></i>Not set</span>')+'</div>';
    h+='<div class="trr"><b>'+r.t+'</b><p class="hint">'+r.sub+'</p>'+inner+'</div>'});
  h+='<p class="hint">Illustration — not built yet: no dev ticket yet. Saving here changes only this mockup.</p>';
  return pan(g==='fin'?'Finance rules':'More business rules','Settings › Company & stores',h);
}
function stores(){
  var n=S.locs.length,tills=S.locs.reduce(function(a,l){return a+(+l.tills||0)},0);
  var next=!n?nextBox('next step','Add your first place','Boutique, warehouse or online shop. You choose the code.','You decide.',btn('go','Add a place',true,'places')):nextBox('ready','Check codes before loading files','Your files use these codes.','You decide.',btn('go','Load data',true,'data'));
  var al=[{c:n?'g':'d',t:n?n+' places created':'No places yet',s:n?'Codes are yours; none is active until you confirm':'Without a place there is nowhere to sell or receive',dd:'st_places'},{c:'g',t:vatTxt(),s:'Applies to company documents and the till',dd:'st_places'}];
  var det=pan('Company','Settings › Company & stores',select('country','Country',['Cyprus','Greece','Luxembourg','Italy'])+'<div class="grid2">'+select('cur','Currency',['EUR','GBP','USD'])+select('vat0','Default VAT rate',['0%','5%','9%','19%'])+'</div><p class="hint">'+vatTxt()+' once chosen.</p>')
   +pan('Stock transfers','Settings › Company & stores','<p class="sub">Who confirms a stock transfer between stores. Recommended for the demo: sales advisors themselves. Nothing is active until you save it.</p><p class="hint">"No confirmation needed" suits people who move stock themselves, such as an owner who works in a boutique every day.</p><div class="grid2"><div class="field"><label>Transfer mode</label><p class="hint">Manual logged request or automatic: set in the till (POS-17/26). Not editable here.</p></div>'+select('xfwho','Who confirms transfers',XFW,'Choose')+'</div>'+errTxt('xf')+'<div class="row">'+btn('xfsave','Save',true)+(S.xf.ver?'<span class="chip pos"><i></i>Saved in this mockup · version '+S.xf.ver+'</span>':'<span class="chip"><i></i>Not set</span>')+'</div><p class="hint">Illustration — not built yet: no dev ticket yet. Saving here changes only this mockup.</p>'+(S.xf.log.length?'<div class="pan" style="margin-top:8px"><h3>Change log</h3>'+S.xf.log.slice().reverse().map(function(l){return '<div class="er" style="grid-template-columns:1fr"><div><b>Who confirms transfers: '+esc(l.from||'not set')+' → '+esc(l.to)+'</b><span>Version '+l.ver+' · '+NOW_SHORT+' · by You</span></div></div>'}).join('')+'</div>':''))
   +trPan()
   +t2Pan()
   +t2Pan('fin')
   +pan('Places','',(n?'<div style="overflow-x:auto"><table><thead><tr><th>Name</th><th>Type</th><th>Code</th><th class="r">Tills</th></tr></thead><tbody>'+S.locs.map(function(l){return '<tr><td><b>'+esc(l.name)+'</b></td><td>'+esc(l.type)+'</td><td class="mono">'+esc(l.code)+'</td><td class="r">'+esc(l.tills)+'</td></tr>'}).join('')+'</tbody></table></div>':empty('No places yet','Your boutiques, warehouse and online shop will be here.'))+'<div class="row">'+btn('go','Add a place',true,'places')+'</div>');
  return scr({id:'st',k:'Settings &amp; Access › Company &amp; stores',ill:illNo(),title:'Company & stores',state:'<b>'+n+'</b> '+(n===1?'place':'places')+' created by you. Nothing is active until you confirm it.',
    kpis:[['st_places','Places',n,n?'Boutiques, warehouse, online':'None yet','Created by you',false,!n],['st_places','Tills',tills,n?'Across all places':'None yet','Per boutique',false,!n],['st_places','Warehouse',S.locs.filter(function(l){return l.type==='Warehouse'}).length,'Holds stock for transfers','Optional',false],['st_places','Online shop',S.locs.filter(function(l){return l.type==='Online shop'}).length,'Sales channel','Optional',false]],next:next,attn:al,det:det});
}

/* ---- Data sources & Import Lab (M14) ---- */
function connect(){
  var done=DS.filter(function(x){return S.loaded[x.k]}).length,p=!!S.loaded.products;
  var next=!done?nextBox('next step','Bring your first file','Start with brands and suppliers; products come next.','You decide.',btn('go','Load data',true,'data')):nextBox('ready','Check the rows that need a person','3 rows wait for a decision.','You decide.',btn('go','Open Import Lab',true,'igrows'));
  var al=[{c:'g',t:'A file is as good as a connection',s:'Judged by source, completeness, freshness and identity',dd:'ig_sources'},{c:p?'w':'n',t:p?'3 rows need a person':'No rows yet',s:p?'Nothing is accepted silently; a missing value is never zero':'Load products to see the Import Lab',dd:'ig_rows'},{c:'w',t:'Test host: no real client data',s:'Use invented names, phones and e-mails only',dd:'ig_sources'}];
  var det=sub2('ig',[['sources','Data sources'],['rows','Import Lab']]),s=S.sub2.ig;
  if(s==='sources'){
    var SRC=[['API connector','Read-only link to a system','Not connected','#36'],['Structured files','CSV or Excel, per dataset',done?done+' of 6 datasets accepted (samples)':'Not started','#36'],['Scheduled export','A file that arrives on a schedule','Not connected','#36'],['Document extraction','Invoices and supplier documents, permitted extraction','Not connected','#36'],['Guided setup','Typed in by you, step by step','Available in First steps','#496']];
    det+=pan('Data sources','Settings › Data sources',SRC.map(function(x){return '<div class="er" style="grid-template-columns:1fr auto;align-items:start"><div><b>'+x[0]+'</b><span>'+x[1]+'</span></div><div class="row"><span class="chip"><i></i>'+x[2]+'</span><span class="ill">'+x[3]+'</span></div></div>'}).join('')+'<p class="hint">Two onboarding tracks: an existing retailer via source evidence → Connect and data trust; a new business via guided setup. Both end in the same trusted ORVUM truth.</p>');
  }else{
    det+=pan('Import Lab','Every row accounted for',p?'<div class="kp" style="grid-template-columns:repeat(4,1fr)"><div class="k4"><span class="l">Rows in the file</span><span class="n">51</span></div><div class="k4"><span class="l">Understood</span><span class="n">48</span></div><div class="k4 alert"><span class="l">Need a person</span><span class="n">3</span></div><div class="k4"><span class="l">Held back</span><span class="n">0</span></div></div><p class="note">48 understood + 3 need a person + 0 held back = 51 rows. Source: your sample file, as of Mon 9 Nov 2026, 07:00.</p><div style="overflow-x:auto"><table><thead><tr><th>Row</th><th>Style · size</th><th>Problem</th><th>Options</th></tr></thead><tbody><tr><td>12</td><td>Brunello Cucinelli · Cashmere sweater · M</td><td>Barcode already used by row 7</td><td>Keep row 7 · Keep row 12 · Ask</td></tr><tr><td>27</td><td>Balenciaga · Leather jacket · IT 40</td><td>Price missing</td><td>Enter price · Skip · Ask</td></tr><tr><td>40</td><td>Dior · Medium bag</td><td>Size not in the size list</td><td>Map size · Skip · Ask</td></tr></tbody></table></div>':empty('Nothing to check yet','Load the products file in First steps; every row will be accounted for here.'));
  }
  return scr({id:'ig',k:'Settings &amp; Access › Data sources &amp; Import Lab',ill:ill('#36'),title:'Data sources & Import Lab',state:'<b>'+done+' of '+DS.length+'</b> datasets accepted (samples). Every row is understood, held back or waiting for a person.',
    kpis:[['ig_sources','Sources connected','0','Files only, no live link','Read-only',false,true],['ig_sources','Datasets accepted',done+' of '+DS.length,'Samples, not real data','Your actions',false],['ig_rows','Rows needing a person',p?'3':'No data yet',p?'Nothing accepted silently':'Load products','Import Lab',p,!p],['ig_rows','Held back',p?'0':'No data yet','Held until a person decides','Import Lab',false,!p]],next:next,attn:al,det:det});
}

/* ---- Agents & Policies (M31) ---- */
var AG=['Pricing agent','Stock agent','Buying agent','Clienteling agent','Finance agent','Receiving agent'];
function agents(){
  var on=Object.keys(S.ag).filter(function(k){return S.ag[k]===2}).length,wait=Object.keys(S.ag).filter(function(k){return S.ag[k]===1}).length,pol=S.pol.length;
  var next=wait?nextBox('waiting for approval','Approve the agent level','An agent prepares; people approve each action.','The owner decides.',btn('go','Open agents',true,'agagents')):!on?nextBox('next step','Switch on your first agent at L1','L1 means prepare only.','You decide.',btn('go','Open agents',true,'agagents')):nextBox('ready','Write your first company policy','A policy is a versioned rule with an approver.','You decide.',btn('go','Open policies',true,'agpol'));
  var al=[{c:'g',t:'Agents prepare; people approve',s:'No agent becomes the authority for price, stock, client, order, payment or approval',dd:'ag_agents'},{c:'n',t:'Nothing is switched on by default',s:'D30: every agent starts off',dd:'ag_agents'},{c:'w',t:'A policy needs a named approver',s:'Proposed by one person, approved by another',dd:'ag_pol'}];
  var det=sub2('ag',[['agents','Agents & autonomy'],['pol','Company policies']]),s=S.sub2.ag;
  if(s==='agents'){
    det+=pan('Agents & autonomy','Settings › Agents & autonomy',AG.map(function(a,i){var st=S.ag[i]||0;return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+a+'</b><span>'+(st===0?'Off (L0). Does nothing.':st===1?'L1 requested: waiting for owner approval.':'L1 active: prepares only; people approve every action.')+'</span></div><div class="row"><span class="chip '+(st===2?'pos':st===1?'warn':'')+'"><i></i>'+(st===2?'L1':st===1?'L1 · waiting':'L0 · off')+'</span>'+(st===0?'<button class="btn s" data-act="agon" data-v="'+i+'">Switch on at L1</button>':st===1?'<button class="btn s" data-act="agok" data-v="'+i+'">Approve as the owner (simulated)</button>':'')+'</div></div>'}).join('')+'<p class="hint">L0 off · L1 prepares only · L2 and L3 are defined by policy and are not available in this mockup. Level changes need the owner\'s approval and keep a history.</p>');
  }else{
    det+=pan('Company policies','',(pol?S.pol.map(function(p,i){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+esc(p.t)+' · v1</b><span>'+esc(p.r)+'</span></div><span class="chip warn"><i></i>Draft · needs a named approver</span></div>'}).join(''):empty('No company policies yet','A policy is a versioned rule such as "Markdown limit" or "Transfer rule". Write the first one.'))+field('ptitle','Policy name')+field('prule','Rule, in plain words')+errTxt('pol')+'<div class="row">'+btn('addpol','Save as draft',true)+'</div>');
  }
  return scr({id:'ag',k:'Settings &amp; Access › Agents &amp; policies',ill:NOTK.replace(' · owner-requested 10 Nov',''),title:'Agents & policies',state:'Agents on: <b>'+on+'</b>. Policies: <b>'+pol+'</b>. Nothing is switched on by default.',
    kpis:[['ag_agents','Agents on',on,'At L1: prepare only','Owner approves',false,!on],['ag_agents','Waiting for approval',wait,'Level changes','Owner decides',wait>0],['ag_pol','Company policies',pol,'Versioned','Named approver',false],['ag_agents','Agents available',AG.length,'All start off','L0',false]],next:next,attn:al,det:det});
}

/* ---- Product card (M03) ---- */
var IMG='data:image/jpeg;base64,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';
function product(){
  var ch=S.pf.chg;
  var next=nextBox('next step','Prepare a price change','Only the product master changes a price.','A second person approves.',btn('go','Prepare a price change',true,'pcprice'));
  var al=[{c:'n',t:'Stock is not connected',s:'Stock ledger entries are on HOLD (#100); no figure is shown',dd:'pc_stock'},{c:'g',t:'Only owner, buyer and finance see cost',s:'Not the store manager or the sales advisor',dd:'pc_cost'}].concat(S.loaded.products?[{c:'w',t:'3 barcode and size rows need a person',s:'From the sample import; see Import Lab',dd:'pc_price'}]:[]);;
  var sizes=['XS','S','M','L'];
  var det='<div class="pan" style="grid-template-columns:'+(S.dev==='p'?'1fr':'160px 1fr')+';gap:16px"><img src="'+IMG+'" alt="Sample product photo, synthetic" style="width:100%;max-width:160px;border-radius:15px;border:1px solid var(--line)"><div style="display:grid;gap:6px"><span class="ill" style="justify-self:start;align-self:start">sample photo · synthetic</span><b style="font-size:20px">Brunello Cucinelli · Cashmere sweater</b><span class="sub">Oat · Knitwear · FW26 · Brunello Cucinelli</span><span class="note">SKU BC-WKNT-OAT-005 from the core catalogue. Season FW26.</span></div></div>'
   +pan('Variants','sizes and barcodes','<div style="overflow-x:auto"><table><thead><tr><th>Size</th><th>Barcode</th><th class="r">Retail incl. VAT</th><th class="r">Stock</th></tr></thead><tbody>'+sizes.map(function(z,i){return '<tr><td>'+z+'</td><td class="mono">2000000000'+(10+i)+'</td><td class="r">'+eur(1650)+'</td><td class="r"><span class="chip"><i></i>Not connected</span></td></tr>'}).join('')+'</tbody></table></div><p class="hint">'+vatTxt()+'. "Not connected" is not zero.</p>')
   +pan('Price changes','proposed, never silent',(ch.length?ch.map(function(c){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+eur(c.p)+' (from '+eur(1650)+')</b><span>Prepared by You · '+NOW_SHORT+' · '+esc(c.why||'no reason given')+'</span></div><span class="chip warn"><i></i>Waiting for a second person</span></div>'}).join(''):empty('No change prepared','The price history will be kept here: who, when, why.'))+'<div class="grid2">'+field('pnew','New retail price, € incl. VAT','','number')+field('pwhy','Why')+'</div>'+errTxt('pc')+'<div class="row">'+btn('addprice','Prepare the change',true)+'</div><p class="hint">Rounding happens when a price is created, by the rule you set in Settings › Prices (not set yet). A marked-down price is never rounded. The till never rounds.</p>');
  var net=vatP()?1650/(1+vatP()/100):0;
  return scr({id:'pc',k:'Settings &amp; Access › Product card',ill:ill('#4'),title:'Brunello Cucinelli · Cashmere sweater',state:'Retail <b>€1,650.00</b> incl. VAT'+(vatP()?' '+vatP()+'%':'')+'. Owner, buyer and finance see cost and margin. The store manager and the sales advisor see neither cost nor margin, not even margin %.',
    kpis:[['pc_price','Retail price',eur(1650),vatTxt(),'Product master',false],['pc_cost','Net retail',vatP()?eur(net):'VAT not set','Retail excl. VAT','Excl. VAT',false,!vatP()],['pc_cost','Margin','Not shown here','Owner, buyer and finance only','Role matrix',false,true],['pc_stock','Stock','Not connected','Ledger on HOLD (#100)','Not zero',false,true]],next:next,attn:al,det:det});
}

/* ---- Contracts (M19, outside v1) ---- */
function contracts(){
  var cs=S.cts;
  var next=nextBox('after launch','Agreements come after the first release','Planned for after launch. Nothing can be added here.','Owner decision, 21 Nov.','');
  var all=[];cs.forEach(function(c){c.terms.forEach(function(t){all.push(t)})});
  var ok=all.filter(function(t){return t.st==='ok'}).length;
  var al=[{c:'w',t:'A model cannot activate a legal term',s:'It quotes the words and proposes; a named person confirms',dd:'ct_main'},{c:'g',t:'Silence is never acceptance',s:'No term becomes active by waiting',dd:'ct_main'},{c:'n',t:'ORVUM never sends a notice',s:'Notices are drafts only; you or your lawyer send them',dd:'ct_main'}];
  var det=cs.length?cs.map(function(c,i){return pan(c.name,c.meta,c.terms.map(function(t,j){var key=i+':'+j,open=S.ctOpen===key;return '<div class="er" style="grid-template-columns:1fr;gap:8px"><div class="row" style="justify-content:space-between"><div><b>'+t.n+'</b> <span class="chip '+(t.st==='ok'?'pos':'warn')+'"><i></i>'+(t.st==='ok'?'Confirmed by You':t.st==='wrong'?'Marked misread':'Candidate · not active')+'</span><span>Deadline: '+t.dl+'</span></div><button class="btn s" data-act="ctterm" data-v="'+key+'">'+(open?'Close':'Review term')+'</button></div>'+(open?'<div style="display:grid;gap:8px"><div class="banner">"'+t.q+'"</div><span class="note">Exact words, '+t.p+'. Read by a model, not yet by a person.</span><div class="row">'+(t.st==='ok'?'':'<button class="btn p s" data-act="ctok" data-v="'+key+'">Confirm the term (named person: You)</button>')+'<button class="btn s" data-act="ctwrong" data-v="'+key+'">Misread</button><button class="btn s" disabled>Ask for evidence</button></div></div>':'')+'</div>'}).join(''))}).join(''):pan('Brand agreements','',empty('No agreements here','After launch, your brand agreements, the terms ORVUM finds in them and the deadlines they create will be here. Nothing is built or editable in this mockup.')+'<p class="hint">Outside v1 · after launch (owner decision, 21 Nov 2026). This screen only shows what is planned.</p>');
  return scr({id:'ct',k:'Settings &amp; Access › Contracts &amp; obligations',ill:OFFV1,title:'Contracts & obligations',state:'<b>'+cs.length+'</b> agreements, <b>'+ok+'</b> terms confirmed. A model cannot activate a legal term.',
    kpis:[['ct_main','Agreements',cs.length,'After launch','Synthetic',false,!cs.length],['ct_main','Terms confirmed',ok,'Named person','Never by a model',false],['ct_main','Waiting for a person',all.length-ok,'Candidate terms','Not active',all.length-ok>0],['ct_main','Next deadline',cs.length?'Mon 7 Dec 2026':'No data yet',cs.length?'Notice of non-renewal':'After launch','From the terms',false,!cs.length]],next:next,attn:al,det:det});
}

/* ---- Developer platform (M30, outside v1) ---- */
function devplat(){
  var cl=S.cls;
  var next=nextBox('after launch','API clients come after the first release','Planned for after launch. Nothing can be added here.','Owner decision, 21 Nov.','');
  var al=[{c:'g',t:'No external model becomes an authority',s:'Not for price, stock, client, order, payment or approval',dd:'dv_main'},{c:'n',t:'Keys are shown once and never again',s:'This mockup never shows a key: always "••••"',dd:'dv_main'},{c:'w',t:'Drafts are not actions',s:'A person approves; the assigned executor executes',dd:'dv_main'}];
  var det=sub2('dv',[['clients','API clients'],['agents','External agents']]),s=S.sub2.dv;
  if(s==='clients'){
    det+=pan('API clients','',(cl.length?cl.map(function(x){return '<div class="er" style="grid-template-columns:1fr auto"><div><b>'+esc(x.name)+'</b><span>Rights: '+esc(x.scopes.join(', '))+'</span></div><div class="row"><span class="pinrow mono" aria-label="Key hidden">••••</span><span class="chip pos"><i></i>Active</span></div></div>'}).join(''):empty('No API clients here','After launch, programs you allow to read ORVUM data will be here. Writing price, stock or payments is not available to external clients.'))+'<p class="hint">Outside v1 · after launch (owner decision, 21 Nov 2026). This screen only shows what is planned: narrow rights to read the catalogue and stock and to prepare drafts that are never sent.</p>');
  }else{
    det+=pan('External agents','',empty('No external agents','An external agent starts at L0: it prepares nothing and acts on nothing until you give it narrow rights.')+'<ol class="sub" style="margin:6px 0 0;padding-left:20px"><li>You create an API client with narrow rights.</li><li>The agent reads what is allowed and sends a draft.</li><li>A person approves; the assigned executor executes; the log keeps everything.</li></ol>');
  }
  return scr({id:'dv',k:'Settings &amp; Access › Developer platform',ill:OFFV1,title:'Developer platform',state:'<b>'+cl.length+'</b> API clients. External models never become an authority.',
    kpis:[['dv_main','API clients',cl.length,'Narrow rights','Keys never shown',false,!cl.length],['dv_main','External agents','0','L0 by default','Off',false],['dv_main','Write access','None','Price, stock, payments','Not available',false],['dv_main','Drafts','0','Never sent','A person approves',false]],next:next,attn:al,det:det});
}

/* ===== P-16: one Deep Dive = ORVUM Platform (full-screen); P-17: one chart standard ===== */
S.pf2={role:S.pfRole||'Owner'};
var PFMAP=[[/^(steps|sku|stock|sales)$/,'setup'],[/^(people|pin|pending|rl_)/,'people'],[/^(levels|rules|cost)$/,'rules'],[/^basket$/,'basket'],[/^cm_/,'comm'],[/^nt_/,'notif'],[/^rc_/,'recog'],[/^st_/,'places'],[/^ig_/,'import'],[/^ag_/,'agents'],[/^pc_/,'product'],[/^ct_/,'contracts'],[/^dv_/,'api']];
function pfDs(key){for(var i=0;i<PFMAP.length;i++)if(PFMAP[i][0].test(key))return PFMAP[i][1];return 'setup'}
function money(c){return (c<0?'−':'')+'€'+(Math.abs(c)/100).toLocaleString('en-GB',{minimumFractionDigits:2,maximumFractionDigits:2})}
function nodesum(kids,i){return kids.reduce(function(a,k){return a+k.v[i]},0)}
function mk(n,kids,src){var v=kids[0]?kids[0].v.map(function(_,i){return nodesum(kids,i)}):[];return {n:n,kids:kids,v:v,src:src}}
function leaf(n,v,src,calc){return {n:n,v:v,src:src,calc:calc}}
var PFS={
 setup:function(){var st=steps();var g={};st.forEach(function(x){(g[x[1]]=g[x[1]]||[]).push(leaf(x[2],[x[4]?1:0,1],'Your action in First steps · '+x[6],'done = 1 when the step is completed in this workspace'))});
   var names={A:'A · Your business',B:'B · Your rules',C:'C · Your data',D:'D · Go live'};
   return {name:'Setup steps',metric:'Steps done and total, count, demo day',cols:['Done','Total'],kinds:['n','n'],root:mk('All steps',Object.keys(g).map(function(k){return mk(names[k],g[k],'Group of steps')}),'This workspace')}},
 people:function(){var m={};S.people.forEach(function(p){(m[p.role]=m[p.role]||[]).push(p)});
   var scope=S.pf2.role==='Store manager';var bt=boutiques()[0];var list=Object.keys(m).map(function(r){var ps=m[r].filter(function(p){return !scope||(bt&&(p.stores===bt.name||p.stores==='All places'||p.stores==='All'))});return ps.length?mk(r,ps.map(function(p){return leaf(p.name,[1,p.state==='invited'?1:0],'Invitation log · '+(p.state==='invited'?'one-time link, 48 h':'owner'),'1 person; waiting for PIN = invited and link not opened yet')}),'Role template'):null}).filter(Boolean);
   return {name:'People & access',metric:'People and PIN waiting, count, demo day',cols:['People','Waiting for PIN'],kinds:['n','n'],root:mk(scope?(bt?bt.name+' only':'No store yet'):'All stores',list,'Access log')}},
 rules:function(){var m={};S.rules.forEach(function(r,i){var k=r.f.raud==='Everyone'?'All clients':r.f.raud==='Staff'?'Staff':r.f.raud.replace('level:','')+' clients';(m[k]=m[k]||[]).push(leaf('Rule #'+(i+1)+' · '+(r.f.rpct||'?')+'%',[r.status==='on'?1:0,r.status==='on'?0:1],'Rule history · version 1','active = confirmed by a second person'))});
   return {name:'Discount rules',metric:'Rules by status, count, demo day',cols:['Active','Waiting'],kinds:['n','n'],root:mk('All rules',Object.keys(m).map(function(k){return mk(k,m[k],'Audience')}),'Rule history')}},
 basket:function(){var items=[{n:'Balenciaga · Logo socks · BA-MACC-WHI-065',brand:'Balenciaga',p:150,md:false},{n:'Zimmermann · Silk shirt · ZM-WSHT-IVO-064 (list €790, marked down 40%)',brand:'Zimmermann',p:474,md:true},{n:'Zimmermann · Pleated skirt · ZM-WTRS-NAV-013',brand:'Zimmermann',p:690,md:false}];var r=compute(items,S.testLevel);
   var kids=r.lines.map(function(x){return leaf(x.i.n,[Math.round(x.i.p*100),Math.round(x.d*100),Math.round(x.final*100)],'Basket test · rule engine on this page',x.why.replace(/<[^>]+>/g,''))});
   return {name:'Basket test',metric:'Price, discount and charged amount, EUR incl. VAT, demo day',cols:['List price','Discount','Charged'],kinds:['e','e','e'],root:mk('Test basket',kids,'Rules you confirmed'),vat:true}},
 comm:function(){var sim=S.cm.sim;var kids=ADV.map(function(a,i){var c=sim&&sim.rows[i]?Math.round(sim.rows[i][2]*100):null;return leaf(a.n,[a.s*100,c],'W44 synthetic net sales excl. VAT · '+(sim?'simulation':'plan OFF'),'commission = per plan draft; OFF = 0')});
   return {name:'Commission simulation (sample)',metric:'Sample net sales and commission, EUR excl. VAT, W44, invented advisors',cols:['Net sales','Commission'],kinds:['e','e'],empty:[null,'Not simulated yet'],root:mk('Advisors',kids,'Simulator (proposal)'),ownerOnly:true}},
 notif:function(){var kids=NC.map(function(c,i){return [c,i]}).filter(function(y){return !y[0][1]}).map(function(y){var x=S.nc[y[1]]||{};return leaf(y[0][0],[x.rec&&x.ch?1:0,1],'Notification policy','configured = recipient group and channel chosen by you; the mandatory class is always on and is not counted')});
   return {name:'Notification classes',metric:'Classes configured, count, demo day',cols:['Configured','Total'],kinds:['n','n'],root:mk('All classes',kids,'Settings')}},
 recog:function(){var rc=S.rc;var a=Object.keys(rc.aw).filter(function(k){return rc.aw[k]}).map(function(k){return leaf(k,[1],'Owner setting','may give badges')});var b=rc.badges.map(function(x){return leaf(x.n,[1],'Badge definition','given for: '+x.e)});
   return {name:'Recognition',metric:'Awarders and badges, count, demo day',cols:['Count'],kinds:['n'],root:mk('Recognition',[mk('Who may award',a.length?a:[leaf('None chosen',[0],'Owner setting','')],'Owner setting'),mk('Badges',b.length?b:[leaf('None defined',[0],'Badge definitions','')],'Badge definitions')],'Settings')}},
 places:function(){var m={};S.locs.forEach(function(l){(m[l.type]=m[l.type]||[]).push(leaf(l.name+' · '+l.code,[1,+l.tills||0],'Created by you','1 place; tills as entered'))});
   return {name:'Places',metric:'Places and tills, count, demo day',cols:['Places','Tills'],kinds:['n','n'],root:mk('All places',Object.keys(m).map(function(k){return mk(k,m[k],'Type')}),'Company & stores')}},
 import:function(){var kids=DS.map(function(x){return leaf(x.n,[S.loaded[x.k]?1:0,1],'Your file (sample)','accepted = sample file accepted')});
   return {name:'Datasets accepted',metric:'Datasets accepted, count, demo day',cols:['Accepted','Total'],kinds:['n','n'],root:mk('All datasets',kids,'Import Lab')}},
 agents:function(){var lv={0:[],1:[],2:[]};AG.forEach(function(a,i){lv[S.ag[i]||0].push(leaf(a,[1],'Owner approval','level as set'))});
   return {name:'Agents',metric:'Agents by level, count, demo day',cols:['Agents'],kinds:['n'],root:mk('All agents',[['L0 · off',0],['L1 · waiting',1],['L1 · active',2]].map(function(x){return lv[x[1]].length?mk(x[0],lv[x[1]],'Level'):mk(x[0],[leaf('none',[0],'','')],'Level')}),'Settings')}},
 product:function(){var kids=['XS','S','M','L'].map(function(z){return leaf('Cashmere sweater · '+z,[1],'Product master (illustration)','1 variant with barcode')});
   return {name:'Product variants',metric:'Variants, count, demo day',cols:['Variants'],kinds:['n'],root:mk('Brunello Cucinelli · Cashmere sweater',kids,'Product master'),ownerOnly:false}},
 contracts:function(){var m={ok:[],cand:[],wrong:[]};S.cts.forEach(function(c){c.terms.forEach(function(t){m[t.st].push(leaf(t.n,[1],'Agreement '+c.name,'term state'))})});
   return {name:'Contract terms (after launch)',metric:'Terms by state, count, demo day',cols:['Terms'],kinds:['n'],root:mk('All terms',[['Confirmed','ok'],['Candidate','cand'],['Misread','wrong']].map(function(x){return m[x[1]].length?mk(x[0],m[x[1]],'State'):mk(x[0],[leaf('none',[0],'','')],'State')}),'Contracts')}},
 api:function(){var kids=S.cls.length?S.cls.map(function(c){return leaf(c.name,[1,c.scopes.length],'API client','rights granted')}):[leaf('none',[0,0],'','')];
   return {name:'API clients (after launch)',metric:'Clients and rights, count, demo day',cols:['Clients','Rights'],kinds:['n','n'],root:mk('All clients',kids,'Developer platform')}}
};
var PFROLE={'Owner':['setup','people','rules','basket','comm','notif','recog','places','import','agents','product','contracts','api'],'Store manager':['setup','people','rules','basket','places','product'],'Sales advisor':[]};
function pfFmt(v,k){return k==='e'?money(v):String(v)}
function PF(id){var d=PFS[id]();if(!d.root.v.length)d.root.v=d.cols.map(function(){return 0});return d}
function pfNode(root,path){var n=root;path.forEach(function(i){n=n.kids[i]});return n}
function pfCheck(n){if(!n.kids)return true;var ok=true;n.v.forEach(function(x,i){if(nodesum(n.kids,i)!==x)ok=false});return ok&&n.kids.every(pfCheck)}

/* Platform is NOT drawn by this module: it is the shared component (DESIGN-CORE v3.8, ORVUMPlatform.open). */
function pfDepth(n){return n.kids&&n.kids.length?1+Math.max.apply(null,n.kids.map(pfDepth)):0}
var PLACEHOLDER=/^(none|None chosen|None defined)$/;
var PFTAB={setup:'start',people:'people',rules:'disc',basket:'disc',comm:'cm',notif:'nt',recog:'rc',places:'st',import:'ig',agents:'ag',product:'pc',contracts:'ct',api:'dv'};
function pfRow(n,d){var r={lab:n.n,inspector:{sources:[{name:n.src||'This workspace',detail:'read-only · synthetic data · as of '+NOW_SHORT,state:'available'}],calculation:n.calc||''}};
  n.v.forEach(function(x,i){if(x==null)return;r['c'+i]=d.kinds[i]==='e'?x/100:x});
  var ks=(n.kids||[]).filter(function(k){return !PLACEHOLDER.test(k.n)});
  if(ks.length)r.kids=ks.map(function(k){return pfRow(k,d)});return r}
function pfDataset(k){var d=PF(k),c=DDC(S.dd&&pfDs(S.dd)===k?S.dd:k);var dep=pfDepth(d.root);
  var levels=[d.root.n];for(var i=1;i<dep;i++)levels.push(i===dep-1?'Item':'Group');if(dep===0)levels=[d.name];
  var cols=[{k:'lab',l:'Item',fmt:'text'}].concat(d.cols.map(function(l,i){return {k:'c'+i,l:l,fmt:d.kinds[i]==='e'?'eur2':'int',kpi:i<3?1:0,unit:d.kinds[i]==='e'?'€':undefined,empty:d.empty&&d.empty[i]||undefined}}));
  var rows=(d.root.kids||[]).map(function(x){return pfRow(x,d)});
  var cc=DDC(k==='setup'?'steps':k==='people'?'people':k==='rules'?'rules':k==='basket'?'basket':k);
  var strip=function(s){return String(s).replace(/<br\s*\/?>/g,' ').replace(/<[^>]+>/g,'')};
  var calc=strip(cc.calc)+(d.vat?' '+vatTxt()+(vatP()?': VAT = total × '+vatP()+' / '+(100+vatP())+' = '+money(Math.round(d.root.v[2]*vatP()/(100+vatP())))+'.':'.'):'');
  var tab=PFTAB[k];
  var empty=rows.length?undefined:{title:'No '+d.name.toLowerCase()+' yet',why:'You have not created any yet. The figures appear after you do; nothing is shown as zero.',action:{label:'Go to this screen',onClick:function(){ORVUMPlatform.close();S.tab=tab;S.enter=true;render()}}};
  return {key:k,label:d.name,empty:empty,count:pfFmt(d.root.v[0],d.kinds[0]),basis:'this workspace, synthetic · '+d.metric,levels:levels,columns:cols,rows:rows,
    inspector:{sources:cc.src.map(function(s){return {name:strip(s[0]),detail:strip(s[1]),state:s[2]}}),calculation:calc,
      history:S.hist.length?S.hist.slice().reverse().map(function(h,i){return {what:h,when:NOW_SHORT,who:'you'}}):[{what:'No actions yet. The log fills as you work.',when:'—',who:''}]}}}
function openPlatform(){
  var P=S.pf2,rl=S.pfRole||'Owner';P.role=rl;var role=rl==='Store manager'?'manager':rl==='Sales advisor'?'advisor':'owner';
  var allowed=PFROLE[rl]||[];var key=pfDs(S.dd);if(allowed.indexOf(key)<0)key=allowed[0]||'setup';
  S.pfOn=true;
  var cfg={module:'settings-access',role:role,store:role==='manager'&&boutiques()[0]?boutiques()[0].name:undefined,company:S.created?(S.f.biz||'Your business'):undefined,season:S.created?'FW26':undefined,period:'W44–W45',asOf:NOW_LABEL,
    dataset:key,view:S.pfView||'t',
    pickers:{company:S.created?[S.f.biz||'Your business']:[],season:S.created?['FW26']:[],period:['W44–W45']},
    datasets:(allowed.length?allowed:['setup']).map(pfDataset),
    readiness:rdyItems('pf').map(function(r){return {element:r[1],issue:r[4]}}),
    onClose:function(){S.dd=null;S.pfOn=false;render()}};
  var ok=ORVUMPlatform.open(cfg);if(ok===false){S.dd=null;S.pfOn=false}
}
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&S.menu&&!S.rdy&&!(window.ORVUMPlatform&&ORVUMPlatform.isOpen())){S.menu=false;render();var m=document.querySelector('.mnub');if(m)m.focus();return}
if(e.key==='Escape'&&S.rdy&&!(window.ORVUMPlatform&&ORVUMPlatform.isOpen())){S.rdy='';render()}});

/* ---------- table, render ---------- */
var ROWS=[
['signup','Sign-up form, e-mail confirmation, owner sign-in','Creates the business and the owner','None. The prototype signs in with an access code, not an identity','FND-AUTH · #305 step D (MAIN has not admitted it as a lane)'],
['signup','Choice of track A / B','Two ways in, per ODR 2026-09-28','No screen; the rule is in the ODR','#496 · #36'],
['signup','Empty workspace per session + "reset"','D30: a path from zero','None. The demo always has Aurelle','no dev ticket yet'],
['start','Company form; store / warehouse / online / till and code','Places that your files refer to','None. Connect is tied to the sample\'s locations','no dev ticket yet'],
['start','Remove S01 from about 36 places','A new workspace has no S01 code','It is in the prototype (per the handoff note)','no dev ticket yet'],
['start','"First steps" checklist computed from the workspace','What unlocks the next step','None','no dev ticket yet'],
['start','CSV templates, file load, "ORVUM understood"','A file "as it should be", every row accounted for','Prototype: Connect with files; no product','#36'],
['start','Opening stock → stock ledger','Stock in the system','No write to the ledger: HOLD','#100 HOLD'],
['start','"No data yet" states; known / assumption / unknown','An honest first day','None on any screen','#496 · ODR cold start'],
['start','First sale · first delivery','Entry to the till and receiving','Prototype till exists; receiving has no HTTP door','#1376 · #99 STOP'],
['people','People list, roles, stores','Who can do what and where','Prototype: rights for existing people','#305 · FND-AUTH'],
['people','Invitation: name, role, stores → one-time link','The person gets a link','None','FND-AUTH · #305 step D; #930 6744091817'],
['people','Reset = new link; lockout; log','The admin cannot read or set a PIN','None','FND-AUTH · #305 step D'],
['people','Access change with a reason and a second confirmation','Rights under control','Prototype: access.grant / visibility / stores','#305 · FND-AUTH'],
['emp','Employee chooses a PIN from the link','Only they know it; a hash','None','FND-AUTH · #305 step D'],
['disc','Loyalty levels with the business\'s own names','The business sets its levels','None. Prototype: a client discount by tier as an amount, amounts 0','#826 (part); the rest is not admitted'],
['disc','A rule as a sentence; second-person confirmation; versions','Discounts by rules an admin wrote','None','#826 · owner law §17.2 (per #930 6744805975)'],
['disc','Never-discounted list and seller limits','Exceptions and rights','None','#826'],
['disc','Combining rules: a conflict is not resolved silently','CONFLICTING_POLICY instead of an agent\'s pick','None','#826 · AGENTS.md law'],
['disc','Selling below cost (P-12): note, "Confirmed", who confirmed','Not a block, no PIN, per boutique, off by default','None','#826 (not admitted) + boutique settings; #930 6745800684'],
['disc','Basket test and "why this price"; VAT rate from the company setting','An explanation on every line','None; the till (#1376) applies the tier discount','#1376 · #826'],['start','Owner and staff sign-in used by the first steps','Each step runs as a signed-in owner','None; the prototype uses an access code','FND-AUTH · #305 step D'],
['st','Company and stores overview: places, tills, warehouse, online','What exists in this workspace','None; Connect maps to the sample\'s locations','no dev ticket yet'],
['rl','Role matrix as See / Do / Approve; scoped grants for admins','Rights by role, store and scope; admin by title has none','Prototype: role templates and access.grant for existing people','#305 · FND-AUTH · AU-1'],
['cm','Commission plans: OFF / individual / pool / hybrid / split / progressive / GP-based / target bonus / brand overlay; versions, start date, approval, history','One versioned policy engine; nothing accrues unless approved','None','#754 · SA-OS §F (not admitted)'],
['cm','Commission Simulator on past data before activation','See the cost of a plan before it is on','None. A proposal: needs overlap review and owner acceptance','proposal · no dev ticket yet'],
['nt','Notification classes, recipients, channels, quiet hours, escalation, lifecycle','Governed notifications; security notices cannot be disabled','None','#726 · SA-OS §G (not admitted)'],
['rc','Recognition: who may award, badges for confirmed events, public wall (off by default), feed moderation, no client data in posts','Academy = learning + community + recognition (P-15)','None','v1 if no delay to v1 (owner, 10 Nov) · ticket pending #930; owner-approved guardrails 10 Nov; code via #930 → #361/#310'],
['ig','Data sources and Import Lab: every row accounted for','Trust before use','Prototype: Connect with files; no product','#36'],
['ag','Agents & autonomy (L0 / L1), company policies with a named approver','Agents prepare, people approve','Prototype: simulated levels','no dev ticket yet'],
['pc','Product card: variants, barcodes, price change prepared and approved, cost hidden from advisors, stock not connected','One place where a price changes','Domain package packages/product exists; no screen or HTTP door (directory listing only)','#4 · #100 HOLD for stock'],
['ct','Contracts and obligations: terms, deadlines, named-person confirmation','Obligations the business can see','None. Outside v1','outside v1 · no dev ticket yet'],
['dv','Developer platform: API clients with narrow rights, external agents','External programs without authority over money or stock','None. Outside v1','outside v1 · no dev ticket yet'],
['pf','ORVUM Platform (one Deep Dive): full-screen table with drill-down, Σ check and Inspector','One place to verify any number','None','no dev ticket yet · asked in #930'],
['st','Who confirms transfers (tenant setting) next to the transfer mode','The tenant chooses who confirms a stock transfer','None','illustration · no dev ticket yet · transfer mode POS-17/26'],
['st','Till rules (tenant settings): return window, hold, sale period, WhatsApp receipt template','The tenant sets the till rules; the owner approves the WhatsApp text','None','illustration · no dev ticket yet · rules decided in the POS session (#1440)'],
['st','Selling before goods are received: Rule A (sell from the incoming order) or Rule B (no sale before receipt)','The tenant chooses the rule; Rule B is the recommendation','None','#826'],
['st','More business rules: rounding step, receipt choice, quarantine, label printing, shortage timer, brand to store, client duplicates, commission split confirmation, leave approval, collection types, remembered colours and grids, external orders, supplier discount, Attention Budget, sell-through target, core sizes, transfer cost, ageing threshold, transfer alert, hold end time, release before payment, till float, blind cash count, phone format','Every business rule a module shows has a place in Settings','None','illustration · no dev ticket yet · SET-A28-04 · NOT APPROVED'],
['st','Finance rules: approval limit, unmatched card payments, refund without a receipt, gift card expiry, supplier claim reminder','Every finance rule a module shows has a place in Settings','None','illustration · no dev ticket yet · SET-A28-12 · NOT APPROVED'],
['st','Customers rules: client matching (digits), VIP alarm, consent re-check, recent-purchase window','Every customer rule a module shows has a place in Settings','None','illustration · no dev ticket yet · SET-A28-13 · NOT APPROVED']

];
function tbl(){var h='<thead><tr><th>Screen</th><th>Element</th><th>Promise</th><th>Code today</th><th>Ticket / status</th></tr></thead><tbody>';ROWS.forEach(function(r){h+='<tr'+(r[0]===S.tab?' class="hl"':'')+'><td class="mono">'+r[0]+'</td><td><b>'+r[1]+'</b></td><td>'+r[2]+'</td><td>'+r[3]+'</td><td><span class="tag">'+r[4]+'</span></td></tr>'});document.getElementById('tbl').innerHTML=h+'</tbody>'}
function frameHTML(){return {signup:signup,start:start,people:people,emp:emp,disc:disc,ru:ruFrame,cm:commission,nt:notif,rc:recog,rl:roles,st:stores,ig:connect,ag:agents,pc:product,ct:contracts,dv:devplat}[S.tab]()}
function render(){
  try{mposRender()}catch(e){}
  DOC.setAttribute('data-motion',S.motion);
  ['dev','motion','scale','w'].forEach(function(k){var seg=document.getElementById('seg-'+k);Array.prototype.forEach.call(seg.children,function(b){b.setAttribute('aria-pressed',String(b.dataset.v===String(S[k])))})});
  document.getElementById('steps').innerHTML=TABS.map(function(t){return '<button data-tab="'+t[0]+'"'+(S.tab===t[0]?' aria-current="step"':'')+'>'+t[1]+'</button>'}).join('');
  document.getElementById('stage').innerHTML='<div class="viewport" id="vp"><div class="scaler" id="sc">'+frameHTML()+'</div></div>';
  if(S.dd&&!S.pfOn&&S.tab!=='signup'&&S.tab!=='emp'&&S.tab!=='ru')openPlatform();
  S.enter=false;S.just='';tbl();fit();
}
function fit(){var vp=document.getElementById('vp'),sc=document.getElementById('sc'),note=document.getElementById('scalenote');var phone=S.dev==='p';var bare=DOC.hasAttribute('data-bare');document.getElementById('grp-scale').style.display='none';document.getElementById('grp-w').style.display=phone?'none':'';if(!vp)return;
  var w=phone?390:+S.w,avail=vp.clientWidth;sc.style.setProperty('--fw',(bare&&!phone)?'100vw':S.w+'px');
  vp.classList.toggle('scroll',!bare&&avail<w);sc.style.width=(bare&&!phone)?'100%':w+'px';sc.style.transform='';sc.style.height='';
  note.textContent=(phone?'Phone 390 px':'Desktop '+S.w+' px')+' · no scaling (K-06): a narrower window scrolls; text is never below 12.5 px, table text never below 13.5 px.'}
window.addEventListener('resize',fit);
function liveSentence(){var e=document.getElementById('sent');if(e)e.innerHTML=sentence(S.f)}
document.addEventListener('input',function(e){var t=e.target;if(t.dataset&&t.dataset.pin!==undefined){var bt=document.getElementById('pinbtn');if(bt)bt.disabled=!/^\d{6}$/.test(t.value);return}if(t.dataset&&t.dataset.bind){S.f[t.dataset.bind]=t.value;if(t.dataset.bind.charAt(0)==='r')liveSentence()}});
document.addEventListener('change',function(e){var t=e.target;
  if(t.dataset.bind){S.f[t.dataset.bind]=t.value;liveSentence();if(t.dataset.bind==='vat0')render();if(t.dataset.bind==='rwhere'){var on1=t.value==='online';if(on1!==/online shop/.test(S.f.rhow||'')&&S.f.rhow)S.f.rhow='';render()}}
  if(t.dataset.chk){S.f[t.dataset.chk]=t.checked;liveSentence()}
  if(t.dataset.comb!==undefined){S.combine=t.dataset.comb;H('Rule combination chosen: '+t.dataset.comb);render()}
  if(t.dataset.testlevel!==undefined){S.testLevel=t.value;render()}
  if(t.dataset.bc&&S.bcSel){var q=t.dataset.bc.split(':');bcCfg(S.bcSel)[q[0]][q[1]]=t.checked;H('Below cost setting changed for '+S.bcSel);render()}
  if(t.dataset.bcsel!==undefined){S.bcSel=t.value||'';if(S.bcSel)bcCfg(S.bcSel);render()}});
document.addEventListener('click',function(e){
  if(inPlatform(e))return;
  if(e.target.id==='mnuov'){S.menu=false;render();return}
  var d=e.target.closest('[data-dd]');if(d&&!e.target.closest('button[data-act]')){S.dd=d.dataset.dd;S.ddt='src';render();return}
  var r=e.target.closest('tr[data-act]');var b=e.target.closest('button')||r;if(!b)return;var seg=b.parentElement;
  if(seg&&seg.id&&seg.id.indexOf('seg-')===0&&b.dataset.v!==undefined){var k=seg.id.slice(4);S[k]=b.dataset.v;if(k==='dev')sset('sc-dev',S.dev);if(k==='motion')sset('sc-motion',S.motion);render();return}
  if(b.dataset.tab){S.tab=b.dataset.tab;S.enter=true;S.dd=null;render();return}
  if(b.dataset.lv){S.lv[S.tab]=b.dataset.lv;S.dd=null;render();return}
  if(b.dataset.sub){S.sub=b.dataset.sub;render();return}
  if(b.dataset.ddt){S.ddt=b.dataset.ddt;render();return}
  var a=b.dataset.act;if(!a)return;var v=b.dataset.v,f=S.f;
  if(a==='ddopen'){S.dd=({start:'steps',people:'people',disc:'rules'}[S.tab]||DDDEF[S.tab]||'steps');S.ddt='src';render()}
  else if(a==='ddclose'){S.dd=null;render()}
  else if(a==='pinsave'){var w=empWho();S.empDone=w.name;if(w.state==='invited'){w.state='signed';S.log.push({t:'First sign-in: '+esc(w.name),s:'The employee chose their own PIN. The admin did not see it.'});H('First sign-in: '+w.name)}render()}
  else if(a==='menu'){S.menu=!S.menu;render();var mb=document.querySelector('.mnub');if(mb)mb.focus()}
  else if(a==='menuclose'){S.menu=false;render();var mb2=document.querySelector('.mnub');if(mb2)mb2.focus()}
  else if(a==='track'){S.track=v;render()}
  else if(a==='sample1'){f.name='Alex Sample';f.email='alex@example.test';f.biz='Sample Retail Ltd';S.track=S.track||'B';render()}
  else if(a==='create'){var m=['name','email','biz'].filter(function(x){return !f[x]});if(!S.track||m.length){S.err.s1=!S.track?'Choose how you start.':'Fill in your name, e-mail and business name.';render();return}S.err.s1='';S.created=true;H('Workspace created: '+f.biz+', track '+S.track);S.tab='start';S.enter=true;render()}
  else if(a==='go'){if(goExtra(v)){S.enter=true;render();return}if(v==='tab:people'){S.tab='people';S.lv.people='det'}else if(v==='tab:disc'){S.tab='disc';S.lv.disc='det'}else if(v==='tab:emp'){S.tab='emp'}else if(v==='invite'){S.tab='people';S.lv.people='det';S.inviteOpen=true}else if(v==='log'){S.lv.people='det';oD('log')}else if(v==='places'||v==='data'){S.lv.start='det';oD(v)}else if(['levels','rules','limits','cost','test'].indexOf(v)>=0){S.sub=v;S.lv.disc='det'}S.enter=true;render()}
  else if(a==='sample2'){oD('places');f.ltype=f.ltype||(S.locs.length?'Warehouse':'Boutique');f.lname=f.ltype==='Boutique'?'Store A':f.ltype==='Warehouse'?'Warehouse':'Online';f.lcode=f.ltype==='Boutique'?'A1':f.ltype==='Warehouse'?'W1':'WEB';f.ltills=f.ltype==='Warehouse'?'0':'1';render()}
  else if(a==='addloc'){if(!f.ltype||!f.lname||!f.lcode){S.err.s2='Choose a type and enter a name and a code.';render();return}if(S.locs.some(function(l){return l.code===f.lcode})){S.err.s2='That code already exists. Codes must be different.';render();return}S.err.s2='';S.locs.push({type:f.ltype,name:f.lname,code:f.lcode,tills:f.ltills||'0'});H('Place added: '+f.lname+' ('+f.lcode+')');S.just='l'+(S.locs.length-1);f.ltype=f.lname=f.lcode=f.ltills='';oD('places');render()}
  else if(a==='load'){S.loaded[v]=true;H('Sample dataset accepted: '+v);S.just=v;oD('data');render()}
  else if(a==='openinv'){S.inviteOpen=true;render()}
  else if(a==='closeinv'){S.inviteOpen=false;S.err.inv='';render()}
  else if(a==='invite'){if(!f.pname||!f.prole||!f.pstores){S.err.inv=S.locs.length?'Enter a name, choose a role and choose where the person works.':'Add a place first: a person needs a place to work.';render();return}S.err.inv='';S.people.push({name:f.pname,role:f.prole,stores:f.pstores,state:'invited'});S.sel=S.people.length-1;S.log.push({t:'Invitation: '+esc(f.pname)+' · '+esc(f.prole),s:'One-time link, valid 48 hours. The employee chooses their own PIN.'});H('Invited: '+f.pname+' ('+f.prole+')');f.pname=f.prole=f.pstores='';S.inviteOpen=false;render()}
  else if(a==='selp'){S.sel=+v;S.accessOpen=false;render()}
  else if(a==='reset'){S.log.push({t:'PIN reset: '+esc(S.people[S.sel].name),s:'A new link was sent. The admin does not see or set the PIN.'});H('PIN reset: '+S.people[S.sel].name);render()}
  else if(a==='reqremove'){var pr=S.people[+v];if(pr){pr.rmReq=true;S.log.push({k:'rm',ok:false,t:'Access removal: '+esc(pr.name),s:'Needs a second person on their own device. Blocked while the person has open items.'});H('Access removal requested: '+pr.name);oD('log')}render()}
  else if(a==='confremove'){var lg2=S.log[+v];if(lg2){lg2.ok=true;var nm=lg2.t.replace('Access removal: ','');S.people.forEach(function(q){if(esc(q.name)===nm){q.state='removed';q.rmReq=false}});H('Access removal confirmed by a second person (simulated)')}render()}
  else if(a==='confchg'){var lg=S.log[+v];if(lg){lg.ok=true;H('Access change confirmed by a second person (simulated)')}render()}
  else if(a==='openchg'){S.accessOpen=true;render()}
  else if(a==='closechg'){S.accessOpen=false;S.err.chg='';render()}
  else if(a==='reqchg'){if(!f.carea||!f.clev||!f.cwhy){S.err.chg='Choose an area and a level and write why.';render();return}S.err.chg='';S.log.push({k:'chg',ok:false,t:'Access change: '+esc(S.people[S.sel].name)+' · '+esc(f.carea)+' → '+esc(f.clev),s:'Where: '+esc(f.cwhere||'everywhere')+' · until: '+esc(f.cuntil||'no end date')+' · why: '+esc(f.cwhy)});H('Access change requested: '+S.people[S.sel].name);f.carea=f.clev=f.cwhere=f.cuntil=f.cwhy='';S.accessOpen=false;oD('log');render()}
  else if(a==='addlevel'){if(!f.lvname||!f.lvhow){S.err.lv='Enter a name and choose how a client gets the level.';render();return}if(S.levels.some(function(l){return l.name.toLowerCase()===f.lvname.toLowerCase()})){S.err.lv='That level already exists.';render();return}S.err.lv='';S.levels.push({name:f.lvname,how:f.lvhow});H('Level added: '+f.lvname);S.just='lv'+(S.levels.length-1);f.lvname=f.lvhow='';render()}
  else if(a==='saverule'){if(!f.raud||!f.rpct||!f.ron||!f.rwhere||!f.rhow||+f.rpct<=0||+f.rpct>100){S.err.rule='Choose for whom and on what, enter a percentage from 1 to 100, choose where and how it is applied.';render();return}S.err.rule='';var rf=JSON.parse(JSON.stringify(f));S.rules.push({text:sentence(rf),f:rf,status:'pending'});H('Rule #'+S.rules.length+' proposed');S.just='r'+(S.rules.length-1);['raud','rpct','ron','rexc','rgift','rcap','rwhere','rhow'].forEach(function(k){f[k]=''});render()}
  else if(a==='confirm'){S.rules[+v].status='on';H('Rule #'+(+v+1)+' confirmed by a second person (simulated)');render()}
  else if(a==='addnever'){if(!f.nwhat){S.err.nv='Enter a brand, category or item.';render();return}S.err.nv='';S.never.push({what:f.nwhat,why:f.nwhy});H('Added to the never-discounted list: '+f.nwhat);f.nwhat=f.nwhy='';render()}
  else if(a==='savelim'){var la=f.limassoc===''||f.limassoc===undefined?'':+f.limassoc,lm=f.limmgr===''||f.limmgr===undefined?'':+f.limmgr;var bad=[la,lm].some(function(x){return x!==''&&(isNaN(x)||x<0||x>100)});if(bad){S.err.lim='Each limit must be a percentage from 0 to 100.';render();return}if(la!==''&&lm!==''&&lm<la){S.err.lim='The store manager limit cannot be lower than the sales advisor limit.';render();return}if(la===''&&lm===''){S.err.lim='Enter at least one limit, or leave the list empty.';render();return}S.err.lim='';S.limits={assoc:la===''?'':String(la),mgr:lm===''?'':String(lm),saved:true,status:'pending'};H('Seller limits proposed');render()}
  else if(a==='conflim'){S.limits.status='on';H('Seller limits confirmed by a second person (simulated)');render()}
});
document.addEventListener('click',function(e){if(inPlatform(e))return;var o=e.target.closest('[data-rdy]');if(o){S.rdy=o.dataset.rdy;render();return}var c=e.target.closest('[data-rdyclose]');if(c&&S.rdy){if(c.classList.contains('rdyov')&&e.target!==c)return;S.rdy='';render()}});
function goExtra(v){
  var m={cmplans:['cm','plans'],cmsim:['cm','sim'],ntclasses:['nt','classes'],ntquiet:['nt','quiet'],ntlife:['nt','life'],rcrules:['rc','rules'],rcbadges:['rc','badges'],rlgrants:['rl','grants'],agagents:['ag','agents'],agpol:['ag','pol'],pcprice:['pc',''],ctlist:['ct','list'],ctadd:['ct','list'],dvclients:['dv','clients'],igrows:['ig','rows']};
  if(m[v]){S.lv[S.tab]='det';if(m[v][1])S.sub2[m[v][0]]=m[v][1];return true}
  if(v&&v.indexOf('tab:')===0&&['cm','nt','rc','rl','st','ig','ag','pc','ct','dv'].indexOf(v.slice(4))>=0){S.tab=v.slice(4);S.lv[S.tab]='det';return true}
  if(v==='places'||v==='data'){if(S.tab!=='start'){S.tab='start'}return false}
  return false;
}
document.addEventListener('change',function(e){var t=e.target;
  if(t.dataset.nc){var q=t.dataset.nc.split(':');S.nc[q[0]]=S.nc[q[0]]||{};S.nc[q[0]][q[1]]=t.value;render()}
  if(t.dataset.t3){var p=t.dataset.t3.split(':');if(p[0]==='wall')S.rc.wall=t.checked;else if(p[0]==='aw')S.rc.aw[p[1]]=t.checked;else if(p[0]==='mod')S.rc.mod[p[1]]=t.checked;render()}
  if(t.dataset.bind==='cmtype'||t.dataset.bind==='cmsimsel')render();
  if(t.dataset.chk==='qshift'||(t.dataset.bind==='qstart'||t.dataset.bind==='qend'))render();
});
document.addEventListener('click',function(e){
  if(inPlatform(e))return;
  var b=e.target.closest('button');if(!b)return;
  if(b.dataset.sub2){var q=b.dataset.sub2.split(':');S.sub2[q[0]]=q[1];render();return}
  var a=b.dataset.act;if(!a)return;var v=b.dataset.v,f=S.f;
  if(a==='cmsave'){if(!f.cmtype||!f.cmfrom||(f.cmtype!==CMT[0]&&f.cmrate==='')||(f.cmtype!==CMT[0]&&f.cmrate===undefined)||!f.cmscope){S.err.cm='Choose a plan type, a rate, a scope and a valid-from date (in the future).';render();return}if(f.cmtype!==CMT[0]&&(isNaN(+f.cmrate)||+f.cmrate<0||+f.cmrate>100)){S.err.cm='The rate must be a percentage from 0 to 100.';render();return}if(f.cmfrom<=TODAY_ISO){S.err.cm='The start date must be in the future (after Mon 9 Nov 2026).';render();return}S.err.cm='';S.cm.drafts.push({type:f.cmtype,rate:f.cmrate,basis:f.cmbasis||'Eligible net sales excl. VAT',scope:f.cmscope,from:f.cmfrom,t1:f.cmt1,r2:f.cmr2,st:'draft'});H('Commission plan v'+S.cm.drafts.length+' saved as draft');['cmtype','cmrate','cmbasis','cmt1','cmr2','cmscope','cmfrom'].forEach(function(k){f[k]=''});render()}
  else if(a==='cmsubmit'){S.err.cmap='';S.cm.drafts[+v].st='wait';H('Commission plan v'+(+v+1)+' submitted for approval');render()}
  else if(a==='cmapprove'){var cur=S.cm.drafts[+v],clash=S.cm.drafts.map(function(x,j){return [x,j]}).filter(function(y){return y[1]!==+v&&(y[0].st==='appr'||y[0].st==='active')&&(y[0].scope===cur.scope||y[0].scope==='All stores'||cur.scope==='All stores')})[0];if(clash){S.err.cmap='Plan v'+(clash[1]+1)+' is already approved for '+clash[0].scope+'. Only one plan can be active in an area at a time: replace it first.';render();return}S.err.cmap='';cur.st='appr';H('Commission plan v'+(+v+1)+' approved by a second person (simulated); starts '+fmtD(cur.from));render()}
  else if(a==='cmrun'){var i=+(String(f.cmsimsel||'d0').slice(1));var d=S.cm.drafts[i];if(d){S.cm.sim=simulate(d);d.simmed=true;H('Simulation run for plan v'+(i+1)+' on W44')}render()}
  else if(a==='addbadge'){if(!f.bname||!f.bev){S.err.rc='Enter a badge name and choose the confirmed event it recognises.';render();return}S.err.rc='';S.rc.badges.push({n:f.bname,e:f.bev});H('Badge defined: '+f.bname);f.bname=f.bev='';render()}
  else if(a==='addgrant'){if(!f.gwho||!f.garea||!f.glv||!f.gwhy){S.err.gr='Name the person, area and level, and write why.';render();return}S.err.gr='';S.grants.push({who:f.gwho,area:f.garea,lv:f.glv,scope:f.gscope||'all stores',until:f.guntil||'no end date',why:f.gwhy});H('Scoped grant requested: '+f.gwho);f.gwho=f.garea=f.glv=f.gscope=f.guntil=f.gwhy='';render()}
  else if(a==='confgrant'){var gg=S.grants[+v];if(gg){gg.ok=true;H('Scoped grant confirmed by a second person (simulated)')}render()}
  else if(a==='tplok'){S.tpl=true;H('Role templates confirmed (version 1)');render()}
  else if(a==='ncrec'){S.nc[+v]={rec:'Affected person and owner',ch:'Push',ver:1};H('Notification recommendation confirmed (version 1): '+NC[+v][0]);render()}
  else if(a==='xfsave'){var nv=f.xfwho;if(!nv){S.err.xf='Choose who confirms transfers.';render();return}if(nv===S.xf.val){S.err.xf='No change: this is already saved.';render();return}S.err.xf='';var old=S.xf.val;S.xf.ver+=1;S.xf.log.push({from:old,to:nv,ver:S.xf.ver});S.xf.val=nv;H('Who confirms transfers: '+(old||'not set')+' → '+nv+' (version '+S.xf.ver+')');render()}
  else if(a==='trsave'){var T=S.tr,k=v,E=function(m){S.err[k==='sale'?'trsale':'tr'+k]=m;render()},lg=function(w,fr,to,ver){T.log.push({what:w,from:fr,to:to,ver:ver});H(w+': '+(fr||'not set')+' → '+to+' (version '+ver+')')};
    Object.keys(S.err).forEach(function(q){if(/^t[2r]/.test(q))S.err[q]=''});
    if(k==='ret'||k==='rb'||k==='hold'){var nv=f['tr'+k],lab={ret:'Return window for advisors',rb:'Selling before goods are received',hold:'Hold'}[k];if(!nv)return E('Choose a value first.');if(nv===T[k].val)return E('No change: this is already saved.');var o=T[k].val;T[k].ver+=1;T[k].val=nv;lg(lab,o,nv,T[k].ver);render()}
    else if(k==='sale'){var fr=f.trfrom,to=f.trto;if(!fr||!to)return E('Enter the start and the end date.');if(to<fr)return E('The end date cannot be before the start date.');if(fr===T.sale.from&&to===T.sale.to)return E('No change: this is already saved.');var os=T.sale.ver?T.sale.from+' to '+T.sale.to:'';T.sale.ver+=1;T.sale.from=fr;T.sale.to=to;lg('Sale period',os,fr+' to '+to,T.sale.ver);render()}
    else if(k==='wa'){var tx=(f.trwa||'').trim();if(tx.length<10)return E('Write the message text (at least 10 characters).');if(tx.length>600)return E('The text is too long (600 characters at most).');if(tx===T.wa.text)return E('No change: this text is already saved.');var ow=T.wa.ver?'draft':'';var was=T.wa.ok;T.wa.ver+=1;T.wa.text=tx;T.wa.ok=false;lg('WhatsApp receipt template',ow,'draft'+(was?' (approval withdrawn, approve again)':' (not approved)'),T.wa.ver);render()}}
  else if(a==='trapprove'){var W=S.tr.wa;S.err.trwa='';if(!W.ver){S.err.trwa='Save the message text first. There is nothing to approve yet.';render();return}if(W.ok){S.err.trwa='No change: this text is already approved.';render();return}W.ok=true;W.okver=W.ver;S.tr.log.push({what:'WhatsApp receipt template',from:'draft',to:'approved by the owner',ver:W.ver});H('WhatsApp receipt template approved by the owner (version '+W.ver+')');render()}
  else if(a==='t2save'){var R=t2rules().filter(function(x){return x.k===v})[0],st=S.t2[v]||(S.t2[v]={ver:0,val:''}),E=function(msg){S.err['t2'+v]=msg;render()};Object.keys(S.err).forEach(function(q){if(/^t[2r]/.test(q))S.err[q]=''});
    var vals=R.f.map(function(x,i){return f['t2'+v+i]||''});
    var OPT=(v==='rfn'&&vals[0]&&vals[0]!=='Up to an amount')||(v==='gcx'&&vals[0]&&vals[0]!=='After a number of months');
    if(vals.some(function(x,i){return !x&&!(i===1&&OPT)}))return E('Choose or enter every value first.');
    if(OPT)vals=[vals[0]];
    if(v==='apl'){var ap=+vals[0];if(!(ap>=0&&ap<=1000000))return E('Enter a limit between 0 and 1,000,000.');vals[0]='€'+ap.toLocaleString('en-US')}
    if(v==='umc'||v==='clm'){var dn=+vals[0];if(!(dn>=1&&dn<=60&&dn%1===0))return E('Enter whole days, 1–60.');vals[0]=dn+' days'}
    if(v==='rfn'&&vals.length>1){var rv=+vals[1];if(!(rv>0&&rv<=10000))return E('Enter an amount between 1 and 10,000.');vals[1]='€'+rv}
    if(v==='gcx'&&vals.length>1){var gm=+vals[1];if(!(gm>=1&&gm<=120&&gm%1===0))return E('Enter whole months, 1–120.');vals[1]=gm+' months'}

    if(v==='col'){var ts=vals[0].split(',').map(function(x){return x.trim()}).filter(Boolean);if(ts.length<1||ts.length>12||ts.some(function(x){return x.length>24}))return E('Enter 1–12 types, separated by commas, up to 24 characters each.');vals[0]=ts.join(', ')}
    var NV={att:['Enter whole decisions per day, 1–50.',1,50,1,' per day'],stt:null,xfc:['Enter a cost between 0 and 500.',0,500,0,' €'],age:['Enter whole days, 1–730.',1,730,1,' days']};
    if(v==='mat'){var md=+vals[0],ld=+vals[1];if(!(md>=3&&md<=15&&md%1===0)||!(ld>=3&&ld<=15&&ld%1===0))return E('Enter whole digits between 3 and 15 in both fields.');if(ld<md)return E('The digits compared cannot be fewer than the minimum digits.');vals[0]=md+' digits minimum';vals[1]='compare last '+ld}
    if(v==='vip'||v==='win'){var vd=+vals[0],mx=v==='vip'?365:730;if(!(vd>=1&&vd<=mx&&vd%1===0))return E('Enter whole days, 1–'+mx+'.');vals[0]=vd+' days'}
    if(v==='con'){var cm=+vals[0];if(!(cm>=1&&cm<=60&&cm%1===0))return E('Enter whole months, 1–60.');vals[0]=cm+' months'}
    if(v==='tal'){var td=+vals[0];if(!(td>=1&&td<=30&&td%1===0))return E('Enter whole days, 1–30.');vals[0]=td+' days'}
    if(v==='flt'){var fl=+vals[0];if(!(fl>=0&&fl<=5000))return E('Enter a float between 0 and 5,000.');vals[0]='€'+fl}
    if(v==='pho'){var pf=vals[1].trim();if(pf.length<5||pf.length>24||!/^\+?[0-9X ()-]+$/.test(pf))return E('Write the format with digits, X for a digit and spaces, 5–24 characters.');vals[1]=pf}
    if(v==='att'||v==='xfc'||v==='age'){var q=NV[v],nn=+vals[0];if(!(nn>=q[1]&&nn<=q[2])||(q[3]&&nn%1!==0))return E(q[0]);vals[0]=(v==='xfc'?'€'+nn:nn+q[4])}
    if(v==='stt'){var tt=+vals[1];if(!(tt>0&&tt<=100))return E('Enter a target between 1 and 100 %.');vals[1]=tt+' %'}
    if(v==='cor'){var cs=vals[1].split(',').map(function(x){return x.trim()}).filter(Boolean);if(cs.length<1||cs.length>20||cs.some(function(x){return x.length>8}))return E('Enter 1–20 sizes, separated by commas, up to 8 characters each.');vals[1]=cs.join(', ')}
    if(v==='sdc'){var dd=+vals[0];if(!(dd>=0&&dd<=100))return E('Enter a discount between 0 and 100.');vals[0]=dd+' %'}
    if(v==='sht'){var w=+vals[0],wr=+vals[1];if(!(w>=1&&w<=30&&wr>=1&&wr<=60&&w%1===0&&wr%1===0))return E('Enter whole days: wait 1–30, write to the brand 1–60.');if(wr<=w)return E('Writing to the brand must come after the waiting time.')}
    var nv=vals.join(' · ');if(v==='sht')nv='wait '+vals[0]+' days, write after '+vals[1]+' days';if(nv===st.val)return E('No change: this is already saved.');
    var old=st.val;st.ver+=1;st.val=nv;S.tr.log.push({what:R.t,from:old,to:nv,ver:st.ver});H(R.t+': '+(old||'not set')+' → '+nv+' (version '+st.ver+')');render()}
  else if(a==='t2reset'){var st2=S.t2.mem||(S.t2.mem={ver:0,val:''});Object.keys(S.err).forEach(function(q){if(/^t[2r]/.test(q))S.err[q]=''});if(!st2.ver||st2.val==='On · reset'){S.err.t2mem=st2.ver?'No change: nothing is remembered since the last reset.':'Nothing is remembered yet, so there is nothing to reset.';render();return}st2.ver+=1;var o2=st2.val;st2.val='On · reset';S.tr.log.push({what:'Remembered colours and size grids',from:o2,to:'reset (all remembered values cleared)',ver:st2.ver});H('Remembered colours and size grids: reset (version '+st2.ver+')');render()}
  else if(a==='agon'){S.ag[+v]=1;H(AG[+v]+': L1 requested');render()}
  else if(a==='agok'){S.ag[+v]=2;H(AG[+v]+': L1 approved by the owner (simulated)');render()}
  else if(a==='addpol'){if(!f.ptitle||!f.prule){S.err.pol='Enter a policy name and the rule.';render();return}S.err.pol='';S.pol.push({t:f.ptitle,r:f.prule});H('Policy drafted: '+f.ptitle);f.ptitle=f.prule='';render()}
  else if(a==='addprice'){if(!f.pnew||+f.pnew<=0){S.err.pc='Enter a new price above zero.';render();return}S.err.pc='';S.pf.chg.push({p:+f.pnew,why:f.pwhy});H('Price change prepared: '+eur(+f.pnew));f.pnew=f.pwhy='';render()}
  else if(a==='ctterm'){S.ctOpen=S.ctOpen===v?'':v;render()}
  else if(a==='ctok'||a==='ctwrong'){var p=v.split(':');S.cts[+p[0]].terms[+p[1]].st=a==='ctok'?'ok':'wrong';H('Contract term '+(a==='ctok'?'confirmed':'marked misread'));render()}
  else if(a==='addcontract'){S.cts.push({name:'Brand A · Distribution agreement',meta:'Sample LP-0001 · invented · read by the buying agent, not by a person',terms:[{n:'§4.1 Minimum order',st:'cand',q:'The Retailer shall place orders of not less than EUR 80,000 at wholesale prices for each season.',p:'page 2, clause 4.1',dl:'Wed 11 Nov 2026 (FW27 order window)'},{n:'§14.2 Automatic renewal',st:'cand',q:'This Agreement shall renew automatically for successive periods of one year unless either party gives written notice of non-renewal at least ninety days before expiry.',p:'page 5, clause 14.2 (scan: check against the paper)',dl:'Mon 7 Dec 2026: last day to give notice (90 days before expiry on Sun 7 Mar 2027)'}]});render()}
  else if(a==='addclient'){var sc=[];if(f.sc1)sc.push('catalogue');if(f.sc2)sc.push('stock');if(f.sc3)sc.push('order drafts');if(!f.cname||!sc.length){S.err.cl='Enter a name and choose at least one right.';render();return}S.err.cl='';S.cls.push({name:f.cname,scopes:sc});H('API client created: '+f.cname);f.cname='';f.sc1=f.sc2=f.sc3=false;render()}
});

document.addEventListener('toggle',function(e){var d=e.target;if(d.tagName==='DETAILS'&&d.dataset.key){var k=d.dataset.key,has=S.open.indexOf(k)>=0;if(d.open&&!has)S.open+=' '+k;if(!d.open&&has)S.open=S.open.split(' ').filter(function(x){return x!==k}).join(' ')}},true);
render();
})();

