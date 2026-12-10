
/* Readiness marker (P-19): ONE quiet dashed chip per panel/screen "Mockup · N items not built yet ⓘ".
   Click opens the list "element → issue" (links); Esc / ✕ / click outside closes. Every not-built element stays in the list (C-06). */
(function(){
if(window.ORVUM_READY)return;
var CSS=`
.rdy{display:inline-flex;align-items:center;gap:7px;height:30px;padding:0 11px;border-radius:999px;border:1px dashed rgba(255,255,255,.24);background:transparent;color:#a9a39a;font:500 13.5px/1 "Manrope",system-ui,sans-serif;white-space:nowrap;cursor:pointer;flex-shrink:0}
.rdy:hover,.rdy[aria-expanded="true"]{color:#f1ede6;border-color:rgba(255,255,255,.42)}
.rdy:focus-visible{outline:2px solid #FF8A52;outline-offset:2px}
.rdy .dot{width:6px;height:6px;border-radius:50%;background:#F0B45A}
.rdy .i{opacity:.8}
#rdyp{position:fixed;z-index:100000;width:min(640px,calc(100vw - 32px));max-height:min(62vh,560px);overflow:auto;padding:14px 16px;border-radius:20px;background:#141210;border:1px solid rgba(255,255,255,.14);box-shadow:0 18px 50px rgba(0,0,0,.55);color:#f1ede6;font-family:"Manrope",system-ui,sans-serif}
#rdyp[hidden]{display:none!important}
#rdyp .rh{display:flex;justify-content:space-between;align-items:flex-start;gap:12px;margin-bottom:10px}
#rdyp .rh b{display:block;font-size:16px;color:#f1ede6}
#rdyp .rh small{font-size:13.5px;color:#a9a39a}
#rdyp .x{width:32px;height:32px;border-radius:50%;border:1px solid rgba(255,255,255,.16);background:transparent;color:#d2ccc4;cursor:pointer;display:grid;place-items:center;flex-shrink:0}
#rdyp .x:hover{color:#fff;border-color:rgba(255,255,255,.4)}
#rdyp ol{margin:0;padding:0;list-style:none;display:grid;gap:2px}
#rdyp li{display:grid;grid-template-columns:minmax(150px,38%) 1fr;gap:14px;padding:9px 6px;border-top:1px solid rgba(255,255,255,.06);font-size:14px}
#rdyp li .e{color:#f1ede6}
#rdyp li .s{color:#d2ccc4}
#rdyp li.text .s{color:#a9a39a}
#rdyp li a{color:#FF8A52;text-decoration:none;border-bottom:1px dotted rgba(255,138,82,.5)}
#rdyp li a:hover{border-bottom-style:solid}
#rdyp .rf{margin-top:10px;font-size:13.5px;color:#a9a39a;line-height:1.5}
@media (max-width:760px){#rdyp li{grid-template-columns:1fr;gap:3px}.rdy{padding:0 9px}}
/* P-20 continuous corners (readiness) */
@supports (corner-shape: squircle){
*,*::before,*::after{corner-shape:superellipse(1.6)}
.rdy{corner-shape:round}
.rdy .dot{corner-shape:round}
#rdyp .x{corner-shape:round}
}
`;
var st=document.createElement('style');st.textContent=CSS;document.head.appendChild(st);
var lists={},openBtn=null,pan=null;
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function link(t){return esc(t).replace(/#(\d{2,5})/g,'<a href="https://github.com/loshakilya-web/millya-one/issues/$1" target="_blank" rel="noopener">#$1</a>')}
function uniq(L){var seen={},out=[];L.forEach(function(x){var k=x.e;if(seen[k])return;seen[k]=1;out.push(x)});return out}
var R={
 set:function(key,L){lists[key]=uniq(L)},
 get:function(key){return lists[key]||[]},
 html:function(key){var n=(lists[key]||[]).length;return '<button type="button" class="rdy" data-rdy="'+esc(key)+'" aria-haspopup="dialog" aria-expanded="false" aria-label="Mockup: '+n+' item'+(n===1?'':'s')+' not built yet — show the list with their issues"><span class="dot" aria-hidden="true"></span>Mockup · '+n+' item'+(n===1?'':'s')+' not built yet <span class="i" aria-hidden="true">ⓘ</span></button>'},
 close:function(){if(!pan)return;pan.hidden=true;if(openBtn){openBtn.setAttribute('aria-expanded','false');try{openBtn.focus()}catch(_){}}document.querySelectorAll('.rdy[aria-expanded="true"]').forEach(function(b){b.setAttribute('aria-expanded','false')});openBtn=null},
 isOpen:function(){return !!(pan&&!pan.hidden)},
 open:function(btn){
  var L=lists[btn.getAttribute('data-rdy')]||[];
  if(!pan){pan=document.createElement('div');pan.id='rdyp';pan.setAttribute('role','dialog');pan.setAttribute('aria-label','Not built yet in this mockup');document.body.appendChild(pan)}
  pan.innerHTML='<div class="rh"><div><b>Not built yet in this mockup</b><small>'+L.length+' item'+(L.length===1?'':'s')+' · each one keeps its issue · synthetic data</small></div><button type="button" class="x" data-rdyx aria-label="Close"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 6l12 12M18 6 6 18"/></svg></button></div>'
   +'<ol class="rdy-list">'+L.map(function(x){return '<li class="'+(/#\d/.test(x.i)?'':'text')+'"><span class="e">'+esc(x.e)+'</span><span class="s">'+link(x.i)+'</span></li>'}).join('')+'</ol>'
   +'<div class="rf">One quiet marker per panel (P-19). Nothing loses its issue: every element that is not built is in this list.</div>';
  pan.hidden=false;openBtn=btn;btn.setAttribute('aria-expanded','true');
  var b=btn.getBoundingClientRect(),w=pan.offsetWidth,l=Math.max(16,Math.min(innerWidth-w-16,b.left)),t=Math.min(innerHeight-120,b.bottom+8);
  pan.style.left=l+'px';pan.style.top=t+'px';
  var x=pan.querySelector('[data-rdyx]');x.onclick=R.close;try{x.focus()}catch(_){}
 }
};
document.addEventListener('click',function(e){
 var b=e.target.closest&&e.target.closest('[data-rdy]');
 if(b){e.stopPropagation();e.preventDefault();if(openBtn===b&&R.isOpen())R.close();else R.open(b);return}
 if(R.isOpen()&&!e.target.closest('#rdyp'))R.close();
},true);
document.addEventListener('keydown',function(e){if(e.key==='Escape'&&R.isOpen()){e.stopPropagation();e.stopImmediatePropagation();e.preventDefault();R.close()}},true);
window.ORVUM_READY=R;
})();

/* P-19: items not built yet, each with its issue. */
ORVUM_READY.set('screen',[
 {e:'Step 2: free speech in the dock, English and Russian',i:'#831'},
 {e:'Step 3: a real conversation with read-back before a draft',i:'#831'},
 {e:'Step 4: weather and news with the source named',i:'#831'},
 {e:'Failure states: “voice unavailable” and “microphone access is off”',i:'#831'},
 {e:'“ORVUM prepared” item with its decision line',i:'#831'}
]);
document.querySelectorAll('.rdyslot').forEach(function(n){n.outerHTML=ORVUM_READY.html('screen')});
/* Maps this mockup's data to the shared ORVUM Platform (docs/design/core/platform, DESIGN-CORE v3.8). No Platform drawing code lives here. */
(function(){
var DS_TOP=['Company'];
function conv(rows,n){return rows.map(function(r){var o={lab:r.n};for(var i=0;i<n;i++)o['c'+i]=r.v[i];if(r.c&&r.c.length)o.kids=conv(r.c,n);return o;});}
window.ORVUM_PLATFORM={
 isOpen:function(){return !!(window.ORVUMPlatform&&ORVUMPlatform.isOpen());},
 close:function(){if(window.ORVUMPlatform)ORVUMPlatform.close();},
 open:function(o){
  var d=o.data,x=o.ctx,issue=x.issue||'#831',asof=x.asof;
  var datasets=[],later=[];
  d.modules.forEach(function(m){
   var s=m.ds&&d.datasets[m.ds];
   if(!s){later.push(m.l.replace(/ · .*/,''));return;}
   var cols=[{k:'lab',l:s.levels[0],fmt:'text'}].concat(s.cols.map(function(c,i){return {k:'c'+i,l:c.l,fmt:'int',unit:c.u,kpi:i<4?1:0};}));
   datasets.push({key:m.ds,label:m.l,count:m.n,basis:(s.basis?s.basis+' · ':'')+'illustrative · synthetic',levels:DS_TOP.concat(s.levels),columns:cols,rows:conv(s.rows,s.cols.length),
    inspector:{sources:[{name:s.source||s.title,detail:s.basis,state:'synthetic'}],calculation:s.calc,history:[{what:s.hist||'Loaded',when:asof,who:'synthetic'}]}});
  });
  return ORVUMPlatform.open({module:x.module,role:String(x.role||'owner').toLowerCase().replace('sales advisor','advisor'),store:x.scope,company:x.company,season:x.season,period:x.period,asOf:asof,
   dataset:o.dataset,view:'t',pickers:{company:[x.company],season:[x.season],period:[x.period]},datasets:datasets,later:later,
   readiness:[{element:'ORVUM Platform (whole screen)',issue:issue},{element:'Table and Chart views with drill to the source row',issue:issue},{element:'Export CSV',issue:issue},{element:'Inspector: Sources, Calculation, History',issue:issue}]});
 }
};
})();

window.PLAT_DATA={"modules": [{"l": "Voice usage · W44", "n": "112", "ds": "usage"}, {"l": "Web searches · W44", "n": "41", "ds": "searches"}, {"l": "Sales", "n": "not in this mockup"}, {"l": "Stock", "n": "not in this mockup"}, {"l": "Finance", "n": "not in this mockup"}], "datasets": {"usage": {"title": "Voice usage", "cols": [{"l": "Sessions", "u": "sessions"}, {"l": "Minutes", "u": "min"}, {"l": "Refused", "u": "sessions"}, {"l": "Failed", "u": "sessions"}], "levels": ["Role", "Tool", "Day"], "rows": [{"n": "Owner", "v": [40, 27, 2, 1], "c": [{"n": "Ask ORVUM", "v": [22, 15, 0, 0], "c": [{"n": "Mon 2 Nov", "v": [4, 3, 0, 0]}, {"n": "Tue 3 Nov", "v": [3, 2, 0, 0]}, {"n": "Wed 4 Nov", "v": [3, 2, 0, 0]}, {"n": "Thu 5 Nov", "v": [3, 2, 0, 0]}, {"n": "Fri 6 Nov", "v": [3, 2, 0, 0]}, {"n": "Sat 7 Nov", "v": [3, 2, 0, 0]}, {"n": "Sun 8 Nov", "v": [3, 2, 0, 0]}]}, {"n": "Web search", "v": [10, 6, 0, 1], "c": [{"n": "Mon 2 Nov", "v": [2, 1, 0, 1]}, {"n": "Tue 3 Nov", "v": [2, 1, 0, 0]}, {"n": "Wed 4 Nov", "v": [2, 1, 0, 0]}, {"n": "Thu 5 Nov", "v": [1, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [1, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [1, 0, 0, 0]}]}, {"n": "Open screen", "v": [8, 6, 2, 0], "c": [{"n": "Mon 2 Nov", "v": [2, 1, 1, 0]}, {"n": "Tue 3 Nov", "v": [1, 1, 1, 0]}, {"n": "Wed 4 Nov", "v": [1, 1, 0, 0]}, {"n": "Thu 5 Nov", "v": [1, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [1, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [1, 0, 0, 0]}]}]}, {"n": "Buyer", "v": [32, 24, 3, 1], "c": [{"n": "prepareDraft", "v": [14, 11, 0, 0], "c": [{"n": "Mon 2 Nov", "v": [2, 2, 0, 0]}, {"n": "Tue 3 Nov", "v": [2, 2, 0, 0]}, {"n": "Wed 4 Nov", "v": [2, 2, 0, 0]}, {"n": "Thu 5 Nov", "v": [2, 2, 0, 0]}, {"n": "Fri 6 Nov", "v": [2, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [2, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [2, 1, 0, 0]}]}, {"n": "editDraft", "v": [12, 9, 3, 1], "c": [{"n": "Mon 2 Nov", "v": [2, 2, 1, 1]}, {"n": "Tue 3 Nov", "v": [2, 2, 1, 0]}, {"n": "Wed 4 Nov", "v": [2, 1, 1, 0]}, {"n": "Thu 5 Nov", "v": [2, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [2, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [1, 1, 0, 0]}]}, {"n": "showComparison", "v": [6, 4, 0, 0], "c": [{"n": "Mon 2 Nov", "v": [1, 1, 0, 0]}, {"n": "Tue 3 Nov", "v": [1, 1, 0, 0]}, {"n": "Wed 4 Nov", "v": [1, 1, 0, 0]}, {"n": "Thu 5 Nov", "v": [1, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [1, 0, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 0, 0, 0]}, {"n": "Sun 8 Nov", "v": [0, 0, 0, 0]}]}]}, {"n": "Sales Advisor", "v": [40, 23, 4, 0], "c": [{"n": "Stock questions", "v": [20, 10, 0, 0], "c": [{"n": "Mon 2 Nov", "v": [3, 2, 0, 0]}, {"n": "Tue 3 Nov", "v": [3, 2, 0, 0]}, {"n": "Wed 4 Nov", "v": [3, 2, 0, 0]}, {"n": "Thu 5 Nov", "v": [3, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [3, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [3, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [2, 1, 0, 0]}]}, {"n": "Client questions", "v": [12, 8, 1, 0], "c": [{"n": "Mon 2 Nov", "v": [2, 2, 1, 0]}, {"n": "Tue 3 Nov", "v": [2, 1, 0, 0]}, {"n": "Wed 4 Nov", "v": [2, 1, 0, 0]}, {"n": "Thu 5 Nov", "v": [2, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [2, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 1, 0, 0]}, {"n": "Sun 8 Nov", "v": [1, 1, 0, 0]}]}, {"n": "Policy questions", "v": [8, 5, 3, 0], "c": [{"n": "Mon 2 Nov", "v": [2, 1, 1, 0]}, {"n": "Tue 3 Nov", "v": [1, 1, 1, 0]}, {"n": "Wed 4 Nov", "v": [1, 1, 1, 0]}, {"n": "Thu 5 Nov", "v": [1, 1, 0, 0]}, {"n": "Fri 6 Nov", "v": [1, 1, 0, 0]}, {"n": "Sat 7 Nov", "v": [1, 0, 0, 0]}, {"n": "Sun 8 Nov", "v": [1, 0, 0, 0]}]}]}], "basis": "Voice session metadata, W44", "source": "Voice session metadata log", "calc": "Sessions and minutes are summed from session rows; every parent is the sum of its children. Refused = refused by rule (price, discount, order, approval).", "hist": "Who asked, when, which tool, how it ended."}, "searches": {"title": "Web searches", "cols": [{"l": "Searches", "u": "searches"}], "levels": ["Role", "Day"], "rows": [{"n": "Owner", "v": [25], "c": [{"n": "Mon 2 Nov", "v": [4]}, {"n": "Tue 3 Nov", "v": [4]}, {"n": "Wed 4 Nov", "v": [4]}, {"n": "Thu 5 Nov", "v": [4]}, {"n": "Fri 6 Nov", "v": [3]}, {"n": "Sat 7 Nov", "v": [3]}, {"n": "Sun 8 Nov", "v": [3]}]}, {"n": "Buyer", "v": [12], "c": [{"n": "Mon 2 Nov", "v": [2]}, {"n": "Tue 3 Nov", "v": [2]}, {"n": "Wed 4 Nov", "v": [2]}, {"n": "Thu 5 Nov", "v": [2]}, {"n": "Fri 6 Nov", "v": [2]}, {"n": "Sat 7 Nov", "v": [1]}, {"n": "Sun 8 Nov", "v": [1]}]}, {"n": "Sales Advisor", "v": [4], "c": [{"n": "Mon 2 Nov", "v": [1]}, {"n": "Tue 3 Nov", "v": [1]}, {"n": "Wed 4 Nov", "v": [1]}, {"n": "Thu 5 Nov", "v": [1]}, {"n": "Fri 6 Nov", "v": [0]}, {"n": "Sat 7 Nov", "v": [0]}, {"n": "Sun 8 Nov", "v": [0]}]}], "basis": "Web-search calls, W44", "source": "Voice session metadata log", "calc": "One row per search call; a parent is the sum of its days. No ceiling is set (owner question 5).", "hist": "Which role searched and when. Never the words or the page text."}}};window.PLAT_CTX={"module": "Voice", "company": "First Boutique", "season": "FW26", "period": "W44", "asof": "Mon 9 Nov 07:00", "role": "Owner", "scope": "All stores", "issue": "#831"};
function openPlatform(){window.ORVUM_PLATFORM.open({data:window.PLAT_DATA,ctx:window.PLAT_CTX,dataset:"usage",logo:"logo/orvum-lockup-horizontal-dark.svg"});}
