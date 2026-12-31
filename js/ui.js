import {CONFIG as C} from './config.js';
import {getDisplayValues,getOutcome} from './comparison.js';
import {Utils} from './utils.js';
export const $=id=>document.getElementById(id);
export const paths={
 trophy:'M7 3h10v6a5 5 0 0 1-10 0z M7 5H3v2q0 5 5 5 M17 5h4v2q0 5-5 5 M12 14v4 M9 18h6l2 3H7z',
 copy:'M9 9h12v12H9z M15 6V3H3v12h3',
 swap:'M3 7h17l-4-4M21 17H4l4 4',
 clear:'M6 6l12 12M6 18L18 6',
 save:'M12 3v12m-5-5 5 5 5-5M3 15v6h18v-6',
 share:'M12 15V2m-5 5 5-5 5 5M5 10H3v11h18V10h-2',
 star:'M12 2l3 6 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
 clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M12 6v6l4 2',
 guide:'M12 2l9 4v6q0 6-9 10-9-4-9-10V6zM8 12l4-3 4 3',
 down:'M6 9l6 6 6-6',
 kd:'M3 20h18M6 16v-4m6 4V4m6 12V8',
 kills:'M4 4l5 1 12 12-4 4L5 9z M14 21l7-7 M4 20l5-5 M3 16l5 5 M15 8l4-4 2-1-1 4-3 3',
 deaths:'M7 16a8 8 0 1 1 10 0v5H7z M8 11h1m6 0h1 M10 18v3m4-3v3',
 hs:'M20 12a8 8 0 1 1-16 0 8 8 0 1 1 16 0M12 1v6m0 10v6M1 12h6m10 0h6M12 12h.1',
 dmg:'M14 2 4 14h7l-1 8 10-13h-7z'
};
const icon=k=>`<svg aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
document.querySelectorAll('[data-icon]').forEach(el=>el.outerHTML=icon(el.dataset.icon));
$('address').textContent=C.SERVER_ADDRESS;
$('rules').innerHTML=C.STAT_KEYS.map(k=>`<div class="rule"><strong>${C.NAMES[k]}</strong><span>${C.INVERSE[k]?'Daha düşük':'Daha yüksek'} değer</span><b>${C.BADGES[k]}</b></div>`).join('');
export function draw(data){
  const {winnerKey,winnerNick,score,summary}=getOutcome(data);
  $('result').hidden=false;
  document.body.classList.add('ready');
  $('score').textContent=score;
  const result=$('outcome');
  result.classList.toggle('tie',!winnerKey);
  const title=document.createElement('b');
  title.textContent=winnerKey?'Kazanan · '+winnerNick:'Berabere';
  if(winnerKey)title.insertAdjacentHTML('afterbegin',icon('trophy'));
  const description=document.createElement('span');
  description.textContent=summary;
  result.replaceChildren(title,description);
  for(const key of ['p1','p2']){
    $(key).classList.toggle('win',winnerKey===key);
    Utils.renderNick($(key+'-nick'),data[key].nick);
    $(key+'-badges').innerHTML=data.cats[key].map(k=>`<span>${icon(k)}${C.BADGES[k]}</span>`).join('');
  }
  $('stats').innerHTML=C.STAT_KEYS.map(k=>{
    const values=getDisplayValues(data,k);
    const value=key=>`<strong class="${data.res[k]===key?'win':''}">${values[key].replace('.', k==='kd'||k==='hs'?',':'.')}</strong>`;
    return `<div class="row">${value('p1')}<span>${icon(k)}${C.NAMES[k]}</span>${value('p2')}</div>`;
  }).join('');
}
let timer;
export function notify(msg){
  $('toast').textContent=msg;
  clearTimeout(timer);
  timer=setTimeout(()=>$('toast').textContent='',3000);
}
