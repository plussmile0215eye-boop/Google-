const fs=require('fs');const {chromium}=require('playwright');
const OUT=process.argv[2];
const ume=(c,s,x)=>`<svg class="ume" style="${x};width:${s}em;height:${s}em" viewBox="-50 -50 100 100">${[0,72,144,216,288].map(a=>`<circle cx="${28*Math.sin(a*Math.PI/180)}" cy="${-28*Math.cos(a*Math.PI/180)}" r="24" fill="${c}"/>`).join('')}<circle r="12" fill="#e2c27a"/>${[0,72,144,216,288].map(a=>`<circle cx="${17*Math.sin((a+36)*Math.PI/180)}" cy="${-17*Math.cos((a+36)*Math.PI/180)}" r="3" fill="#b8913f"/>`).join('')}</svg>`;
const deco=`<div class="frame"></div><div class="frame2"></div>
${ume('#b8232f',4.2,'left:2.2em;top:2.2em')}${ume('#f2c9cc',2.6,'left:2em;top:6.6em')}
${ume('#b8232f',4.2,'right:2.2em;bottom:2.2em')}${ume('#f2c9cc',2.6,'right:2em;bottom:6.8em')}`;
const P={
 A:{name:'5回チケット',price:'30,000',otoku:'8,500円',rows:[['回数','全5回'],['1回あたり','6,000円'],['有効期限','6ヶ月']],hbl:false,catch:'はじめての方にも<br>気軽に使える5回分'},
 B:{name:'11回チケット',price:'60,000',otoku:'24,000円',rows:[['回数','全11回'],['1回あたり','約5,450円'],['有効期限','6ヶ月']],hbl:true,catch:'しっかり通いたい方に<br>たっぷり11回分'},
 C:{name:'6ヶ月 通い放題',price:'90,000',otoku:'30,000円',rows:[['期間','6ヶ月間'],['ご利用','通い放題'],['フル施術','毎月1回OK']],hbl:true,catch:'いちばんおトク！<br>半年間、通い放題'},
};
const dots=k=>`<div style="display:flex;gap:.6em;justify-content:center;align-items:center;font-size:1em;font-weight:900">
 ${['A','B','C'].map(x=>`<span style="width:2.1em;height:2.1em;border-radius:50%;display:flex;align-items:center;justify-content:center;font-family:'Shippori Mincho',serif;${x===k?'background:var(--red);color:#fff':'background:#fff;color:#c9b48a;border:.12em solid #e2d3b0'}">${x}</span>`).join('')}
 <span style="color:var(--gold);margin-left:.4em;font-size:.9em">3種類から選べます</span></div>`;
const body=(k,t=1)=>{const p=P[k];return `
 <div class="en" style="font-size:${1.05*t}em">謹賀新年　2027 NEW YEAR</div>
 <div class="title" style="font-size:${3.4*t}em;margin-top:.2em;letter-spacing:.05em">1月限定<span class="bag">福袋</span></div>
 <div class="banner" style="font-size:${1.35*t}em;padding:.15em 1.1em;margin-top:.7em"><span style="font-size:.75em;margin-right:.6em">リピーター様</span>先着<span class="five" style="font-size:2.1em">5</span>名様限定</div>
 <div style="height:${3*t}em"></div>
 <div style="position:relative;width:100%;background:#fff;border:.22em solid ${k==='C'?'var(--gold)':'#e3cfa6'};border-radius:1.4em;padding:${2.7*t}em 1.6em ${1.4*t}em;display:flex;flex-direction:column;align-items:center">
  <div style="position:absolute;top:-1.6em;left:50%;transform:translateX(-50%);width:3.2em;height:3.2em;border-radius:50%;background:${k==='C'?'linear-gradient(135deg,#d6b065,#9c7633)':'var(--red)'};color:#fff;font-family:'Shippori Mincho',serif;font-weight:800;font-size:${1.5*t}em;display:flex;align-items:center;justify-content:center;box-shadow:0 0 0 .15em #fff">${k}</div>
  <div style="font-size:${.95*t}em;font-weight:900;color:var(--gold);letter-spacing:.3em">PLAN ${k}</div>
  <div style="font-size:${2.5*t}em;font-weight:900;margin-top:.1em">${p.name}</div>
  <div style="font-size:${1.15*t}em;font-weight:700;color:#6f5f5c;text-align:center;line-height:1.5;margin-top:.4em">${p.catch}</div>
  <div style="display:flex;align-items:baseline;margin-top:.35em"><span style="font-size:${5*t}em;font-weight:900;line-height:1.05">${p.price}</span><span style="font-size:${2*t}em;font-weight:900">円</span><span style="font-size:${1*t}em;font-weight:700;color:#6f5f5c;margin-left:.3em">（税込）</span></div>
  <div style="background:var(--red);color:#fff;font-weight:900;border-radius:999px;font-size:${1.7*t}em;padding:.25em 1.4em;margin-top:.25em"><span style="color:var(--gold2)">${p.otoku}</span> おトク！</div>
  <div style="display:flex;gap:.8em;margin-top:${1.2*t}em;width:100%">
   ${p.rows.map(([a,b])=>`<div style="flex:1;border:.12em solid #ead9b8;border-radius:.8em;padding:.5em .4em;text-align:center"><div style="font-size:${.9*t}em;font-weight:700;color:var(--gold)">${a}</div><div style="font-size:${1.35*t}em;font-weight:900">${b}</div></div>`).join('')}
  </div>
 </div>
 <div style="height:${1.3*t}em"></div>
 <div style="font-size:${.95*t}em;font-weight:700;color:var(--gold);letter-spacing:.2em">― 対象メニュー ―</div>
 <div class="menu" style="gap:.45em;margin-top:.45em;font-size:${1*t}em;max-width:32em">
  <span style="padding:.3em 1em">パリジェンヌ</span><span style="padding:.3em 1em">眉毛WAX</span><span style="padding:.3em 1em">眉毛ナチュラルパーマ</span><span style="padding:.3em 1em">フェイシャル</span>
  ${p.hbl?'<span style="padding:.3em 1em;background:var(--gold);color:#fff;border-color:var(--gold)">ハリウッドブロウリフト（HBL）も対象</span>':''}</div>`;};
const foot=`<div class="foot" style="font-size:.9em"><b>+Smile. プリュスマイル</b>　熊本市東区尾ノ上｜@smile_0215_</div>`;
const sp=e=>`<div style="height:${e}em;flex:none"></div>`, fl=m=>`<div style="flex:1;min-height:${m}em"></div>`;
const page=(w,h,fs,inner)=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css">
<style>html,body{width:${w}px;height:${h}px}.page{width:${w}px;height:${h}px;font-size:${fs}px}</style></head>
<body><div class="page">${deco}<div style="position:relative;display:flex;flex-direction:column;align-items:center;width:100%;height:100%;padding:0 3.4em">${inner}</div></div></body></html>`;
const jobs=[];
for(const k of ['A','B','C']){
 jobs.push([`プラン${k}_Instagram投稿_1080x1350`,1080,1350,21.5,`${sp(2.4)}${body(k)}${fl(1)}${dots(k)}${sp(1)}
  <div class="cta" style="font-size:1.25em;padding:.6em 2.2em">チケットのご購入はスタッフまで</div>${sp(.7)}${foot}${sp(2.4)}`]);
 jobs.push([`プラン${k}_Instagramストーリーズ_1080x1920`,1080,1920,25,`${sp(5.4)}${body(k,1.08)}${fl(2)}${dots(k)}${sp(1.4)}
  <div style="font-size:1em;font-weight:700;color:#6f5f5c;margin-bottom:.6em">ご予約はプロフィールのリンクから</div>
  <div class="cta" style="font-size:1.25em;padding:.6em 2.2em">チケットのご購入はスタッフまで</div>${sp(.7)}${foot}${sp(5)}`]);
}
(async()=>{const b=await chromium.launch();
for(const [name,w,h,f,inner] of jobs){fs.writeFileSync('p.html',page(w,h,f,inner));
 const p=await b.newPage({viewport:{width:w,height:h}});
 await p.goto('file://'+process.cwd()+'/p.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(700);
 const over=await p.evaluate(()=>{const c=document.querySelector('.page > div:last-child');return c.scrollHeight-c.clientHeight;});
 console.log(name,'overflow',over);
 await p.screenshot({path:`${OUT}/${name}.png`});await p.close();}
await b.close();})();
