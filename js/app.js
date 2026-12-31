import {DataService} from './database.js';
import {AnalysisService} from './comparison.js';
import {CONFIG} from './config.js';
import {$,draw,notify} from './ui.js';
import {copy,comparisonUrl} from './share.js';
import {downloadImage} from './export.js';

const fields=[$('p1-input'),$('p2-input')];
const names=()=>fields.map(field=>field.value.trim());
const setNames=pair=>fields.forEach((field,i)=>field.value=pair[i]);
let current=null,tab='recent',busy=false;
const lists={recent:[],favorites:[]};
const storageKey=k=>'se.duel.'+k;
const same=(a,b)=>a.every((name,i)=>name===b[i]);
const currentPair=()=>[current.p1.nick,current.p2.nick];
const isFavorite=pair=>lists.favorites.some(item=>same(item,pair));
for(const k of Object.keys(lists)){
  try{
    const data=JSON.parse(localStorage.getItem(storageKey(k)));
    if(Array.isArray(data))lists[k]=data.filter(p=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='string'&&n.trim()));
  }catch{}
  $(k).onclick=()=>{tab=k;renderList()};
}
function save(k){
  try{localStorage.setItem(storageKey(k),JSON.stringify(lists[k]))}
  catch{notify('Kayıtlar yalnızca bu sekmede saklanacak.')}
  renderList();
}
function renderList(){
  for(const k of Object.keys(lists))$(k).setAttribute('aria-pressed',tab===k);
  const list=$('list');
  list.replaceChildren();
  if(!lists[tab].length)list.textContent=tab==='recent'?'Son eşleşmelerin bu cihazda saklanır.':'Sonuç ekranından favori eşleşmelerini ekleyebilirsin.';
  for(const pair of lists[tab]){
    const button=document.createElement('button');
    button.className='pair';
    for(const name of [pair[0],null,pair[1]]){
      const el=document.createElement(name===null?'em':'span');
      el.textContent=name??'VS';
      button.append(el);
    }
    button.onclick=()=>{if(!busy){setNames(pair);start()}};
    list.append(button);
  }
  if(tab==='recent'&&lists.recent.length){
    const clear=document.createElement('button');
    clear.textContent='Geçmişi temizle';
    clear.className='clear';
    clear.onclick=()=>{lists.recent=[];save('recent')};
    list.append(clear);
  }
}
function favoriteLabel(){
  const active=isFavorite(currentPair());
  $('favorite').setAttribute('aria-pressed',active);
  $('favorite').querySelector('span').textContent=active?'Favorilerden çıkar':'Favorilere ekle';
}
function reset(expand=false){
  current=null;
  $('error-message').textContent='';
  $('result').hidden=true;
  if(expand)document.body.classList.remove('ready');
  if(location.search)history.replaceState(null,'',location.pathname);
}
function show(data){
  current=data;
  draw(data);
  const pair=currentPair();
  setNames(pair);
  history.replaceState(null,'',comparisonUrl(...pair));
  lists.recent=[pair,...lists.recent.filter(p=>!same(p,pair))].slice(0,8);
  save('recent');
  favoriteLabel();
}
async function start(){
  if(busy)return;
  const [a,b]=names();
  reset();
  const error=$('error-message');
  if(!a||!b){error.textContent='İki oyuncunun da nickini gir.';return}
  const duplicate='Karşılaştırmak için iki farklı oyuncu seç.';
  if(a===b){error.textContent=duplicate;return}
  busy=true;
  const controls=[...$('search-form').elements];
  controls.forEach(control=>control.disabled=true);
  $('search-btn').textContent='Aranıyor…';
  if($('search-form').getBoundingClientRect().top<0)window.scrollTo(0,0);
  try{
    const {p1,p2}=await DataService.fetchPlayers(a,b);
    if(String(p1.nick).trim()===String(p2.nick).trim())throw new Error(duplicate);
    for(const player of [p1,p2]){
      if(!player.nick||['total_kills','total_deaths','total_damage','hs_percent'].some(k=>player[k]==null||String(player[k]).trim()===''||!Number.isFinite(Number(player[k]))))
        throw new Error('Eksik veya geçersiz istatistik nedeniyle skor hesaplanamadı.');
    }
    show(AnalysisService.calculate(p1,p2));
  }catch(e){error.textContent=e.message||'Karşılaştırma yapılamadı.'}
  finally{
    controls.forEach(control=>control.disabled=false);
    busy=false;
    $('search-btn').textContent='Karşılaştır';
  }
}
$('search-form').onsubmit=e=>{e.preventDefault();start()};
$('swap').onclick=()=>{
  setNames(names().reverse());
  if(current)start();
};
$('clear').onclick=()=>{reset(true);setNames(['','']);fields[0].focus()};
fields.forEach(field=>field.oninput=()=>{
  $('error-message').textContent='';
  if(current&&!same(currentPair(),names()))reset();
});
$('favorite').onclick=()=>{
  const pair=currentPair();
  lists.favorites=isFavorite(pair)?lists.favorites.filter(p=>!same(p,pair)):[pair,...lists.favorites];
  save('favorites');favoriteLabel();
};
$('ip').onclick=()=>copy(CONFIG.SERVER_ADDRESS);
$('copy').onclick=()=>copy(comparisonUrl(...currentPair()));
$('share').hidden=!navigator.share;
$('share').onclick=async()=>{
  try{await navigator.share({title:document.title,url:comparisonUrl(...currentPair())})}
  catch(e){if(e.name!=='AbortError')notify('Paylaşılamadı. Bağlantıyı kopyalayabilirsin.')}
};
$('download').onclick=async()=>{
  const button=$('download');
  button.disabled=true;
  button.querySelector('span').textContent='Hazırlanıyor…';
  try{await downloadImage(current)}
  catch{notify('PNG oluşturulamadı. Tekrar dene.')}
  finally{button.disabled=false;button.querySelector('span').textContent='Sonucu indir'}
};
renderList();
const params=new URLSearchParams(location.search);
setNames(['p1','p2'].map(k=>params.get(k)||''));
if(names().every(Boolean))start();
