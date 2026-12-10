
(()=>{
'use strict';
const $=s=>document.querySelector(s), $$=s=>[...document.querySelectorAll(s)];
const R=document.documentElement;
const mq=matchMedia('(prefers-reduced-motion: reduce)');
let RM=mq.matches; if(RM)R.setAttribute('data-rm','');
const phone=()=>innerWidth<1024;
const el=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!=null)e.textContent=txt;return e};
const ICON={check:'<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.8"><path d="M3 8.5l3.2 3L13 4.5"/></svg>',
 lock:'<svg class="ic" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>',
 mic:'<svg class="ic" viewBox="0 0 18 18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="6.5" y="2" width="5" height="9" rx="2.5"/><path d="M3.8 8.5a5.2 5.2 0 0010.4 0M9 13.7V16"/></svg>',
 doc:'<svg viewBox="0 0 14 14" fill="none" stroke="currentColor" stroke-width="1.3"><path d="M3 1.5h5l3 3v8H3z M8 1.5v3h3"/></svg>',
 x:'<svg viewBox="0 0 10 10" fill="none" stroke="currentColor" stroke-width="1.5" width="10" height="10"><path d="M2 2l6 6M8 2L2 8"/></svg>'};

/* ───────── sample state (real ORVUM organisation · today's work · sample numbers) ───────── */
const AG={
 arch:{name:'ORVUM Architect',role:'Acting Claude architect · #930',hue:'#fc5609',shape:10,st:'work',kind:'Orchestrator'},
 dc:{name:'Design Core',role:'Canon · demo',hue:'#ff8a52',shape:5,st:'work',task:'Orbit v1 · final check',p:.8,time:'now',kind:'Agent'},
 c1:{name:'Code 1',role:'Lane A · build',hue:'#e9dccb',shape:3,st:'review',task:'POS client find/create',p:1,time:'2h',kind:'Agent'},
 c2:{name:'Code 2',role:'Lane A · review',hue:'#d8c7b2',shape:8,st:'work',task:'Review POS-A28-15/16',p:.6,time:'now',kind:'Agent'},
 lw:{name:'Lane worker',role:'Architect lane',hue:'#f0b45a',shape:2,st:'work',task:'Lane A handoff check',p:.45,time:'8m',kind:'Agent'},
 rv:{name:'ChatGPT reviewer',role:'Independent · at :00',hue:'#e9e4dc',shape:1,st:'idle',task:'Next review at 15:00',p:0,time:'52m',kind:'Agent'},
 pos:{name:'POS',hue:'#ff6a24',shape:4,st:'done',line:'Find/create fixed',kind:'Module'},
 log:{name:'Logistics',hue:'#ff8a52',shape:6,st:'done',line:'Audit done',kind:'Module'},
 buy:{name:'Buying',hue:'#f0b45a',shape:1,st:'done',line:'Audit done',kind:'Module'},
 set:{name:'Settings & Access',hue:'#fc5609',shape:3,st:'done',line:'Rounding €10 default',kind:'Module'},
 own:{name:'Owner & Intelligence',hue:'#ff8a52',shape:7,st:'done',line:'Audit done',kind:'Module'},
 cus:{name:'Customers',hue:'#ff6a24',shape:2,st:'done',line:'Audit done',kind:'Module'},
 fin:{name:'Finance',hue:'#f0b45a',shape:5,st:'needs',line:'Payment run to OK',kind:'Module'},
 sto:{name:'Stores & Team',hue:'#fc5609',shape:8,st:'done',line:'Audit done',kind:'Module'},
 voi:{name:'Voice',hue:'#ff8a52',shape:9,st:'done',line:'Audit done',kind:'Module'}
};
const MODS=['pos','log','buy','set','own','cus','fin','sto','voi'], LEFT=['pos','log','buy','set','own'], RIGHT=['cus','fin','sto','voi'];
const AGENTS=['c1','c2','lw','rv'];
const SHORT={work:'Working',review:'Review',idle:'Idle',done:'Done',needs:'Needs you',draft:'Draft',queued:'Queued'};
const ST={work:'Working',review:'Review',idle:'Idle',done:'Done',needs:'Needs you',draft:'Draft',queued:'Queued'};
const ACT={work:1,review:.55,needs:.55,draft:.8,done:.28,idle:.1};
let seq=0;
const TASKS=[
 {a:'c2',t:'Review POS-A28-15/16',col:'working',p:.6},
 {a:'lw',t:'Lane A handoff check',col:'working',p:.45},
 {a:'dc',t:'ORVUM Orbit v1',col:'working',p:.8},
 {a:'rv',t:'Review at 15:00',col:'queued',p:0},
 {a:'dc',t:'Stock by Store v2',col:'done',p:1},
 {a:'dc',t:'Preview v2 live on demo',col:'done',p:1},
 {a:'pos',t:'Find/create fixed',col:'done',p:1},
 {a:'c1',t:'POS fixes committed',col:'done',p:1},
 {a:'set',t:'~25 rules added',col:'done',p:1},
 {a:'dc',t:'Stock by Store v1',col:'done',p:1},
 {a:'dc',t:'Preview v2 built',col:'done',p:1},
 {a:'dc',t:'Audit 28 Nov · 9/9 done',col:'done',p:1}
].map(x=>({...x,id:'t'+(++seq)}));
const NEEDS=[
 {id:'n5',a:'fin',t:'Payment run Sat 14 Nov',amt:'76,490.00',due:'5 invoices · sample',bt:'Payment run €76,490.00',l:'Finance approved · your OK to pay',kind:'approve',st:'open',
  what:['5 invoices · Finance approved','Mirrors the Hub card «Payment run Sat 14 Nov»','Approve is a tap; nothing is paid from this mockup'],ok:'Approved in mockup · not paid · not sent yet'}
];
const FEED=[
 {a:'dc',t:'Flagship: Del Mar',m:'Owner decided · Stock by Store v2'},
 {a:'set',t:'Rounding: €10 default, any step',m:'Owner decided · Settings v47'},
 {a:'dc',t:'Preview v2 live on demo',m:'dpl_EnGfbvp5 · owner OK 08:49 UTC',c:'c310e4ad98d2',w:'All AUDIT-28NOV fixes from 9 modules, deployed to demo.orvum.com after the owner OK at 08:49 UTC.',ba:{b:'assets/ba-hub-before.webp',a:'assets/ba-hub-after.webp'}},
 {a:'c2',t:'Reviewing POS-A28-15/16',m:'Code 2 · 20m ago'},
 {a:'arch',t:'Audit done · 9 of 9 modules',m:'Architect · 1h ago'},
 {a:'c1',t:'POS fixes committed',m:'Code 1 · 2h ago',c:'ce98545ac',w:'Find lists clients whose phone contains or ends with the typed digits, from 6 digits. Owner example of 28 Nov.'},
 {a:'set',t:'~25 business rules added',m:'Settings & Access · 3h ago',c:'6b2a7b9de',w:'Rounding, receipt and other business rules now live in Settings & Access. One place, every module reads it.'},
 {a:'pos',t:'Client find/create fixed',m:'POS · 4h ago',c:'daf33771e',w:'After removing the default client, the till can choose or create a client again (POS-A28-15).'},
 {a:'dc',t:'Stock by Store mockup v1',m:'Design Core · 5h ago',c:'1aad09b61',w:'Owner brief of 28 Nov: stock per store and size, with «Hold price · Move N pieces».'}
];
const TL=[
 ['08:00',[['arch','AUDIT-28NOV sent to 9 modules'],['dc','Preview v2 live on demo · 08:49']]],
 ['09:00',[['pos','Client find/create fixed'],['c1','POS-A28-15/16 committed']]],
 ['10:00',[['set','~25 business rules added']]],
 ['11:00',[['dc','Stock by Store mockup v1']]],
 ['12:00',[['arch','Audit done · 9 of 9 modules']]],
 ['13:00',[['dc','Payment run sent to you · Finance'],['c2','Review of POS fixes started']]],
 ['14:00',[['lw','Lane A handoff check'],['dc','ORVUM Orbit mockup v1']]],
 ['Now',[]],
 ['15:00',[['rv','Independent review (every hour at :00)']]]
];
const KPI=[
 {l:'Tasks done',s:'9 of 9 modules audited',n:()=>String(TASKS.filter(t=>t.col==='done').length),
  d:['Counted from the Board: cards in Done today.','Sample numbers · real count from status write-back.']},
 {l:'Fixes committed',s:'one fix, one commit',n:()=>'~120',
  d:['About 120 audit fixes across the design branches (AUDIT-28NOV).','Sample number: the real count comes from git, per branch.']},
 {l:'Checks passed',s:'wrap · density · clicks',n:()=>'98%',
  d:['Share of wrap-check, dens-check and dead-check runs that passed today.','Sample number: not measured live in this mockup.']}
];
let route={from:'c1',to:'c2',via:null,lab:'POS fix review'};
let target='arch';
let ctxChips=['AUDIT-28NOV','DESIGN-CORE v3.12'];
const CTXOPTS=['P-24 labels','Preview v2','Stock by Store v1','SEAMS v8.3'];
/* ───────── v1.1 data (owner 29.11 · architect r154 / r157 / r158) · all sample ───────── */
const UID=()=>{const h=()=>Math.floor(Math.random()*16).toString(16);let s='';for(let i=0;i<12;i++){s+=h();if(i===7)s+='-'}return s};
const GATES=['ci','cr','cx','rt'];
Object.assign(AG,{
 ci:{name:'CI',role:'Checks on every PR',hue:'#cbb8a6',shape:3,st:'work',line:'green · 3 runs',kind:'Review gate'},
 cr:{name:'CodeRabbit',role:'First-pass filter on PRs',hue:'#7fd3a4',shape:2,st:'done',line:'2 notes',kind:'Review gate'},
 cx:{name:'Codex verify',role:'Independent verifier',hue:'#e9e4dc',shape:6,st:'work',line:'verifying',kind:'Review gate'},
 rt:{name:'Red Team',role:'Adversarial review',hue:'#ff9a86',shape:8,st:'idle',line:'next: POS fix',kind:'Review gate'}});
AG.c1.role='Implementation';AG.c2.role='CR · code review';AG.rv.role='Design review · :00';
AG.rv.task='Missed the 14:00 run';AG.rv.time='72m';AG.rv.idle=72;
const TIER=t=>/money|price|discount|stock|access|right|gate|migrat|payment|rounding|€|demo|units|deliver|order|invoice|margin|sales|refund/i.test(t)?'Opus':/test|doc|readme|triage|review|check|audit/i.test(t)?'Sonnet':'Haiku';
const tierChip=t=>{const c=el('span','chk grey',TIER(t));c.title='Model tier · owner rule 25 Nov';return c};
const COST={arch:[6.80,100],dc:[5.90,150],c1:[3.40,70],c2:[2.10,40],lw:[1.60,30],rv:[0.90,20],ci:[0.40,15],cr:[0.30,20],cx:[1.10,25],rt:[0.90,20],pos:[1.30,35],log:[1.10,30],buy:[1.00,25],set:[1.60,45],own:[1.20,30],cus:[0.90,25],fin:[1.40,35],sto:[1.00,25],voi:[0.80,20]};
const hm=m=>m>=60?(Math.floor(m/60)+'h'+(m%60?' '+m%60+'m':'')):m+'m';
const COSTSUM=()=>{let e=0,m=0;for(const k in COST){e+=COST[k][0];m+=COST[k][1]}return [Math.round(e),m]};
const ASOF='as of 05:10 UTC';
const BIZ=[['Sales W44','€185,770','+10.8% vs LY'],['Del Mar W44','€61,847','+11% vs LY'],['Gross margin','61.4%','W44, all stores'],['DLV-0413','38 of 39','units scanned']];
const RISK=[['POS',0,1,1,14,[1,2,3,2,4,6,9]],['Logistics',0,1,2,12,[0,1,2,3,2,5,8]],['Buying',0,0,1,10,[0,0,1,2,3,4,7]],['Settings & Access',0,0,1,13,[1,1,2,2,3,6,9]],['Owner & Intelligence',0,1,0,11,[0,1,1,2,4,5,8]],['Customers',0,0,1,9,[0,0,1,1,2,4,6]],['Finance',0,1,1,12,[0,1,2,2,3,5,8]],['Stores & Team',0,0,1,10,[0,1,1,2,2,4,7]],['Voice',0,0,0,8,[0,0,1,1,2,3,6]]];
const DECLOG=[
 {q:'Del Mar - flagship store',time:'29.11',topic:'Stock by Store v2 · flagship'},
 {q:'€10, any step can be set',time:'29.11',topic:'Rounding · Settings v47',src:'#1104 comment 7253395558'},
 {q:'Да , 1-11 вливай',time:'28.11 08:28 UTC',topic:'Merge packs 1–11'},
 {q:'ок на Brunello',time:'28.11 11:35 UTC',topic:'OK on Brunello'},
 {q:'Да, убери повтор в логистике',time:'28.11 15:23 UTC',topic:'Remove the repeat in Logistics'},
 {q:'Да и хотел бы чтобы можно было управлять годосом тоже…',time:'29.11 04:35 UTC',topic:'Voice control in Orbit'}];
const OPENQ=[{k:'payment run pay ok finance 76,490',t:'Open: payment run Sat 14 Nov · €76,490.00 · your OK to pay'}];
const NIGHT=[{id:'nt1',t:'Re-run wrap-check on all 9 modules',auto:true,st:'queued'},{id:'nt2',t:'Shorten Buying column headers',auto:false,st:'queued'}];
const RECIPES=[
 {id:'audit',n:'Audit all screens',steps:[['Plan the audit','arch',0],['P-24, P-22 and dead-click checks','dc',0],['One list of findings','dc',0],['Visible fixes in preview','dc',1]]},
 {id:'preview',n:'Build preview',steps:[['Collect approved fixes','dc',0],['Build the preview bundle','c1',1],['CI, CodeRabbit, CR, Codex, Red Team','cx',0]]},
 {id:'publish',n:'Publish to demo after OK',steps:[['Your OK on preview v2','arch',1],['Publish to demo.orvum.com','dc',1],['Smoke test on demo','rv',0]]}];
const RUNS=[];
const ROUTER=['READY','DISPATCHED','CI','CODEX_VERIFY','RED_TEAM','REPAIR','OWNER_GATE','COMPLETE'];
const STAGES=[['Draft','#361'],['Routed','#310'],['Build','PR sha'],['CI · review','CI + Code 2'],['Approve','canon rule'],['Would go to demo','demo'],['Live','#308 → #313']];
const ZL=['#361 Intake','#310 Graph','Build','#308 Evidence','Verify/RT','#313 Complete','Release','Outcome'];
const SCREENS=[
 ['Hub & journeys',[['hub','Hub · Owner home','b2.html','pres-hub','#1104','own'],['journey','Journey','../journey/index.html','snap-journey','#1104','own']]],
 ['Modules',[['pos','POS','m/pos.html','pres-pos','#1440','pos'],['log','Logistics','m/logistics.html','pres-log','#1437','log'],['buy','Buying','m/buying.html','snap-buy','#1438','buy'],['buyws','Buying · workspace','m/buying-ws.html','snap-buyws','#1438','buy'],['set','Settings & Access','m/settings.html','snap-set','#1439','set'],['own','Owner & Intelligence','m/intelligence.html','snap-own','#1441','own'],['cus','Customers','m/customers.html','snap-cus','#1442','cus'],['fin','Finance & Reports','m/finance.html','snap-fin','#1443','fin'],['sto','Stores & Team','m/team.html','snap-sto','#1444','sto'],['voi','Voice','m/voice.html','snap-voi','#1436','voi'],['voisales','Voice · sales','m/voice-sales.html','snap-voisales','#1436','voi']]],
 ['Other',[['stock','Stock by Store','','pres-stock','#1104','dc'],['orbit','ORVUM Orbit','','win-orbit','#930','arch']]]];
const SCR={};SCREENS.forEach(g=>g[1].forEach(x=>SCR[x[0]]={id:x[0],n:x[1],path:x[2],snap:'assets/'+x[3]+'.webp',issue:x[4],mod:x[5]}));
const COMMENTS=[{n:1,scr:'log',el:'card label «Matched units scanned»',match:'Matched units scanned',ver:'preview · design/core @ c310e4ad9',text:'Card label wraps to two lines at 1280.',time:'29.11 04:52 UTC',mod:'log',kind:'wording',sev:'S3',uid:UID(),stage:3,head:'7c1e2a4',vhead:'3f2a91c',
 checks:{'P-24 wrap':0,'P-22 density':1,'Dead clicks':1,'Facts':1,'Journey test':1,'Contrast':1},x:9,y:25,
 thread:[['Architect','Routed to Logistics (#310).'],['Logistics','Now «Matched». PR head 7c1e2a4.'],['Code 2','CR: still wraps at 1280.']]}];
const FEATURES=[];
const QUESTIONS=[
 {id:'q1',q:'Payment run Sat 14 Nov: OK to pay?',imp:'€76,490.00',rec:'Finance approved; the amount matches the Hub.',need:'n5',opt:null}];
const AUDIT=[['05:02','Re-ran wrap-check in 9 modules','a91f03c2-7d1e','read only'],['04:40','README typo fixed (non-visual)','5c2e8b11-04aa','9e1b7f0'],['04:12','Hidden aria-label typo fixed','e07d2c9a-1b3f','4ad0c61'],['03:55','Code 2 review requested · POS-A28-16','77b0e1d4-9c2a','ce98545a']];
const AP={mode:'assist',unlocked:false,alert:'',quiet:'22:00–07:00',stopped:false,req:''};
const WORDS={"atlas-briefing-en-daniel": [["Good", 0.07], ["morning.", 0.29], ["Here", 1.3], ["is", 1.57], ["today,", 1.7], ["in", 2.61], ["one", 2.87], ["minute.", 3.11], ["Overnight,", 4.18], ["the", 5.08], ["self-audit", 5.25], ["finished", 5.94], ["in", 6.43], ["all", 6.66], ["nine", 7.04], ["design", 7.35], ["modules,", 7.74], ["and", 8.63], ["about", 8.81], ["one", 9.12], ["hundred", 9.39], ["and", 9.69], ["twenty", 9.8], ["fixes", 10.16], ["were", 10.59], ["committed,", 10.75], ["one", 11.68], ["fix", 12.01], ["per", 12.52], ["commit.", 12.77], ["Preview", 13.72], ["two", 14.21], ["is", 14.87], ["live", 15.15], ["on", 15.52], ["the", 15.67], ["demo", 15.79], ["since", 16.22], ["eight", 16.53], ["forty-nine,", 16.78], ["after", 17.81], ["your", 18.18], ["OK.", 18.4], ["Settings", 19.44], ["now", 19.9], ["rounds", 20.42], ["to", 20.79], ["ten", 20.93], ["euros", 21.32], ["by", 21.78], ["default,", 21.98], ["and", 22.77], ["any", 22.98], ["step", 23.24], ["can", 23.73], ["be", 23.96], ["set.", 24.1], ["Stock", 25.12], ["by", 25.5], ["Store", 25.69], ["is", 26.32], ["at", 26.51], ["version", 26.62], ["two:", 26.98], ["Cyprus", 28.04], ["stores,", 28.58], ["free", 29.51], ["transfers", 29.84], ["between", 30.51], ["boutiques,", 30.98], ["a", 31.87], ["store", 32.01], ["manager", 32.32], ["may", 32.66], ["approve,", 32.81], ["and", 33.65], ["Del", 33.89], ["Mar", 34.14], ["is", 34.76], ["the", 34.96], ["flagship.", 35.06], ["One", 36.4], ["thing", 36.68], ["needs", 36.94], ["you:", 37.23], ["the", 37.9], ["payment", 38.06], ["run", 38.44], ["for", 38.69], ["Saturday", 38.85], ["the", 39.29], ["fourteenth", 39.42], ["of", 39.9], ["November,", 40.02], ["seventy-six", 41.05], ["thousand", 41.73], ["four", 42.3], ["hundred", 42.6], ["and", 42.89], ["ninety", 43.03], ["euros.", 43.41], ["Finance", 44.63], ["approved", 45.14], ["it,", 45.54], ["and", 46.05], ["it", 46.24], ["waits", 46.35], ["for", 46.66], ["your", 46.81], ["OK", 47.04], ["to", 47.52], ["pay.", 47.66], ["One", 48.63], ["risk:", 48.95], ["one", 49.96], ["Claude", 50.28], ["session", 50.7], ["is", 51.42], ["close", 51.68], ["to", 52.12], ["its", 52.27], ["weekly", 52.44], ["limit.", 52.85], ["Nothing", 53.77], ["runs", 54.2], ["from", 54.54], ["Orbit", 54.81], ["yet,", 55.18], ["and", 55.94], ["nothing", 56.16], ["moves", 56.51], ["without", 57.09], ["your", 57.49], ["tap.", 57.71]], "atlas-briefing-en-daniel#dur": 58.464, "atlas-answer-en-daniel": [["Draft", 0.05], ["prepared.", 0.49], ["Logistics", 1.59], ["would", 2.42], ["shorten", 2.66], ["seven", 3.13], ["column", 3.56], ["headers.", 3.91], ["Before", 4.91], ["and", 5.4], ["after", 5.54], ["are", 6.08], ["in", 6.3], ["Needs", 6.43], ["you.", 6.73], ["Nothing", 7.49], ["runs", 7.87], ["until", 8.42], ["Orbit", 8.82], ["is", 9.21], ["connected", 9.38], ["and", 10.25], ["you", 10.59], ["approve.", 10.79]], "atlas-answer-en-daniel#dur": 11.772, "atlas-answer-ru-daniel": [["Черновик", 0.12], ["готов.", 0.63], ["Логистика", 1.39], ["сократила", 2.29], ["бы", 2.9], ["семь", 3.03], ["заголовков.", 3.27], ["До", 4.32], ["и", 4.53], ["после", 4.63], ["—", 5.2], ["в", 5.4], ["разделе", 5.49], ["«Нужно", 6.13], ["вам».", 6.7], ["Ничего", 7.55], ["не", 7.93], ["запустится,", 8.05], ["пока", 8.99], ["Orbit", 9.29], ["не", 9.62], ["подключён", 9.73], ["и", 10.63], ["вы", 10.79], ["не", 10.94], ["одобрите.", 11.08]], "atlas-answer-ru-daniel#dur": 12.132, "atlas-briefing-en-lily": [["Good", 0.07], ["morning.", 0.3], ["Here", 1.11], ["is", 1.38], ["today,", 1.52], ["in", 2.03], ["one", 2.28], ["minute.", 2.52], ["Overnight,", 3.44], ["the", 4.34], ["self-audit", 4.54], ["finished", 5.31], ["in", 5.74], ["all", 5.94], ["nine", 6.36], ["design", 6.64], ["modules,", 7.04], ["and", 7.89], ["about", 8.1], ["one", 8.43], ["hundred", 8.7], ["and", 8.96], ["twenty", 9.08], ["fixes", 9.5], ["were", 9.87], ["committed,", 10.02], ["one", 10.87], ["fix", 11.21], ["per", 11.62], ["commit.", 11.91], ["Preview", 12.95], ["two", 13.51], ["is", 13.96], ["live", 14.2], ["on", 14.57], ["the", 14.68], ["demo", 14.79], ["since", 15.22], ["eight", 15.56], ["forty-nine,", 15.85], ["after", 16.88], ["your", 17.31], ["OK.", 17.6], ["Settings", 18.72], ["now", 19.21], ["rounds", 19.46], ["to", 19.81], ["ten", 19.96], ["euros", 20.29], ["by", 20.82], ["default,", 21.01], ["and", 21.92], ["any", 22.23], ["step", 22.58], ["can", 22.95], ["be", 23.15], ["set.", 23.32], ["Stock", 24.38], ["by", 24.78], ["Store", 24.97], ["is", 25.38], ["at", 25.52], ["version", 25.65], ["two:", 26.1], ["Cyprus", 27.0], ["stores,", 27.56], ["free", 28.38], ["transfers", 28.7], ["between", 29.38], ["boutiques,", 29.86], ["a", 30.82], ["store", 30.99], ["manager", 31.3], ["may", 31.68], ["approve,", 31.85], ["and", 32.69], ["Del", 32.98], ["Mar", 33.26], ["is", 33.9], ["the", 34.18], ["flagship.", 34.32], ["One", 35.55], ["thing", 35.85], ["needs", 36.11], ["you:", 36.42], ["the", 37.19], ["payment", 37.37], ["run", 37.81], ["for", 38.14], ["Saturday", 38.34], ["the", 38.84], ["fourteenth", 38.98], ["of", 39.53], ["November,", 39.65], ["seventy-six", 40.64], ["thousand", 41.44], ["four", 41.96], ["hundred", 42.31], ["and", 42.66], ["ninety", 42.82], ["euros.", 43.2], ["Finance", 44.34], ["approved", 44.85], ["it,", 45.29], ["and", 45.72], ["it", 45.95], ["waits", 46.09], ["for", 46.45], ["your", 46.61], ["OK", 46.82], ["to", 47.34], ["pay.", 47.48], ["One", 48.6], ["risk:", 48.96], ["one", 49.96], ["Claude", 50.28], ["session", 50.7], ["is", 51.19], ["close", 51.43], ["to", 51.91], ["its", 52.06], ["weekly", 52.23], ["limit.", 52.65], ["Nothing", 53.63], ["runs", 54.11], ["from", 54.4], ["Orbit", 54.61], ["yet,", 54.96], ["and", 55.69], ["nothing", 55.96], ["moves", 56.35], ["without", 56.77], ["your", 57.12], ["tap.", 57.32]], "atlas-briefing-en-lily#dur": 58.104, "atlas-answer-en-lily": [["Draft", 0.06], ["prepared.", 0.45], ["Logistics", 1.46], ["would", 2.11], ["shorten", 2.31], ["seven", 2.84], ["column", 3.22], ["headers.", 3.53], ["Before", 4.45], ["and", 4.92], ["after", 5.12], ["are", 5.49], ["in", 5.78], ["Needs", 5.93], ["you.", 6.27], ["Nothing", 7.08], ["runs", 7.49], ["until", 7.86], ["Orbit", 8.24], ["is", 8.57], ["connected", 8.68], ["and", 9.25], ["you", 9.45], ["approve.", 9.62]], "atlas-answer-en-lily#dur": 10.584, "atlas-answer-ru-lily": [["Черновик", 0.08], ["готов.", 0.6], ["Логистика", 1.36], ["сократила", 1.89], ["бы", 2.38], ["семь", 2.51], ["заголовков.", 2.73], ["До", 3.68], ["и", 3.87], ["после", 3.96], ["—", 4.32], ["в", 4.47], ["разделе", 4.54], ["«Нужно", 4.92], ["вам».", 5.34], ["Ничего", 5.89], ["не", 6.35], ["запустится,", 6.46], ["пока", 7.0], ["Orbit", 7.3], ["не", 7.65], ["подключён", 7.73], ["и", 8.31], ["вы", 8.41], ["не", 8.6], ["одобрите.", 8.72]], "atlas-answer-ru-lily#dur": 9.684};

NEEDS.forEach(n=>{n.uid=UID()});

/* ───────── orb renderer: one WebGL context draws every orb, then each 2D canvas copies its frame ───────── */
const ORB=(()=>{
 const S=176; const gc=document.createElement('canvas'); gc.width=gc.height=S;
 let gl=null;
 try{gl=gc.getContext('webgl',{alpha:true,premultipliedAlpha:true,preserveDrawingBuffer:true,antialias:false})}catch(e){gl=null}
 const hex=h=>{const n=parseInt(h.slice(1),16);return [(n>>16&255)/255,(n>>8&255)/255,(n&255)/255]};
 let prog,U={};
 if(gl){
  const vs='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const fs=`precision highp float;
uniform vec2 uRes;uniform float uT,uShape,uAct,uSeed;uniform vec3 uCol;
float pat(vec3 s,float sh,float t){
 float lat=asin(clamp(s.y,-1.,1.)),lon=atan(s.x,s.z),v=0.;
 if(sh<.5){float y=lat+.42+.07*sin(lon*3.+t*.9);float y2=lat+.42+.12*sin(lon*2.-t*.6);v=exp(-y*y*55.)+.35*exp(-y2*y2*160.);}
 else if(sh<1.5){v=pow(abs(sin(lat*6.+t*.4)),18.);}
 else if(sh<2.5){v=pow(.5+.5*sin(lon*2.+lat*7.-t*.8),10.);}
 else if(sh<3.5){v=max(pow(abs(sin(lon*5.)),40.),pow(abs(sin(lat*5.)),40.))*.9;}
 else if(sh<4.5){vec2 g=vec2(lon/6.2832*14.,lat*4.);vec2 f=fract(g)-.5;v=exp(-dot(f,f)*40.)*(.5+.5*sin(floor(g.x)*3.1+floor(g.y)*1.7+t*1.5));}
 else if(sh<5.5){float a=lat-.25+.05*sin(lon*2.+t*.7),b=lat+.35+.05*sin(lon*3.-t*.5);v=exp(-a*a*90.)*.8+exp(-b*b*90.);}
 else if(sh<6.5){v=pow(.5+.5*sin(lon-lat*12.+t*1.2),14.);}
 else if(sh<7.5){v=.15*pow(.5+.5*sin(lat*3.+t),4.);}
 else if(sh<8.5){vec3 q=floor(s*3.+.5);v=.38*fract(sin(dot(q,vec3(12.9,78.2,37.7)))*43758.5)*(.6+.4*sin(t+q.x));}
 else{float y=lat-.2*sin(lon*4.+t*2.)*cos(lon);v=exp(-y*y*120.);}
 return v;}
float hsh(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec4 planet(vec2 p){
 float wave=.5+.5*sin(uT*2.4);float Rp=.70*(1.+.03*uAct*wave);
 float c=cos(.43),sn=sin(.43);vec2 q=vec2(c*p.x+sn*p.y,-sn*p.x+c*p.y);
 float e=length(vec2(q.x,q.y/.22));
 float ring=0.;float band=0.;
 vec3 rc=vec3(1.,.5,.17)*ring*(.85+.35*uAct)+vec3(.42,.52,.66)*band;float ra=clamp(ring+band*.8,0.,1.);
 bool front=q.y<0.;float r=length(p);vec3 col=vec3(0.);float al=0.;
 if(!front&&r>Rp){col=rc;al=ra;}
 if(r<Rp){vec2 s2=p/Rp;float z=sqrt(max(1.-dot(s2,s2),0.));vec3 n=vec3(s2,z);
  float a=uT*.05+.4;vec3 s=vec3(n.x*cos(a)+n.z*sin(a),n.y,-n.x*sin(a)+n.z*cos(a));
  float lat=asin(clamp(s.y,-1.,1.)),lon=atan(s.x,s.z);
  float land=sin(lon*3.+1.3)*sin(lat*4.+.5)+.6*sin(lon*5.-lat*3.+.7)+.3*sin(lon*9.+lat*7.);
  vec2 g=vec2(lon/6.2832*56.,lat/3.1416*28.);vec2 f=fract(g)-.5;float dots=step(.6,hsh(floor(g)))*exp(-dot(f,f)*26.)*smoothstep(.1,.6,land);
  vec3 L=normalize(vec3(.6,.4,.7));float day=dot(n,L);float night=smoothstep(.3,-.25,day);
  float pl=.75+.9*uAct*(.4+.6*wave);
  vec3 base=mix(vec3(.03,.022,.016),vec3(.10,.07,.05),clamp(day*.5+.5,0.,1.)*.7);
  vec3 city=vec3(1.,.6,.2)*dots*(.3+night*1.5)*pl;
  float fres=pow(1.-z,2.4);vec3 rim=vec3(1.,.48,.16)*fres*(1.2+.7*uAct*wave);
  float spec=pow(max(dot(n,normalize(L+vec3(0.,0.,1.))),0.),40.)*.3;
  col=1.-exp(-(base+city+rim+vec3(spec))*1.5);al=clamp((Rp-r)/(2.4/uRes.x)+.5,0.,1.);col*=al;}
 if(front){col=col*(1.-ra*.8)+rc;al=max(al,ra);}
 if(r>=Rp){float gl=exp(-(r-Rp)*28.)*(.3+.45*uAct*wave);col+=vec3(1.,.45,.12)*gl*.8;al=max(al,gl*.8);}
 return vec4(min(col,vec3(1.)),clamp(al,0.,1.));}
void main(){
 vec2 p=(gl_FragCoord.xy/uRes)*2.-1.;
 if(uShape>9.5){gl_FragColor=planet(p);return;}
 float wave=.5+.5*sin(uT*2.4+uSeed);
 float R=.74*(1.+.035*uAct*wave);
 float r=length(p);vec3 col=vec3(0.);float al=0.;
 if(r<R+.02){
  vec2 q=p/R;float z=sqrt(max(1.-dot(q,q),0.));vec3 n=vec3(q,z);
  float a=uT*(.10+.28*uAct)+uSeed;float ca=cos(a),sa=sin(a);
  vec3 s=vec3(n.x*ca+n.z*sa,n.y,-n.x*sa+n.z*ca);
  float tl=.32;s=vec3(s.x,s.y*cos(tl)-s.z*sin(tl),s.y*sin(tl)+s.z*cos(tl));
  float pl=.45+1.1*(.35+.65*uAct)*(.55+.45*wave*uAct);
  float fres=pow(1.-z,2.2);
  vec3 body=mix(vec3(.022,.019,.017),uCol*.12,.35+.35*(-n.y));
  vec3 em=uCol*pat(s,uShape,uT)*pl*(.3+.7*z);
  float core=exp(-dot(q,q)*3.)*((uShape>6.5&&uShape<7.5)?.95:.16)*pl;
  em+=uCol*core;
  vec3 rim=mix(uCol,vec3(1.),.3)*fres*.75;
  vec3 L=normalize(vec3(-.45,.65,.62)),H=normalize(L+vec3(0.,0.,1.));
  float nh=max(dot(n,H),0.);float spec=pow(nh,70.)*1.15+pow(nh,7.)*.07;
  float refl=smoothstep(.15,1.,-n.y)*fres*.6;
  col=body+em+rim+vec3(spec)+uCol*refl*.5;
  col=1.-exp(-col*1.55);
  al=clamp((R-r)/(2.4/uRes.x)+.5,0.,1.);
 }
 float halo=0.;if(r>R*.9){halo=clamp((.06+.34*uAct*(.45+.55*wave))*exp(-max(r-R,0.)*11.),0.,1.);}
 vec3 oc=col*al+uCol*halo*(1.-al);float oa=al+halo*(1.-al);
 gl_FragColor=vec4(oc,oa);}`;
  const sh=(t,src)=>{const s=gl.createShader(t);gl.shaderSource(s,src);gl.compileShader(s);return gl.getShaderParameter(s,gl.COMPILE_STATUS)?s:null};
  const v=sh(gl.VERTEX_SHADER,vs),f=sh(gl.FRAGMENT_SHADER,fs);
  if(v&&f){prog=gl.createProgram();gl.attachShader(prog,v);gl.attachShader(prog,f);gl.linkProgram(prog);
   if(!gl.getProgramParameter(prog,gl.LINK_STATUS))gl=null;}else gl=null;
  if(gl){gl.useProgram(prog);const b=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),gl.STATIC_DRAW);
   const loc=gl.getAttribLocation(prog,'p');gl.enableVertexAttribArray(loc);gl.vertexAttribPointer(loc,2,gl.FLOAT,false,0,0);
   ['uRes','uT','uShape','uAct','uSeed','uCol'].forEach(k=>U[k]=gl.getUniformLocation(prog,k));gl.clearColor(0,0,0,0);}
 }
 const boost={}; // temporary activity boost (routing)
 const seedOf=id=>{let h=0;for(const c of id)h=(h*31+c.charCodeAt(0))%997;return h/97};
 function draw2d(ctx,w,a,t){ // fallback: still a glass orb, no CSS circle
  const c=hex(a.hue).map(x=>Math.round(x*255)).join(','),r=w*.37,cx=w/2,cy=w/2;ctx.clearRect(0,0,w,w);
  let g=ctx.createRadialGradient(cx,cy,r*.9,cx,cy,w*.5);g.addColorStop(0,`rgba(${c},.25)`);g.addColorStop(1,`rgba(${c},0)`);ctx.fillStyle=g;ctx.fillRect(0,0,w,w);
  g=ctx.createRadialGradient(cx-r*.3,cy-r*.35,r*.05,cx,cy,r);g.addColorStop(0,'#3a2a22');g.addColorStop(.55,'#120f0d');g.addColorStop(1,`rgba(${c},.9)`);
  ctx.fillStyle=g;ctx.beginPath();ctx.arc(cx,cy,r,0,7);ctx.fill();
  ctx.strokeStyle=`rgba(${c},.9)`;ctx.lineWidth=Math.max(1,w*.03);ctx.beginPath();ctx.ellipse(cx,cy+r*.38,r*.85,r*.16,0,0,7);ctx.stroke();
  ctx.fillStyle='rgba(255,255,255,.75)';ctx.beginPath();ctx.ellipse(cx-r*.35,cy-r*.45,r*.18,r*.1,-.5,0,7);ctx.fill();}
 let t0=performance.now(),last=0,still=false;
 function frame(now){
  const t=(now-t0)/1000;const dpr=Math.min(2,devicePixelRatio||1);const vh=innerHeight,vw=innerWidth;
  for(const cv of document.querySelectorAll('canvas.orb')){
   if(!cv.isConnected||cv.offsetParent===null&&cv.id!=='shorb')continue;
   const b=cv.getBoundingClientRect();if(b.width<2)continue;if(cv._drawn&&(b.bottom<0||b.top>vh||b.right<0||b.left>vw))continue;cv._drawn=1;
   const id=cv.dataset.a,a=AG[id];if(!a)continue;
   const w=Math.min(S,Math.round(b.width*dpr));if(cv.width!==w){cv.width=w;cv.height=w}
   const ctx=cv._c||(cv._c=cv.getContext('2d'));
   const act=Math.min(1,(ACT[a.st]??.2)+(boost[id]||0));
   const tt=RM?7.3:t;
   if(!gl){draw2d(ctx,w,a,tt);continue}
   gl.viewport(0,0,w,w);gl.clear(gl.COLOR_BUFFER_BIT);
   gl.uniform2f(U.uRes,w,w);gl.uniform1f(U.uT,tt);gl.uniform1f(U.uShape,a.shape);gl.uniform1f(U.uAct,RM?act*.5:act);gl.uniform1f(U.uSeed,seedOf(id));
   gl.uniform3fv(U.uCol,hex(a.hue));gl.drawArrays(gl.TRIANGLE_STRIP,0,4);
   ctx.clearRect(0,0,w,w);ctx.drawImage(gc,0,S-w,w,w,0,0,w,w);
  }}
 function loop(now){requestAnimationFrame(loop);if(RM){if(still)return;still=true;frame(now);return}
  if(now-last<33)return;last=now;frame(now)}
 requestAnimationFrame(loop);
 return {boost,redraw(){still=false},gl:!!gl};
})();

/* ───────── helpers ───────── */
const orb=(id,px)=>{const c=el('canvas','orb');c.dataset.a=id;c.style.width=c.style.height=px+'px';c.setAttribute('aria-hidden','true');return c};
function segbar(p,color){const s=el('div','seg');s.setAttribute('role','img');s.setAttribute('aria-label',Math.round(p*100)+'% done');const n=Math.round(p*24);
 for(let i=0;i<24;i++){const x=el('i',i<n?'on':'');x.style.setProperty('--i',i);s.appendChild(x)}if(color)s.style.setProperty('--c',color);return s}
const stchip=st=>{const s=el('span','st '+st,ST[st]);return s};
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),2600)}

/* ───────── network ───────── */
const NODES={};
function buildNet(){
 const net=$('#net');
 const arch=el('button','node panel arch');arch.dataset.a='arch';arch.id='n-arch';
 const hd=el('div','hd');const ow=el('span','apw');ow.appendChild(orb('arch',66));ow.title='Back to the planet';ow.addEventListener('click',e=>{e.stopPropagation();showLaunch()});ow.insertAdjacentHTML('beforeend','<svg class="apring" viewBox="0 0 70 70" aria-hidden="true"><circle cx="35" cy="35" r="33"/></svg>');hd.appendChild(ow);const hx=el('div');
 const nm=el('b');nm.append('Atlas');const lv=el('span','live','Live');lv.id='archlive';nm.appendChild(lv);hx.appendChild(nm);
 hx.appendChild(el('small','', 'ORVUM Architect · #930 · r1…r129'));hd.appendChild(hx);arch.appendChild(hd);
 const rt=el('div','route');rt.id='route';
 const l=el('div','l');l.append(el('span','','Now routing'));const em=el('em','',route.lab);em.id='rlab';l.appendChild(em);rt.appendChild(l);
 const r=el('div','r');
 const s1=el('span');s1.id='rfrom';const s2=el('span');s2.id='rto';
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 10');svg.setAttribute('preserveAspectRatio','none');
 svg.innerHTML='<line x1="0" y1="5" x2="100" y2="5" vector-effect="non-scaling-stroke"/>';
 r.append(s1,svg,s2);rt.appendChild(r);arch.appendChild(rt);
 const st=el('div','stats');st.id='stats';arch.appendChild(st);
 net.appendChild(arch);NODES.arch=arch;
 net.appendChild(el('div','ph','Review gates'));
 const gg=el('div','gtg');gg.id='gtg';gg.appendChild(el('span','','Review gates'));net.appendChild(gg);
 for(const id of GATES){const a=AG[id];const m=el('button','node panel md gate');m.dataset.a=id;m.id='n-'+id;m.dataset.st=a.st;m.appendChild(orb(id,22));const d=el('div');d.appendChild(el('b','',a.name));d.appendChild(el('small','',a.line));m.appendChild(d);net.appendChild(m);NODES[id]=m}
 net.appendChild(el('div','ph','Agents'));
 for(const id of AGENTS){net.appendChild(agentCard(id))}
 net.appendChild(el('div','ph','Design Core · 9 modules'));
 const dc=el('button','node panel dc');dc.dataset.a='dc';dc.id='n-dc';
 const dh=el('div');dh.style.cssText='display:flex;flex-direction:column;align-items:center;gap:6px';dh.appendChild(orb('dc',62));
 const dx=el('div');dx.appendChild(el('b','','Design Core'));dx.appendChild(el('small','','Canon and demo'));dh.appendChild(dx);dc.appendChild(dh);
 dc.appendChild(taskBox(AG.dc));
 net.appendChild(dc);NODES.dc=dc;
 for(const id of MODS){const a=AG[id];const m=el('button','node panel md');m.dataset.a=id;m.id='n-'+id;m.dataset.st=a.st;
  m.title=a.name+' · '+a.line;m.appendChild(orb(id,30));const d=el('div');d.appendChild(el('b','',a.name));const sm=el('small','',a.line);sm.dataset.s=SHORT[a.st]||'';d.appendChild(sm);m.appendChild(d);net.appendChild(m);NODES[id]=m;
  m.addEventListener('mouseenter',()=>{if(!phone())peek(id,m)});m.addEventListener('mouseleave',()=>peek(id,null))}
 const sb=el('button','seam bad','76 ≠ 75');sb.id='seam-bad';sb.title='Logistics and Buying disagree · sample conflict';sb.addEventListener('click',e=>{e.stopPropagation();openSeam(true)});net.appendChild(sb);
 const so=el('button','seam ok','= €76,490');so.id='seam-ok';so.title='Finance and Hub agree · resolved';so.addEventListener('click',e=>{e.stopPropagation();openSeam(false)});net.appendChild(so);
 net.addEventListener('click',e=>{if(e.target.closest('.thumb,.nudge,.seam'))return;const b=e.target.closest('.node');if(b)openAgent(b.dataset.a)});
 net.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches('.ag[role=button]')){e.preventDefault();openAgent(e.target.dataset.a)}});
 paintRoute();paintStats();
}
function openSeam(bad){if(bad)openSheet({k:'Seam · sample conflict',h:'Logistics ≠ Buying',a:'log',body:[['One fact, two numbers',['Balenciaga Pre-SS27 units: Logistics shows 76 (JOOR order), Buying shows 75 (brand confirmed).','SEAMS v7: the brand confirmed 75 units, €21,000 at cost.']],['Reconcile','Routes one task to both modules through the Architect. It waits for your Approve.']],
  foot:[['Close',closeSheet],['Reconcile',()=>{closeSheet();sendDraft('Reconcile Balenciaga Pre-SS27 units: Logistics 76 vs Buying 75 (SEAMS v7: 75).','log',{title:'Reconcile · Logistics + Buying',silent:false});setTimeout(()=>runPackets([['dc','buy']],()=>{}),RM?0:2200)},1]]});
 else openSheet({k:'Seam · resolved',h:'Finance = Hub',a:'fin',body:[['One fact, one number','Payment run Sat 14 Nov · €76,490.00 · Finance and the Hub show the same amount.'],['Source','SEAMS · b2 hub · sample']],foot:[['Close',closeSheet]]})}
function agentCard(id){const a=AG[id];const c=el('div','node panel ag');c.setAttribute('role','button');c.tabIndex=0;c.setAttribute('aria-label',a.name+' · details');c.dataset.a=id;c.id='n-'+id;
 const hd=el('div','hd');hd.appendChild(orb(id,40));const d=el('div');d.appendChild(el('b','',a.name));d.appendChild(el('small','',a.role));hd.appendChild(d);hd.appendChild(el('time','',a.time));c.appendChild(hd);
 if(a.idle>=60&&a.st==='idle'){c.classList.add('stuck');c.title='Idle '+a.idle+' min · watchdog 60 min'}
 c.appendChild(taskBox(a,a.hue,id));NODES[id]=c;return c}
function taskBox(a,color,id){const tk=el('div','tk'+(id?' tw':''));const r1=el('div','r1');r1.appendChild(el('span','',a.task));if(!id)r1.appendChild(el('time','',a.time));tk.appendChild(r1);
 const r2=el('div','r2');
 if(id&&a.idle>=60&&a.st==='idle'){r2.appendChild(stchip('idle'));const n=el('button','nudge','Nudge');n.addEventListener('click',e=>{e.stopPropagation();sendDraft('Nudge '+a.name+': idle '+a.idle+' min. Please pick up the next review.',id,{title:'Nudge '+a.name,silent:true});toast('Nudge draft ready · not connected yet (after 7 Dec)')});r2.appendChild(n)}
 else{r2.appendChild(segbar(a.p,color));r2.appendChild(stchip(a.st))}tk.appendChild(r2);
 if(id){const t=el('button','thumb');t.setAttribute('aria-label','Latest screen of '+a.name);const im=el('img');im.src='assets/win-'+id+'.webp';im.alt='';im.loading='lazy';t.appendChild(im);
  t.addEventListener('click',e=>{e.stopPropagation();if(peekPinned===id)unpeek();else peek(id,t,true)});t.addEventListener('mouseenter',()=>peek(id,t));t.addEventListener('mouseleave',()=>peek(id,null));tk.appendChild(t)}
 return tk}
function paintRoute(){
 const f=$('#rfrom'),t=$('#rto');f.replaceChildren(orb(route.from,22),document.createTextNode(AG[route.from].name.replace('ORVUM ','')));
 const tn=route.via?AG[route.to].name:AG[route.to].name;t.replaceChildren(orb(route.to,22),document.createTextNode(tn.replace('ChatGPT ','')));
 $('#rlab').textContent=route.lab;}
function paintStats(){const s=$('#stats');if(!s)return;const open=NEEDS.filter(n=>n.st==='open').length;
 const tot=TASKS.length+NEEDS.length,wk=TASKS.filter(t=>t.col==='working').length;s.classList.add('mts');s.replaceChildren();
 [[tot,'tasks today'],[wk,'working'],[open,open===1?'needs you':'need you']].forEach(([v,l],i)=>{const t=el('span','mt');t.append(heroNum('ast'+i,String(v),{key:i===2,aria:v+' '+l}),el('small','',l));s.appendChild(t)});
 const L=$('#lstat');if(L&&!$('#launch').hidden)paintLaunchStat()}

/* layout: Architect on top with Code 1/2 left and lane worker/reviewer right; Design Core below with its 9 modules in two columns */
const WIRES=[];
function layout(){
 const net=$('#net'),svg=$('#wires');
 if(phone()){svg.innerHTML='';return}
 net.style.height='';$('#views').classList.remove('vscroll');
 const W=net.clientWidth,H0=net.clientHeight;let H=H0;
 const side=W>=1000?252:240, archW=Math.min(440,W-2*side-48);NODES.arch.classList.toggle('narrow',archW<400);
 const put=(n,x,y,w)=>{n.style.left=Math.round(x)+'px';n.style.top=Math.round(y)+'px';if(w)n.style.width=Math.round(w)+'px'};
 put(NODES.arch,(W-archW)/2,4,archW);
 put(NODES.c1,0,4,side);put(NODES.lw,W-side,4,side);
 const h1=NODES.c1.offsetHeight;put(NODES.c2,0,4+h1+12,side);put(NODES.rv,W-side,4+NODES.lw.offsetHeight+12,side);
 {const A=NODES.arch,ax=A.offsetLeft,aw=A.offsetWidth,gw=(aw-44)/2,y0=A.offsetTop+A.offsetHeight+22,gh=NODES.ci.offsetHeight||44;
  put(NODES.ci,ax,y0,gw);put(NODES.cr,ax+gw+44,y0,gw);put(NODES.cx,ax,y0+gh+8,gw);put(NODES.rt,ax+gw+44,y0+gh+8,gw);
  const g=$('#gtg');g.style.cssText=`left:${ax-8}px;top:${y0-10}px;width:${aw+16}px;height:${2*gh+28}px`}
 const upper=Math.max(NODES.c2.offsetTop+NODES.c2.offsetHeight,NODES.rv.offsetTop+NODES.rv.offsetHeight,NODES.rt.offsetTop+NODES.rt.offsetHeight);
 const lh=n=>NODES[n].offsetHeight||40,colH=ids=>ids.reduce((a,i)=>a+lh(i),0)+(ids.length-1)*4+30,needLow=Math.max(colH(LEFT),colH(RIGHT),NODES.dc.offsetHeight+44);
 if(upper+22+needLow+2>H){H=upper+22+needLow+2;net.style.height=H+'px';$('#views').classList.add('vscroll')}
 const gTop=upper+22,gH=H-gTop-2,g=$('#dcg');g.style.cssText=`left:0;top:${gTop}px;width:${W}px;height:${gH}px`;{const f=$('#flowmini');f.style.top=(gTop-14)+'px';f.style.right='18px';const v=$('.vtog'),lb=$('#dcg span');if(VM==='cards'){v.style.top=(gTop-16)+'px';v.style.left=(22+(lb?lb.offsetWidth:220)+16)+'px'}else{v.style.top='';v.style.left=''}}
 const mw=side-6,pad=14;
 const col=(ids,x)=>{const hh=NODES[ids[0]].offsetHeight||50;const avail=gH-30;const gap=Math.max(4,Math.min(14,(avail-ids.length*hh)/(ids.length-1)));
  const tot=ids.length*hh+(ids.length-1)*gap;let y=gTop+18+(avail-tot)/2;for(const id of ids){put(NODES[id],x,y,mw);y+=hh+gap}};
 col(LEFT,pad);col(RIGHT,W-pad-mw);
 const dcw=Math.max(200,Math.min(300,W-2*(mw+pad)-190));put(NODES.dc,(W-dcw)/2,0,dcw);
 const dh=NODES.dc.offsetHeight;NODES.dc.style.top=Math.round(gTop+(gH-dh)/2+6)+'px';
 {const r=NODES.dc.getBoundingClientRect();R.style.setProperty('--sunx',Math.round(r.left+r.width/2)+'px');R.style.setProperty('--suny',Math.round(r.top+r.height*.42)+'px')}
 drawWires();placeAtlas();placeWatch();
 {const L=box(NODES.log),B=box(NODES.buy),sb=$('#seam-bad');{const D=box(NODES.dc);sb.style.left=Math.round((L.x+L.w+D.x)/2-sb.offsetWidth/2)+'px'}sb.style.top=Math.round((L.y+L.h/2+B.y+B.h/2)/2-13)+'px';
  const O=box(NODES.own),F=box(NODES.fin),so=$('#seam-ok');{const D=box(NODES.dc);so.style.left=Math.round((O.x+O.w+D.x)/2-so.offsetWidth/2)+'px';so.style.top=Math.round(O.y+O.h/2-13)+'px'}}
}
const box=n=>({x:n.offsetLeft,y:n.offsetTop,w:n.offsetWidth,h:n.offsetHeight});
function hcurve(x1,y1,x2,y2){const dx=(x2-x1)*.5;return `M${x1} ${y1} C${x1+dx} ${y1} ${x2-dx} ${y2} ${x2} ${y2}`}
function vcurve(x1,y1,x2,y2){const dy=(y2-y1)*.5;return `M${x1} ${y1} C${x1} ${y1+dy} ${x2} ${y2-dy} ${x2} ${y2}`}
function drawWires(){
 const svg=$('#wires');const A=box(NODES.arch),D=box(NODES.dc);let html='';WIRES.length=0;
 const add=(k,d,cls,p1,p2)=>{WIRES.push(k);html+=`<path id="w-${k}" class="w ${cls||''}" d="${d}"/><circle class="port" cx="${p1[0]}" cy="${p1[1]}" r="3"/><circle class="port" cx="${p2[0]}" cy="${p2[1]}" r="3"/>`};
 for(const id of ['c1','c2']){const B=box(NODES[id]);const p1=[A.x,A.y+A.h*.5+(id==='c1'?-18:18)],p2=[B.x+B.w,B.y+B.h/2];add('arch-'+id,hcurve(p1[0],p1[1],p2[0],p2[1]),'',p1,p2)}
 for(const id of ['lw','rv']){const B=box(NODES[id]);const p1=[A.x+A.w,A.y+A.h*.5+(id==='lw'?-18:18)],p2=[B.x,B.y+B.h/2];add('arch-'+id,hcurve(p1[0],p1[1],p2[0],p2[1]),'',p1,p2)}
 {const p1=[A.x+A.w/2,A.y+A.h],p2=[D.x+D.w/2,D.y];add('arch-dc',vcurve(p1[0],p1[1],p2[0],p2[1]),'',p1,p2)}
 LEFT.forEach((id,i)=>{const B=box(NODES[id]);const p1=[D.x,D.y+D.h*.5+(i-2)*10],p2=[B.x+B.w,B.y+B.h/2];add('dc-'+id,hcurve(p1[0],p1[1],p2[0],p2[1]),'m',p1,p2)});
 RIGHT.forEach((id,i)=>{const B=box(NODES[id]);const p1=[D.x+D.w,D.y+D.h*.5+(i-1.5)*10],p2=[B.x,B.y+B.h/2];add('dc-'+id,hcurve(p1[0],p1[1],p2[0],p2[1]),'m',p1,p2)});
 {const L=box(NODES.log),B=box(NODES.buy),x=L.x+L.w,y1=L.y+L.h/2+6,y2=B.y+B.h/2-6;html+=`<path class="sm bad" d="M${x} ${y1} C${x+70} ${y1} ${x+70} ${y2} ${x} ${y2}"/>`;
  const O=box(NODES.own),F=box(NODES.fin),W2=$('#net').clientWidth,H2=$('#net').clientHeight,x1=O.x+O.w,yo=O.y+O.h/2,x2=F.x,yf=F.y+F.h/2,cy=Math.min(H2-4,Math.max(yo,yf)+40);html+=`<path class="sm ok" d="M${x1} ${yo} C${x1+160} ${cy} ${x2-160} ${cy} ${x2} ${yf}"/>`}
 // ambient packets on links that are working right now (SMIL: no DOM changes while idle)
 if(!RM){for(const k of ['arch-c2','arch-lw','arch-dc']){html+=`<circle class="amb" r="2.2"><animateMotion dur="${k==='arch-dc'?3.6:4.4}s" repeatCount="indefinite" rotate="auto"><mpath href="#w-${k}"/></animateMotion></circle>`}}
 svg.innerHTML=html;
}

/* routing animation: packets run Architect → Design Core → module */
function pathOf(from,to){if(WIRES.includes(from+'-'+to))return {el:$('#w-'+from+'-'+to),rev:false};if(WIRES.includes(to+'-'+from))return {el:$('#w-'+to+'-'+from),rev:true};return null}
function runPackets(hops,done){if(VM==='orbit'&&!phone()){const to=hops[hops.length-1][1];NODES[to]&&NODES[to].classList.add('ping');ORB.boost[to]=.6;orbitPulse(to);setTimeout(()=>done&&done(),RM?60:1300);return}
 const svg=$('#wires');let i=0;
 const next=()=>{if(i>=hops.length){done&&done();return}
  const [a,b]=hops[i++];NODES[b]&&NODES[b].classList.add('ping');ORB.boost[b]=.6;
  const P=pathOf(a,b);if(phone()||RM||!P){setTimeout(next,RM?60:420);return}
  P.el.classList.add('hot');const L=P.el.getTotalLength();const dur=950;const t0=performance.now();
  const pk=[0,1,2].map(j=>{const h=document.createElementNS('http://www.w3.org/2000/svg','circle');h.setAttribute('class','pkh');h.setAttribute('r',7-j);
   const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','pk');c.setAttribute('r',3.2-j*.6);svg.append(h,c);return [h,c,j*150]});
  const step=now=>{let alive=false;for(const [h,c,dl] of pk){let u=(now-t0-dl)/dur;if(u<0){alive=true;h.style.opacity=c.style.opacity=0;continue}
    if(u>1){h.remove();c.remove();continue}alive=true;h.style.opacity=c.style.opacity=1;const e=u<.5?2*u*u:1-Math.pow(-2*u+2,2)/2;
    const pt=P.el.getPointAtLength((P.rev?1-e:e)*L);h.setAttribute('cx',pt.x);h.setAttribute('cy',pt.y);c.setAttribute('cx',pt.x);c.setAttribute('cy',pt.y)}
   if(alive)requestAnimationFrame(step);else{setTimeout(()=>P.el.classList.remove('hot'),900);next()}};
  requestAnimationFrame(step)};
 next();
}


/* ───────── v1.4 hero numerals (owner 29.11 «Numbers … make them look wow not eeeeh») · display only · sample ───────── */
const NUMPREV={};let NIO=null;
function fmtLike(t,v){const dec=(t.split('.')[1]||'').length;let x=v.toFixed(dec);if(t.includes(',')){const q=x.split('.');x=q[0].replace(/\B(?=(\d{3})+(?!\d))/g,',')+(q[1]!==undefined?'.'+q[1]:'')}return x}
function ndSet(nd,str,anim){if(nd.children.length!==str.length){nd.replaceChildren(...[...str].map(c=>el('i','',c)));return}
 [...str].forEach((c,i)=>{const sp=nd.children[i];if(sp.textContent!==c){sp.textContent=c;if(anim&&sp.animate)sp.animate([{transform:'translateY(.42em)',opacity:.15},{transform:'none',opacity:1}],{duration:170,easing:'cubic-bezier(.2,.8,.2,1)'})}})}
function roll(nd,from){const to=nd.dataset.to,tv=parseFloat(to.replace(/,/g,''));if(RM||!isFinite(tv)){ndSet(nd,to,false);return}
 const fv=parseFloat(String(from==null?0:from).replace(/,/g,''))||0,t0=performance.now(),D=820;
 const step=now=>{const u=Math.min(1,(now-t0)/D),e=1-Math.pow(1-u,3);ndSet(nd,u<1?fmtLike(to,fv+(tv-fv)*e):to,true);if(u<1)requestAnimationFrame(step)};requestAnimationFrame(step)}
function numIO(){if(!NIO)NIO=new IntersectionObserver(es=>{for(const e of es)if(e.isIntersecting){NIO.unobserve(e.target);roll(e.target,0)}});return NIO}
function pulseEl(t){if(RM||!t||!t.animate)return;t.animate([{boxShadow:'0 0 0 0 rgba(252,86,9,.6),0 0 28px rgba(252,86,9,.4)'},{boxShadow:'0 0 0 12px rgba(252,86,9,0),0 0 0 rgba(252,86,9,0)'}],{duration:720,easing:'ease-out'})}
function heroNum(key,v,o={}){const w=el('span','hn'+(o.key?' key':''));
 const parts=Array.isArray(v)?v:String(v).split(/(\d[\d,.]*)/).filter(Boolean).map(t=>[t,/^\d/.test(t)?'n':'u']);
 w.setAttribute('role','img');w.setAttribute('aria-label',o.aria||parts.map(x=>x[0]).join(''));
 parts.forEach(([t,k],i)=>{if(k==='u'){w.appendChild(el('span','nu',t));return}const nd=el('span','nd');nd.dataset.to=t;const id=key+':'+i,prev=NUMPREV[id];NUMPREV[id]=t;
  if(prev===undefined){ndSet(nd,RM?t:fmtLike(t,0),false);if(!RM)numIO().observe(nd)}
  else if(prev!==t){ndSet(nd,prev,false);requestAnimationFrame(()=>{roll(nd,prev);pulseEl(nd.closest('.nt,.mt,.lnum,.need'))})}
  else ndSet(nd,t,false);w.appendChild(nd)});return w}
function gauge(p,sz,col){sz=sz||34;const r=sz/2-3,c=2*Math.PI*r,h=sz/2;const w=el('span','gw');
 w.innerHTML=`<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="rgba(255,255,255,.11)" stroke-width="3"/><circle cx="${h}" cy="${h}" r="${r}" fill="none" stroke="${col||'#fc5609'}" stroke-width="3" stroke-linecap="round" stroke-dasharray="${(c*Math.max(.02,p/100)).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${h} ${h})"/></svg>`;return w}
function sparkDot(v,w,h){w=w||64;h=h||26;const m=Math.max(...v),n=Math.min(...v),rg=(m-n)||1;const P=v.map((x,i)=>[3+i/(v.length-1)*(w-8),h-4-(x-n)/rg*(h-9)]);
 const pts=P.map(q=>q[0].toFixed(1)+','+q[1].toFixed(1)).join(' '),L=P[P.length-1],id='sg'+(++seq);const sp=el('span','gw');
 sp.innerHTML=`<svg class="spd" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fc5609" stop-opacity=".3"/><stop offset="1" stop-color="#fc5609" stop-opacity="0"/></linearGradient></defs><polygon points="${P[0][0].toFixed(1)},${h} ${pts} ${L[0].toFixed(1)},${h}" fill="url(#${id})"/><polyline points="${pts}" fill="none" stroke="#ff8a52" stroke-width="1.7" stroke-linejoin="round" stroke-linecap="round"/><circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="5" fill="#fc5609" opacity=".3"/><circle cx="${L[0].toFixed(1)}" cy="${L[1].toFixed(1)}" r="2.6" fill="#ffd2b3"/></svg>`;return sp}
function dchip(t,k){return el('span','dch '+(k||'up'),(/^-/.test(t)?'▼ ':'▲ ')+t)}
function ntile(o){const t=o.elm||el(o.btn?'button':'div');if(!o.elm&&o.btn)t.type='button';t.className='nt'+(o.cls?' '+o.cls:'');t.replaceChildren();
 const top=el('div','ntt');top.appendChild(el('span','ntl',o.l));if(o.tr)top.appendChild(o.tr);t.appendChild(top);
 if(o.body)t.appendChild(o.body);else{const nv=el('div','ntv');nv.appendChild(heroNum(o.k,o.v,{key:o.key,aria:o.aria}));if(o.viz)nv.appendChild(o.viz);t.appendChild(nv)}
 if(o.ctx!=null){const c=el('div','ntc');(Array.isArray(o.ctx)?o.ctx:[o.ctx]).forEach(x=>c.appendChild(typeof x==='string'?el('span','',x):x));t.appendChild(c)}
 if(o.on)t.onclick=o.on;return t}

function neutralName(ifr){const fix=()=>{try{const d=ifr.contentDocument;if(!d||!d.body)return;const w=d.createTreeWalker(d.body,4);let n;while((n=w.nextNode()))if(/Ilya/.test(n.nodeValue))n.nodeValue=n.nodeValue.replace(/Ilya Loshak/g,'Owner').replace(/Ilya/g,'Owner')}catch(e){}};
 fix();try{const mo=new MutationObserver(fix);mo.observe(ifr.contentDocument.body,{subtree:true,childList:true,characterData:true});setTimeout(()=>mo.disconnect(),8000)}catch(e){}}
/* ───────── rail ───────── */
function buildKpi(){const k=$('#k3');k.replaceChildren();const [ce,cm]=COSTSUM();
 const done=TASKS.filter(t=>t.col==='done').length;
 const cost={l:'Cost today',s:hm(cm)+' saved · display only',n:()=>'€'+ce,cost:1,d:['Per agent in each agent window. Display only: cost is controlled by model tier and retry limits, never by pausing healthy work.','Step 2: real cost per session from the Claude Code Remote session usage (get_session · usage.cost_usd).']};
 const all=KPI.concat([cost]);
 const look=[{viz:sparkDot([1,2,2,4,5,7,done],56),ctx:'9 of 9 modules',key:1},{viz:sparkDot([9,14,11,16,13,18,15],56),ctx:'one fix, one commit'},{viz:gauge(98),ctx:'3 checks · today'},{viz:sparkDot([3,6,4,7,5,6,5],56),ctx:hm(cm)+' saved'}];
 all.forEach((x,i)=>{const b=ntile({btn:1,k:'kpi'+i,l:x.l,v:x.n(),...look[i]});b.dataset.k=i;b.title=x.s+' · sample';
  b.addEventListener('click',()=>openSheet({k:'Team pulse · sample',h:x.l,a:'arch',body:[['How it is counted',x.d]],foot:[['Close',closeSheet]]}));k.appendChild(b)});
 const bp=$('#bp');bp.replaceChildren();
 const bl=[{l:'Sales W44',ctx:[dchip(BIZ[0][2].split(' ')[0]),'vs LY'],key:1},{l:'Del Mar W44',ctx:[dchip(BIZ[1][2].split(' ')[0]),'vs LY']},{l:'Gross margin',viz:gauge(parseFloat(BIZ[2][1])),ctx:BIZ[2][2]},{l:BIZ[3][0],v:[['38','n'],['/39','u']],aria:BIZ[3][1]+' '+BIZ[3][2],viz:gauge(38/39*100),ctx:BIZ[3][2]}];
 BIZ.forEach((b,i)=>bp.appendChild(ntile({k:'biz'+i,v:b[1],...bl[i]})));
 bp.after&&!$('#bpsrc')&&bp.insertAdjacentElement('afterend',Object.assign(el('p','srcl','Display only · source: Hub, SEAMS v8 and v7.3 · W44 demo week · sample'),{id:'bpsrc'}));
 const rk=el('div','rk3');[['0','S1'],['4','S2'],['8','S3']].forEach(([v,l],i)=>{const g=el('span');g.append(heroNum('risk'+i,v,{key:i===1,aria:l+' '+v}),el('small','',l));rk.appendChild(g)});
 ntile({elm:$('#riskl'),cls:'wide',l:'Open risks',tr:el('span','ntc','9 modules · sample'),body:rk,on:openRisk});
 paintLimTile();
 ntile({elm:$('#flowl'),l:'Lead time',k:'lead',v:'3h 10m',viz:sparkDot([4.4,4.1,3.9,3.6,3.5,3.3,3.17],40),ctx:[gauge(71,18),'first pass 71%']})}
function paintLimTile(){const a=ACCTS.reduce((m,x)=>x.used>m.used?x:m),left=100-a.used;
 ntile({elm:$('#acctl'),l:'Tightest limit',k:'lim',v:[[String(left),'n'],['% left','u']],aria:left+' percent left',viz:gauge(left,34,a.used>=80?'#f0b45a':'#fc5609'),ctx:a.n.replace('GitHub ','')+' · '+a.used+'% used'})}
let showAll=false;
function buildNeeds(fresh){
 const L=$('#needlist');L.replaceChildren();const open=NEEDS.filter(n=>n.st==='open').length;
 $('#needcount').textContent=open?open+' waiting':'All clear';$('#needn').textContent=open;
 for(const n of NEEDS){const c=el('article','need panel'+(n.id===fresh?' fresh':''));c.dataset.n=n.id;
  const h=el('div','nh');h.appendChild(orb(n.a,28));const d=el('div');d.appendChild(el('b','',n.t));d.appendChild(el('small','',n.l));h.appendChild(d);c.appendChild(h);
  if(n.amt){const am=el('div','amt');am.append(heroNum('amt-'+n.id,[['€','u'],[n.amt,'n']],{key:1,aria:'€'+n.amt}),el('small','',n.due||''));c.appendChild(am)}
  if(n.ba||n.draft&&n.a==='log'&&!n.shot){const ba=n.ba||{b:'assets/ba-log-lines.webp',a:null,cap:'Logistics lines today · real 28 Nov screenshot'};n.ba=ba;const g=el('div','ba2');
   const t1=el('button');t1.setAttribute('aria-label','Compare before and after');const i1=el('img');i1.src=ba.b;i1.alt='';i1.loading='lazy';t1.append(i1,el('span','',n.batch?'Before':'Now'));
   const t2=el('button');t2.setAttribute('aria-label','Compare before and after');if(ba.a){const i2=el('img');i2.src=ba.a;i2.alt='';i2.loading='lazy';t2.append(i2,el('span','','After'))}else t2.appendChild(el('span','na','After · when built'));
   [t1,t2].forEach(t=>t.addEventListener('click',()=>openCompare(n)));g.append(t1,t2);c.appendChild(g)}
  if(n.shot){const g=el('div','ba2');g.style.gridTemplateColumns='1fr';const t=el('button');t.setAttribute('aria-label','Open capture');const im=el('img');im.src=n.shot.src;im.alt='';t.appendChild(im);
   if(n.shot.path)t.insertAdjacentHTML('beforeend','<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+n.shot.path.replace(/[^MLZ0-9 .]/g,'')+'"/></svg>');t.appendChild(el('span','','Circled · '+(n.sev||'S3')));t.addEventListener('click',()=>openNeed(n.id));g.appendChild(t);c.appendChild(g)}
  const meta=el('div','row');meta.style.gap='6px';meta.append(el('span','uid','cmd '+n.uid),tierChip(n.t+' '+(n.text||'')));c.appendChild(meta);
  const act=el('div','act');
  if(n.st==='open'){
   const rv=el('button','btn','Review');rv.addEventListener('click',()=>openNeed(n.id));act.appendChild(rv);
   if(n.kind==='watch'){act.replaceChildren();const w=WATCH.find(x=>x.id===n.w);const e=el('button','btn','Explain');e.addEventListener('click',()=>openWatch('noticed'));const ap=el('button','btn p','Apply');ap.addEventListener('click',()=>applyWatch(w));act.append(e,ap)}
   else if(n.kind==='info'){act.replaceChildren();const b=el('button','btn','Got it');b.addEventListener('click',()=>{n.st='done';n.res='Noted · information only';buildNeeds();paintStats()});act.appendChild(b)}
   else if(n.kind==='choice')for(const o of n.opts){const b=el('button','btn p',o);b.addEventListener('click',()=>decide(n.id,o));act.appendChild(b)}
   else{const b=el('button','btn p','Approve');b.addEventListener('click',()=>decide(n.id));act.appendChild(b)}
  }else{const r=el('span','res');r.innerHTML=ICON.check;r.append(n.res);r.title=n.res;act.appendChild(r);const u=el('button','btn','Undo');u.addEventListener('click',()=>undo(n.id));act.appendChild(u)}
  if(n.st==='open'){const mw=el('button','btn mw','My way');mw.addEventListener('click',()=>myWay(c,{prefill:n.kind==='watch'?n.l:n.text||n.l.replace(/^“|”$/g,''),mod:MODS.includes(n.a)?n.a:'dc',title:n.t,onSend:(t,m)=>{const w=n.w&&WATCH.find(x=>x.id===n.w);if(w)w.done='Saved as draft · verbatim · not sent yet';n.st='done';n.res='Saved as draft · verbatim · not sent yet';sendDraft(t,m,{title:'My way · '+AG[m].name,silent:true,owner:true});paintWatch()}}));act.prepend(mw)}
  c.appendChild(act);if(n.st==='open')swipe(c,n);L.appendChild(c)}
}
function swipe(c,n){let x0=null,dx=0;c.addEventListener('pointerdown',e=>{if(!phone()||e.pointerType==='mouse'||e.target.closest('button'))return;x0=e.clientX;dx=0;c.classList.add('sw')});
 c.addEventListener('pointermove',e=>{if(x0===null)return;dx=e.clientX-x0;c.style.transform=`translateX(${dx}px)`});
 const end=()=>{if(x0===null)return;x0=null;c.classList.remove('sw');c.style.transform='';
  if(dx>90){if(n.kind==='choice'){openNeed(n.id);return}decide(n.id);toastAct('Approved in mockup · '+(n.bt||n.t),'Undo',()=>undo(n.id))}else if(dx<-90)openNeed(n.id)};
 c.addEventListener('pointerup',end);c.addEventListener('pointercancel',end)}
const OPENF=new Set();
function buildFeed(freshFirst){const f=$('#feed');f.replaceChildren();FEED.slice(0,10).forEach((x,i)=>{
  if(!x.c){const li=el('li',i===0&&freshFirst?'new':'');li.appendChild(orb(x.a,24));const d=el('div');d.appendChild(el('b','',x.t));d.appendChild(el('small','',x.m));li.appendChild(d);f.appendChild(li);return}
  const li=el('li','x'+(i===0&&freshFirst?' new':''));const b=el('button','fr');b.setAttribute('aria-expanded',String(OPENF.has(x.t)));b.appendChild(orb(x.a,24));const d=el('div');d.appendChild(el('b','',x.t));d.appendChild(el('small','',x.m));b.appendChild(d);b.appendChild(el('span','chev',OPENF.has(x.t)?'▾ Why?':'▸ Why?'));
  b.addEventListener('click',()=>{OPENF.has(x.t)?OPENF.delete(x.t):OPENF.add(x.t);buildFeed()});li.appendChild(b);
  if(OPENF.has(x.t)){const w=el('div','why');w.appendChild(el('p','',x.w));const ev=el('div','ev');ev.append(el('span','chk grey','commit '+x.c));(x.k||['P-24 ✓','P-22 ✓','dead clicks ✓']).forEach(k=>ev.appendChild(el('span','chk',k)));
   if(x.ba){const m=el('button','mini','Before / after');m.addEventListener('click',()=>openCompare({t:x.t,ba:x.ba,st:'done'}));ev.appendChild(m)}
   const rb=el('button','mini rb','Roll back');rb.addEventListener('click',()=>openRollback(x));ev.appendChild(rb);w.appendChild(ev);li.appendChild(w)}
  f.appendChild(li)})}
function openRollback(x){openSheet({k:'Roll back · draft only',h:'Roll back',a:x.a,body:[['Change',x.t],['Commit',(()=>{const q=el('div','quote');q.style.fontFamily='var(--mono)';q.textContent=x.c;return q})()],['What happens','A revert draft is prepared and routed through the Architect. Nothing is reverted without your Approve. Not connected yet.']],
 foot:[['Close',closeSheet],['Prepare revert draft',()=>{closeSheet();sendDraft('Revert commit '+x.c+' ('+x.t+')',MODS.includes(x.a)?x.a:'dc',{title:'Revert draft · '+x.c.slice(0,9),silent:true});toast('Revert draft ready · not connected yet (after 7 Dec)')},1]]})}
function feed(a,t,m){FEED.unshift({a,t,m});buildFeed(true)}

/* ───────── board & timeline ───────── */
const COLS=[['queued','Queued'],['working','Working'],['needs','Needs you'],['done','Done']];
let freshTask=null;
function buildBoard(){const B=$('#board');B.replaceChildren();
 const items={queued:[],working:[],needs:[],done:[]};
 for(const t of TASKS)items[t.col].push({...t,kind:'task'});
 for(const n of NEEDS){if(n.st==='open')items.needs.unshift({id:n.id,a:n.a,t:n.bt||n.t,p:n.draft?0:1,kind:'need',draft:n.draft});else if(n.st==='done')items.queued.unshift({id:n.id,a:n.a,t:n.bt||n.t,p:0,kind:'need',res:n.res})}
 for(const [k,lab] of COLS){const c=el('section','colb');const h=el('div','rh');h.appendChild(el('h2','',lab));h.appendChild(el('span','cnt',String(items[k].length)));c.appendChild(h);
  const L=el('div','lst');for(const x of items[k]){const b=el('button','bc panel'+(x.id===freshTask?' fresh':''));const hd=el('div','hd');hd.appendChild(orb(x.a,24));hd.appendChild(el('span','',AG[x.a].name));b.appendChild(hd);
   b.appendChild(el('b','',x.t));
   if(k==='working')b.appendChild(segbar(x.p,AG[x.a].hue));
   const st=k==='needs'?(x.draft?'draft':'needs'):k==='queued'?'queued':k==='working'?'work':'done';const f=el('div','ft');f.appendChild(stchip(st));f.appendChild(tierChip(x.t));if(x.res)f.appendChild(el('time','','Waits for connection'));b.appendChild(f);
   b.addEventListener('click',()=>x.kind==='need'?openNeed(x.id):openTask(x));L.appendChild(b)}
  c.appendChild(L);B.appendChild(c)}}
let freshEv=null;
function buildTime(){const T=$('#time');T.replaceChildren();const h=el('div','tlh');h.appendChild(el('h2','','Today'));h.appendChild(el('span','tag','Times approximate · sample'));const rp=el('button','btn p','Replay the day');rp.style.marginLeft='auto';rp.addEventListener('click',startReplay);h.appendChild(rp);T.appendChild(h);
 const tl=el('div','tl');for(const [hr,evs] of TL){const r=el('div','hr'+(hr==='Now'?' now':''));r.appendChild(el('div','h',hr));const e=el('div','evs');
  if(!evs.length&&hr==='Now')e.appendChild(el('div','ev','')).append(el('small','','You are here'));
  for(const [a,t,fresh] of evs){const v=el('div','ev panel'+(fresh&&fresh===freshEv?' fresh':''));v.appendChild(orb(a,24));v.appendChild(el('b','',t));v.appendChild(el('small','',AG[a].name.replace('ORVUM ','')));e.appendChild(v)}
  r.appendChild(e);tl.appendChild(r)}T.appendChild(tl)}

/* ───────── sheet ───────── */
let lastFocus=null;
function openSheet(o){lastFocus=document.activeElement;$('#shk').textContent=o.k;$('#shh').textContent=o.h;$('#shorb').dataset.a=o.a;
 const b=$('#shb');b.replaceChildren();for(const [h,c] of o.body){const s=el('section');if(h)s.appendChild(el('h4','',h));
  if(Array.isArray(c)){const u=el('ul');c.forEach(x=>u.appendChild(el('li','',x)));s.appendChild(u)}else if(typeof c==='string')s.appendChild(el('p','',c));else s.appendChild(c);b.appendChild(s)}
 const f=$('#shf');f.replaceChildren();if(o.res){const r=el('span','res');r.textContent=o.res;f.appendChild(r)}
 for(const [lab,fn,p] of o.foot){const x=el('button','btn lg'+(p?' p':''),lab);x.addEventListener('click',fn);f.appendChild(x)}
 $('#sheet').classList.add('on');$('#scrim').classList.add('on');ORB.redraw();setTimeout(()=>$('#shx').focus(),50)}
function closeSheet(){$('#sheet').classList.remove('on');$('#scrim').classList.remove('on');if(lastFocus&&lastFocus.focus)lastFocus.focus()}
function openAgent(id){const a=AG[id];
 const recent=FEED.filter(x=>x.a===id).slice(0,3).map(x=>x.t+' · '+x.m.split(' · ')[1]);
 const body=[];
 if(id==='arch'){body.push(['Role','Coordinates #930 under rules r1…r129. Turns your words into drafts and routes them to the right agent.']);body.push(['Atlas voice',voiceSeg()])}
 else body.push(['Role',a.role||(a.name+' design module · reports to Design Core')]);
 if(a.task){body.push(['Now',taskBox(a,a.hue)])}
 else if(a.line)body.push(['Now',a.line]);
 body.push(['Status',ST[a.st]+(a.idle>=60?' · idle '+a.idle+' min (watchdog 60 min)':'')]);
 if(COST[id]){const c=el('div','row cost');c.append(el('span','chk grey','Cost today €'+COST[id][0].toFixed(2)),el('span','chk grey','Time saved '+hm(COST[id][1])),el('span','uid','display only · '+ASOF+' · sample'));body.push(['Money and time',c])}
 if(!GATES.includes(id)&&id!=='arch'){const im=el('img');im.src='assets/win-'+id+'.webp';im.alt='Latest screen of '+a.name;im.style.cssText='width:100%;border-radius:12px;border:1px solid var(--line2)';body.push(['Latest screen · snapshot',im])}
 if(recent.length)body.push(['Recent',recent]);
 openSheet({k:a.kind,h:a.name,a:id,body,foot:[['Close',closeSheet],['Ask Atlas: better?',()=>askBetter(a.name)],['Message this agent',()=>{setTarget(id);closeSheet();$('#q').focus()},1]]})}
function openTask(x){openSheet({k:'Task · '+AG[x.a].name,h:x.t,a:x.a,body:[['Status',x.col==='done'?'Done today':x.col==='working'?Math.round(x.p*100)+'% · in progress':'Queued'],['Source','Sample state from today’s work. Live status needs the status write-back (see Mockup chip).']],foot:[['Close',closeSheet],['Ask Atlas: better?',()=>askBetter(x.t)],['Open agent',()=>openAgent(x.a)]]})}
function openNeed(id){const n=NEEDS.find(x=>x.id===id);const body=[];
 if(n.draft){body.push(['Your words',(()=>{const q=el('div','quote');q.textContent='“'+n.text+'”';return q})()]);body.push(['Route','ORVUM Architect → '+(n.via?AG[n.via].name+' → ':'')+AG[n.a].name]);
  if(n.a==='log'){const t=el('table','ba');t.innerHTML='<thead><tr><th>Before</th><th>After</th></tr></thead><tbody><tr><td>PO open (rev 2)</td><td>Ordered</td></tr><tr><td>Packing list</td><td>Packed</td></tr><tr><td>Invoice matched</td><td>Invoiced</td></tr><tr><td>Units scanned at door</td><td>Scanned</td></tr></tbody>';body.push(['Preview of the draft · sample',t])}
  body.push(['What happens on Approve','The draft is marked approved on this page. It is sent when the relay is connected.'])}
 else{body.push(['What it is',n.what]);body.push(['From',AG[n.a].name])}
 if(n.batch){body.push(['Exact shas · recorded verbatim',n.shas]);body.push(['Held back',n.held]);body.push(['Approval','Counts only with verified owner identity · not verified in this mockup'])}
 if(n.shot){const im=el('div','ba2');im.style.gridTemplateColumns='1fr';im.innerHTML='<button style="height:auto"><img src="'+n.shot.src+'" alt=""><svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="'+(n.shot.path||'').replace(/[^MLZ0-9 .]/g,'')+'"/></svg></button>';body.push(['Screenshot · circled area',im]);body.push(['Atlas',AG[n.a].name+' · '+(n.area||'')+' · '+(n.kind||'')+' · '+(n.sev||'')])}
 if(n.ba){const m=el('button','btn','Open before / after');m.addEventListener('click',()=>openCompare(n));body.push(['Compare',m])}
 body.push(['Task id','orvum:orbit:cmd:'+n.uid+' · model tier '+TIER(n.t+' '+(n.text||''))]);
 const foot=[['Not now',()=>{closeSheet();toast('Kept in Needs you')}]];
 if(n.st==='open'){if(n.kind==='choice')n.opts.forEach(o=>foot.push([o,()=>{decide(id,o);closeSheet()},1]));else foot.push(['Approve',()=>{decide(id);closeSheet()},1])}
 if(n.st==='open')foot.splice(1,0,['My way',()=>{const b=$('#shb');myWay(b,{prefill:n.kind==='watch'?n.l:n.text||n.l.replace(/^“|”$/g,''),mod:MODS.includes(n.a)?n.a:'dc',title:n.t,onSend:(t,m)=>{n.st='done';n.res='Saved as draft · verbatim · not sent yet';sendDraft(t,m,{title:'My way · '+AG[m].name,silent:true,owner:true})}})}]);
 openSheet({k:n.draft?'Draft · waits for you':'Needs you',h:n.t,a:n.a,body,foot,res:n.st==='done'?n.res:''})}

/* ───────── decisions (nothing executes: drafts only) ───────── */
function decide(id,opt){if(noGuest())return;const n=NEEDS.find(x=>x.id===id);n.st='done';
 n.res=n.batch?'Batch approved in mockup · real check after connection':opt?`Answer: ${opt} · draft ready · not sent yet`:'Approved in mockup · not sent yet (after 7 Dec)';
 feed('arch',opt?`You chose ${opt}`:'You approved in mockup',(n.bt||n.t)+' · not sent yet');
 TL.find(x=>x[0]==='Now')[1].push(['arch',opt?`You chose ${opt}`:'You approved: '+n.t,'x'+id]);
 if(AG[n.a].kind==='Module'&&!NEEDS.some(x=>x.a===n.a&&x.st==='open')){AG[n.a].st=n.draft?'idle':'done';syncModule(n.a)}
 DECLOG.unshift({q:opt?'Choose '+opt+' (tap)':'Approve (tap)',time:utc(),topic:n.t,src:'Orbit'});
 if(n.batch&&!AP.unlocked){AP.unlocked=true;setTimeout(()=>toast('Batch approved in mockup · real check after connection'),2700)}
 if(n.onOk){const f=n.onOk;n.onOk=null;setTimeout(f,300)}
 buildNeeds();buildBoard();buildTime();paintStats();paintFlowMini();toast(n.res)}
function undo(id){if(noGuest())return;const n=NEEDS.find(x=>x.id===id);n.st='open';n.res='';if(AG[n.a].kind==='Module'){AG[n.a].st=n.draft?'draft':'needs';syncModule(n.a)}
 feed('arch','You reopened a card',(n.bt||n.t)+' · back in Needs you');buildNeeds();buildBoard();buildTime();paintStats()}
function syncModule(id){const m=NODES[id];if(!m)return;m.dataset.st=AG[id].st;const sm=m.querySelector('small');sm.dataset.s=SHORT[AG[id].st]||'';if(AG[id].st==='draft')sm.textContent='Draft waits for you';else if(AG[id].st==='needs')sm.textContent=AG[id].line;else sm.textContent=AG[id].line0||AG[id].line}

/* ───────── command bar ───────── */
function buildChips(){const c=$('#chips');c.replaceChildren();for(const x of ctxChips){const s=el('span','chip');s.innerHTML=ICON.doc;s.append(x);const b=el('button');b.type='button';b.innerHTML=ICON.x;b.setAttribute('aria-label','Remove '+x);
 b.addEventListener('click',()=>{ctxChips=ctxChips.filter(y=>y!==x);buildChips()});s.appendChild(b);c.appendChild(s)}}
function menuAt(m,btn,up){const r=btn.getBoundingClientRect();m.hidden=false;const h=m.offsetHeight;m.style.left=Math.min(r.left,innerWidth-m.offsetWidth-8)+'px';m.style.top=(up?Math.max(8,r.top-h-8):r.bottom+8)+'px';btn.setAttribute('aria-expanded','true')}
function closeMenus(){$$('.menu').forEach(m=>m.hidden=true);$('#pickbtn').setAttribute('aria-expanded','false')}
function buildPick(){const m=$('#pickmenu');m.replaceChildren();
 const grp=(h,ids)=>{m.appendChild(el('div','mh',h));for(const id of ids){const b=el('button');b.setAttribute('role','menuitemradio');b.setAttribute('aria-checked',String(id===target));b.appendChild(orb(id,20));b.append(AG[id].name);
  if(id==='arch')b.appendChild(el('small','','routes for you'));b.addEventListener('click',()=>{setTarget(id);closeMenus();$('#q').focus()});m.appendChild(b)}};
 grp('Send through',['arch']);grp('Agents',['dc','c1','c2','lw','rv']);grp('Design modules',MODS);ORB.redraw()}
function setTarget(id){target=id;$('#pickname').textContent=id==='arch'?'ORVUM Architect':AG[id].name;$('#pickbtn').dataset.t=id;
 $$('.node.sel').forEach(n=>n.classList.remove('sel'));if(id!=='arch'&&NODES[id])NODES[id].classList.add('sel')}
const KEYS=[[/logist|deliver|shipment|receiv/i,'log'],[/\bpos\b|till|checkout|cashier/i,'pos'],[/buy|otb|purchase/i,'buy'],[/setting|access|role|rounding|rule/i,'set'],
 [/owner|intelligence|kpi/i,'own'],[/customer|client/i,'cus'],[/financ|payment|invoice/i,'fin'],[/store|team|staff|shift/i,'sto'],[/voice|speak/i,'voi'],
 [/\breview/i,'rv'],[/implement|build|code|commit/i,'c1']];
function resolve(text){if(target!=='arch')return target;for(const [re,id] of KEYS)if(re.test(text))return id;return 'dc'}
let busy=false;
function send(){if(noGuest())return;
 const q=$('#q'),text=q.value.trim();
 if(!text){toast('Type a task for the Architect first');q.focus();$('#cmd').dataset.empty=Date.now();return}
 if(busy)return;if(V.on)finishVoice();const viaVoice=$('#cmd').classList.contains('voiced');if(viaVoice&&FORBID.test(text))toast('Voice never approves or sets prices · this stays a draft');
 endVoice(false);busy=true;$('#cmd').classList.add('busy');
 const to=resolve(text),isMod=MODS.includes(to);const hops=isMod?[['arch','dc'],['dc',to]]:[['arch',to]];
 // Architect thinks, then routes
 const lv=$('#archlive');lv.textContent='Thinking';lv.classList.add('think');ORB.boost.arch=.5;
 if(phone()){/* show the routing on top of the phone list */ NODES.arch.scrollIntoView({behavior:RM?'auto':'smooth',block:'center'})}
 setTimeout(()=>{
  lv.textContent='Routing';
  route={from:'arch',to,via:isMod?'dc':null,lab:'Draft for '+AG[to].name};
  const r=$('#route');r.classList.toggle('multi',!!isMod);
  $('#rfrom').replaceChildren(orb('arch',22),document.createTextNode('Architect'));
  $('#rto').replaceChildren(Object.assign(el('span','viat',isMod?'Design Core → ':'')),orb(to,22),document.createTextNode(AG[to].name.replace('ChatGPT ','')));
  $('#rlab').textContent=route.lab;
  runPackets(hops,()=>{
   lv.textContent='Live';lv.classList.remove('think');
   const id='d'+(++seq);NEEDS.unshift({id,a:to,via:isMod?'dc':null,t:'Draft for '+AG[to].name,bt:'Draft · '+AG[to].name,l:'“'+text+'”',kind:'approve',st:'open',draft:true,text,uid:UID()});railTab('needs');atlasAnswer(text,to);
   if(AG[to].kind==='Module'){AG[to].line0=AG[to].line0||AG[to].line;AG[to].st='draft';syncModule(to)}
   freshTask=id;freshEv='x'+id;
   feed('arch','Draft for '+AG[to].name,viaVoice?'Waits for you · from voice':'Waits for you · now');
   TL.find(x=>x[0]==='Now')[1].push(['arch','Draft for '+AG[to].name+' prepared','x'+id]);
   buildNeeds(id);buildBoard();buildTime();paintStats();
   const nt=$('#note');nt.classList.add('ok');nt.innerHTML=ICON.check+'<span>Draft ready · not connected yet (after 7 Dec)</span>';
   q.value='';$('#cmd').classList.remove('busy');busy=false;
   setTimeout(()=>{for(const k in ORB.boost)ORB.boost[k]=0;$$('.node.ping').forEach(n=>n.classList.remove('ping'))},1800);
  });
 },RM?80:650);
}
function short(s,n=34){s=s.replace(/\s+/g,' ');return s.length>n?s.slice(0,n-1).replace(/\s+\S*$/,'')+'…':s}

/* ───────── voice: listen → editable draft → Send to Architect (drafts and routing only) ───────── */
const DEMO_TEXT='Shorten every column header in Logistics and show me before and after';
const FORBID=/approv|price|discount|\border(s)?\b|refund|pay\b/i;
const V={on:false,mode:null,rec:null,stream:null,ac:null,an:null,buf:null,t:[],level:0,raf:0};
function startVoice(){if(noGuest())return;if(busy)return;const cmd=$('#cmd'),q=$('#q');V.on=true;V.mode=null;
 cmd.classList.add('listen');cmd.classList.remove('voiced');$('#voice').hidden=false;$('#vdemo').hidden=true;$('#vstate').textContent='Listening…';$('#vstop').textContent='Stop';
 $('#micbtn').setAttribute('aria-pressed','true');$('#micbtn').setAttribute('aria-label','Stop listening');q.value='';q.placeholder='Speak · your words appear here';waveLoop();
 const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
 if(!SR||/demo-voice/.test(location.hash)||navigator.webdriver){demoVoice();return}
 let got=false;
 try{const r=new SR();r.lang='en-US';r.interimResults=true;r.continuous=false;V.rec=r;V.mode='live';
  r.onresult=e=>{got=true;let t='';for(const x of e.results)t+=x[0].transcript;q.value=t;V.level=1};
  r.onerror=()=>{if(!got&&V.on&&V.mode==='live')demoVoice()};
  r.onend=()=>{if(got&&V.on)finishVoice()};
  r.start();meter();
  V.t.push(setTimeout(()=>{if(!got&&V.on&&V.mode==='live'){try{r.abort()}catch(e){}demoVoice()}},4500));
 }catch(e){demoVoice()}}
function meter(){try{navigator.mediaDevices.getUserMedia({audio:true}).then(st=>{if(!V.on){st.getTracks().forEach(t=>t.stop());return}V.stream=st;
  const ac=new (window.AudioContext||window.webkitAudioContext)();const an=ac.createAnalyser();an.fftSize=256;ac.createMediaStreamSource(st).connect(an);V.ac=ac;V.an=an;V.buf=new Uint8Array(an.frequencyBinCount)}).catch(()=>{})}catch(e){}}
function demoVoice(){V.mode='demo';if(V.rec){try{V.rec.abort()}catch(e){}V.rec=null}$('#vdemo').hidden=false;
 const q=$('#q'),w=DEMO_TEXT.split(' ');let i=0;
 const tick=()=>{if(!V.on||V.mode!=='demo')return;i++;q.value=w.slice(0,i).join(' ');V.level=1;if(i<w.length)V.t.push(setTimeout(tick,RM?0:210));else V.t.push(setTimeout(finishVoice,RM?0:450))};
 V.t.push(setTimeout(tick,RM?0:550))}
function stopVoice(){if(V.rec){try{V.rec.stop()}catch(e){}}finishVoice()}
function releaseMic(){V.t.forEach(clearTimeout);V.t=[];if(V.stream){V.stream.getTracks().forEach(t=>t.stop());V.stream=null}if(V.ac){try{V.ac.close()}catch(e){}V.ac=null;V.an=null}V.rec=null}
function finishVoice(){if(!V.on)return;V.on=false;ORB.boost.arch=0;releaseMic();const cmd=$('#cmd'),q=$('#q');cmd.classList.remove('listen');
 $('#micbtn').setAttribute('aria-pressed','false');$('#micbtn').setAttribute('aria-label','Voice');
 if(!q.value.trim()){endVoice(true);toast('Nothing heard · try again or type');return}
 cmd.classList.add('voiced');$('#sendbtn').setAttribute('aria-label','Send to Architect');$('#vstop').textContent='Cancel';
 $('#vstate').textContent=FORBID.test(q.value)?'Draft only · Approve is always a tap':'Transcript ready · edit, then send';
 q.placeholder='Tell Orbit what to do…';q.focus();q.setSelectionRange(q.value.length,q.value.length)}
function endVoice(clear){V.on=false;releaseMic();const cmd=$('#cmd');cmd.classList.remove('listen','voiced');$('#voice').hidden=true;
 $('#micbtn').setAttribute('aria-pressed','false');$('#micbtn').setAttribute('aria-label','Voice');$('#sendbtn').setAttribute('aria-label','Send');
 $('#q').placeholder='Tell Orbit what to do…';if(clear)$('#q').value=''}
function waveLoop(){const cv=$('#wave');const dpr=Math.min(2,devicePixelRatio||1);const W=cv.clientWidth,H=cv.clientHeight;if(!W)return;cv.width=W*dpr;cv.height=H*dpr;const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);
 const N=Math.floor(W/5),t0=performance.now();cancelAnimationFrame(V.raf);
 const g=c.createLinearGradient(0,0,W,0);g.addColorStop(0,'#fc5609');g.addColorStop(.5,'#ffb27a');g.addColorStop(1,'#fc5609');
 const draw=now=>{const t=(now-t0)/1000;c.clearRect(0,0,W,H);let live=null;
  if(V.an){V.an.getByteFrequencyData(V.buf);live=V.buf}
  V.level*=.93;const on=V.on;if(on){let s=0;if(live){for(let i=0;i<live.length;i++)s+=live[i];s=s/live.length/255*2.2}ORB.boost.arch=Math.min(1,.35+(live?s:V.level*.6))}
  for(let i=0;i<N;i++){const x=i*5+1.5,u=i/(N-1),env=Math.sin(Math.PI*u);
   let a;if(live){a=live[Math.floor(u*live.length*.6)]/255}else{a=on?(.18+.5*V.level)*(.55+.45*Math.sin(t*9+i*.7)*Math.sin(t*3.3-i*.31))+.12*Math.random()*V.level:.06}
   a=Math.max(.06,Math.min(1,Math.abs(a)))*env;const h=Math.max(2,a*H*.92);
   c.globalAlpha=on?.95:.45;c.fillStyle=g;c.beginPath();c.roundRect?c.roundRect(x,(H-h)/2,2.6,h,1.3):c.rect(x,(H-h)/2,2.6,h);c.fill()}
  if(on&&!RM)V.raf=requestAnimationFrame(draw)};
 if(RM){V.level=.7;draw(performance.now())}else V.raf=requestAnimationFrame(draw)}

/* ───────── tabs, popover, motion ───────── */
function showTab(k){for(const b of $$('.tabs [role=tab]')){const on=b.dataset.tab===k;b.setAttribute('aria-selected',String(on))}
 for(const v of $$('.view')){const on=v.id===k;if(on&&v.hidden){v.hidden=false;v.classList.remove('in');void v.offsetWidth;v.classList.add('in')}else if(!on)v.hidden=true}
 $('#app').classList.toggle('studio',k==='studio');if(k!=='net'){$('#atlas').hidden=true}if(RP&&k!=='net'&&$('#cmd').classList.contains('replay'))stopReplay();
 if(k==='net')layout();if(k==='board')buildBoard();if(k==='time')buildTime();if(k==='studio')buildStudio();
 $('#views').dataset.v=k;$('#views').dataset.n=(+($('#views').dataset.n||0)+1);
 try{history.replaceState(null,'','#'+k)}catch(e){}
 ORB.redraw()}
function togglePop(on){const p=$('#pop');p.hidden=on===undefined?!p.hidden:!on;$('#mockbtn').setAttribute('aria-expanded',String(!p.hidden));if(!p.hidden)$('#popx').focus()}
function setRM(on){RM=on;setTimeout(videoState,0);if(on)R.setAttribute('data-rm','');else R.removeAttribute('data-rm');$('#rmbtn').setAttribute('aria-pressed',String(on));$('#rmbtn').setAttribute('aria-checked',String(on));drawWires();ORB.redraw()}

/* ───────── v1.1: Atlas voice, briefing, captions ───────── */
let SOUND=false;let VOICE='daniel';try{const v=localStorage.getItem('orbit-voice');if(v==='daniel'||v==='lily')VOICE=v}catch(e){}
function setVoice(v){VOICE=v;try{localStorage.setItem('orbit-voice',v)}catch(e){}document.querySelectorAll('.vcsw').forEach(b=>b.textContent=VOICE==='daniel'?'Male · Daniel':'Female · Lily');toast('Atlas voice: '+(v==='daniel'?'Male · Daniel':'Female · Lily'))}
function voiceSeg(){const g=el('div','seg2');[['daniel','Male · Daniel'],['lily','Female · Lily']].forEach(([k,l])=>{const b=el('button','',l);b.setAttribute('aria-pressed',String(VOICE===k));b.addEventListener('click',()=>{setVoice(k);g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))});g.appendChild(b)});return g}
const AT={ac:null,an:null,gain:null,buf:null,audio:null,raf:0,run:0,speaking:false};
function actx(){if(!AT.ac){try{const C=window.AudioContext||window.webkitAudioContext;AT.ac=new C();AT.gain=AT.ac.createGain();AT.an=AT.ac.createAnalyser();AT.an.fftSize=512;AT.buf=new Uint8Array(AT.an.fftSize);AT.an.connect(AT.gain);AT.gain.connect(AT.ac.destination)}catch(e){AT.ac=null}}
 if(AT.ac){AT.gain.gain.value=SOUND?1:0;if(AT.ac.state==='suspended')AT.ac.resume().catch(()=>{})}return AT.ac}
function setSound(on){SOUND=on;const b=$('#sndbtn');b.setAttribute('aria-pressed',String(on));b.textContent=on?'Sound on':'Sound off';if(AT.gain)AT.gain.gain.value=on?1:0;if(!on&&window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}}
function placeWatch(){const w=$('#watchb');if(!w||phone())return;if(VM==='orbit'){w.style.left='14px';w.style.top='14px';return}const A=NODES.arch;w.style.left=(A.offsetLeft+A.offsetWidth-w.offsetWidth-14)+'px';w.style.top=(A.offsetTop+14)+'px'}
function placeAtlas(){const a=$('#atlas');if(phone()){a.style.cssText='';return}if(VM==='orbit'){const n=$('#net');const w=Math.min(420,n.clientWidth*.4);a.style.left='14px';a.style.width=w+'px';a.style.height='';a.style.top='50px';return}const A=NODES.arch;if(!A)return;const rt=$('#route');const top=A.offsetTop+(rt?rt.offsetTop:90);a.style.left=(A.offsetLeft+12)+'px';a.style.width=(A.offsetWidth-24)+'px';a.style.top=top+'px';a.style.height=(A.offsetTop+A.offsetHeight-12-top)+'px'}
function atlasStop(){AT.run++;cancelAnimationFrame(AT.raf);if(AT.audio){try{AT.audio.pause()}catch(e){}AT.audio=null}if(window.speechSynthesis)try{speechSynthesis.cancel()}catch(e){}AT.speaking=false;ORB.boost.arch=0;NODES.arch&&NODES.arch.classList.remove('speak')}
/* say: words = [[word,startSec],...] synced to a clip, or plain text timed at ~0.3 s per word */
function atlasSay(o){atlasStop();const run=AT.run;const a=$('#atlas');a.hidden=false;a.classList.remove('in');void a.offsetWidth;a.classList.add('in');placeAtlas();
 $('#atlasl').textContent=o.label||'Answer';const P=$('#atlast');P.lang=o.lang||'en';
 let W=o.words;if(!W){W=[];let t=0;for(const w of o.text.split(/\s+/)){W.push([w,t]);t+=0.28+w.length*0.025}}
 const dur=o.dur||(W.length?W[W.length-1][1]+0.8:1);
 const pages=[];let cur=[];W.forEach((w,i)=>{cur.push(i);if(/[.?!]$/.test(w[0])&&cur.length>3){pages.push(cur);cur=[]}});if(cur.length)pages.push(cur);
 const pageOf=i=>pages.findIndex(p=>p.includes(i));let shown=-1;
 const render=pi=>{P.replaceChildren();for(const i of pages[pi]){const s=el('span','',W[i][0]+' ');s.dataset.i=i;P.appendChild(s)}shown=pi};
 render(0);AT.speaking=true;NODES.arch&&NODES.arch.classList.add('speak');
 let t0=performance.now(),useClip=false;
 if(o.clip&&actx()){try{const au=new Audio(o.clip);au.preload='auto';AT.ac.createMediaElementSource(au).connect(AT.an);AT.audio=au;useClip=true;
   au.play().then(()=>{t0=performance.now()}).catch(()=>{useClip=false;AT.audio=null})}catch(e){useClip=false}}
 if(!o.clip&&SOUND&&window.speechSynthesis&&window.SpeechSynthesisUtterance){try{const u=new SpeechSynthesisUtterance(o.text||W.map(w=>w[0]).join(' '));u.lang=o.lang==='ru'?'ru-RU':'en-US';u.rate=.98;u.pitch=.9;speechSynthesis.speak(u)}catch(e){}}
 const tick=now=>{if(run!==AT.run)return;const wall=(now-t0)/1000;const t=useClip&&AT.audio&&!AT.audio.paused?Math.max(AT.audio.currentTime,wall-0.6):wall;
  let last=-1;for(let i=0;i<W.length;i++)if(W[i][1]<=t)last=i;
  if(last>=0){const pi=pageOf(last);if(pi!==shown)render(pi);for(const s of P.children){s.classList.toggle('on',+s.dataset.i<=last)}}
  let lv=0;if(useClip&&AT.an){AT.an.getByteTimeDomainData(AT.buf);let sum=0;for(let i=0;i<AT.buf.length;i+=4){const v=(AT.buf[i]-128)/128;sum+=v*v}lv=Math.min(1,Math.sqrt(sum/(AT.buf.length/4))*5)}
  if(!lv&&last>=0&&t-W[last][1]<0.25)lv=.6+.3*Math.sin(now/60);
  ORB.boost.arch=Math.min(1,.15+lv*.95);
  $('#atlasp').style.width=Math.min(100,t/dur*100)+'%';
  const done=useClip&&AT.audio?(AT.audio.ended||t>=dur+0.2):t>=dur;
  if(done){AT.speaking=false;ORB.boost.arch=0;NODES.arch&&NODES.arch.classList.remove('speak');for(const s of P.children)s.classList.add('on');if(o.then){o.then();return}AT.hideT=setTimeout(()=>{if(run===AT.run)$('#atlas').hidden=true},5000);return}
  AT.raf=requestAnimationFrame(tick)};
 clearTimeout(AT.hideT);if(RM){for(const s of P.children)s.classList.add('on')}AT.raf=requestAnimationFrame(tick)}
function atlasAnswer(text,to){const ru=/[а-яё]/i.test(text);const nm=AG[to].name;
 if(to==='log'&&/header|column|заголов/i.test(text)){const k=(ru?'atlas-answer-ru':'atlas-answer-en')+'-'+VOICE;atlasSay({label:ru?'Answer · Russian':'Answer',lang:ru?'ru':'en',clip:'assets/'+k+'.mp3',words:WORDS[k],dur:WORDS[k+'#dur']||9.5});return}
 atlasSay({label:ru?'Answer · Russian':'Answer',lang:ru?'ru':'en',text:ru?`Черновик для ${nm} готов. Он ждёт в «Нужно вам» — без вашего касания ничего не двинется.`:`Drafted for ${nm}. It waits in Needs you. Nothing moves without your tap.`})}
function playBriefing(){showTab('net');const extra=[];const nd=NIGHT.filter(x=>x.st==='done').length,nw=NIGHT.filter(x=>x.st==='waits').length;
 if(nd||nw)extra.push(`Night shift: ${nd} done, ${nw} ${nw===1?'waits':'wait'} for your Approve.`);
 extra.push('Open risks: no S1, four S2, eight S3. Sample numbers.');
 const bk='atlas-briefing-en-'+VOICE;atlasSay({label:'Morning briefing · sample',lang:'en',clip:'assets/'+bk+'.mp3',words:WORDS[bk],dur:WORDS[bk+'#dur']||64,then:()=>atlasSay({label:'Morning briefing · sample',text:extra.join(' ')})})}

/* ───────── v1.1: toast with Undo, peek, compare ───────── */
function toastAct(m,lab,fn){const t=$('#toast');t.replaceChildren(document.createTextNode(m+' '));const b=el('button','mini',lab);b.style.marginLeft='10px';b.addEventListener('click',()=>{fn();t.classList.remove('on')});t.appendChild(b);t.style.pointerEvents='auto';t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>{t.classList.remove('on');t.style.pointerEvents=''},5000)}
let peekPinned=null;
function peek(id,anchor,pin){const p=$('#peek');if(!anchor){if(!peekPinned)p.classList.remove('on');return}const src=id.startsWith('assets/')?id:'assets/win-'+id+'.webp';
 p.querySelector('img').src=src;p.querySelector('span').textContent='Latest screen · '+(AG[id]?AG[id].name:'')+' · snapshot, sample';
 const r=anchor.getBoundingClientRect();let x=r.right+12,y=r.top-10;if(x+410>innerWidth)x=r.left-412;if(x<8)x=8;y=Math.max(8,Math.min(y,innerHeight-300));p.style.left=x+'px';p.style.top=y+'px';p.classList.add('on');if(pin)peekPinned=id}
function unpeek(){peekPinned=null;$('#peek').classList.remove('on')}
function openCompare(n){const o=$('#cmp');o.replaceChildren();const b=el('div','ovb');
 const h=el('div','ovh');h.appendChild(el('h3','',(n.t||'Before and after')+' · compare'));const x=el('button','x2');x.innerHTML=ICON.x.replace('width="10" height="10"','width="14" height="14"');x.setAttribute('aria-label','Close');x.addEventListener('click',()=>closeOvl('cmp'));h.appendChild(x);b.appendChild(h);
 const st=el('div','cmpst');const i1=el('img');i1.src=n.ba.b;i1.alt='Before';st.appendChild(i1);
 if(n.ba.a){const i2=el('img','aft');i2.src=n.ba.a;i2.alt='After';st.appendChild(i2)}else{st.appendChild(el('div','na2','After: prepared in preview when connected · not built yet'))}
 st.appendChild(el('i','line'));const l1=el('span','lb','Before');l1.style.left='10px';const l2=el('span','lb','After');l2.style.right='10px';st.append(l1,l2);b.appendChild(st);
 const rg=el('input','rng');rg.type='range';rg.min=0;rg.max=100;rg.value=50;rg.setAttribute('aria-label','Compare slider');rg.addEventListener('input',()=>st.style.setProperty('--cut',rg.value+'%'));b.appendChild(rg);
 const f=el('div','row');f.style.justifyContent='flex-end';f.appendChild(el('span','uid',n.ba.cap||'Real screenshots from the 28 Nov audit'));const sp=el('span');sp.style.flex='1';f.prepend(sp);
 if(n.st==='open'&&n.kind!=='choice'){const ap=el('button','btn p lg','Approve');ap.addEventListener('click',()=>{decide(n.id);closeOvl('cmp')});f.appendChild(ap)}
 b.appendChild(f);o.appendChild(b);o.hidden=false;setTimeout(()=>x.focus(),30)}
function closeOvl(id){const o=$('#'+id);o.hidden=true;o.replaceChildren();if(id==='pres'){PR.run++;atlasStop();try{if(document.fullscreenElement)document.exitFullscreen()}catch(e){}}}

/* ───────── v1.1: capture → task ───────── */
let CAP=null;
function openCapture(opt){if(noGuest())return;opt=opt||{};CAP={src:opt.src||'assets/ba-log-lines.webp',scr:opt.scr||'log',path:''};const o=$('#cap');o.replaceChildren();const b=el('div','ovb');
 const h=el('div','ovh');h.appendChild(el('h3','','Capture → task'));const x=el('button','x2');x.innerHTML=ICON.x.replace('width="10" height="10"','width="14" height="14"');x.setAttribute('aria-label','Close');x.addEventListener('click',()=>closeOvl('cap'));h.appendChild(x);b.appendChild(h);
 const src=el('div','row');const d=el('button','mini','Demo: Logistics lines');d.addEventListener('click',()=>{CAP.src='assets/ba-log-lines.webp';CAP.scr='log';img.src=CAP.src;clr()});
 const up=el('button','mini','Upload image');const fi=el('input');fi.type='file';fi.accept='image/*';fi.hidden=true;fi.addEventListener('change',()=>{const f=fi.files&&fi.files[0];if(f){CAP.src=URL.createObjectURL(f);CAP.scr='other';img.src=CAP.src;clr()}});up.addEventListener('click',()=>fi.click());
 src.append(d,up,fi,el('span','uid','or paste / drop an image anywhere'));b.appendChild(src);
 const g=el('div','capg');const st=el('div','capst');const img=el('img');img.src=CAP.src;img.alt='Screenshot';img.draggable=false;st.appendChild(img);
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('viewBox','0 0 100 100');svg.setAttribute('preserveAspectRatio','none');const pa=document.createElementNS('http://www.w3.org/2000/svg','path');svg.appendChild(pa);st.appendChild(svg);
 let drawing=false,pts=[];const pt=e=>{const r=st.getBoundingClientRect();return [((e.clientX-r.left)/r.width*100).toFixed(1),((e.clientY-r.top)/r.height*100).toFixed(1)]};
 st.addEventListener('pointerdown',e=>{drawing=true;pts=[pt(e)];st.setPointerCapture(e.pointerId)});
 st.addEventListener('pointermove',e=>{if(!drawing)return;pts.push(pt(e));pa.setAttribute('d','M'+pts.map(p=>p.join(' ')).join(' L'))});
 st.addEventListener('pointerup',()=>{if(!drawing)return;drawing=false;if(pts.length>2){CAP.path='M'+pts.map(p=>p.join(' ')).join(' L')+' Z';pa.setAttribute('d',CAP.path);upd()}});
 const clr=()=>{CAP.path='';pa.setAttribute('d','');upd()};
 g.appendChild(st);const sd=el('div','capside');const ta=el('textarea','ta');ta.placeholder='Circle the problem, then say what is wrong…';ta.setAttribute('aria-label','What is wrong');
 const r1=el('div','row');const dic=el('button','mini','Dictate · demo');dic.addEventListener('click',()=>{ta.value='Column headers are too long and wrap. Make them short.';upd()});const cl=el('button','mini','Clear ring');cl.addEventListener('click',clr);r1.append(dic,cl);
 const sug=el('div','sug');ta.addEventListener('input',()=>upd());
 const r0=el('div','row');const pr=el('div','seg2');['Low','Normal','High'].forEach((x,i)=>{const b=el('button','',x);b.setAttribute('aria-pressed',String(i===1));b.addEventListener('click',()=>{pr.querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});pr.appendChild(b)});const dl=el('input','fld');dl.placeholder='Deadline (optional)';dl.setAttribute('aria-label','Deadline');dl.style.flex='1';r0.append(pr,dl);
 const r2=el('div','row');r2.style.justifyContent='flex-end';const cc=el('button','btn','Cancel');cc.addEventListener('click',()=>closeOvl('cap'));const sn=el('button','btn p','Send my way');
 sn.addEventListener('click',()=>{if(!ta.value.trim()){ta.focus();sug.dataset.e=Date.now();toast('Say what is wrong first');return}const s=guess(ta.value,CAP.scr);DECLOG.unshift({q:ta.value.trim(),time:utc(),topic:'Owner instruction · capture',src:'Orbit · my way'});closeOvl('cap');sendDraft(ta.value.trim(),s.mod,{shot:{src:CAP.src,path:CAP.path},sev:s.sev,kind:s.kind,area:s.area})});r2.append(cc,sn);
 sd.append(ta,r1,sug,r0,r2);g.appendChild(sd);b.appendChild(g);
 const upd=()=>{const s=guess(ta.value,CAP.scr);sug.replaceChildren(el('small','','Atlas suggests'),el('b','',AG[s.mod].name+' · '+s.area),el('small','',s.kind+' · '+s.sev+' · '+(CAP.path?'area circled':'circle the area')+' · '+TIER(ta.value+' '+s.kind)))};upd();
 o.appendChild(b);o.hidden=false;setTimeout(()=>ta.focus(),40)}
function guess(t,scr){t=t||'';const kind=/not work|broken|crash|doesn|can't|cannot|dead|error|не работ/i.test(t)?'bug':/add|want|would like|feature|хочу|добав/i.test(t)?'feature':/flow|step|then|after|сценар/i.test(t)?'flow':'wording';
 const sev=/money|price|stock|€|discount|right|access/i.test(t)?'S1':kind==='bug'||kind==='flow'?'S2':'S3';
 let mod=SCR[scr]&&scr!=='other'?SCR[scr].mod:null;if(!mod){mod='dc';for(const [re,id] of KEYS)if(re.test(t)){mod=id;break}}if(!AG[mod]||!MODS.includes(mod)&&mod!=='dc')mod='dc';
 const area=mod==='log'?'Receiving › Lines':scr&&SCR[scr]?SCR[scr].n:'screen';return {kind,sev,mod,area}}
/* one pipeline for every draft: routed through the Architect, waits for Approve */
function sendDraft(text,to,extra){if(noGuest())return;extra=extra||{};showTab('net');const isMod=MODS.includes(to);const hops=isMod?[['arch','dc'],['dc',to]]:[['arch',to]];
 const lv=$('#archlive');lv.textContent='Routing';lv.classList.add('think');
 runPackets(hops,()=>{lv.textContent='Live';lv.classList.remove('think');
  const id='d'+(++seq);NEEDS.unshift(Object.assign({id,a:to,via:isMod?'dc':null,t:(extra.title||'Draft for '+AG[to].name),bt:extra.title||'Draft · '+AG[to].name,l:'“'+text+'”',kind:'approve',st:'open',draft:true,text,uid:UID()},extra));
  if(AG[to].kind==='Module'){AG[to].line0=AG[to].line0||AG[to].line;AG[to].st='draft';syncModule(to)}
  freshTask=id;feed('arch',extra.title||'Draft for '+AG[to].name,'Waits for you · now');buildNeeds(id);buildBoard();paintStats();railTab('needs');
  if(!extra.silent)atlasAnswer(text,to)})}

/* ───────── v1.1: drawers (one tap away) ───────── */
const sec=(h,c)=>[h,c];
function frag(...xs){const d=el('div');d.style.cssText='display:grid;gap:10px';xs.forEach(x=>x&&d.appendChild(x));return d}
function openDecisions(){const box=el('div');box.style.cssText='display:grid;gap:10px';const f=el('input','fld');f.type='search';f.placeholder='Search decisions, e.g. rounding';f.setAttribute('aria-label','Search decisions');const L=el('div');L.style.cssText='display:grid;gap:8px';
 const draw=()=>{const q=f.value.trim().toLowerCase();L.replaceChildren();
  for(const o of OPENQ)if(!q||o.k.includes(q)||o.t.toLowerCase().includes(q)){const r=el('div','rule');r.appendChild(el('b','',o.t));r.appendChild(el('small','','Waiting for your words · not decided'));L.appendChild(r)}
  const hits=DECLOG.filter(d=>!q||(d.q+' '+d.topic).toLowerCase().includes(q));
  for(const d of hits){const r=el('div','rule');const qq=el('b');qq.textContent='«'+d.q+'»';qq.lang=/[а-яё]/i.test(d.q)?'ru':'en';r.appendChild(qq);r.appendChild(el('small','',d.topic+' · '+d.time+(d.src?' · '+d.src:'')));L.appendChild(r)}
  if(!L.children.length)L.appendChild(el('p','','No decision found for «'+f.value+'».'))};
 f.addEventListener('input',draw);draw();box.append(f,L);
 openSheet({k:'Owner decisions · verbatim',h:'Decisions log',a:'arch',body:[['',box],['Where it lives','Step 2: mirrored to the module issue on GitHub with a stable marker · not connected yet']],foot:[['Close',closeSheet]]});setTimeout(()=>f.focus(),60)}
function openRecipes(){const box=el('div');box.style.cssText='display:grid;gap:10px';
 for(const r of RECIPES){const c=el('div','chain');c.appendChild(el('b','',r.n));const ul=el('ul','stl');r.steps.forEach(s=>{const li=el('li','nx');li.append(s[0]);li.appendChild(el('em','',s[2]?'waits for Approve':'automatic · sample'));ul.appendChild(li)});c.appendChild(ul);
  const run=RUNS.find(x=>x.id===r.id);const b=el('button','btn'+(run?'':' p'),run?(run.done?'Done in mockup':'Running · step '+(run.i+1)):'Run recipe');if(run)b.disabled=true;b.addEventListener('click',()=>{runRecipe(r);openRecipes()});c.appendChild(b);box.appendChild(c)}
 openSheet({k:'One tap · chains',h:'Recipes',a:'arch',body:[['',box],['Rule','Every step that changes something waits for your Approve. Progress shows on the network.']],foot:[['Close',closeSheet]]})}
function runRecipe(r){if(noGuest())return;const run={id:r.id,i:0,done:false};RUNS.push(run);toast(r.n+' started · sample');
 const step=()=>{if(run.i>=r.steps.length){run.done=true;feed('arch',r.n+' · done in mockup','Recipe · will run when connected');return}
  const s=r.steps[run.i];if(s[2]){const id='r'+(++seq);NEEDS.unshift({id,a:s[1]==='arch'?'dc':s[1],t:r.n+' · step '+(run.i+1),bt:'Recipe step',l:s[0],kind:'approve',st:'open',draft:true,text:s[0],uid:UID(),onOk:()=>{run.i++;step()}});buildNeeds(id);buildBoard();paintStats();railTab('needs');feed('arch',s[0],r.n+' · needs your tap');return}
  const to=s[1];showTab('net');runPackets(to==='arch'?[['arch','dc']]:MODS.includes(to)?[['arch','dc'],['dc',to]]:[['arch',to]],()=>{feed(to,s[0],r.n+' · automatic · sample');run.i++;setTimeout(step,RM?0:300)})};
 step()}
function openNight(){if(noGuest())return;const box=el('div');box.style.cssText='display:grid;gap:8px';
 const draw=()=>{box.replaceChildren();for(const n of NIGHT){const r=el('div','nq');r.appendChild(el('span','',n.t));r.appendChild(el('span','chk '+(n.st==='done'?'':n.st==='waits'?'red':'grey'),n.st==='done'?'Done · sample':n.st==='waits'?'Waits for Approve':n.auto?'Automatic':'Needs your Approve'));box.appendChild(r)}
  const f=el('input','fld');f.placeholder='Add a task for tonight…';f.setAttribute('aria-label','Task for tonight');const a=el('button','btn','Add');
  const add=()=>{const v=f.value.trim();if(!v){f.focus();a.dataset.e=Date.now();return}NIGHT.push({id:'nt'+(++seq),t:v,auto:false,st:'queued'});draw()};a.addEventListener('click',add);f.addEventListener('keydown',e=>{if(e.key==='Enter')add()});
  const row=el('div','row');row.style.flexWrap='nowrap';row.append(f,a);box.appendChild(row)};draw();
 openSheet({k:'Tasks for tonight',h:'Night shift',a:'arch',body:[['',box],['How it works','Agents work overnight in preview. The morning briefing reads the results. Visible changes still wait for your Approve.']],
  foot:[['Close',closeSheet],['Simulate morning',()=>{for(const n of NIGHT)if(n.st==='queued'){if(n.auto)n.st='done';else{n.st='waits';NEEDS.unshift({id:'r'+(++seq),a:'dc',t:'Night shift · result',bt:'Night shift result',l:n.t,kind:'approve',st:'open',draft:true,text:n.t,uid:UID()})}}buildNeeds();paintStats();openNight();toast('Morning: results in Needs you · sample')},1]]})}
function openRules(){if(noGuest())return;const box=el('div');box.style.cssText='display:grid;gap:8px';
 const row=(t,s,opts,cur,lock)=>{const r=el('div','rule');r.appendChild(el('b','',t));r.appendChild(el('small','',s));
  if(lock){const l=el('span','lock');l.innerHTML=ICON.lock;l.append(lock);r.appendChild(l)}else{const g=el('div','seg2');opts.forEach(o=>{const b=el('button','',o);b.setAttribute('aria-pressed',String(o===cur));b.addEventListener('click',()=>{g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true');toast('Draft ready · not connected yet (after 7 Dec)')});g.appendChild(b)});r.appendChild(g)}box.appendChild(r)};
 row('Non-visual text','Typos in hidden labels, README, code comments',['Auto-apply · report','Ask me'],'Auto-apply · report');
 row('Visible text and layout','Wording, wrapping, spacing — anything seen in the canon',null,null,'Always the owner (r154)');
 row('S2 issues','Hidden information, unclear flow',['Ask me','Always the owner'],'Ask me');
 row('Money, stock, prices, discounts, rights, approvals','Never automatic',null,null,'Always the owner · locked');
 row('Policy, scope and spend','Never automatic',null,null,'Always the owner · locked');
 row('Security, personal data, credentials','Never automatic',null,null,'Always the owner · locked');
 row('STOP / HOLD','Never automatic · never cleared from Orbit',null,null,'Always the owner · locked');
 row('Atelier writes','Never automatic',null,null,'Always the owner · locked');
 const rep=el('details','rule');const sm=el('summary');sm.textContent='3 auto-applied today · report';sm.style.cssText='cursor:pointer;font-weight:600;font-size:14px';rep.appendChild(sm);
 const ul=el('ul','stl');[['README typo in Logistics folder','9e1b7f0'],['Hidden aria-label typo in Buying','4ad0c61'],['Code comment typo in Finance','b17c2e3']].forEach(x=>{const li=el('li','dn');li.append(x[0]);li.appendChild(el('em','',x[1]+' · sample'));ul.appendChild(li)});rep.appendChild(ul);box.appendChild(rep);
 openSheet({k:'Settings · draft only',h:'Auto-approve rules',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}
function openNotify(){if(noGuest())return;const box=el('div');box.style.cssText='display:grid;gap:10px';
 const r=el('div','rule');r.appendChild(el('b','','Push only when a decision is needed'));const g=el('div','seg2');['On','Off'].forEach((o,i)=>{const b=el('button','',o);b.setAttribute('aria-pressed',String(!i));b.addEventListener('click',()=>{g.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});g.appendChild(b)});r.appendChild(g);box.appendChild(r);
 const q=el('div','rule');q.appendChild(el('b','','Quiet hours'));const g2=el('div','seg2');['22:00–07:00','23:00–08:00','Off'].forEach((o,i)=>{const b=el('button','',o);b.setAttribute('aria-pressed',String(o===AP.quiet));b.addEventListener('click',()=>{AP.quiet=o;g2.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});g2.appendChild(b)});q.appendChild(g2);box.appendChild(q);
 const ph=el('div','notif');ph.appendChild(el('div','tm','07:02'));const n=el('div','nc');n.appendChild(el('b','','ORVUM Orbit · Needs you'));n.appendChild(el('small','','Payment run €76,490.00 · your OK.'));ph.appendChild(n);
 const n2=el('div','nc');n2.appendChild(el('b','','Atlas'));n2.appendChild(el('small','','Morning briefing is ready · about 1 minute.'));ph.appendChild(n2);box.appendChild(ph);
 openSheet({k:'Settings · draft only',h:'Phone notifications',a:'arch',body:[['',box],['Preview','Lock-screen mock · sample text']],foot:[['Close',closeSheet]]})}
function spark(v){const w=84,h=22,m=Math.max(...v)||1;const pts=v.map((x,i)=>`${(i/(v.length-1)*w).toFixed(1)},${(h-2-x/m*(h-4)).toFixed(1)}`).join(' ');return `<svg width="${w}" height="${h}" viewBox="0 0 ${w} ${h}" aria-hidden="true"><polyline points="${pts}" fill="none" stroke="#fc5609" stroke-width="1.6"/></svg>`}
function openRisk(){const t=el('table','rtab');let h='<thead><tr><th>Module</th><th>S1</th><th>S2</th><th>S3</th><th>Fixed</th><th>7 days</th></tr></thead><tbody>';
 for(const r of RISK)h+=`<tr><td>${r[0]}</td><td class="${r[1]?'s1':''}">${r[1]}</td><td class="${r[2]?'s2':''}">${r[2]}</td><td>${r[3]}</td><td>${r[4]}</td><td>${spark(r[5])}</td></tr>`;t.innerHTML=h+'</tbody>';
 openSheet({k:'Display only · sample',h:'Risk counter',a:'arch',body:[['Open now and fixed in 7 days',t],['Source','AUDIT-28NOV pattern · '+ASOF+' · sample counts']],foot:[['Close',closeSheet]]})}
function setRole(g){if(g)R.dataset.role='guest';else delete R.dataset.role;closeSheet();toast(g?'Guest view · view only':'Owner view')}
function openGuest(){const box=el('div');box.style.cssText='display:grid;gap:10px';
 const r=el('div','rule');r.appendChild(el('b','','View as'));const g=el('div','seg2');['Owner','Guest'].forEach(o=>{const b=el('button','',o);b.setAttribute('aria-pressed',String((o==='Guest')===(R.dataset.role==='guest')));b.addEventListener('click',()=>setRole(o==='Guest'));g.appendChild(b)});r.appendChild(g);
 r.appendChild(el('small','','Guest hides the command bar, Approve buttons and costs.'));box.appendChild(r);
 const i=el('div','rule owner-only');i.appendChild(el('b','','Invite an engineer or partner'));const f=el('input','fld');f.type='email';f.placeholder='name@company.example';f.setAttribute('aria-label','Guest e-mail');i.appendChild(f);i.appendChild(el('span','lock','View only'));const res=el('small');i.appendChild(res);
 const b=el('button','btn','Prepare invite');b.addEventListener('click',()=>{res.textContent=f.value.trim()?'Draft ready · not connected yet (after 7 Dec)':'Type an e-mail first';if(!f.value.trim())f.focus()});i.appendChild(b);box.appendChild(i);
 openSheet({k:'Access · draft only',h:'Guest access',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}

/* ───────── v1.1: Autopilot = the face of the existing Router (r157 / r158) ───────── */
function setAP(m){if(noGuest())return;if(m==='auto'&&!AP.unlocked){toast('Autopilot unlocks after the first batch passes');return}
 AP.mode=m;AP.stopped=false;R.dataset.ap=m;$$('#apseg button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.m===m)));
 AP.req='Request prepared · will go to the Architect when connected';toast(AP.req);paintStrip();ORB.redraw()}
function paintStrip(){const s=$('#apstrip');if(!s)return;s.hidden=AP.mode==='off';if(s.hidden)return;
 $('#aplab').textContent=AP.stopped?'Stop request prepared · not sent yet':(AP.mode==='auto'?'Autopilot':'Assist')+' · Router · after 7 Dec';}
function openAutopilot(){const box=el('div');box.style.cssText='display:grid;gap:10px';
 box.appendChild(el('span','lock','Preview: automatic · Demo: your one tap · not connected yet · after 7 Dec'));
 const m=el('div','rule');m.appendChild(el('b','','Mode · MILLYA_AUTOPILOT_ENABLED (owner only)'));const g=el('div','seg2');[['off','Off'],['assist','Assist'],['auto','Autopilot']].forEach(([k,l])=>{const b=el('button','',l);if(k==='auto'&&!AP.unlocked){b.insertAdjacentHTML('beforeend',ICON.lock);b.title='Unlocks after the first batch passes'}b.setAttribute('aria-pressed',String(AP.mode===k));b.addEventListener('click',()=>{setAP(k);openAutopilot()});g.appendChild(b)});m.appendChild(g);
 m.appendChild(el('small','',AP.unlocked?'Unlocked in mockup after the batch approval · real check after connection.':'Autopilot unlocks after the first batch passes, with your tap.'));if(AP.req)m.appendChild(el('small','',AP.req));box.appendChild(m);
 const lp=el('div','rule');lp.appendChild(el('b','','The loop (Router labels)'));const ul=el('ul','stl');[['READY','agents pick from comments, audit, feature queue'],['DISPATCHED','build in preview, never in demo'],['CI · CODEX_VERIFY · RED_TEAM','checks; CodeRabbit is the first-pass filter'],['REPAIR','fix and retry, up to 12 loops'],['OWNER_GATE','only what the rules below say'],['STOP · COMPLETE','S1 or red gate = STOP']].forEach(x=>{const li=el('li','nx');li.append(x[0]);li.appendChild(el('em','',x[1]));ul.appendChild(li)});lp.appendChild(ul);
 lp.appendChild(el('small','','Bounds: 4 dispatches per tick · 2 production lanes · 5 parallel · 1 active per role · watchdog 60 min'));box.appendChild(lp);
 const lk=el('div','rule');lk.appendChild(el('b','','Atlas asks you only about · locked'));const ul2=el('ul','stl');['Money, stock, prices, discounts, rights, approvals','Policy, scope and spend','Security, personal data, credentials','STOP / HOLD','Atelier writes','New visible design → a mockup card for you','Demo: one batch «Ready for demo · N changes», one tap'].forEach(x=>{const li=el('li','on');li.append(x);const lk2=el('em');lk2.innerHTML=ICON.lock;li.appendChild(lk2);ul2.appendChild(li)});lk.appendChild(ul2);box.appendChild(lk);
 const cc=el('div','rule');cc.appendChild(el('b','','Cost control'));cc.appendChild(el('small','','Model tier per task: Opus for money, stock, access, gates, migrations · Sonnet for tests, docs, triage · Haiku for mechanical work (owner 25 Nov). Retry limits. Never by pausing healthy work.'));
 const [ce,cm]=COSTSUM();cc.appendChild(el('span','lock cost','Spend today €'+ce+' · display only · '+ASOF+' · sample'));
 const al=el('input','fld owner-only');al.placeholder='Alert me when daily spend passes € … (set in your words)';al.value=AP.alert;al.setAttribute('aria-label','Spend alert');al.addEventListener('change',()=>{AP.alert=al.value;toast(al.value?'Alert recorded in your words · never pauses':'Alert cleared')});cc.appendChild(al);box.appendChild(cc);
 const sf=el('div','rule');sf.appendChild(el('b','','Safety'));sf.appendChild(el('small','','Auto-pause only on an S1 finding or a red gate after the retry limit (Router STOP). Quiet hours '+AP.quiet+'. Holds (router:hold) are shown, never cleared from Orbit.'));
 sf.appendChild(el('span','chk red','Hold · #1440 POS · sample'));const ks=el('button','btn lg','Stop all');ks.style.cssText='border-color:rgba(255,154,134,.7);color:#ff9a86';ks.classList.add('owner-only');ks.addEventListener('click',()=>{if(noGuest())return;AP.stopped=true;AP.req='Stop request prepared · will go to the Architect when connected';paintStrip();toast(AP.req);openAutopilot()});sf.appendChild(ks);if(AP.stopped)sf.appendChild(el('small','',AP.req));box.appendChild(sf);
 const qi=el('div','rule');qi.appendChild(el('b','','Questions inbox · '+QUESTIONS.length+' of max 5 today · by money impact'));for(const q of QUESTIONS){const n=NEEDS.find(x=>x.id===q.need);const r=el('div','nq');r.style.display='grid';r.appendChild(el('span','',q.q+' · '+q.imp));r.appendChild(el('small','','Atlas recommends: '+q.rec));
  if(n&&n.st==='open'){const mw=el('button','mini mw','My way');mw.addEventListener('click',()=>myWay(r,{prefill:q.rec,mod:MODS.includes(n.a)?n.a:'dc',title:q.q,onSend:(t,m)=>{n.st='done';n.res='Saved as draft · verbatim · not sent yet';sendDraft(t,m,{title:'My way · '+AG[m].name,silent:true,owner:true})}}));r.appendChild(mw);const b=el('button','mini','Approve recommendation');b.classList.add('owner-only');b.addEventListener('click',()=>{if(noGuest())return;decide(q.need,q.opt||undefined);openAutopilot()});r.appendChild(b)}else r.appendChild(el('span','chk','Answered'));qi.appendChild(r)}box.appendChild(qi);
 const at=el('div','rule');at.appendChild(el('b','','Audit trail · automatic actions'));const ul3=el('ul','stl');AUDIT.forEach(a=>{const li=el('li','dn');li.append(a[0]+' '+a[1]);li.appendChild(el('em','',a[2]+' · '+a[3]));ul3.appendChild(li)});at.appendChild(ul3);at.appendChild(el('small','','Ran without asking today: '+AUDIT.length+' · daily report · sample'));box.appendChild(at);
 openSheet({k:'Router · after 7 Dec',h:'Autopilot',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}

/* ───────── v1.1: rail tabs, replay ───────── */
function railTab(k){$$('.rtabs [role=tab]').forEach(b=>b.setAttribute('aria-selected',String(b.dataset.rt===k)));for(const s of $$('.rp'))s.hidden=s.id!==k;ORB.redraw()}
const RP={on:false,i:0,ev:[],t:0};
function startReplay(){showTab('net');RP.ev=[];TL.forEach(([h,evs])=>{if(h!=='Now')evs.forEach(e=>RP.ev.push([h,e[0],e[1]]))});RP.i=0;RP.on=true;const c=$('#cmd');c.classList.add('replay');
 let r=$('#rpl');if(!r){r=el('div','rpl');r.id='rpl';c.appendChild(r)}r.replaceChildren();
 const pb=el('button','btn p','Pause');pb.id='rpp';pb.addEventListener('click',()=>{RP.on=!RP.on;pb.textContent=RP.on?'Pause':'Play';if(RP.on)rpStep()});
 const rg=el('input','rng');rg.type='range';rg.min=0;rg.max=RP.ev.length-1;rg.value=0;rg.id='rpr';rg.setAttribute('aria-label','Replay position');rg.addEventListener('input',()=>{RP.i=+rg.value;rpShow()});
 const lb=el('span','rplab');lb.id='rpl2';const x=el('button','btn','Close');x.addEventListener('click',stopReplay);
 r.append(el('b','','Replay · today'),pb,rg,lb,x);rpStep()}
function rpShow(){const e=RP.ev[RP.i];if(!e)return;$('#rpr').value=RP.i;$('#rpl2').textContent=e[0]+' · '+AG[e[1]].name.replace('ORVUM ','')+': '+e[2]}
function rpStep(){if(!RP.on||!$('#cmd').classList.contains('replay'))return;if(RP.i>=RP.ev.length){RP.on=false;$('#rpp').textContent='Play';RP.i=0;return}
 rpShow();const e=RP.ev[RP.i];const to=e[1];const hops=to==='arch'?[['arch','dc']]:MODS.includes(to)?[['arch','dc'],['dc',to]]:[['arch',to]];
 runPackets(hops,()=>{RP.i++;clearTimeout(RP.t);RP.t=setTimeout(rpStep,RM?200:350)})}
function stopReplay(){RP.on=false;clearTimeout(RP.t);$('#cmd').classList.remove('replay');const r=$('#rpl');if(r)r.replaceChildren();$$('.node.ping').forEach(n=>n.classList.remove('ping'))}

/* ───────── v1.1: presentation mode (Atlas presents ORVUM) ───────── */
const PR={run:0,i:0,paused:false};
const SLIDES=[['assets/pres-hub.webp','Hub','This is the ORVUM hub. One business, one view: what happened, what matters, and the one next step.'],
 ['assets/pres-pos.webp','POS','The till. Find or create a client in seconds, sell, and the stock moves with the sale.'],
 ['assets/pres-log.webp','Logistics','Receiving. Every line is checked against the order and the packing list before stock is counted.'],
 ['assets/pres-stock.webp','Stock by Store','Stock by store and size, with one clear recommendation: hold the price, move the pieces.']];
function openPresent(){const o=$('#pres');o.replaceChildren();PR.run++;PR.i=0;PR.paused=false;const w=el('div','prs');const stg=el('div','stage');const cap=el('div','cap');w.append(stg,cap);o.appendChild(w);o.hidden=false;
 try{if(o.requestFullscreen&&!navigator.webdriver)o.requestFullscreen().catch(()=>{})}catch(e){}
 const run=PR.run;const show=()=>{if(run!==PR.run)return;const s=SLIDES[PR.i];stg.replaceChildren();const im=el('img');im.src=s[0];im.alt=s[1];stg.appendChild(im);
  cap.replaceChildren();cap.appendChild(el('span','k','Atlas presents · '+(PR.i+1)+' / '+SLIDES.length+' · '+s[1]+' · sample'));cap.appendChild(el('p','',s[2]));
  const r=el('div','row');const pv=el('button','btn','Previous');pv.addEventListener('click',()=>{PR.i=(PR.i+SLIDES.length-1)%SLIDES.length;show()});const ps=el('button','btn',PR.paused?'Play':'Pause');ps.addEventListener('click',()=>{PR.paused=!PR.paused;ps.textContent=PR.paused?'Play':'Pause';if(!PR.paused)sched()});
  const nx=el('button','btn','Next');nx.addEventListener('click',()=>{PR.i=(PR.i+1)%SLIDES.length;show()});const sd=el('button','btn',SOUND?'Sound on':'Sound off');sd.addEventListener('click',()=>{setSound(!SOUND);sd.textContent=SOUND?'Sound on':'Sound off'});
  const ex=el('button','btn p','Exit · Esc');ex.addEventListener('click',()=>closeOvl('pres'));r.append(pv,ps,nx,sd,ex);cap.appendChild(r);
  if(SOUND&&window.speechSynthesis&&window.SpeechSynthesisUtterance)try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(s[2]);u.lang='en-US';u.rate=.98;u.pitch=.9;speechSynthesis.speak(u)}catch(e){}
  sched()};
 const sched=()=>{clearTimeout(PR.t);if(PR.paused)return;PR.t=setTimeout(()=>{if(run!==PR.run||PR.paused)return;PR.i=(PR.i+1)%SLIDES.length;show()},7000)};show()}

/* ───────── v1.1: Studio — live screens, comment anywhere, task lifecycle ───────── */
const STU={cur:'log',ver:'preview',cmode:false,built:false,scale:1,dead:{}};
function buildStudio(){const S=$('#studio');S.replaceChildren();
 const L=el('div','slist');L.setAttribute('role','tablist');L.setAttribute('aria-label','Screens');
 for(const [g,xs] of SCREENS){L.appendChild(el('div','mh2',g));for(const x of xs){const b=el('button');b.setAttribute('role','tab');b.setAttribute('aria-selected',String(x[0]===STU.cur));b.dataset.scr=x[0];b.textContent=x[1];
  b.addEventListener('click',()=>{if(phone()){openCapture({src:SCR[x[0]].snap,scr:x[0]});return}STU.cur=x[0];buildStudio()});L.appendChild(b)}}
 L.appendChild(el('div','mh2','Role homes'));L.appendChild(el('p','srcl','Roles: switch in the Hub'));S.appendChild(L);
 const sc=SCR[STU.cur];const F=el('div','sframe');const bar=el('div','sbar');bar.appendChild(el('b','',sc.n));
 const canLive=/\/control-room\//.test(location.pathname)&&!STU.dead[sc.id];const live=!!sc.path&&canLive;if(!live)STU.ver='approved';
 const vs=el('div','seg2');[['preview','Preview'],['approved','Approved (demo)']].forEach(([k,l])=>{const b=el('button','',l);b.setAttribute('aria-pressed',String(STU.ver===k));if(k==='preview'&&!live){b.disabled=true;b.title='Live preview available when served from the demo'}b.addEventListener('click',()=>{STU.ver=k;buildStudio()});vs.appendChild(b)});bar.appendChild(vs);
 const vid=STU.ver==='preview'?'design/core @ c310e4ad9':'demo.orvum.com · snapshot 28.11 · sample';bar.appendChild(el('span','ver',vid));bar.appendChild(el('span','sp'));
 const cm=el('button','mini cm owner-only','Comment');cm.setAttribute('aria-pressed',String(STU.cmode));cm.addEventListener('click',()=>{STU.cmode=!STU.cmode;cm.setAttribute('aria-pressed',String(STU.cmode));fw.classList.toggle('cmode',STU.cmode);if(STU.cmode)toast('Click an element or drag an area')});bar.appendChild(cm);
 const nf=el('button','mini owner-only','New feature');nf.addEventListener('click',openFeature);bar.appendChild(nf);const ab=el('button','mini owner-only','Better?');ab.title='Ask Atlas: how to do this better?';ab.addEventListener('click',()=>askBetter(sc.n));bar.appendChild(ab);
 if(live){const a=el('a','hublink','Open live ↗');a.href='../'+sc.path;a.target='_blank';a.rel='noopener';bar.appendChild(a)}F.appendChild(bar);
 const fw=el('div','fwrap'+(STU.cmode?' cmode':''));let ifr=null;
 if(STU.ver==='preview'&&live){ifr=el('iframe');ifr.title=sc.n+' · live preview';ifr.src='../'+sc.path+(sc.path.includes('m/')?'#bare':'');ifr.setAttribute('loading','lazy');ifr.addEventListener('load',()=>{neutralName(ifr)});ifr.addEventListener('load',()=>{try{const d=ifr.contentDocument;if(d&&/error response|not found|404/i.test(d.title+' '+(d.body?d.body.innerText.slice(0,200):''))){STU.dead[sc.id]=1;buildStudio()}}catch(e){}});fw.appendChild(ifr)}else{const im=el('img','snap');im.src=sc.snap;im.alt=sc.n+' snapshot';fw.appendChild(im);if(sc.path&&!live){const nt=el('div','livenote','Snapshot · live preview available when served from the demo');fw.appendChild(nt)}}
 const cov=el('div','ccover');fw.appendChild(cov);
 const PINS=[];for(const c of COMMENTS.filter(c=>c.scr===STU.cur)){const p=el('span','pin',String(c.n));p.style.left=c.x+'%';p.style.top=c.y+'%';fw.appendChild(p);PINS.push([p,c])}
 if(ifr)ifr.addEventListener('load',()=>{neutralName(ifr)});ifr.addEventListener('load',()=>{try{const d=ifr.contentDocument;for(const [p,c] of PINS){if(!c.match)continue;const t=[...d.querySelectorAll('body *')].find(e=>[...e.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()===c.match));if(!t)continue;const r=t.getBoundingClientRect();p.style.left=((r.left+r.width/2)*STU.scale)+'px';p.style.top=((r.top+r.height/2)*STU.scale)+'px'}}catch(e){}});
 F.appendChild(fw);S.appendChild(F);
 const C=el('div','clist');const ch=el('div','rh');ch.appendChild(el('h2','','Comments'));ch.appendChild(el('span','tag','Sample'));C.appendChild(ch);
 for(const c of COMMENTS.slice().reverse())C.appendChild(commentCard(c));
 if(FEATURES.length){const fh=el('div','rh');fh.style.marginTop='8px';fh.appendChild(el('h2','','Features'));C.appendChild(fh);for(const f of FEATURES)C.appendChild(featureCard(f))}
 S.appendChild(C);
 const fit=()=>{if(!ifr)return;const w=fw.clientWidth,h=fw.clientHeight;const s=w/1440;STU.scale=s;ifr.style.width='1440px';ifr.style.height=Math.ceil(h/s)+'px';ifr.style.transform=`scale(${s})`};fit();requestAnimationFrame(fit);
 // comment mode: click = pin on the element under it, drag = area
 let st=null,dr=null;cov.addEventListener('pointerdown',e=>{const r=fw.getBoundingClientRect();st=[e.clientX-r.left,e.clientY-r.top];cov.setPointerCapture(e.pointerId)});
 cov.addEventListener('pointermove',e=>{if(!st)return;const r=fw.getBoundingClientRect();const x=e.clientX-r.left,y=e.clientY-r.top;if(Math.hypot(x-st[0],y-st[1])<6)return;if(!dr){dr=el('div','drag');fw.appendChild(dr)}
  dr.style.left=Math.min(x,st[0])+'px';dr.style.top=Math.min(y,st[1])+'px';dr.style.width=Math.abs(x-st[0])+'px';dr.style.height=Math.abs(y-st[1])+'px'});
 cov.addEventListener('pointerup',e=>{if(!st)return;const r=fw.getBoundingClientRect();let x=e.clientX-r.left,y=e.clientY-r.top;let desc='area';
  if(dr){x=(x+st[0])/2;y=(y+st[1])/2;desc='dragged area'}
  else if(ifr){try{const d=ifr.contentDocument;const t=d&&d.elementFromPoint(x/STU.scale,y/STU.scale);if(t){const tx=(t.innerText||t.getAttribute('aria-label')||'').trim().replace(/\s+/g,' ').slice(0,40);desc=t.tagName.toLowerCase()+(tx?' «'+tx+'»':'')}}catch(err){desc='element'}}
  else desc='snapshot area';st=null;composer(fw,x,y,desc,dr);dr=null})}
function composer(fw,x,y,desc,dr){const W=fw.clientWidth,H=fw.clientHeight;const n=COMMENTS.length+1;const pin=el('span','pin',String(n));pin.style.left=x+'px';pin.style.top=y+'px';fw.appendChild(pin);
 const c=el('div','ccomp');c.style.left=Math.min(x+16,W-310)+'px';c.style.top=Math.min(Math.max(8,y-20),H-260)+'px';c.appendChild(el('small','uid','#'+n+' · '+desc));
 const ta=el('textarea','ta');ta.placeholder='Type or dictate the comment…';ta.setAttribute('aria-label','Comment');const sug=el('div','sug');
 const upd=()=>{const g=guess(ta.value,STU.cur);sug.replaceChildren(el('small','','Atlas'),el('b','',AG[g.mod].name+' · '+g.kind+' · '+g.sev))};ta.addEventListener('input',upd);upd();
 const r=el('div','row');const di=el('button','mini','Dictate · demo');di.addEventListener('click',()=>{ta.value='This label wraps to two lines at 1280. Make it shorter.';upd()});
 const ca=el('button','mini','Cancel');ca.addEventListener('click',()=>{c.remove();pin.remove();dr&&dr.remove()});
 const sv=el('button','btn p','Save');sv.addEventListener('click',()=>{if(!ta.value.trim()){ta.focus();return}const g=guess(ta.value,STU.cur);
  COMMENTS.push({n,scr:STU.cur,el:desc,ver:STU.ver==='preview'?'preview · design/core @ c310e4ad':'demo snapshot',text:ta.value.trim(),time:utc(),mod:g.mod,kind:g.kind,sev:g.sev,uid:UID(),stage:0,x:x/W*100,y:y/H*100,thread:[]});
  feed('arch','Comment #'+n+' on '+SCR[STU.cur].n,'Saved verbatim · not sent yet');buildStudio()});
 r.append(di,ca,sv);c.append(ta,sug,r);fw.appendChild(c);setTimeout(()=>ta.focus(),30)}
const guest=()=>R.dataset.role==='guest';
function noGuest(){if(guest()){toast('View only · guests cannot change anything');return true}return false}
const utc=()=>{const d=new Date();return String(d.getUTCDate()).padStart(2,'0')+'.'+String(d.getUTCMonth()+1).padStart(2,'0')+' '+String(d.getUTCHours()).padStart(2,'0')+':'+String(d.getUTCMinutes()).padStart(2,'0')+' UTC'};
function stageTrack(i,labels){const s=el('div','stg');s.setAttribute('role','img');s.setAttribute('aria-label','Stage: '+labels[i]);labels.forEach((l,k)=>{const d=el('i',k<i?'done':k===i?'on':'');d.title=l;s.appendChild(d)});s.appendChild(el('span','',labels[i]));return s}
function chainTrack(i,labels){const s=el('ol','chn');labels.forEach((l,k)=>s.appendChild(el('li',k<i?'done':k===i?'on':'',l)));return s}
function commentCard(c){const k=el('div','cc panel');const h=el('div','ch');h.appendChild(el('span','pin',String(c.n)));h.appendChild(el('b','',SCR[c.scr].n));h.appendChild(tierChip(c.text+' '+c.kind));k.appendChild(h);
 const q=el('q','',c.text);k.appendChild(q);
 k.appendChild(stageTrack(c.stage,STAGES.map(s=>s[0])));
 const bad=!!(c.checks&&Object.values(c.checks).includes(0));
 if(c.checks){const sm=el('div','row');const n=Object.values(c.checks).filter(Boolean).length;sm.append(el('span','chk'+(bad?' red':''),bad?n+'/6 · red':'6/6 · green'));k.appendChild(sm)}
 const dt=el('details','cdt');const su=el('summary');su.textContent='Details';dt.appendChild(su);
 const m=el('div','meta');m.append(c.el,' · ',c.ver,' · ',c.time);dt.appendChild(m);
 const tg=el('div','row');tg.append(el('span','chk grey','Atlas: '+AG[c.mod].name),el('span','chk grey',c.kind),el('span','chk '+(c.sev==='S1'?'red':'grey'),c.sev));dt.appendChild(tg);
 dt.appendChild(el('span','uid','cmd '+c.uid));dt.appendChild(el('span','rec','Will be recorded in '+SCR[c.scr].issue+' when connected'));
 if(c.stage>=2){const r2=el('div','row');r2.append(el('span','chk grey','Issue: DISPATCHED'),el('span','chk grey','PR: '+(c.stage===2?'CI':c.stage===3?(bad?'REPAIR':'CODEX_VERIFY'):'OWNER_GATE')));dt.appendChild(r2);dt.appendChild(el('span','uid','head '+c.head))}
 if(c.checks){const r3=el('div','row');for(const [n,v] of Object.entries(c.checks))r3.appendChild(el('span','chk'+(v?'':' red'),(v?'✓ ':'✗ ')+n));
  ['CI','CodeRabbit · first-pass filter','Code 2 CR','Codex verify','Red Team'].forEach(x=>r3.appendChild(el('span','chk'+(bad&&x==='Code 2 CR'?' red':''),(bad&&x==='Code 2 CR'?'✗ ':'✓ ')+x)));dt.appendChild(r3);
  const stale=c.vhead&&c.vhead!==c.head;dt.appendChild(el('span','uid vline','ORVUM_REVIEW_VERDICT '+(bad?'MUST_FIX':'PASS')+' @ '+(c.vhead||c.head)));if(stale)dt.appendChild(el('span','uid vline','Stale: head is now '+c.head));dt.appendChild(el('span','uid vline','Merge: designated merger only'))}
 if(c.thread.length){const t=el('div','thr');for(const [w,x] of c.thread){const p=el('p');p.appendChild(el('b','',w+': '));p.append(x);t.appendChild(p)}dt.appendChild(t)}
 k.appendChild(dt);
 const a=el('div','row cact');a.style.justifyContent='flex-end';
 const adv=(lab,fn,p,dis,tip)=>{const b=el('button','btn'+(p?' p':''),lab);if(dis){b.disabled=true;b.title=tip||'';b.setAttribute('aria-label',lab+' · blocked: red check');b.innerHTML='<svg class="lk" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg>Blocked: red check'}b.addEventListener('click',()=>{if(noGuest())return;fn();buildStudio()});a.appendChild(b)};
 if(c.stage===0)adv('Send to Architect',()=>{c.stage=1;c.thread.push(['Architect','Would route to '+AG[c.mod].name+' (#310) · simulated']);setTimeout(()=>{c.stage=2;c.head=Math.random().toString(16).slice(2,9);c.thread.push([AG[c.mod].name,'Would build in preview · simulated']);if($('#tab-studio').getAttribute('aria-selected')==='true')buildStudio()},RM?0:900)},1);
 if(c.stage===2)adv('Run checks · sample',()=>{c.stage=3;c.checks={'P-24 wrap':1,'P-22 density':1,'Dead clicks':1,'Facts':1,'Journey test':1,'Contrast':1};c.vhead=c.head});
 if(c.stage===3){const bad=Object.values(c.checks).includes(0);if(bad)adv('Re-run · sample',()=>{c.head=Math.random().toString(16).slice(2,9);c.vhead=c.head;for(const x in c.checks)c.checks[x]=1;c.thread.push([AG[c.mod].name,'Simulated fix · head '+c.head+' · checks green in mockup'])});
  adv('Approve',()=>{c.stage=5;DECLOG.unshift({q:'Approve (tap)',time:utc(),topic:'Comment #'+c.n+' · '+SCR[c.scr].n,src:'Orbit'});feed('arch','You approved comment #'+c.n,'Would go to demo when connected')},1,bad,'Blocked: a red check')}
 if(c.stage===5)k.appendChild(el('small','uid','Would go to demo when connected · Live needs #308 evidence, then #313'));
 {const mw=el('button','btn mw','My way');mw.addEventListener('click',()=>myWay(k,{prefill:c.text,mod:c.mod,title:'Comment #'+c.n,onSend:(t)=>{c.thread.push(['Owner (verbatim)','«'+t+'»']);c.thread.push(['Atlas',planFor(t,c.mod)]);setTimeout(buildStudio,1200)}}));a.prepend(mw)}
 if(a.children.length)k.appendChild(a);return k}
function openFeature(){if(noGuest())return;const box=el('div');box.style.cssText='display:grid;gap:10px';const ta=el('textarea','ta');
 ta.placeholder='Describe the feature or flow…';ta.setAttribute('aria-label','Feature request');const di=el('button','mini','Dictate · demo');di.addEventListener('click',()=>{ta.value='When a delivery arrives short, Logistics should tell Buying and show the missing units on the order.'});
 const out=el('div');box.append(ta,di,out);
 openSheet({k:'New feature · text or voice',h:'Feature request',a:'arch',body:[['',box]],foot:[['Close',closeSheet],['Make spec',()=>{const t=ta.value.trim();if(!t){ta.focus();return}const sc=[];for(const [re,id] of KEYS)if(re.test(t)&&MODS.includes(id)&&!sc.includes(id))sc.push(id);if(!sc.length)sc.push('dc');
  const f={t:'Feature request',text:t,goal:t,screens:sc.map(i=>AG[i].name),checks:['P-24','P-22','Dead clicks','Facts','Journey test','Contrast'],stage:0,uid:UID()};
  out.replaceChildren();const c=featureCard(f,true);out.appendChild(c);const b=el('button','btn p','Send to Architect');b.addEventListener('click',()=>{FEATURES.push(f);DECLOG.unshift({q:t,time:utc(),topic:'Feature request',src:'Orbit'});closeSheet();feed('arch','Feature request drafted','#361 Intake · not sent yet');if($('#tab-studio').getAttribute('aria-selected')==='true')buildStudio()});out.appendChild(b)},1]]})}
function featureCard(f,draft){const k=el('div','cc panel');const h=el('div','ch');h.appendChild(el('b','',f.t));h.appendChild(tierChip(f.text));k.appendChild(h);
 const ul=el('ul','stl');[['Goal',f.goal],['Screens',f.screens.join(', ')],['Acceptance',f.checks.join(' · ')]].forEach(x=>{const li=el('li');li.appendChild(el('b','',x[0]+': '));li.append(x[1]);ul.appendChild(li)});k.appendChild(ul);
 k.appendChild(stageTrack(f.stage,['idea','approved','design','build','verify','live']));k.appendChild(chainTrack(0,ZL));k.appendChild(el('span','uid','cmd '+f.uid));
 if(!draft){const mw=el('button','btn mw','My way');mw.addEventListener('click',()=>myWay(k,{prefill:f.text,mod:'dc',title:'Feature request'}));k.appendChild(mw)}
 if(!draft&&f.stage===0){const b=el('button','btn p','Approve idea');b.addEventListener('click',()=>{if(noGuest())return;f.stage=1;DECLOG.unshift({q:'Approve idea (tap)',time:utc(),topic:f.t,src:'Orbit'});buildStudio()});k.appendChild(b)}return k}


/* ───────── v1.1: Flow — speed with quality next to it (display only · sample) ───────── */
const FLOW=[['READY',12],['DISPATCHED',18],['CI',9],['CODEX_VERIFY',46],['RED_TEAM',21],['REPAIR',15],['OWNER_DECISION',52]];
const FLOWC=['#5b5550','#7a6f66','#cbb8a6','#fc5609','#ff9a86','#f0b45a','#7fd3a4'];
function ownerMin(){const open=NEEDS.filter(n=>n.st==='open').length;return Math.max(6,open*13)}
function flowData(){const d=FLOW.map(x=>[x[0],x[1]]);d[6][1]=ownerMin();return d}
function flowBar(h,labels){const d=flowData(),tot=d.reduce((a,x)=>a+x[1],0),mx=Math.max(...d.map(x=>x[1]));const b=el('div','fbar');b.style.height=h+'px';b.setAttribute('role','img');b.setAttribute('aria-label','Time per Router state today');
 d.forEach((x,i)=>{const s=el('i');s.style.flex=String(x[1]);s.style.background=FLOWC[i];if(x[1]===mx)s.className='mx';s.title=x[0]+' · '+x[1]+' min';if(labels&&x[1]/tot>.12)s.appendChild(el('span','',x[1]+'m'));b.appendChild(s)});return b}
function paintFlowMini(){const m=$('#flowmini');if(!m)return;const d=flowData(),mx=d.reduce((a,x)=>x[1]>a[1]?x:a);m.replaceChildren(el('span','fl','Flow'),flowBar(8),el('span','fv','slowest '+mx[0]+' · lead 3h 10m'))}
function openFlow(){const d=flowData(),tot=d.reduce((a,x)=>a+x[1],0),mx=d.reduce((a,x)=>x[1]>a[1]?x:a),open=NEEDS.filter(n=>n.st==='open').length;const box=el('div');box.style.cssText='display:grid;gap:12px';
 box.appendChild(el('span','lock','Display only · sample · not connected yet · after 7 Dec'));
 const w=el('div','rule');w.appendChild(el('b','','Where time goes today · average per task'));w.appendChild(flowBar(14));const lg=el('ul','stl');d.forEach((x,i)=>{const li=el('li',x===mx?'on':'nx');li.append(x[0]);li.appendChild(el('em','',x[1]+' min'+(x===mx?' · slowest':'')));lg.appendChild(li)});w.appendChild(lg);
 const per=el('div');per.style.cssText='display:grid;gap:6px;margin-top:6px';[['POS-A28-16 fix',[5,10,7,52,18,12,0]],['Settings rules',[9,15,8,30,0,0,0]],['Stock by Store v1',[14,20,0,0,0,0,61]]].forEach(([n,v])=>{const r=el('div','row');r.style.flexWrap='nowrap';const l=el('span','uid',n);l.style.cssText='width:120px;flex:none';const bb=el('div','fbar');bb.style.cssText='height:10px;flex:1';v.forEach((m,i)=>{if(!m)return;const s=el('i');s.style.flex=String(m);s.style.background=FLOWC[i];bb.appendChild(s)});r.append(l,bb);per.appendChild(r)});w.appendChild(per);box.appendChild(w);
 const bn=el('div','sug');bn.appendChild(el('small','','Atlas · bottleneck (agent side)'));bn.appendChild(el('b','','Verifier queue: 3 waiting, limit 1 → suggest raising verifier_backlog_limit (architect decision)'));
 const sb=el('button','mini','Send suggestion to Architect');sb.addEventListener('click',()=>{feed('arch','Suggestion: verifier_backlog_limit','To the Architect · not connected yet');sb.disabled=true;sb.textContent='Suggestion drafted · not sent yet'});bn.appendChild(sb);box.appendChild(bn);
 if(mx[0]==='OWNER_DECISION'){const o=el('div','rule');o.style.borderColor='rgba(240,180,90,.45)';o.appendChild(el('b','','Right now the quickest win is yours'));o.appendChild(el('small','',open+' items wait for you · oldest 2h 40m · one batch covers most of them'));const rb=el('button','btn p','Review batch');rb.addEventListener('click',()=>{closeSheet();railTab('needs');openNeed('n5')});o.appendChild(rb);box.appendChild(o)}
 else{const o=el('div','rule');o.appendChild(el('b','','Waiting on you'));o.appendChild(el('small','',open+' items · you are not the bottleneck'));box.appendChild(o)}
 const lt=el('div','rule');lt.appendChild(el('b','','Lead time · idea → in demo'));const r=el('div','row');r.append(el('span','chk grey','Median today 3h 10m'),el('span','chk grey','7 days 4h 05m'));const sp=el('span');sp.innerHTML=spark([6.2,5.8,5.1,4.9,4.4,3.9,3.2]);r.appendChild(sp);lt.appendChild(r);box.appendChild(lt);
 const fl=el('div','rule');fl.appendChild(el('b','','Two lanes'));const ul=el('ul','stl');[['Fast lane · Sonnet / Haiku · in parallel','14 tasks · median 22m'],['Careful lane · Opus + Red Team','5 tasks · median 2h 50m']].forEach(x=>{const li=el('li','on');li.append(x[0]);li.appendChild(el('em','',x[1]));ul.appendChild(li)});fl.appendChild(ul);fl.appendChild(el('small','','Fast lane: non-visual text, docs, tests only. Careful lane: money, stock, access, gates, migrations.'));box.appendChild(fl);
 const q=el('div','rule');q.appendChild(el('b','','Quality kept · next to speed'));const r2=el('div','row');r2.append(el('span','chk','First-pass yield 71%'),el('span','chk','CodeRabbit catches 9'),el('span','chk','Red Team findings 2'),el('span','chk grey','Repair loops 1.4 per task'));q.appendChild(r2);box.appendChild(q);
 openSheet({k:'Flow · '+ASOF+' · sample',h:'Flow',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}


/* ───────── v1.1: Accounts & limits (display only · sample · no keys, tokens or e-mails) ───────── */
const ACCTS=[
 {n:'Claude',plan:'Claude Code sessions',win:'7-day window',used:64,reset:'2 d 5 h · Tue 1 Dec 10:00',sp:[31,182,610],spark:[22,25,28,24,30,27,31],split:[['Atlas · Architect',22],['Design Core',19],['Code 1',11]],src:'get_session usage'},
 {n:'ChatGPT / OpenAI',plan:'API · server-side',win:'monthly',used:41,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[6,38,121],spark:[4,5,6,5,6,7,6],split:[['ChatGPT reviewer',70],['Atlas voice (STT)',30]],src:'OpenAI usage API'},
 {n:'Codex',plan:'CODEX_VERIFY',win:'5-hour window',used:83,reset:'2 h 10 m · Sun 29 Nov 07:20',sp:[4,19,66],spark:[2,3,3,4,3,4,4],split:[['Codex verify',100]],src:'provider usage'},
 {n:'CodeRabbit',plan:'Pro',win:'monthly',used:37,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[0,0,24],spark:[0,0,0,0,0,0,0],split:[['PR first-pass filter',100]],src:'manual or none'},
 {n:'fal.ai',plan:'Pay as you go',win:'monthly budget',used:12,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[2,3,9],spark:[0,0,1,0,0,0,2],split:[['Orbit graphics',55],['Atlas voice (TTS)',45]],src:'fal usage API'},
 {n:'Higgsfield',plan:'Plan',win:'monthly',used:0,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[0,0,0],spark:[0,0,0,0,0,0,0],split:[['not used yet',100]],src:'manual or none'},
 {n:'Vercel',plan:'Pro · demo hosting',win:'monthly',used:58,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[1,6,23],spark:[1,1,1,1,1,1,1],split:[['demo.orvum.com',100]],src:'Vercel usage API'},
 {n:'GitHub Actions',plan:'CI minutes',win:'monthly',used:88,reset:'1 d 19 h · Tue 1 Dec 00:00',sp:[0,0,0],spark:[40,52,61,48,70,66,58],split:[['Router CI',62],['Design checks',38]],src:'GitHub billing API'}];
let ALERTPCT='';
const acctLevel=u=>u>=95?'red':u>=80?'amber':'ok';
function ringSvg(u,sz){const r=sz/2-4,c=2*Math.PI*r,col=u>=95?'#ff9a86':u>=80?'#f0b45a':'#7fd3a4';return `<svg width="${sz}" height="${sz}" viewBox="0 0 ${sz} ${sz}" aria-hidden="true"><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="3.5"/><circle cx="${sz/2}" cy="${sz/2}" r="${r}" fill="none" stroke="${col}" stroke-width="3.5" stroke-linecap="round" stroke-dasharray="${(c*u/100).toFixed(1)} ${c.toFixed(1)}" transform="rotate(-90 ${sz/2} ${sz/2})"/></svg>`}
function paintRing(){const mx=Math.max(...ACCTS.map(a=>a.used));const b=$('#acctbtn');b.innerHTML=ringSvg(mx,26);b.dataset.lv=acctLevel(mx);b.title='Accounts & limits · highest '+mx+'% used · sample';b.setAttribute('aria-label','Accounts and limits, highest '+mx+' percent used')}
function openAccounts(){const box=el('div');box.style.cssText='display:grid;gap:10px';box.appendChild(el('span','lock','Display only · sample · '+ASOF+' · no keys, tokens or e-mails · not connected yet'));
 const al=el('div','rule owner-only');al.appendChild(el('b','','Alerts · set by you'));const f=el('input','fld');f.placeholder='Warn me at …% (in your words, e.g. 80)';f.value=ALERTPCT;f.setAttribute('aria-label','Alert threshold');al.appendChild(f);al.appendChild(el('small','','Information only in Needs you. Never pauses on spend (r158).'));
 f.addEventListener('change',()=>{ALERTPCT=f.value.trim();const t=parseFloat(ALERTPCT);if(!t){toast('Alert cleared');return}const hit=ACCTS.filter(a=>a.used>=t);
  for(const a of hit){if(NEEDS.some(n=>n.acct===a.n&&n.st==='open'))continue;NEEDS.push({id:'i'+(++seq),a:'arch',t:a.n+' at '+a.used+'% of its limit',bt:a.n+' '+a.used+'%',l:'Information · resets in '+a.reset.split(' · ')[0],kind:'info',st:'open',uid:UID(),acct:a.n})}
  buildNeeds();paintStats();toast(hit.length?hit.length+' alert(s) in Needs you · information only':'Alert saved · nothing above '+t+'%')});box.appendChild(al);
 for(const a of ACCTS){const c=el('div','acct');const lv=acctLevel(a.used);const rg=el('div','aring');rg.innerHTML=ringSvg(a.used,64);rg.appendChild(el('b','',a.used+'%'));c.appendChild(rg);
  const d=el('div','ad');const h=el('div','row');h.append(el('b','',a.n),el('span','chk'+(lv==='red'?' red':lv==='amber'?' amb':''),lv==='red'?'Limited':lv==='amber'?'Warning':'OK'));d.appendChild(h);
  d.appendChild(el('small','',a.plan+' · '+a.win));d.appendChild(el('small','','Used '+a.used+'% · '+(100-a.used)+'% left'));d.appendChild(el('small','','Resets in '+a.reset));
  const sp=el('div','cost spr');sp.appendChild(el('span','uid','€'+a.sp[0]+' today · €'+a.sp[1]+' week · €'+a.sp[2]+' month'));const sk=el('span','spk');sk.innerHTML=spark(a.spark.some(x=>x)?a.spark:[0,0,0,0,0,0,.01]);sp.appendChild(sk);d.appendChild(sp);
  d.appendChild(el('small','',a.split.map(x=>x[0]+' '+x[1]+'%').join(' · ')));d.appendChild(el('small','src2','Source: sample · '+a.src));d.lastChild.title=a.src2||'';c.appendChild(d);box.appendChild(c)}
 openSheet({k:'Display only · sample',h:'Accounts & limits',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}


/* ───────── v1.1: Atlas Watch — notices problems first, recommends, drafts (never executes locked items) ───────── */
const WATCH=[
 {id:'w1',sev:'warn',to:'dc',t:'Claude weekly limit at warning on 1 session',ev:'session Design Core · rate_limit_info seven_day · allowed_warning · resets Tue 1 Dec 10:00',imp:'≈ €40 and ~6 h of blocked work · sample',rec:'Move docs and triage work to Sonnet until the reset; keep Opus for money, stock and gates.',why:'At today’s pace the 7-day limit runs out Mon 14:00, before the Tuesday reset. Docs and triage do not need Opus (owner rule 25 Nov).'},
 {id:'w2',sev:'info',to:'dc',t:'Two modules almost re-did the same Deep Dive panel fix',ev:'core fix 63c34adc6 · P-24 Deep Dive · Logistics and Finance branches',imp:'≈ €15 and ~3 h saved · 9 duplicate commits · sample',rec:'One core fix in the shared Deep Dive panel; modules re-copy docs/design/core/platform.',why:'Both modules opened the same wrapping issue in the shared panel. The core fix covers all 9 modules at once.'},
 {id:'w3',sev:'info',to:'cus',t:'Customers wrap-check timed out twice',ev:'wrap-check.cjs · 2 runs · > 900 s · Deep Dive pass',imp:'≈ €2 and ~40 min of CI per run · sample',rec:'Run per screen with DD=0, as recommended, then one Deep Dive pass.',why:'The Deep Dive pass opens every dataset; on Customers that exceeds the timeout. DD=0 per screen keeps the check complete and fast.'}];
const WRULES=[['Waste',['Same fix redone or reverted twice','Two agents on the same file or screen','Opus used for docs or tests-only work','Repair loop of 5 or more on one task','Spend per task 3× above the median']],
 ['Time',['Task stuck past its usual time in a Router state','Owner queue ageing','Lead time up 3 days in a row']],
 ['Wrong direction',['Work without a #361 / #310 link','Change contradicts an owner decision','Seam conflict between modules','Canon rule broken (P-22, P-24)','Mockup drifting from its approved sha']],
 ['Risk',['Money, stock or rights code without Opus + Red Team','Verdict on a stale sha','«Live» without #308 evidence','A key or secret pasted somewhere → revoke']],
 ['Limits',['Account forecast to hit its limit before the reset']]];
const WOFF=new Set();
function paintWatch(){const open=WATCH.filter(w=>!w.done).length;const b=$('#watchb');if(!b)return;b.hidden=!open;b.textContent='Atlas noticed '+open;
 for(const w of WATCH)if(w.sev==='warn'&&!w.done&&!NEEDS.some(n=>n.w===w.id)){NEEDS.push({id:'n'+w.id,w:w.id,a:'arch',t:'Atlas: Claude limit at warning',bt:'Atlas: limit',l:'Docs and triage to Sonnet until Tue.',kind:'watch',st:'open',uid:UID()})}}
function watchCard(w,box){const c=el('div','rule');c.style.borderColor=w.sev==='warn'?'rgba(240,180,90,.5)':'';const h=el('div','row');h.append(el('span','chk'+(w.sev==='warn'?' amb':' grey'),w.sev==='warn'?'Warning':'Info'),el('b','',w.t));c.appendChild(h);
 c.appendChild(el('small','','Evidence: '+w.ev));c.appendChild(el('small','cost','Impact: '+w.imp));const r=el('div','sug');r.append(el('small','','Recommended'),el('b','',w.rec));c.appendChild(r);
 const ex=el('small','');ex.hidden=true;ex.textContent=w.why;c.appendChild(ex);
 if(w.done){c.appendChild(el('span','chk',w.done));return c}
 const a=el('div','row');const ap=el('button','btn p','Apply recommendation');ap.addEventListener('click',()=>applyWatch(w));const e=el('button','btn','Explain');e.addEventListener('click',()=>{ex.hidden=!ex.hidden});
 const d=el('button','btn','Dismiss with reason');d.addEventListener('click',()=>{if(a.querySelector('input'))return;const f=el('input','fld');f.placeholder='Why dismiss? (trains the threshold)';f.setAttribute('aria-label','Dismiss reason');const ok=el('button','mini','Dismiss');ok.addEventListener('click',()=>{if(!f.value.trim()){f.focus();return}w.done='Dismissed: '+f.value.trim()+' · threshold trained';closeWatchNeed(w);openWatch('noticed')});a.append(f,ok);f.focus()});
 const mw=el('button','btn mw','My way');mw.addEventListener('click',()=>myWay(c,{prefill:w.rec,mod:w.to,title:w.t,onSend:(t,m)=>{w.done='Saved as draft · verbatim · not sent yet';closeWatchNeed(w);sendDraft(t,m,{title:'My way · '+AG[m].name,silent:true,owner:true})}}));
 a.append(ap,mw,e,d);c.appendChild(a);return c}
function closeWatchNeed(w){const n=NEEDS.find(n=>n.w===w.id);if(n&&n.st==='open'){n.st='done';n.res=w.done}buildNeeds();paintStats();paintWatch()}
function applyWatch(w){if(noGuest())return;w.done='Draft ready · not connected yet (after 7 Dec)';closeSheet();closeWatchNeed(w);sendDraft('Atlas recommendation: '+w.rec,w.to,{title:'Atlas recommendation',silent:true});toast('Draft ready · not connected yet (after 7 Dec)')}
function openWatch(tab){if(typeof tab==='string')BTAB=tab;const box=el('div');box.style.cssText='display:grid;gap:10px';box.appendChild(el('span','lock','Sample · not connected yet · Atlas recommends and drafts; never executes locked items'));
 const sg=el('div','seg2');[['noticed','Noticed'],['better','Could be better'],['exp','Experiments']].forEach(([k,l])=>{const b=el('button','',l);b.setAttribute('aria-pressed',String(BTAB===k));b.addEventListener('click',()=>openWatch(k));sg.appendChild(b)});box.appendChild(sg);
 if(BTAB==='better'){const wk=el('button','btn','Run weekly «Better» review');wk.addEventListener('click',()=>{BETTER.unshift({id:'b'+(++seq),area:'Cost',t:'Sonnet for triage comments',now:'Opus triages Studio comments · €0.40 each',better:'Sonnet triages; Opus only for S1 or money',gain:'−€0.30 per comment',eff:'Small',risk:'Low'});openWatch('better')});box.appendChild(wk);for(const b of BETTER)box.appendChild(betterCard(b));
  openSheet({k:'Could be better · sample',h:'Atlas noticed',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]});return}
 if(BTAB==='exp'){for(const x of EXPS){const r=el('div','rule');const h=el('div','row');h.append(el('span','chk'+(x.st==='lost'?' red':x.st==='won'?'':' grey'),x.st),el('b','',x.t));r.appendChild(h);r.appendChild(el('small','',x.res));const mw=el('button','mini mw','My way');mw.addEventListener('click',()=>myWay(r,{prefill:x.t,mod:'dc',title:x.t}));r.appendChild(mw);box.appendChild(r)}
  box.appendChild(el('small','','A winning experiment becomes the default only after the owner’s or the architect’s approval, as the rules require.'));
  openSheet({k:'Experiments · sample',h:'Atlas noticed',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]});return}
 for(const w of WATCH)box.appendChild(watchCard(w,box));
 const rl=el('details','rule');const sm=el('summary');sm.textContent='What Atlas watches · rules';sm.style.cssText='cursor:pointer;font-weight:600;font-size:14px';rl.appendChild(sm);
 for(const [g,rs] of WRULES){rl.appendChild(el('small','',g));for(const r of rs){const row=el('div','nq');row.appendChild(el('span','',r));const t=el('button','mini',WOFF.has(r)?'Off':'On');t.setAttribute('aria-pressed',String(!WOFF.has(r)));t.addEventListener('click',()=>{WOFF.has(r)?WOFF.delete(r):WOFF.add(r);t.textContent=WOFF.has(r)?'Off':'On';t.setAttribute('aria-pressed',String(!WOFF.has(r)))});row.appendChild(t);rl.appendChild(row)}}
 box.appendChild(rl);openSheet({k:'Atlas Watch · sample',h:'Atlas noticed',a:'arch',body:[['',box]],foot:[['Close',closeSheet]]})}


/* ───────── v1.1: Atlas «could be better» + experiments (sample · not connected yet) ───────── */
const BETTER=[
 {id:'b1',area:'Development process',t:'Store screenshots of each fix automatically',now:'Reviewer opens each screen by hand · ~12 min per review',better:'Every fix commit saves before / after PNGs next to the finding',gain:'−10 min per review',eff:'Small',risk:'Low'},
 {id:'b2',area:'Development process',t:'Run wrap-check per screen in parallel',now:'One run per module · ~15 min · times out on big modules',better:'Per screen, 4 in parallel, DD=0, then one Deep Dive pass',gain:'Audit 3× faster',eff:'Small',risk:'Low'},
 {id:'b3',area:'Product UX',t:'POS: client find by the last 4 digits when unique?',now:'Find needs 6 digits · 2 more taps at the till',better:'4 digits when the match is unique; 6 otherwise',gain:'−2 taps per sale',eff:'Small',risk:'Owner decision (rights and data)'}];
const EXPS=[{t:'CodeRabbit as first pass before Code 2',st:'won',res:'Code 2 review −28 min per PR · sample'},{t:'Haiku for README typo fixes',st:'running',res:'day 2 of 7 · sample'},{t:'Bigger repair batch per loop',st:'lost',res:'more red on retry · reverted · sample'}];
let BTAB='noticed';
function betterCard(b){const c=el('div','rule');const h=el('div','row');h.append(el('span','chk grey',b.area),el('b','',b.t));c.appendChild(h);
 c.appendChild(el('small','','Now: '+b.now));const r=el('div','sug');r.append(el('small','','Better'),el('b','',b.better));c.appendChild(r);
 const g=el('div','row');g.append(el('span','chk',b.gain),el('span','chk grey','Effort: '+b.eff),el('span','chk '+(/owner/i.test(b.risk)?'amb':'grey'),'Risk: '+b.risk));c.appendChild(g);
 if(b.done){c.appendChild(el('span','chk',b.done));return c}
 const a=el('div','row');const tr=el('button','btn p','Try as experiment');tr.addEventListener('click',()=>{b.done='Experiment drafted · measured before and after';EXPS.unshift({t:b.t,st:'drafted',res:'waits for the Architect'+(/owner/i.test(b.risk)?' and your decision':'')+' · not connected yet'});sendDraft('Experiment: '+b.better+' (measure before / after)','dc',{title:'Experiment · '+b.area,silent:true});openWatch('better')});
 const nn=el('button','btn','Not now');nn.addEventListener('click',()=>{b.done='Not now · kept for the weekly review';openWatch('better')});const mw=el('button','btn mw','My way');mw.addEventListener('click',()=>myWay(c,{prefill:b.better,mod:'dc',title:b.t}));a.append(tr,mw,nn);c.appendChild(a);return c}
function askBetter(subject){if(noGuest())return;BETTER.unshift({id:'b'+(++seq),area:'On demand',t:'Better way for: '+subject,now:'Current way · metric measured when connected',better:'Atlas drafts options from the stage times, clicks and cost of «'+subject+'»',gain:'estimated when connected',eff:'—',risk:'Low'});closeSheet();setTimeout(()=>openWatch('better'),60)}


/* ───────── v1.1: «My way» — the owner's own instruction, kept verbatim ───────── */
function planFor(text,mod){const mods=[mod];for(const [re,id] of KEYS)if(re.test(text)&&MODS.includes(id)&&!mods.includes(id))mods.push(id);const steps=2+(text.length>80?1:0)+(mods.length>1?1:0);
 const locked=/price|discount|money|stock|right|approv|€/i.test(text);return `Understood: ${steps} steps, ${mods.map(m=>AG[m]?AG[m].name:'Design Core').join(' + ')}, ~${steps*15} min, ${locked?'locked items wait for your explicit approval':'one owner tap at demo'}.`}
function myWay(card,o){if(noGuest())return;const old=card.querySelector('.myway');if(old){old.remove();return}const w=el('div','myway');
 const ta=el('textarea','ta');ta.value=o.prefill||'';ta.setAttribute('aria-label','My way · your instruction');ta.placeholder='Write how you want it done…';
 const tools=el('div','row');const di=el('button','mini','Dictate · draft');di.insertAdjacentHTML('afterbegin',ICON.mic);di.addEventListener('click',()=>{ta.value=(ta.value?ta.value+' ':'')+'Do it in Logistics first, then Settings. Show me before and after.';toast('Voice text is a draft until you send')});
 const sh=el('button','mini','Attach screenshot');sh.addEventListener('click',()=>openCapture({scr:SCR[o.mod]?o.mod:'log'}));const fi=el('input');fi.type='file';fi.hidden=true;const fb=el('button','mini','Attach file');const fl=el('span','uid','');fb.addEventListener('click',()=>fi.click());fi.addEventListener('change',()=>{fl.textContent=fi.files[0]?fi.files[0].name:''});tools.append(di,sh,fb,fi,fl);
 const ms=el('select','fld');ms.setAttribute('aria-label','Which module or screen');for(const id of ['dc',...MODS]){const op=el('option','',AG[id].name+(id===o.mod?' · Atlas suggests':''));op.value=id;if(id===o.mod)op.selected=true;ms.appendChild(op)}
 const pr=el('div','seg2');['Low','Normal','High'].forEach((x,i)=>{const b=el('button','',x);b.setAttribute('aria-pressed',String(i===1));b.addEventListener('click',()=>{pr.querySelectorAll('button').forEach(y=>y.setAttribute('aria-pressed','false'));b.setAttribute('aria-pressed','true')});pr.appendChild(b)});
 const dl=el('input','fld');dl.placeholder='Deadline (optional)';dl.setAttribute('aria-label','Deadline');const opt=el('div','row');opt.append(pr,dl);
 const out=el('div');const go=el('button','btn p','Send my way');go.addEventListener('click',()=>{const t=ta.value.trim();if(!t){ta.focus();return}const mod=ms.value;
  DECLOG.unshift({q:t,time:utc(),topic:'Owner instruction · '+(o.title||AG[mod].name),src:'Orbit · my way'});
  if(o.onSend)o.onSend(t,mod);else sendDraft(t,mod,{title:'My way · '+AG[mod].name,silent:true,owner:true});
  atlasSay({label:'Plan · owner instruction',text:planFor(t,mod)+' Approve the draft to confirm, or edit it again.'});
  out.replaceChildren();const q=el('div','quote');q.textContent='«'+t+'»';const r=el('div','sug');r.append(el('small','','Atlas · plan'),el('b','',planFor(t,mod)));
  const row=el('div','row');const ok=el('button','btn p','Confirm plan');ok.addEventListener('click',()=>{feed('arch','Plan saved · owner instruction','Saved as draft · verbatim · not sent yet');w.remove();toast('Saved as draft · verbatim · not sent yet')});const ed=el('button','btn','Edit again');ed.addEventListener('click',()=>{out.replaceChildren();ta.focus()});row.append(ok,ed);
  out.append(el('small','uid','Owner instruction · recorded verbatim'),q,r,row)});
 w.append(el('b','','My way'),ta,tools,ms,opt,go,out);card.appendChild(w);setTimeout(()=>{ta.focus();ta.setSelectionRange(ta.value.length,ta.value.length)},30)}


/* ───────── PLANET: Orbit view — coded agents fly on the video's rings (geometry measured from the frames) ───────── */
const VG={cx:646,cy:361,r:305,rings:[[392,84],[455,100],[520,118]],ang:-16*Math.PI/180,comet:null,cities:[[560,150],[610,175],[650,140],[700,170],[735,205],[760,250]]};/* ORVUM-palette Earth at night, geometry at 1280×720 (coordinator prototype proto3, reused) */
const ORIM={t0:0};let VM='cards';const OSAT=[];const OP=[];const OFL=[];let OHOV=null,OTGT=null,OT0=performance.now();
function buildOrbit(){OSAT.length=0;const add=(ids,k,sp)=>ids.forEach((id,i)=>OSAT.push({id,k,th:i/ids.length*Math.PI*2+k*.7,sp}));add(GATES,0,.11);add(AGENTS,1,.075);add(['dc',...MODS],2,.045);
 const sr=$('#osr');sr.replaceChildren();OSAT.forEach(o=>{const b=el('button','',AG[o.id].name);b.addEventListener('click',()=>openAgent(o.id));sr.appendChild(b)})}
function ogeo(cont){const net=cont||$('#net');const W=net.clientWidth,H=net.clientHeight;let sc=Math.max(W/1280,H/720),ox=(W-1280*sc)/2,oy=(H-720*sc)/2;if(cont&&cont.id==='lstage'&&H>W){sc=W*.86/(2*VG.r);ox=W/2-VG.cx*sc;oy=H*.42-VG.cy*sc}return {W,H,sc,ox,oy,cx:ox+VG.cx*sc,cy:oy+VG.cy*sc,r:VG.r*sc}}
function opos(g,k,th){const a=VG.rings[k][0]*g.sc,b=VG.rings[k][1]*g.sc,lx=a*Math.cos(th),ly=b*Math.sin(th),c=Math.cos(VG.ang),s=Math.sin(VG.ang);const x=g.cx+lx*c-ly*s,y=g.cy+lx*s+ly*c;return {x,y,front:ly>0,back:ly<0&&Math.hypot(x-g.cx,y-g.cy)<g.r-4*g.sc}}
const OCOL={work:'#ff8a52',review:'#f0b45a',needs:'#f0b45a',draft:'#f0b45a',done:'#7fd3a4',idle:'#b3ada5',queued:'#cbb8a6'};
function orbitPulse(to){OTGT=to;ORIM.t0=performance.now();OP.push({to,t0:performance.now()})}
function orbitFrame(now){requestAnimationFrame(orbitFrame);if(LAUNCH.on)orbitDraw($('#lcanvas'),$('#lstage'),now,true);if(VM!=='orbit'||phone()||$('#net').hidden)return;orbitDraw($('#orbitc'),$('#net'),now,false)}
function orbitDraw(cv,cont,now,isL){const g=ogeo(cont);const dpr=Math.min(2,devicePixelRatio||1);
 if(cv.width!==Math.round(g.W*dpr)||cv.height!==Math.round(g.H*dpr)){cv.width=Math.round(g.W*dpr);cv.height=Math.round(g.H*dpr)}
 const c=cv.getContext('2d');c.setTransform(dpr,0,0,dpr,0,0);c.clearRect(0,0,g.W,g.H);const t=RM?0:(now-OT0)/1000;
 if(isL){LAUNCH.g=g;const v=$('#lvid');const vw=Math.round(1280*g.sc)+'px';if(v.style.width!==vw){v.style.width=vw;v.style.height=Math.round(720*g.sc)+'px';v.style.left=Math.round(g.ox)+'px';v.style.top=Math.round(g.oy)+'px'}}
 const ti=isL?null:$('#otitle');if(ti){ti.style.left=Math.round(g.cx)+'px';ti.style.top=Math.round(Math.max(6,g.cy-g.r-62))+'px';}
 if(VG.comet){const [mx,my,mr]=VG.comet;const x=g.ox+mx*g.sc,y=g.oy+my*g.sc,rr=mr*g.sc;const gm=c.createRadialGradient(x,y,0,x,y,rr);gm.addColorStop(0,'rgba(6,5,5,.92)');gm.addColorStop(.6,'rgba(6,5,5,.7)');gm.addColorStop(1,'rgba(6,5,5,0)');c.fillStyle=gm;c.beginPath();c.arc(x,y,rr,0,7);c.fill()}
 // hairline rings drawn in code, so the agents stay exactly on a ring even when the video drifts
 ['255,170,90','255,226,196','252,86,9'].forEach((rgb,k)=>{for(const fr of [false,true]){c.beginPath();let pen=false;for(let i=0;i<=240;i++){const p=opos(g,k,i/240*Math.PI*2);if(p.back||p.front!==fr){pen=false;continue}pen?c.lineTo(p.x,p.y):c.moveTo(p.x,p.y);pen=true}c.strokeStyle='rgba('+rgb+','+(fr?.7:.25)+')';c.lineWidth=fr?1.4:1.1;c.stroke()}})
 {c.lineWidth=1.4;c.strokeStyle='rgba(252,86,9,.22)';c.beginPath();c.arc(g.cx,g.cy,g.r,0,Math.PI*2);c.stroke();c.strokeStyle='rgba(252,86,9,.42)';c.beginPath();c.arc(g.cx,g.cy,g.r,Math.PI*.1,Math.PI*.9);c.stroke();
  const rf=ORIM.t0?(now-ORIM.t0)/800:2;if(rf<1){const al=.25+.35*Math.sin(Math.PI*rf);const rg=c.createRadialGradient(g.cx,g.cy,g.r-8*g.sc,g.cx,g.cy,g.r+26*g.sc);rg.addColorStop(0,'rgba(252,86,9,0)');rg.addColorStop(.3,'rgba(252,86,9,'+al+')');rg.addColorStop(1,'rgba(252,86,9,0)');c.fillStyle=rg;c.beginPath();c.arc(g.cx,g.cy,g.r+26*g.sc,0,7);c.fill()}}
 const LB=[];const pts=[];for(const o of OSAT){const th=o.th+o.sp*t;const p=opos(g,o.k,th);p.o=o;pts.push(p)}
 pts.sort((a,b)=>a.y-b.y);
 for(const p of pts){if(p.back)continue;const a=AG[p.o.id];const stuck=a.idle>=60&&a.st==='idle';const needs=['needs','draft'].includes(a.st)||NEEDS.some(n=>n.st==='open'&&n.a===p.o.id);
  const col=stuck?'#ff4d4d':needs?'#FC5609':{work:'#ffb15c',review:'#ffd36b',done:'#7fd3a4',idle:'#cbb8a6',queued:'#cbb8a6'}[a.st]||'#cbb8a6';
  const hov=OHOV===p.o.id;let amp=1;const ph=p.o.th*3;if(a.st==='work')amp=.75+.25*Math.sin(t*4+ph);if(a.st==='review')amp=.5+.5*(Math.sin(t*6+ph)>0?1:.3);
  for(let q=1;q<12;q++){const pq=opos(g,p.o.k,p.o.th+p.o.sp*t-q*.016);if(pq.back)continue;c.globalAlpha=.4*(1-q/12);c.fillStyle=col;c.beginPath();c.arc(pq.x,pq.y,2.6*(1-q/13),0,7);c.fill()}c.globalAlpha=1;
  const dep=(Math.sin(p.o.th+p.o.sp*t)+1)/2,ds=.7+.65*dep;amp*=.55+.45*dep;
  const R0=(stuck?26:18)*(hov?1.25:1)*ds;{const h2=c.createRadialGradient(p.x,p.y,0,p.x,p.y,R0*2.1);h2.addColorStop(0,'rgba(252,86,9,.22)');h2.addColorStop(1,'rgba(252,86,9,0)');c.globalAlpha=amp;c.fillStyle=h2;c.beginPath();c.arc(p.x,p.y,R0*2.1,0,7);c.fill()}const gr=c.createRadialGradient(p.x,p.y,0,p.x,p.y,R0);gr.addColorStop(0,col);gr.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=gr;c.beginPath();c.arc(p.x,p.y,R0,0,7);c.fill();c.globalAlpha=1;
  if(stuck){c.strokeStyle='rgba(255,77,77,.8)';c.lineWidth=1.5;c.beginPath();c.arc(p.x,p.y,11+3*Math.sin(t*5),0,7);c.stroke()}
  if(needs){c.strokeStyle='rgba(252,86,9,.9)';c.lineWidth=1.5;c.beginPath();c.arc(p.x,p.y,10,0,7);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.arc(p.x,p.y,(needs?6:4.2)*.55*ds,0,7);c.fill();
  const show=(needs||stuck||OTGT===p.o.id||hov)&&p.front;
  if(show){c.font='600 13px Manrope,Arial';const tx=a.name.replace('ORVUM ','')+(needs?' · needs you':stuck?' · stuck':'');const w=c.measureText(tx).width;let lx=p.x+12;if(lx+w+16>g.W-4)lx=p.x-12-w-14;let ly=p.y-24;for(let tries=0;tries<4&&LB.some(r=>lx<r[0]+r[2]&&lx+w+14>r[0]&&ly<r[1]+r[3]+2&&ly+20>r[1]-2);tries++)ly+=24;LB.push([lx,ly,w+14,20]);c.fillStyle='rgba(10,10,14,.8)';c.beginPath();c.roundRect?c.roundRect(lx,ly,w+14,20,10):c.rect(lx,ly,w+14,20);c.fill();c.fillStyle=stuck?'#ff9a86':'#f4f1ec';c.fillText(tx,lx+7,ly+14)}
  if(!isL){p.o.x=p.x;p.o.y=p.y;p.o.vis=true}}
 if(!isL)for(const p of pts)if(p.back)p.o.vis=false;
 for(let i=OP.length-1;i>=0;i--){const q=OP[i];const u=(now-q.t0)/1000;const tg=OSAT.find(o=>o.id===q.to);if(!tg||u>1.6){OP.splice(i,1);continue}
  const k=Math.min(1,u/1);const e=k*k*(3-2*k);const x0=g.cx,y0=g.cy-60*g.sc,x1=tg.x||x0,y1=tg.y||y0;const mx=(x0+x1)/2,my=Math.min(y0,y1)-80*g.sc;if(u>=1&&!q.fl){q.fl=1;const cc=VG.cities[Math.floor(Math.random()*VG.cities.length)];OFL.push({x:g.ox+cc[0]*g.sc,y:g.oy+cc[1]*g.sc,t0:now})}
  const x=(1-e)*(1-e)*x0+2*(1-e)*e*mx+e*e*x1,y=(1-e)*(1-e)*y0+2*(1-e)*e*my+e*e*y1;
  const gr=c.createRadialGradient(x,y,0,x,y,14);gr.addColorStop(0,'#fff');gr.addColorStop(.3,'#ffb27a');gr.addColorStop(1,'rgba(252,86,9,0)');c.fillStyle=gr;c.beginPath();c.arc(x,y,14,0,7);c.fill();
  if(u>1){const k2=(u-1)/.6;c.strokeStyle='rgba(255,178,122,'+(1-k2)+')';c.lineWidth=2;c.beginPath();c.arc(x1,y1,8+k2*22,0,7);c.stroke()}}
 for(let i=OFL.length-1;i>=0;i--){const f=OFL[i];const e=(now-f.t0)/1600;if(e>1){OFL.splice(i,1);continue}const R1=(14+26*e)*g.sc/ .75;const gr=c.createRadialGradient(f.x,f.y,0,f.x,f.y,R1);gr.addColorStop(0,'#fff6e8');gr.addColorStop(.25,'#ffd08a');gr.addColorStop(1,'rgba(252,86,9,0)');c.globalAlpha=1-e;c.fillStyle=gr;c.beginPath();c.arc(f.x,f.y,R1,0,7);c.fill();c.globalAlpha=1}
}
function setVM(m){if(m==='orbit'&&phone()){showLaunch();return}VM=m;$('#net').dataset.vm=m;setTimeout(placeWatch,0);$$('.vtog button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vm===m)));layout();ORB.redraw();try{localStorage.setItem('orbit-vm',m)}catch(e){}}
function videoState(){const v=$('#bgv');if(!v)return;if(RM||phone()){try{v.pause()}catch(e){}}else{const pr=v.play();pr&&pr.catch(()=>{})}}


/* ───────── Launch: planet first, tap to enter the command centre (Cards view) ───────── */
const LAUNCH={on:false,g:null,busy:false};
function showLaunch(){const L=$('#launch');LAUNCH.on=true;L.hidden=false;L.classList.remove('lgo');L.style.opacity='';$('#lstage').style.transform='';$('#lstage').style.clipPath='';document.body.classList.add('launching');
 paintLaunchStat();
 const v=$('#lvid');if(!RM){const pr=v.play();pr&&pr.catch(()=>{})}setTimeout(()=>$('#lenter').focus(),50)}
function paintLaunchStat(){const open=NEEDS.filter(n=>n.st==='open').length,st=$('#lstat');st.replaceChildren();
 const g=(k,v,l,key)=>{const d=el('span','lnum');d.append(heroNum(k,String(v),{key,aria:v+' '+l}),el('small','',l));return d};
 st.append(g('l0',TASKS.length+NEEDS.length,'tasks today',0),el('span','lsp'),g('l1',open,open===1?'needs you':'need you',1))}
function enterCentre(){if(!LAUNCH.on||LAUNCH.busy)return;LAUNCH.busy=true;const L=$('#launch'),S=$('#lstage');if(VM!=='cards')setVM('cards');showTab('net');
 document.body.classList.remove('launching');const done=()=>{L.hidden=true;LAUNCH.on=false;LAUNCH.busy=false;S.style.clipPath='';try{$('#lvid').pause()}catch(e){}layout();ORB.redraw()};
 if(RM){L.style.opacity='0';setTimeout(done,130);return}
 requestAnimationFrame(()=>{layout();const g=LAUNCH.g;let tx=innerWidth/2,ty=90,tr=30;const o=$('#n-arch canvas.orb');if(o){const r=o.getBoundingClientRect();if(r.width&&r.top>=0&&r.bottom<=innerHeight){tx=r.left+r.width/2;ty=r.top+r.height/2;tr=r.width*.35}}
  if(g){const sc=tr/g.r;S.style.clipPath='circle('+(g.r*1.1)+'px at '+g.cx+'px '+g.cy+'px)';S.style.transform='translate('+(tx-g.cx*sc)+'px,'+(ty-g.cy*sc)+'px) scale('+sc+')'}L.classList.add('lgo');setTimeout(()=>{L.style.opacity='0'},560);setTimeout(done,760)})}

/* ───────── wire up ───────── */
buildNet();buildKpi();buildNeeds();buildFeed();buildChips();buildBoard();buildTime();paintStrip();buildOrbit();requestAnimationFrame(orbitFrame);videoState();$$('.vtog button').forEach(b=>b.addEventListener('click',()=>setVM(b.dataset.vm)));$('#otitle').addEventListener('click',()=>openAgent('arch'));
{const cv=$('#orbitc');cv.addEventListener('pointermove',e=>{const r=cv.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;let best=null,bd=18;for(const o of OSAT){if(!o.vis)continue;const d=Math.hypot(o.x-x,o.y-y);if(d<bd){bd=d;best=o}}OHOV=best?best.id:null;cv.style.cursor=best?'pointer':'default';const tip=$('#otip');if(!best){tip.hidden=true;return}const a=AG[best.id];tip.replaceChildren(el('b','',a.name),el('small','',(a.task||a.line||a.role)+' · '+ST[a.st]));tip.hidden=false;tip.style.left=Math.min(r.width-270,x+14)+'px';tip.style.top=Math.max(4,y-50)+'px'});cv.addEventListener('pointerleave',()=>{OHOV=null;$('#otip').hidden=true});cv.addEventListener('click',()=>{if(OHOV)openAgent(OHOV)})}
try{const vm=localStorage.getItem('orbit-vm');if(vm==='cards'||vm==='orbit'&&!phone())setVM(vm)}catch(e){}
paintWatch();buildNeeds();paintStats();paintFlowMini();paintRing();$('#watchb').addEventListener('click',()=>openWatch('noticed'));$('#flowmini').addEventListener('click',openFlow);$('#acctbtn').addEventListener('click',openAccounts);$('#acctl').addEventListener('click',openAccounts);$('#flowl').addEventListener('click',openFlow);R.dataset.ap=AP.mode;
$$('.rtabs [role=tab]').forEach(b=>b.addEventListener('click',()=>railTab(b.dataset.rt)));
$('#briefbtn').addEventListener('click',()=>{actx();playBriefing()});
$('#sndbtn').addEventListener('click',()=>{actx();setSound(!SOUND)});$('#vcbtn').textContent=VOICE==='daniel'?'Male · Daniel':'Female · Lily';$('#vcbtn').addEventListener('click',()=>setVoice(VOICE==='daniel'?'lily':'daniel'));
$('#atlasx').addEventListener('click',()=>{atlasStop();$('#atlas').hidden=true});
$('#guestexit').addEventListener('click',()=>setRole(false));
$$('#apseg button').forEach(b=>b.addEventListener('click',()=>setAP(b.dataset.m)));
$('#apstrip').addEventListener('click',openAutopilot);
$('#toolsbtn').addEventListener('click',e=>{e.stopPropagation();const m=$('#toolsmenu');if(!m.hidden){closeMenus();return}closeMenus();m.hidden=false;const r=$('#toolsbtn').getBoundingClientRect();m.style.left=Math.max(8,Math.min(r.left,innerWidth-m.offsetWidth-8))+'px';m.style.top=(r.bottom+8)+'px';$('#toolsbtn').setAttribute('aria-expanded','true')});
const TOOLS={voice:()=>openSheet({k:'Atlas · voice',h:'Atlas voice',a:'arch',body:[['',voiceSeg()],['About','ElevenLabs via fal · original voices, no imitation of any character or actor. Sound is off by default; captions always show.']],foot:[['Close',closeSheet]]}),planet:showLaunch,better:()=>openWatch('better'),watch:()=>openWatch('noticed'),accounts:openAccounts,flow:openFlow,decisions:openDecisions,capture:()=>openCapture(),recipes:openRecipes,night:openNight,risk:openRisk,replay:startReplay,present:openPresent,rules:openRules,notify:openNotify,guest:openGuest,autopilot:openAutopilot};
$$('#toolsmenu [data-tool]').forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();closeMenus();TOOLS[b.dataset.tool]()}));
document.addEventListener('paste',e=>{const it=[...(e.clipboardData&&e.clipboardData.items||[])].find(i=>i.type.startsWith('image/'));if(it){const f=it.getAsFile();if(f){e.preventDefault();openCapture({src:URL.createObjectURL(f),scr:'other'})}}});
addEventListener('dragover',e=>{if([...(e.dataTransfer&&e.dataTransfer.items||[])].some(i=>i.type.startsWith('image/')))e.preventDefault()});
addEventListener('drop',e=>{const f=[...(e.dataTransfer&&e.dataTransfer.files||[])].find(f=>f.type.startsWith('image/'));if(f){e.preventDefault();openCapture({src:URL.createObjectURL(f),scr:'other'})}});
$$('.tabs [role=tab]').forEach(b=>b.addEventListener('click',()=>showTab(b.dataset.tab)));
$('#mockbtn').addEventListener('click',e=>{e.stopPropagation();togglePop()});
$('#popx').addEventListener('click',()=>{togglePop(false);$('#mockbtn').focus()});
$('#rmbtn').addEventListener('click',e=>{e.stopPropagation();setRM(!RM)});
$('#rmbtn').setAttribute('aria-pressed',String(RM));
$('#scrim').addEventListener('click',closeSheet);$('#shx').addEventListener('click',closeSheet);
$('#sendbtn').addEventListener('click',send);
$('#q').addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();send()}});
$('#q').addEventListener('input',()=>{const n=$('#note');if(n.classList.contains('ok')){n.classList.remove('ok');n.innerHTML='<svg viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3.5" y="7" width="9" height="6.5" rx="1.5"/><path d="M5.5 7V5a2.5 2.5 0 015 0v2"/></svg><span class="lng">Drafts wait for your approval</span><span class="sht">Drafts wait for approval</span>'}});
$('#exbtn').addEventListener('click',()=>{const q=$('#q');q.value='Shorten every column header in Logistics and show me before / after';$('#cmd').dataset.filled='1';q.focus();q.dispatchEvent(new Event('input'))});
$('#micbtn').addEventListener('click',()=>{if(V.on)stopVoice();else startVoice()});
$('#vstop').addEventListener('click',()=>{if(V.on)stopVoice();else endVoice(true)});
$('#pickbtn').addEventListener('click',e=>{e.stopPropagation();const m=$('#pickmenu');if(!m.hidden){closeMenus();return}closeMenus();buildPick();menuAt(m,$('#pickbtn'),true)});
$('#addbtn').addEventListener('click',e=>{e.stopPropagation();const m=$('#addmenu');if(!m.hidden){closeMenus();return}closeMenus();m.replaceChildren(el('div','mh','Add context'));
 const left=CTXOPTS.filter(x=>!ctxChips.includes(x));if(!left.length)m.appendChild(el('div','mh','All added'));
 for(const x of left){const b=el('button');b.setAttribute('role','menuitem');b.innerHTML=ICON.doc;b.append(x);b.addEventListener('click',()=>{ctxChips.push(x);buildChips();closeMenus()});m.appendChild(b)}
 menuAt(m,$('#addbtn'),true)});
document.addEventListener('click',e=>{if(!e.target.closest('.menu'))closeMenus();if(peekPinned&&!e.target.closest('.thumb'))unpeek();if(!e.target.closest('#pop')&&!e.target.closest('#mockbtn')&&!$('#pop').hidden)togglePop(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape'){for(const o of ['cmp','cap','pres'])if(!$('#'+o).hidden){closeOvl(o);return}if(peekPinned)unpeek();if($('#cmd').classList.contains('replay'))stopReplay();if(V.on||$('#cmd').classList.contains('voiced'))endVoice(true);closeMenus();if(!$('#pop').hidden)togglePop(false);if($('#sheet').classList.contains('on'))closeSheet()}});
mq.addEventListener&&mq.addEventListener('change',e=>setRM(e.matches));
let rt;addEventListener('resize',()=>{clearTimeout(rt);rt=setTimeout(()=>{layout();buildNeeds()},80)});
const h0=location.hash.slice(1);
{$('#llogo').innerHTML=$('#top .logo').innerHTML;$('#lenter').addEventListener('click',enterCentre);$('#lcanvas').addEventListener('click',e=>{const g=LAUNCH.g;if(!g){enterCentre();return}const r=$('#lcanvas').getBoundingClientRect();const d=Math.hypot(e.clientX-r.left-g.cx,e.clientY-r.top-g.cy);if(d<g.r*1.25)enterCentre()});
 document.addEventListener('keydown',e=>{if(LAUNCH.on&&(e.key==='Enter'||e.key===' ')){e.preventDefault();enterCentre()}},true);
 if(['net','board','time','studio'].includes(h0)){$('#launch').hidden=true}else showLaunch()}addEventListener('hashchange',()=>{const k=location.hash.slice(1);if(['net','board','time','studio'].includes(k)&&$('#tab-'+k).getAttribute('aria-selected')!=='true')showTab(k)});
const start=()=>{layout();if(['board','time','studio'].includes(h0))showTab(h0)};
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(start);else start();
layout();
window.CR={launchFrame:f=>{const L=$('#launch'),S=$('#lstage');S.style.transition='none';layout();const g=LAUNCH.g;const o=$('#n-arch canvas.orb').getBoundingClientRect();const tr=o.width*.35/g.r;const sc=1+(tr-1)*f;const tx=(o.left+o.width/2-g.cx*tr)*f,ty=(o.top+o.height/2-g.cy*tr)*f;S.style.clipPath='circle('+(g.r*1.1)+'px at '+g.cx+'px '+g.cy+'px)';S.style.transform='translate('+tx+'px,'+ty+'px) scale('+sc+')';L.classList.add('lgo');document.body.classList.remove('launching')},send,showTab,setTarget,playBriefing,openCapture,openPresent,startReplay,openAutopilot,railTab,state:()=>({NEEDS,TASKS,FEED,route,COMMENTS}),gl:ORB.gl};
})();
