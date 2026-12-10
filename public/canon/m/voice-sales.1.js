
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
/* P-20 continuous corners */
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


