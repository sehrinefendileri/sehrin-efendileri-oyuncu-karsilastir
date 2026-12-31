import {notify} from './ui.js';
export function comparisonUrl(n1,n2){
  const url=new URL(location.pathname,location.origin);
  url.searchParams.set('p1',n1);
  url.searchParams.set('p2',n2);
  return url.href;
}
export async function copy(text){
  try{await navigator.clipboard.writeText(text);notify('Panoya kopyalandı.')}
  catch{window.prompt('Metni seçip kopyala',text)}
}
