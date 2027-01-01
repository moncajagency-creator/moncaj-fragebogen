const PL=[['TikTok','#ff5c8a'],['Instagram','#d9a2ff'],['YouTube','#ff7a5c']];
const WERTE=[['fo','Follower'],['a','Aufrufe (7 Tage)'],['l','Likes'],['k','Kommentare'],['g','Geteilt'],['s','Gespeichert'],['b','Neue Beiträge']];
const KATS=['Was gut lief','Was wir als Nächstes testen','Resonanz aus den Kommentaren','Ziel'];
const TAGE=['So','Mo','Di','Mi','Do','Fr','Sa'];
const $=s=>document.querySelector(s),esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const zahl=n=>n==null||n===''?'–':Number(n).toLocaleString('de-DE');
const dstr=d=>d?d.split('-').reverse().join('.'):'';
const wtag=d=>d?TAGE[new Date(d+'T12:00').getDay()]:'';
const iso=d=>new Date(d.getTime()-d.getTimezoneOffset()*6e4).toISOString().slice(0,10);
const heute=()=>iso(new Date());
function mondayOf(off){const d=new Date();d.setHours(12,0,0,0);d.setDate(d.getDate()-((d.getDay()+6)%7)+off*7);return d}
function wochenTage(off){const m=mondayOf(off);return [...Array(7)].map((_,i)=>{const x=new Date(m);x.setDate(m.getDate()+i);return iso(x)})}
function kw(off){const d=mondayOf(off);d.setDate(d.getDate()+3);const j=new Date(d.getFullYear(),0,4);return 1+Math.round(((d-j)/864e5-3+((j.getDay()+6)%7))/7)}
// Veränderung gegenüber dem vorigen Stand: Prozent, bei kleinem oder fehlendem Vorwert nur die absolute Zahl
function delta(cur,prev){if(cur==null||prev==null||cur===''||prev==='')return '';cur=+cur;prev=+prev;const d=cur-prev;if(d===0)return '<small>± 0 %</small>';const c=d>0?'plus':'minus',p=d>0?'▲':'▼';
if(prev<10)return `<small class="${c}">${p} ${d>0?'+':''}${zahl(d)}</small>`;const pr=Math.abs(d/prev*100);return `<small class="${c}">${p} ${pr.toLocaleString('de-DE',{maximumFractionDigits:pr<10?1:0})} %</small>`}
const sumI=r=>['l','k','g','s'].reduce((a,k)=>a+(+r[k]||0),0);
const rate=r=>r&&+r.a>0&&['l','k','g','s'].some(k=>r[k]!=null&&r[k]!=='')?sumI(r)/+r.a*100:null;
const prozent=v=>v==null?'–':v.toLocaleString('de-DE',{maximumFractionDigits:1})+' %';
function auswertung(rows){const st=Object.values(rows).filter(r=>r.art==='stand'&&r.d&&r.p);const pro={};
for(const[p]of PL){const a=st.filter(r=>r.p===p).sort((x,y)=>x.d<y.d?1:-1);pro[p]={jetzt:a[0]||null,vorher:a[1]||null,alle:a}}
const daten=[...new Set(st.map(r=>r.d))].sort();
const bis=(p,d)=>pro[p].alle.find(r=>r.d<=d);
const verlauf=daten.map(d=>({d,fo:PL.reduce((s,[p])=>s+(+(bis(p,d)||{}).fo||0),0)}));
const mit=PL.map(([p])=>p).filter(p=>pro[p].vorher);
const sum=(w,k,nur)=>{const x=(nur||PL.map(([p])=>p)).map(p=>pro[p][w]).filter(Boolean);return x.length?x.reduce((s,r)=>s+(+r[k]||0),0):null};
const mach=(w,nur)=>{const o={};for(const[k]of WERTE)o[k]=sum(w,k,nur);o.rate=o.a>0?['l','k','g','s'].reduce((s,k)=>s+(sum(w,k,nur)||0),0)/o.a*100:null;return o};
// Veränderung der Summen nur über Plattformen, die einen Vorwert haben, damit eine neue Plattform kein Scheinwachstum erzeugt
const gesamt={jetzt:mach('jetzt'),vj:mit.length?mach('jetzt',mit):null,vorher:mit.length?mach('vorher',mit):null};
return {pro,verlauf,gesamt,letzt:daten[daten.length-1]||null,leer:!st.length}}
function rateDelta(c,p){if(c==null||p==null)return '';const d=c-p;if(Math.abs(d)<.05)return '<small>± 0 Punkte</small>';return `<small class="${d>0?'plus':'minus'}">${d>0?'▲':'▼'} ${Math.abs(d).toLocaleString('de-DE',{maximumFractionDigits:1})} Punkte</small>`}
function kurve(v){if(v.length<2)return '<p class="stand">Der Verlauf erscheint ab dem zweiten Wochenstand.</p>';const W=600,H=180,P=28,mx=Math.max(...v.map(x=>x.fo)),mn=Math.min(...v.map(x=>x.fo)),sp=mx-mn||1;
const pt=v.map((x,i)=>[P+i*(W-2*P)/(v.length-1),H-P-(x.fo-mn)/sp*(H-2*P)]);const l=pt.map(p=>p.map(n=>n.toFixed(1)).join(',')).join(' ');
return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Follower-Verlauf"><defs><linearGradient id="gv" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6246D8" stop-opacity=".45"/><stop offset="1" stop-color="#6246D8" stop-opacity="0"/></linearGradient></defs><polygon points="${P},${H-P} ${l} ${W-P},${H-P}" fill="url(#gv)"/><polyline points="${l}" fill="none" stroke="#B8A8FF" stroke-width="2.5" stroke-linejoin="round"/>${pt.map((p,i)=>`<circle cx="${p[0]}" cy="${p[1]}" r="3.5" fill="#fff"><title>${dstr(v[i].d)}: ${zahl(v[i].fo)}</title></circle>`).join('')}<text class="ach" x="${P}" y="${H-6}">${dstr(v[0].d)}</text><text class="ach" x="${W-P}" y="${H-6}" text-anchor="end">${dstr(v[v.length-1].d)}</text><text class="ach" x="${P}" y="14">${zahl(mx)}</text></svg>`}
function quelleTxt(r){return r?`Stand ${dstr(r.d)} · ${r.qu==='auto'?'automatisch abgerufen':'von MONCAJ eingetragen'}`:''}
function dashboard(rows,name){const A=auswertung(rows),K=Object.values(rows).filter(r=>r.art==='konto');
const konten=PL.map(([p,c])=>{const k=K.find(x=>x.p===p);return `<div class="pk"><div class="kopf"><i class="punkt" style="background:${c}"></i><b>${p}</b><span>${esc(k?.st||'noch nicht eingerichtet')}</span></div>${k?.h?`<p class="stand">${esc(k.h)}</p>`:''}</div>`}).join('');
let h=`<p class="hallo">Hallo <b>${esc(name)}</b></p><p class="stand">${A.letzt?'Letztes Update: '+dstr(A.letzt)+' · Update jeden Sonntag':'Update jeden Sonntag, sobald deine Videos online sind'}</p>`;
if(A.leer)return h+`<div class="hero"><b>Deine Zahlen starten bald</b><p>Sobald die ersten Videos online sind, siehst du hier jede Woche, wie deine Accounts wachsen: Follower, Aufrufe, Likes, Kommentare und was bei deinem Publikum ankommt.</p></div><h2>Deine Accounts</h2><div class="platt">${konten}</div>`;
const g=A.gesamt,v=g.vorher||{},j2=g.vj||{};
h+=`<h2>Diese Woche</h2><div class="kpi"><div><b>${zahl(g.jetzt.fo)}</b><span>Follower gesamt</span>${delta(j2.fo,v.fo)}</div><div><b>${zahl(g.jetzt.a)}</b><span>Aufrufe (7 Tage)</span>${delta(j2.a,v.a)}</div><div><b>${prozent(g.jetzt.rate)}</b><span>Interaktionsrate</span>${rateDelta(j2.rate,v.rate)}</div><div><b>${zahl(g.jetzt.b)}</b><span>Neue Beiträge</span>${delta(j2.b,v.b)}</div></div>`;
h+=`<h2>Follower-Verlauf</h2><div class="panel chart">${kurve(A.verlauf)}</div><h2>Nach Plattform</h2><div class="platt">`;
for(const[p,c]of PL){const{jetzt:j,vorher:w}=A.pro[p];const k=K.find(x=>x.p===p);if(!j){h+=`<div class="pk"><div class="kopf"><i class="punkt" style="background:${c}"></i><b>${p}</b><span>${esc(k?.st||'noch keine Zahlen')}</span></div></div>`;continue}
const x=w||{};h+=`<div class="pk"><div class="kopf"><i class="punkt" style="background:${c}"></i><b>${p}</b><span>${esc(k?.h||'')}</span></div><div class="werte">${WERTE.filter(([kk])=>j[kk]!=null&&j[kk]!=='').map(([kk,l])=>`<div><b>${zahl(j[kk])}</b><span>${l}</span>${delta(j[kk],x[kk])}</div>`).join('')}${rate(j)!=null?`<div><b>${prozent(rate(j))}</b><span>Interaktionsrate</span>${rateDelta(rate(j),rate(w))}</div>`:''}</div><p class="quelle" style="margin-top:10px">${quelleTxt(j)}${w?' · verglichen mit '+dstr(w.d):''}</p></div>`}
return h+'</div><p class="stand" style="margin-top:14px">▲ grün = Anstieg, ▼ rot = Rückgang gegenüber dem vorigen Wochenstand. Bei sehr kleinen Vorwerten zeigen wir die Veränderung als Zahl statt in Prozent. Interaktionsrate = Likes, Kommentare, Geteilt und Gespeichert geteilt durch Aufrufe.</p>'}
function beitraege(rows){const b=Object.values(rows).filter(r=>r.art==='beitrag').sort((x,y)=>(+y.a||0)-(+x.a||0));
if(!b.length)return '<div class="hero"><b>Noch keine Beiträge</b><p>Hier erscheinen deine Videos mit Aufrufen und Reaktionen, sortiert nach dem, was am besten lief.</p></div>';
return '<h2>Deine Beiträge</h2>'+b.map((r,i)=>`<div class="panel"><div class="row1"><span class="d">${i<3?'Top '+(i+1)+' · ':''}${esc(r.p||'')}</span><span>${dstr(r.d)}</span></div><div class="titel">${esc(r.ti||'(ohne Titel)')}</div><div class="chips"><span class="chip">${zahl(r.a)} Aufrufe</span>${r.l!=null?`<span class="chip">${zahl(r.l)} Likes</span>`:''}${r.k!=null?`<span class="chip">${zahl(r.k)} Kommentare</span>`:''}${r.g!=null?`<span class="chip">${zahl(r.g)} Geteilt</span>`:''}${r.s!=null?`<span class="chip">${zahl(r.s)} Gespeichert</span>`:''}${rate(r)!=null?`<span class="chip">${prozent(rate(r))} Interaktion</span>`:''}</div>${r.n?`<p>${esc(r.n)}</p>`:''}${r.lk?`<p><a href="${esc(r.lk)}" target="_blank" rel="noopener" style="color:var(--l)">Beitrag ansehen</a></p>`:''}</div>`).join('')}
function resonanz(rows){const n=Object.values(rows).filter(r=>r.art==='notiz').sort((x,y)=>(x.d||'')<(y.d||'')?1:-1);
if(!n.length)return '<div class="hero"><b>Noch kein Feedback</b><p>Jeden Sonntag schreiben wir dir hier, was gut lief, was dein Publikum sagt und was wir als Nächstes testen.</p></div>';
return KATS.map(k=>{const a=n.filter(r=>(r.kat||KATS[0])===k);return a.length?`<h2>${k}</h2>`+a.map(r=>`<div class="panel notiz"><div class="row1"><span>${dstr(r.d)}</span></div>${r.ti?`<div class="titel">${esc(r.ti)}</div>`:''}<p>${esc(r.n)}</p></div>`).join(''):''}).join('')}
const zeitTxt=r=>r.ganz?'ganztägig':`${esc(r.v||'')}${r.bis?' bis '+esc(r.bis):''}`;
function freiZeiten(bl){const S=8*60,E=22*60,m=t=>{const[a,b]=(t||'0:0').split(':');return +a*60+ +b};if(bl.some(r=>r.ganz))return[];
const iv=bl.map(r=>[m(r.v),r.bis?m(r.bis):m(r.v)+60]).sort((a,b)=>a[0]-b[0]);const f=[];let c=S;for(const[a,b]of iv){if(a>c&&a-c>=30)f.push([c,Math.min(a,E)]);c=Math.max(c,b)}if(E-c>=30)f.push([c,E]);
const t=n=>String(Math.floor(n/60)).padStart(2,'0')+':'+String(n%60).padStart(2,'0');return f.filter(([a,b])=>b>a).map(([a,b])=>t(a)+' bis '+t(b))}
function toast(t){const x=$('#toast');x.textContent=t;x.hidden=false;clearTimeout(x._t);x._t=setTimeout(()=>x.hidden=true,1800)}
/* Auge zum Ein- und Ausblenden in allen Passwortfeldern */
;(function(){const A='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',Z='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M3 3l18 18M10.6 5.1A10.4 10.4 0 0 1 12 5c6.5 0 10 7 10 7a17 17 0 0 1-3.2 4.1M6.6 6.6A17.4 17.4 0 0 0 2 12s3.5 7 10 7a9.7 9.7 0 0 0 5.4-1.6M9.9 9.9a3 3 0 0 0 4.2 4.2"/></svg>';
document.querySelectorAll('input[type=password]').forEach(i=>{if(i.dataset.auge)return;i.dataset.auge=1;const w=document.createElement('span');w.className='auge-feld';i.parentNode.insertBefore(w,i);w.appendChild(i);const b=document.createElement('button');b.type='button';b.className='auge';b.setAttribute('aria-label','Passwort anzeigen');b.innerHTML=A;b.onclick=e=>{e.preventDefault();const z=i.type==='password';i.type=z?'text':'password';b.innerHTML=z?Z:A;b.setAttribute('aria-label',z?'Passwort verbergen':'Passwort anzeigen');i.focus()};w.appendChild(b)})})();
