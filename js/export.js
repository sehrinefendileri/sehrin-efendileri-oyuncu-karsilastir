import {CONFIG as C} from './config.js';
import {getOutcome,getDisplayValues} from './comparison.js';
import {Utils} from './utils.js';
import {paths} from './ui.js';

export async function downloadImage(data){

  const bg=new Image();
  bg.src=C.BACKGROUND_URL;
  await bg.decode();

  const canvas=document.createElement('canvas');
  const {winnerKey,score}=getOutcome(data);
  const keys=['p1','p2'];

  const rows=Math.max(...keys.map(k=>data.cats[k].length));
  const footer=985+rows*62;

  canvas.width=2400;
  canvas.height=(footer+100)*2;

  const ctx=canvas.getContext('2d');
  ctx.scale(2,2);

  const white='#f6f6fb';
  const muted='#bbc1d2';
  const green='#78efbb';
  const red='#ff6578';

  /* KUTU OLUŞTURMA */

  function box(x,y,w,h,fill,r=0){
    ctx.fillStyle=fill;
    ctx.beginPath();
    ctx.roundRect(x,y,w,h,r);
    ctx.fill();
  }

  /* METİN OLUŞTURMA */

  function label(value,x,y,size,color=white,width=1100,weight=700){
    ctx.textAlign='center';
    ctx.fillStyle=color;
    ctx.font=weight+' '+size+'px "Segoe UI", Arial, sans-serif';
    ctx.fillText(value,x,y,width);
  }

  /* SİMGE OLUŞTURMA */

  function symbol(key,x,y,size,color){
    ctx.save();
    ctx.translate(x-size/2,y-size/2);
    ctx.scale(size/24,size/24);
    ctx.strokeStyle=color;
    ctx.lineWidth=1.9;
    ctx.lineCap=ctx.lineJoin='round';
    ctx.stroke(new Path2D(paths[key]));
    ctx.restore();
  }


  /* ==========================================
     GENEL ARKA PLAN
  ========================================== */

  box(0,0,1200,footer+100,'#131620');

  ctx.drawImage(
    bg,
    0,305,bg.width,400,
    0,0,1200,375
  );

  const fade=ctx.createLinearGradient(0,0,0,375);

  fade.addColorStop(0,'#0c101bc4');
  fade.addColorStop(1,'#131620');

  box(0,0,1200,375,fade);


  /* ==========================================
     BAŞLIK ARKA PLAN KARARTMASI
  ========================================== */

  const titleFade=ctx.createLinearGradient(0,0,0,165);

  titleFade.addColorStop(0,'rgba(0,0,0,0.52)');
  titleFade.addColorStop(0.50,'rgba(0,0,0,0.38)');
  titleFade.addColorStop(1,'rgba(0,0,0,0)');

  box(0,0,1200,165,titleFade);


  /* ÜST DEKORATİF ÇİZGİ */

  box(0,0,1200,9,red);


  /* ==========================================
     SUNUCU ADI VE KARŞILAŞTIRMA BAŞLIĞI
  ========================================== */

  ctx.save();

  ctx.shadowColor='rgba(0,0,0,0.75)';
  ctx.shadowBlur=8;
  ctx.shadowOffsetX=0;
  ctx.shadowOffsetY=2;

  label(
    C.SERVER_NAME,
    600,
    68,
    32,
    '#ffffff',
    1100,
    800
  );

  label(
    'OYUNCU KARŞILAŞTIRMA',
    600,
    103,
    22,
    '#e2e5ed',
    1100,
    700
  );

  ctx.restore();


  /* ==========================================
     OYUNCU İSİMLERİ
  ========================================== */

  const sides=[257,943];

  keys.forEach((key,i)=>{

    const color=key===winnerKey?green:white;

    const {clan,name}=Utils.splitNick(data[key].nick);

    /* KLAN ETİKETİ */

    if(clan){
      label(
        clan,
        sides[i],
        179,
        25,
        color,
        400
      );
    }

    /* OYUNCU NİCKİ */

    label(
      name||data[key].nick,
      sides[i],
      249,
      46,
      color,
      420
    );

  });


  /* ==========================================
     KARŞILAŞTIRMA SKORU
  ========================================== */

  label('SKOR',600,179,22,muted);

  label(
    score,
    600,
    260,
    78,
    white,
    225
  );


  /* ==========================================
     KAZANAN OYUNCU
  ========================================== */

  box(
    48,
    311,
    1104,
    78,
    winnerKey?'#14352d':'#252939',
    18
  );

  label(
    winnerKey
      ? 'Kazanan  ·  '+data[winnerKey].nick
      : 'Berabere',
    600,
    361,
    33,
    winnerKey?green:white,
    1030
  );


  /* ==========================================
     KARŞILAŞTIRMA İSTATİSTİKLERİ
  ========================================== */

  C.STAT_KEYS.forEach((stat,i)=>{

    const y=412+108*i;

    const values=getDisplayValues(data,stat);

    box(
      48,
      y,
      1104,
      96,
      '#1e222f',
      14
    );

    symbol(
      stat,
      600,
      y+28,
      28,
      red
    );

    label(
      C.NAMES[stat],
      600,
      y+73,
      26,
      muted,
      260
    );

    keys.forEach((key,j)=>{

      const won=data.res[stat]===key;

      if(won){
        box(
          sides[j]-183,
          y+12,
          366,
          72,
          '#17332e',
          12
        );
      }

      label(
        values[key].replace(
          '.',
          stat==='kd'||stat==='hs'?',':'.'
        ),
        sides[j],
        y+61,
        40,
        won?green:white,
        344
      );

    });

  });


  /* ==========================================
     BAŞARI ROZETLERİ
  ========================================== */

  keys.forEach((key,i)=>{

    data.cats[key].forEach((stat,j)=>{

      const y=969+j*62;

      box(
        sides[i]-205,
        y,
        410,
        50,
        '#391e2d',
        12
      );

      symbol(
        stat,
        sides[i]-173,
        y+25,
        24,
        red
      );

      label(
        C.BADGES[stat],
        sides[i]+16,
        y+33,
        21,
        '#ffd3df',
        336
      );

    });

  });


  /* ==========================================
     ALT BİLGİ VE SUNUCU IP ADRESİ
  ========================================== */

  box(
    48,
    footer,
    1104,
    2,
    '#343848'
  );

  label(
    'COUNTER-STRIKE 1.6     /     '+C.SERVER_ADDRESS,
    600,
    footer+60,
    25,
    muted
  );


  /* ==========================================
     PNG OLARAK İNDİRME
  ========================================== */

  const a=document.createElement('a');

  a.download=keys
    .map(k=>Utils.safeFilename(data[k].nick))
    .join('_vs_')+'.png';

  const blob=await new Promise(resolve=>
    canvas.toBlob(resolve,'image/png')
  );

  if(!blob)throw new Error('PNG');

  a.href=URL.createObjectURL(blob);

  a.click();

  setTimeout(()=>URL.revokeObjectURL(a.href),30000);

}