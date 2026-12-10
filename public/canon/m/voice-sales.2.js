
(function(){
var C={"title": "Ask ORVUM · Sales Edition", "h1": "Ask ORVUM · Sales Edition", "issue": "#252", "lead": "Stock, clients and policies for the advisor, by text or voice, each answer with its source.", "role": "Sales Advisor", "avatar": "A", "store": "Del Mar", "menu": {"now": "Ask ORVUM Sales", "all": ["Sell", "My clients", "Client 360", "Delivery Match", "My Day", "Tasks & Jobs", "Academy", "Team feed", "Recognition", "My performance", "Ask ORVUM Sales"]}, "askHint": "product, client, policy", "nextPrimary": 0, "eyebrow": "Workspace · Ask ORVUM · Sales Edition", "h2": "Ask ORVUM · Sales Edition", "phrase": "Last shift: <b>31 questions</b>, <b>27 with a source</b>, as of Mon 9 Nov 07:00.", "dock": {"said": "Do we have the Court Sneaker in white, size 42, at Del Mar?", "read": "Correct: Court Sneaker, white, size 42, Del Mar stock?", "ans": "Del Mar: 1 pair on the shelf in size 42. Not reserved.", "src": "Stock · Del Mar · internally reported · as of Mon 9 Nov 07:00", "rule": "Voice never changes a price, discount or order, and never reserves, sends or charges. The conversation is not stored."}, "main": {"type": "convo", "label": "Ask ORVUM · Sales Edition", "who": "Anna V.", "ph": "Ask about stock, a client or a policy", "scenarios": [{"q": "Do we have the Court Sneaker in white, size 42, at Del Mar?", "agent": "Stock agent", "agentFull": "Stock agent v0.1", "a": ["<b>Del Mar: 1 pair in 42. Parklane has 2.</b>"], "srcShort": "Source: stock, Del Mar", "more": ["Del Mar: 1 pair on the shelf in size 42, white. None reserved, none on hold.", "Parklane has 2 pairs in size 42 (counted Sat 7 Nov, 2 days old). 1 more pair is in transit from the supplier and is <b>not sellable until it is received</b>."], "src": [{"t": "Stock · Del Mar · internally reported", "dd": "Stock · Del Mar"}, {"t": "Stock · Parklane · stale (2 days)", "dd": "Stock · Parklane"}, {"t": "Supplier delivery · in transit", "dd": "Delivery in transit"}], "actions": [{"t": "Open the item"}, {"t": "Ask to reserve"}], "foot": "Prepared, not sent: a reservation request goes to the store manager. Nothing is reserved until it is approved."}, {"q": "What should I offer Sofia with the bag?", "agent": "Clienteling agent", "agentFull": "Clienteling agent v0.1", "a": ["<b>Offer the Silk scarf, Sable. 3 in stock at Del Mar.</b>"], "srcShort": "Source: Client 360, price book", "more": ["Why: Sofia bought a knit in March and a card holder in August, and the Dior Medium Bag she loves pairs with it.", "<b>Told by the client:</b> prefers neutral colours, no visible logos (Mar 2026). <b>Model guess, not confirmed:</b> likes small leather goods.", "Price from the price book: €320.00 incl. VAT · VAT 19% · company setting. No discount is offered here."], "src": [{"t": "Client 360 · explicit preference", "dd": "Client 360 · explicit"}, {"t": "Client 360 · inferred, not confirmed", "dd": "Client 360 · inferred"}, {"t": "Price book · Del Mar", "dd": "Price book · Del Mar"}], "actions": [{"t": "Show the scarf"}, {"t": "More evidence"}], "foot": "Consent on record: WhatsApp birthday messages yes, email no. ORVUM can prepare a WhatsApp draft for you to review; nothing is sent. Discounts are applied only in the Discount step."}, {"q": "How do I process a return with a gift card?", "agent": "Help agent", "agentFull": "Help agent v0.1", "warn": 1, "a": ["<b>Two return policies apply (v3 and v4). Ask the store manager.</b>"], "srcShort": "Source: Returns policy v3, v4", "more": ["<b>Two versions of the returns policy are in force for gift cards (v3 and v4). ORVUM does not pick one.</b>", "Common steps in both: open the sale in Returns, scan the items, choose the reason. Where the money goes (original tender, store credit or gift card) differs between v3 and v4.", "Ask the store manager which version applies, or open the policy."], "src": [{"t": "Returns policy v3 · sample text", "dd": "Returns policy v3"}, {"t": "Returns policy v4 · sample text", "dd": "Returns policy v4"}], "actions": [{"t": "Open Returns"}, {"t": "Open the policy"}], "foot": "Policy conflict. Refunds are done by you on the Returns screen, never by voice or chat. The refund limit needing manager approval is a store setting."}]}, "kpis": [{"l": "Questions", "n": "31", "d": "last shift, Del Mar", "f": "metadata only · illustrative", "dd": "Questions · last shift"}, {"l": "With a source", "n": "27", "d": "87% of questions", "f": "source named in each", "dd": "Answered with a source"}, {"l": "Refused by rule", "n": "4", "d": "reasons in Details", "f": "button on screen only", "dd": "Refused"}, {"l": "Asked by voice", "n": "12", "d": "39% of questions", "f": "metadata only · illustrative", "dd": "Asked by voice"}], "next": {"t": "Show the pair, white, 42", "p": "Opens the item in Del Mar. Nothing is reserved or sent.", "b": ["Show the pair", "More evidence"], "who": "Decided by: you"}, "att": [{"c": "w", "t": "Parklane stock count is 2 days old", "s": "Size 38 availability there is preliminary", "dd": "Stock · Parklane"}, {"c": "w", "t": "Gift-card returns: two policies", "s": "The store manager must say which applies", "dd": "Returns policy v3"}, {"c": "n", "t": "Sofia M.: WhatsApp birthday OK", "s": "ORVUM can prepare a draft for you to review; email is not allowed", "dd": "Client 360 · explicit"}], "details": {"title": "Questions last shift · Sat 7 Nov (sample)", "cols": ["Time", "Role", "Tool", "Length", "Result"], "rows": [["09:14", "Sales Advisor", "Stock question", "0:12", "answered"], ["10:02", "Sales Advisor", "Client question", "0:18", "answered"], ["11:30", "Sales Advisor", "Policy question", "0:21", "policy conflict shown"], ["13:05", "Sales Advisor", "Voice", "0:06", "refused by rule"], ["15:40", "Sales Advisor", "Stock question", "0:09", "refused by role"]], "note": "Metadata only · synthetic data · next step decided by: you"}, "dd": {"s": [{"b": "Stock position · Del Mar", "s": "physical on hand, reserved, held, in transit shown separately", "e": "read"}, {"b": "Client 360 · permitted fields only", "s": "explicit preferences and model guesses are kept apart", "e": "read"}, {"b": "Returns policy (sample text)", "s": "version and effective date shown with the answer", "e": "read"}, {"n": "Read-only. Missing data is shown as missing, never as zero. illustration — not built yet."}], "c": [{"b": "Available to sell", "s": "on hand − reserved − held; goods in transit or pending receipt are not sellable"}, {"b": "Not shown to a Sales Advisor", "s": "item cost and margin (P-12)"}], "h": [{"b": "What is recorded", "s": "who asked, when, which source answered, how it ended"}, {"b": "What is not recorded", "s": "the words you said or typed, and any audio"}, {"n": "synthetic data · illustrative"}]}, "foot": {"back": [["Ask ORVUM · Sales Edition screen", "Sales Assistant OS §D/§E; Advisor Copilot #252; Ask/BB #831", "illustration — not built yet (issue #252)"], ["“ORVUM prepared” item with its decision line", "Advisor Copilot", "illustration — not built yet (issue #252)"], ["KPI tiles (question counts)", "Voice and question metadata log", "illustration — not built yet (issue #831)"], ["Modules menu (☰ Menu)", "Core shell, DESIGN-CORE K-06", "no dev ticket yet · Core shell"], ["Stock answers", "Inventory position (#100 HOLD), Delivery Match", "illustration — not built yet (issue #831)"], ["Client 360 answers", "Client identity #264, consent rules", "illustration — not built yet (issue #264)"], ["Voice dock", "Voice plan, step 1; OpenAI GPT-Live (owner decision)", "illustration — not built yet (issue #831)"]], "ux": [["Deep Dive (P-16)", "Advisor role: no Deep Dive; the screen shows “available to manager/owner”, without a link."], ["Steps and time", "Measured: none. Taps are not counted for this screen. All time claims are NOT TESTED."], ["Must not be hidden", "Source and freshness of every answer, “not sent / not reserved”, refusals with one next action, “no data”."], ["Verdict", "NOT VERIFIED (author review only; 320 px and 200% zoom not checked). Owner approval: NOT APPROVED."], ["Voice laws", "V-01…V-07 apply. Sphere: the core’s orb (P-18)."]], "note": "Rules: DESIGN-CORE v3.10 @ b5917516 (K-03, K-06, C-06, C-12, P-12, P-13, P-14, P-16…P-20, T-09a, T-11, T-12). Demo day: Mon 9 Nov 2026, 07:00 Cyprus, W45; last week W44; last shift Sat 7 Nov. Synthetic data. Real microphone, WebRTC, Safari and iPhone are not tested."}};

/* P-19: the readiness list is exactly the "Backed by code or illustration" table (C-06): same elements, same issues. */
(function(){var L=[];
 (C.foot&&C.foot.back||[]).forEach(function(r){var m=String(r[2]).match(/#\d{2,5}/g);L.push({e:r[0],i:m?m.join(' · '):String(r[2])})});
 ORVUM_READY.set('screen',L)})();var root=document.documentElement;
var S={lv:'overview',st:(C.states&&C.states[0].id)||'',sc:0,dock:'closed',rm:'0',dd:'s',ddt:''};
try{ if(matchMedia('(prefers-reduced-motion: reduce)').matches) S.rm='1'; }catch(e){}
var q=new URLSearchParams(location.search);
function isBare(){return /(^|[#&])bare\b/.test(location.hash)||q.get('bare')==='1';}
if(q.get('lv')&&/^(overview|details)$/.test(q.get('lv')))S.lv=q.get('lv');
if(q.get('st'))S.st=q.get('st'); if(q.get('sc')&&/^\d$/.test(q.get('sc')))S.sc=+q.get('sc');
if(q.get('dock')&&/^(conn|rest|listen|think|speak|text)$/.test(q.get('dock')))S.dock=q.get('dock');
function applyBare(){if(isBare())root.setAttribute('data-bare','1');else root.removeAttribute('data-bare');}
applyBare();

var WORD={conn:'Connecting…',rest:'Ready to listen',listen:'Listening',think:'Thinking',speak:'Speaking',text:'Voice unavailable — answering in text'};
function slot(size){return '<span class="sph '+(size<=28?'s':'l')+'" role="img" aria-label="ORVUM sphere"></span>';}
function micIc(){return '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5 11a7 7 0 0 0 14 0M12 18v3"/></svg>';}
var IC={spark:'<path d="M12 3l2 6 6 2-6 2-2 6-2-6-6-2 6-2z"/>',menu:'<path d="M4 7h16M4 12h16M4 17h16"/>',bell:'<path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15zM10 20h4"/>',x:'<path d="M6 6l12 12M18 6L6 18"/>'};
function ic(n){return '<svg viewBox="0 0 24 24">'+IC[n]+'</svg>';}
function esc(t){return t;}
/* ---------- blocks ---------- */
function blkConvo(){
  var B=C.main,sc=B.scenarios[S.sc];
  var h='<div class="chat"><span class="eyebrow">'+B.label+'</span><div class="qchips">'+B.scenarios.map(function(s,i){return '<button class="qc" data-sc="'+i+'" aria-pressed="'+(i===S.sc)+'">'+s.q+'</button>';}).join('')+'</div>';
  h+='<div class="msg you"><span class="eyebrow">'+B.who+'</span><p>'+sc.q+'</p></div>';
  h+='<div class="msg'+(sc.warn?' warn':'')+'"><span class="eyebrow">ORVUM · '+sc.agent+'</span>'+sc.a.map(function(p){return '<p>'+p+'</p>';}).join('')+(sc.srcShort?'<span class="small">'+sc.srcShort+'</span>':'')+
     (sc.actions?'<div class="rowb">'+sc.actions.map(function(a,i){return '<button class="btn'+(a.p?' p':'')+'">'+a.t+'</button>';}).join('')+'</div>':'')+
     '<details class="more"><summary>Details</summary>'+(sc.more||[]).map(function(p){return '<p>'+p+'</p>';}).join('')+(sc.agentFull?'<span class="small">Agent: '+sc.agentFull+'</span>':'')+
     '<div class="ev">'+sc.src.map(function(s,i){return C.platform?'<button data-dd="'+s.dd+'"><b>'+(i+1)+'</b>'+s.t+'</button>':'<span class="evc"><b>'+(i+1)+'</b>'+s.t+'</span>';}).join('')+'</div>'+
     '<span class="small">'+sc.foot+'</span></details></div>';
  h+='<div class="inputrow"><input class="input" aria-label="Ask a question" placeholder="'+B.ph+'"><button class="btn p" disabled>Ask</button></div>';
  return h+'</div>';
}
function blkHelp(){
  var B=C.main,h='<div class="row2"><div class="pan"><span class="eyebrow">'+B.listLabel+'</span>'+B.lessons.map(function(l){return '<div class="er st" style="grid-template-columns:10px 1fr auto"><i class="'+l.c+'"></i><div><b>'+l.t+'</b><span>'+l.s+'</span></div><em>'+l.e+'</em></div>';}).join('')+'</div>';
  h+='<div class="pan"><span class="eyebrow">'+B.ctxLabel+'</span><h3 class="h3">'+B.ctx.t+'</h3>'+B.ctx.p.slice(0,1).map(function(p){return '<p style="color:var(--text2);font-size:14px">'+p+'</p>';}).join('')+'<details class="more"><summary>Details</summary>'+B.ctx.p.slice(1).map(function(p){return '<p style="color:var(--text2);font-size:14px">'+p+'</p>';}).join('')+'<span class="small">'+B.ctx.f+'</span></details></div></div>';
  var a=B.ask;
  h+='<div class="pan"><span class="eyebrow">Ask ORVUM</span><div class="msg you"><p>'+a.q+'</p></div><div class="msg'+(a.warn?' warn':'')+'"><span class="eyebrow">ORVUM · '+a.agent+'</span>'+a.a.map(function(p){return '<p>'+p+'</p>';}).join('')+(a.srcShort?'<span class="small">'+a.srcShort+'</span>':'')+'<details class="more"><summary>Details</summary>'+(a.more||[]).map(function(p){return '<p>'+p+'</p>';}).join('')+'<div class="ev">'+a.src.map(function(s,i){return '<span class="evc"><b>'+(i+1)+'</b>'+s.t+'</span>';}).join('')+'</div><span class="small">'+a.foot+'</span></details></div><div class="inputrow"><input class="input" aria-label="Ask about this lesson" placeholder="Ask about this lesson"><button class="btn" disabled>Ask</button></div></div>';
  return h;
}
function blkSettings(){
  var B=C.main,SH=(C.sh&&C.sh[S.st])||{},RW=SH.rows||B.rows;
  return '<div class="pan"><span class="eyebrow">'+B.label+'</span>'+(((SH.confirm!==undefined?SH.confirm:B.confirm))?'<span class="tag ok" style="display:block;width:fit-content;margin:2px 0 8px">'+(SH.confirm!==undefined?SH.confirm:B.confirm)+'</span>':'')+RW.map(function(r){var ctl=r.k==='sw'?'<span class="sw'+(r.on?' on':'')+'" role="img" aria-label="'+(r.on?'on':'off')+' (not built)"></span>':'<span class="tag '+(r.tc||'')+'">'+r.v+'</span>';return '<div class="setrow"><div><b>'+r.l+'</b><span>'+r.d+'</span></div>'+ctl+'</div>';}).join('')+'<span class="small">'+(SH.foot||B.foot)+'</span></div>';
}
function blkSale(){
  var B=C.main,st=S.st;
  var pay=st==='payment',done=st==='done';
  var n=B.lines.length;
  var h='<div class="cart"><span class="eyebrow">'+B.label+' · '+n+(n===1?' item':' items')+'</span><div class="lines">'+B.lines.map(function(l){return '<div class="line"><div class="ph">photo</div><div><b>'+l.t+'</b><span class="small" style="display:block">'+l.s+'</span></div><b>'+l.p+'</b></div>';}).join('')+((!pay&&!done)?'<button class="btn addrow" type="button">Scan an item</button>':'')+'</div>';
  h+='<div class="tot"><div><span>Items</span><span>'+n+'</span></div><div><span>Total incl. VAT</span><span>'+B.total+'</span></div><div><span>VAT 19% · company setting</span><span>'+B.vat+'</span></div><div class="grand"><span>'+(done?'Paid':'To pay')+'</span><span>'+B.total+'</span></div></div>';
  if(!pay&&!done) h+='<div class="rowb"><button class="btn p" style="flex:1" data-go="payment">Go to payment</button><button class="btn">Discount step</button></div><span class="small">Discounts are applied only in the Discount step.</span>';
  if(pay) h+='<div class="msg warn"><span class="eyebrow">Payment</span><p>Check the terminal, then press Paid on terminal.</p><div class="rowb"><button class="btn p" style="flex:1" data-go="done">Paid on terminal</button><button class="btn" data-go="basket">Cancel payment</button></div><details class="more"><summary>Details</summary><span class="small">ORVUM is not connected to the card terminal in v1. The sale is recorded once, when you press Paid on terminal. The voice button is off.</span></details></div>';
  if(done) h+='<div class="msg"><span class="eyebrow">Sale recorded</span><p>Receipt '+B.receipt+' recorded once. Voice is available again.</p><div class="rowb"><button class="btn p" style="flex:1" data-go="basket">New sale</button></div><details class="more"><summary>Details</summary><span class="small">The receipt was recorded when you pressed Paid on terminal.</span></details></div>';
  return h+'</div>';
}
function mainBlock(){var t=C.main&&C.main.type;return t==='convo'?blkConvo():t==='help'?blkHelp():t==='settings'?blkSettings():t==='sale'?blkSale():'';}
/* ---------- shell ---------- */
function overview(){
  var h=mainBlock(),SH=(C.sh&&C.sh[S.st])||{},CL=!!C.platform;
  var K=SH.kpis||C.kpis,NX=SH.next||C.next,AT=SH.att||C.att;
  if(K){
    h+='<div class="kpis">'+K.map(function(k){var cls='k4'+(k.alert?' alert':'');return CL?'<button class="'+cls+'" title="illustrative · synthetic" data-dd="'+k.dd+'"><span class="l">'+k.l+'</span><span class="n">'+k.n+'</span><span class="d">'+k.d+'</span></button>':'<div class="'+cls+' st" title="illustrative · synthetic"><span class="l">'+k.l+'</span><span class="n">'+k.n+'</span><span class="d">'+k.d+'</span></div>';}).join('')+'</div>';
    h+='<div class="next"><div><span class="eyebrow">ORVUM prepared</span><b>'+NX.t+'</b><p>'+NX.p+'</p></div><div class="rowb">'+NX.b.map(function(b,i){return '<button class="btn'+(i===0&&C.nextPrimary!==0?' p':'')+'">'+b+'</button>';}).join('')+'</div></div>';
    h+='<h3 class="h3">Needs attention</h3>'+AT.map(function(a){return CL?'<button class="er" data-dd="'+a.dd+'"><i class="'+a.c+'"></i><div><b>'+a.t+'</b><span>'+a.s+'</span></div><em>Details</em></button>':'<div class="er st"><i class="'+a.c+'"></i><div><b>'+a.t+'</b><span>'+a.s+'</span></div></div>';}).join('');
  }
  return h;
}
function details(){
  var SH=(C.sh&&C.sh[S.st])||{},D=SH.details||C.details,CL=!!C.platform;
  return '<div class="pan"><h3 class="h3">'+D.title+'</h3><div class="tscroll"><table><thead><tr>'+D.cols.map(function(c){return '<th>'+c+'</th>';}).join('')+'</tr></thead><tbody>'+D.rows.map(function(r,i){return '<tr'+(CL?' data-dd="'+(D.dd||'row')+'" tabindex="0"':'')+'>'+r.map(function(c){return '<td>'+c+'</td>';}).join('')+'</tr>';}).join('')+'</tbody></table></div><span class="small">'+D.note+'</span></div>';
}
function deep(){return '<div class="pan"><span class="eyebrow">Deep Dive · proof</span><p style="color:var(--text2);font-size:14px">Open any number, evidence chip or table row: Sources, Calculation, History &amp; audit.</p></div>';}
function body(){return S.lv==='overview'?overview():S.lv==='details'?details():deep();}
function render(){
  var app=document.getElementById('app');
  var p=C.phoneOnly||innerWidth<=760; app.className='app'+(p?' p':'')+(C.phoneOnly?' phoneonly':'')+(C.platform?'':' nodd');
  var dc=document.getElementById('devcap');if(dc){if(C.phoneOnly){dc.textContent='mPOS · phone 390–430 px';dc.className='devcap on';}else dc.className='devcap';}
  var A=!C.noVoiceBtn;
  var top=p?'<div id="top">'+menub()+'<img alt="ORVUM" src="logo/orvum-lockup-horizontal-dark.svg"><div class="sp"></div>'+askj(true)+'<span class="av panel">'+C.avatar+'</span></div>':
   '<div id="top">'+menub()+'<img alt="ORVUM" src="logo/orvum-lockup-horizontal-dark.svg"><span class="pick pk1 panel"><span>Company</span><b>First Boutique</b></span><span class="pick pk2 panel"><span>Store</span><b>'+C.store+'</b></span><span class="pick pk1 panel"><span>Week</span><b>W45</b></span><div class="sp"></div><span class="prev panel">PREVIEW · as '+C.role+'<span class="stx"> · '+C.store+'</span></span>'+askj(false)+'<span class="ib panel">'+ic('bell')+'</span><span class="av panel">'+C.avatar+'</span></div>';
  var SH=(C.sh&&C.sh[S.st])||{};var H2=SH.h2||C.h2,PH=SH.phrase||C.phrase;
  var LV=[['overview','Overview','5 sec'],['details','Details','5 min'],['deep','Deep Dive','proof']];
  var ws='<section class="ws panel" aria-label="'+H2+'"><header class="wh"><div><div class="k"><span class="eyebrow">'+String(C.eyebrow).replace(/^Workspace · /,'<span class="wsx">Workspace · </span>')+'</span>'+ORVUM_READY.html('screen')+(C.outV1?'<span class="chip">outside v1 · idea for owner decision</span>':'')+'</div><h2>'+H2+'</h2><p>'+PH+'</p></div><div class="lv">'+LV.map(function(l){if(l[0]==='deep'){return C.platform?'<button data-lv="deep" aria-pressed="false"><b>Deep Dive</b><small>ORVUM Platform</small></button>':'<span class="lvx" aria-disabled="true"><b>Deep Dive</b><small>manager/owner only</small></span>';}return '<button data-lv="'+l[0]+'" aria-pressed="'+(S.lv===l[0])+'"><b>'+l[1]+'</b><small>'+l[2]+'</small></button>';}).join('')+'</div></header><div class="wb">'+body()+'</div>'+
   '</section>';
  app.innerHTML=top+ws;
  renderDock();
}
function voiceBtn(p){
  var dis=(C.main&&C.main.type==='sale'&&S.st==='payment');
  return '<button class="vbtn" data-act="toggle" aria-haspopup="dialog" aria-expanded="'+(S.dock!=='closed')+'" aria-label="Voice ORVUM, hold to talk"'+(dis?' disabled':'')+'>'+micIc()+'</button>';
}
function askj(p){return '<div class="askj panel" role="search" aria-label="Ask or jump">'+(C.dock?voiceBtn(p):'')+'<span class="aph">Ask or jump'+(p?'':' — '+(C.askHint||'client, product, module'))+'</span>'+(p?'':'<kbd>⌘K</kbd>')+'</div>';}
function menub(){return '<button class="menub panel" id="menub" aria-haspopup="menu" aria-expanded="false">☰<span class="mt">Menu</span></button>';}
function menuBuild(){
  var M=C.menu||{all:[],now:''},h='<div class="mh">Modules</div>'+M.all.map(function(m){return m===M.now?'<div class="mi now" role="menuitem" aria-current="true"><span>'+m+'</span><small>open now</small></div>':'<div class="mi" aria-disabled="true"><span>'+m+'</span><small>not in this mockup</small></div>';}).join('');
  var el=document.getElementById('mnu');if(!el){el=document.createElement('div');el.id='mnu';el.setAttribute('role','menu');el.setAttribute('aria-label','Modules');el.hidden=true;document.body.appendChild(el);}
  el.innerHTML=h;return el;
}
function menuToggle(force){var el=menuBuild(),b=document.getElementById('menub');var open=force===undefined?el.hidden:force;el.hidden=!open;if(b)b.setAttribute('aria-expanded',String(open));if(!open&&b&&force===false){}}
function renderDock(){
  var host=document.getElementById('dockhost');
  if(!C.dock){host.innerHTML='';return;}
  var st=S.dock,p=C.phoneOnly||innerWidth<=760;
  var pay=(C.main&&C.main.type==='sale'&&S.st==='payment'); if(pay&&st!=='closed'){S.dock='closed';st='closed';}
  var said=C.dock.said,hidden=(st==='closed');
  var you=st==='listen'?said.slice(0,Math.ceil(said.length*.6))+'…':(st==='think'||st==='speak')?said:'<span class="small">Your words appear here while you hold the button.</span>';
  if(st==='conn') you='<span class="small">Esc closes the dock, even while it connects.</span>';
  var mid=(st==='think'||st==='speak')?'<div class="box"><span class="eyebrow">ORVUM reads back</span><span>'+C.dock.read+'</span>'+(st==='speak'?'<span class="eyebrow" style="margin-top:6px">ORVUM</span><span><b>'+C.dock.ans+'</b></span>':'')+'</div>':'';
  var src=(st==='speak')?'<div class="box srcb"><span class="eyebrow">Source</span><span>'+C.dock.src+'</span></div>':'';
  var inp=(st==='text')?'<div class="inputrow"><input class="input" aria-label="Type a question" placeholder="Type a question"><button class="btn" disabled>Ask</button></div>':'';
  var hold=(st==='text')?'':'<button class="hold'+(st==='listen'?' down':'')+'" data-act="hold"'+((st==='conn'||st==='think'||st==='speak')?' disabled':'')+'>'+(st==='listen'?'Speak…':'Hold to talk')+'</button>';
  host.innerHTML=hidden?'':'<div class="dock panel enter'+(p?' p':'')+'" role="dialog" aria-label="Voice ORVUM"><div class="dh"><span class="eyebrow">Voice · dock</span><button class="xk" data-act="close" aria-label="Close">Close <kbd>Esc</kbd></button></div><div class="orb">'+slot(96)+'<span class="word" aria-live="polite">'+WORD[st]+'</span></div>'+(st==='text'?'':'<div class="box"><span class="eyebrow">You</span><span>'+you+'</span></div>')+mid+src+inp+hold+'<p class="rule">'+C.dock.rule+'</p></div>';
  syncSeg('g-dock',st);
}
function syncSeg(id,v){var g=document.getElementById(id);if(!g)return;g.querySelectorAll('button').forEach(function(b){b.setAttribute('aria-pressed',b.dataset.v===v?'true':'false');});}
function buildBar(){
  var h='<div class="grp"><span class="eyebrow">Motion</span><div class="seg" id="g-rm"><button data-v="0" aria-pressed="true">Animations</button><button data-v="1" aria-pressed="false">Reduced motion</button></div></div>';
  if(C.states) h+='<div class="grp"><span class="eyebrow">State</span><div class="seg" id="g-st">'+C.states.map(function(s){return '<button data-v="'+s.id+'" aria-pressed="'+(s.id===S.st)+'">'+s.l+'</button>';}).join('')+'</div></div>';
  if(C.dock) h+='<div class="grp"><span class="eyebrow">Voice dock</span><div class="seg" id="g-dock"><button data-v="closed">Closed</button><button data-v="conn">Connecting</button><button data-v="rest">Ready</button><button data-v="listen">Listening</button><button data-v="think">Thinking</button><button data-v="speak">Speaking</button><button data-v="text">Unavailable</button></div></div>';
  document.getElementById('bar').innerHTML=h;
}
function buildFoot(){
  var F=C.foot;
  var h='<details class="more"><summary>Review notes: status, UX check, rules</summary><h3>Backed by code or illustration</h3><div class="tw"><table><thead><tr><th>Element</th><th>Source</th><th>Status</th></tr></thead><tbody>'+F.back.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td><td><span class="chip">'+r[2]+'</span></td></tr>';}).join('')+'</tbody></table></div>';
  h+='<h3>UX review (C-12)</h3><div class="tw"><table><thead><tr><th>Check</th><th>Result</th></tr></thead><tbody>'+F.ux.map(function(r){return '<tr><td>'+r[0]+'</td><td>'+r[1]+'</td></tr>';}).join('')+'</tbody></table></div>';
  h+='<p class="small">'+F.note+'</p></details>';
  document.getElementById('foot').innerHTML=h;
}
var timers=[];
function clr(){timers.forEach(clearTimeout);timers=[];}
function go(st){S.dock=st;clr();renderDock();var b=document.querySelector('.vbtn');
  document.querySelectorAll('.vbtn').forEach(function(x){x.setAttribute('aria-expanded',st!=='closed'?'true':'false');});
  if(st==='conn')timers.push(setTimeout(function(){if(S.dock==='conn')go('rest');},3200));
  if(st==='think')timers.push(setTimeout(function(){if(S.dock==='think')go('speak');},1500));
  if(st==='speak')timers.push(setTimeout(function(){if(S.dock==='speak')go('rest');},4500));}
function openPlatform(title){
  if(!C.platform||!window.ORVUM_PLATFORM)return;
  var ds=C.pstart||Object.keys(C.platform.datasets)[0];
  window.ORVUM_PLATFORM.open({data:C.platform,ctx:C.pctx,dataset:ds,empty:!!((C.sh&&C.sh[S.st]||{}).empty),emptyCfg:C.pempty,logo:'logo/orvum-lockup-horizontal-dark.svg'});
}
document.addEventListener('pointerdown',function(e){
  var b=e.target.closest('[data-act]');if(!b)return;var a=b.dataset.act;
  if(a==='toggle'&&!b.disabled)go(S.dock==='closed'?'conn':'closed');
  else if(a==='close')go('closed');
  else if(a==='hold'&&!b.disabled&&S.dock==='rest')go('listen');
});
document.addEventListener('pointerup',function(){if(S.dock==='listen')go('think');});
document.addEventListener('click',function(e){
  var tg=e.target.closest('[data-act="toggle"]');if(tg&&e.detail===0&&!tg.disabled){go(S.dock==='closed'?'conn':'closed');return;}
  var cl=e.target.closest('[data-act="close"]');if(cl&&e.detail===0){go('closed');return;}
  var mb=e.target.closest('#menub');if(mb){menuToggle();return;}
  var mn=document.getElementById('mnu');if(mn&&!mn.hidden&&!e.target.closest('#mnu')){menuToggle(false);}
  var lv=e.target.closest('[data-lv]');if(lv){if(lv.dataset.lv==='deep'){openPlatform();return;}S.lv=lv.dataset.lv;render();return;}
  var sc=e.target.closest('[data-sc]');if(sc){S.sc=+sc.dataset.sc;render();return;}
  var d=e.target.closest('[data-dd]');if(d){openPlatform(d.dataset.dd);return;}
});
document.addEventListener('keydown',function(e){
  if(e.key==='Escape'){var mn=document.getElementById('mnu');if(mn&&!mn.hidden){e.preventDefault();menuToggle(false);var mb=document.getElementById('menub');if(mb)mb.focus();return;}if(S.dock!=='closed'){e.preventDefault();go('closed');return;}return;}
  var h=e.target.matches&&e.target.matches('[data-act="hold"]');
  if(h&&(e.key===' '||e.key==='Enter')&&!e.repeat){e.preventDefault();if(S.dock==='rest')go('listen');}
  var r=e.target.matches&&e.target.matches('tr[data-dd]');if(r&&e.key==='Enter')openPlatform();
});
document.addEventListener('keyup',function(e){if((e.key===' '||e.key==='Enter')&&S.dock==='listen')go('think');});
buildBar();buildFoot();
var gr=document.getElementById('g-rm');if(gr)gr.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.rm=b.dataset.v;root.setAttribute('data-rm',S.rm);syncSeg('g-rm',S.rm);});
var gs=document.getElementById('g-st');if(gs)gs.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;S.st=b.dataset.v;syncSeg('g-st',S.st);render();});
var gd=document.getElementById('g-dock');if(gd)gd.addEventListener('click',function(e){var b=e.target.closest('button');if(!b)return;go(b.dataset.v);});
window.addEventListener('resize',function(){render();});
window.addEventListener('hashchange',function(){applyBare();});
root.setAttribute('data-rm',S.rm);syncSeg('g-rm',S.rm);syncSeg('g-dock',S.dock);
render();
if(q.get('lv')==='deep'||q.get('dd')){openPlatform();}
/* A28: every .btn gives a visible result; state buttons move the till flow; Ask is enabled only with text */
(function(){var lock={g:'',t:0};
function setState(st){if(typeof S==='undefined')return;S.st=st;syncSeg('g-st',st);render();}
function msgAfter(el,text){var c=el.closest('.rowb')||el.parentNode;var n=c.nextElementSibling;if(!n||!n.classList.contains('nbmsg')){n=document.createElement('p');n.className='small nbmsg';n.setAttribute('role','status');c.insertAdjacentElement('afterend',n);}n.textContent=text;}
document.addEventListener('input',function(e){var t=e.target;if(!t||t.tagName!=='INPUT')return;var row=t.closest('.inputrow,.rowb');var b=row&&row.querySelector('button.btn');if(b&&/^Ask$/.test((b.innerText||'').trim()))b.disabled=!t.value.trim();});
document.addEventListener('click',function(e){var b=e.target.closest&&e.target.closest('button.btn');if(!b||b.disabled)return;var go=b.getAttribute('data-go');
 if(go){var now=Date.now();if(now-lock.t<600)return;lock={g:go,t:now};setState(go);return;}
 var lab=(b.innerText||'').trim();
 if(lab==='Ask'){var inp=(b.closest('.inputrow,.rowb')||document).querySelector('input');if(inp&&inp.value.trim())msgAfter(b,'Not built yet. This mockup shows only the scripted questions on this screen.');return;}
 var iss=(typeof C!=='undefined'&&C.issue)||'#831';msgAfter(b,(lab==='Scan an item'?'Scanning adds the item to the basket':'“'+lab+'” opens the next screen')+'. Not built yet (issue '+iss+').');});
})();
})();

/* ORV-01 (CORE 23 Nov): a free question that is not scripted answers "Not built yet" */
document.addEventListener('keydown',function(e){var t=e.target;if(e.key!=='Enter'||!t||t.tagName!=='INPUT')return;var a=t.getAttribute('aria-label')||'';if(!/^(Type a question|Ask a question|Ask about)/.test(a))return;e.preventDefault();var c=t.closest('.rowb')||t.parentNode;var n=c.nextElementSibling;if(!n||!n.classList.contains('nbmsg')){n=document.createElement('p');n.className='small nbmsg';n.setAttribute('role','status');c.insertAdjacentElement('afterend',n);}n.textContent='Not built yet. This mockup shows only the scripted questions on this screen.';});

