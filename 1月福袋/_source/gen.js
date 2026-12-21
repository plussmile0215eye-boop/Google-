const fs=require('fs');const {chromium}=require('playwright');
const OUT=process.argv[2];
// plum blossom svg
const ume=(c,s,x)=>`<svg class="ume" style="${x};width:${s}em;height:${s}em" viewBox="-50 -50 100 100">${[0,72,144,216,288].map(a=>`<circle cx="${28*Math.sin(a*Math.PI/180)}" cy="${-28*Math.cos(a*Math.PI/180)}" r="24" fill="${c}"/>`).join('')}<circle r="12" fill="#e2c27a"/>${[0,72,144,216,288].map(a=>`<circle cx="${17*Math.sin((a+36)*Math.PI/180)}" cy="${-17*Math.cos((a+36)*Math.PI/180)}" r="3" fill="#b8913f"/>`).join('')}</svg>`;
const deco=`<div class="frame"></div><div class="frame2"></div>
${ume('#b8232f',4.2,'left:2.2em;top:2.2em')}${ume('#f2c9cc',2.6,'left:2em;top:6.6em')}
${ume('#b8232f',4.2,'right:2.2em;bottom:2.2em')}${ume('#f2c9cc',2.6,'right:2em;bottom:6.8em')}`;
const plan=(L,name,sub,price,otoku,c)=>`
 <div class="plan${c?' c':''}" style="padding:.9em 1.2em;gap:.9em">
  ${c?'<div class="osusume" style="font-size:.85em;padding:.2em 1em;top:-.95em;left:1.2em">いちばんおトク！</div>':''}
  <div class="badge" style="width:2.5em;height:2.5em;font-size:1.3em">${L}</div>
  <div class="body"><div class="name" style="font-size:1.4em">${name}</div>
   <div class="sub" style="font-size:.9em;margin-top:.25em">${sub}</div></div>
  <div class="right"><div class="price" style="font-size:2.4em">${price}<small>円</small></div>
   <div class="otoku" style="font-size:1em;padding:.25em .9em;margin-top:.35em"><b>${otoku}</b> おトク！</div></div>
 </div>`;
const hbl=`<span class="hbl" style="font-size:.85em;padding:0 .6em;margin-left:.3em">HBLも対象</span>`;
const plans=(g=.9)=>`<div style="display:flex;flex-direction:column;gap:${g}em;width:100%">
 ${plan('A','5回チケット','1回あたり 6,000円','30,000','8,500円')}
 ${plan('B','11回チケット','1回あたり 約5,450円'+hbl,'60,000','24,000円')}
 ${plan('C','6ヶ月 通い放題','毎月1回フル施術OK'+hbl,'90,000','30,000円',1)}
</div>`;
const head=(t=1)=>`
 <div class="en" style="font-size:${1.05*t}em">謹賀新年　2027 NEW YEAR</div>
 <div class="title" style="font-size:${4.9*t}em;margin-top:.18em;letter-spacing:.05em">1月限定<span class="bag">福袋</span></div>
 <div class="goldline" style="width:70%;margin:${.8*t}em 0 ${.6*t}em"></div>
 <div style="font-size:${1.3*t}em;font-weight:900">日頃の感謝をこめて</div>
 <div class="banner" style="font-size:${1.75*t}em;padding:.2em 1.1em;margin-top:.75em">
  <span style="font-size:.75em;margin-right:.6em">リピーター様</span>先着<span class="five" style="font-size:2.3em">5</span>名様限定</div>`;
const menu=(t=1)=>`
 <div style="font-size:${t}em;font-weight:700;color:var(--gold);letter-spacing:.2em">― 対象メニュー（A・B・C 共通）―</div>
 <div class="menu" style="gap:.45em;margin-top:.5em;font-size:${1*t}em;max-width:30em">
  <span style="padding:.3em 1em">パリジェンヌ</span><span style="padding:.3em 1em">眉毛WAX</span><span style="padding:.3em 1em">眉毛ナチュラルパーマ</span><span style="padding:.3em 1em">フェイシャル</span></div>
 <div style="margin-top:.75em;font-size:${1*t}em;display:flex;align-items:center;gap:.5em;background:#fff;border:.15em solid var(--gold);border-radius:999px;padding:.3em 1.2em .3em .4em;font-weight:900;white-space:nowrap">
  <span style="background:var(--gold);color:#fff;border-radius:999px;padding:.1em .8em">B・Cプランのみ</span>
  <span style="color:var(--deep)">ハリウッドブロウリフト（HBL）も対象</span></div>
 <div style="margin-top:.6em;font-size:${.95*t}em;font-weight:900;color:var(--red)">⏳ 有効期限は、すべてご購入日から6ヶ月です</div>`;
const foot=`<div class="foot" style="font-size:.9em"><b>+Smile. プリュスマイル</b>　熊本市東区尾ノ上｜@smile_0215_</div>`;
const page=(w,h,fs,inner)=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css">
<style>html,body{width:${w}px;height:${h}px}.page{width:${w}px;height:${h}px;font-size:${fs}px}</style></head>
<body><div class="page">${deco}<div style="position:relative;display:flex;flex-direction:column;align-items:center;width:100%;height:100%;padding:0 3.2em">${inner}</div></div></body></html>`;
const sp=e=>`<div style="height:${e}em;flex:none"></div>`, fl=m=>`<div style="flex:1;min-height:${m}em"></div>`;
const jobs=[
 ['Instagram投稿_1080x1350',1080,1350,20.5,`${sp(2.8)}${head()}${sp(2.1)}${plans()}${sp(1.4)}${menu()}${fl(1)}
  <div class="cta" style="font-size:1.25em;padding:.65em 2.2em">チケットのご購入はスタッフまで</div>${sp(.8)}${foot}${sp(2.4)}`],
 ['Instagramストーリーズ_1080x1920',1080,1920,26,`${sp(5)}${head(1)}${sp(3)}${plans(1.4)}${sp(2.4)}${menu(1.05)}${fl(2)}
  <div style="font-size:1em;font-weight:700;color:#6f5f5c;margin-bottom:.7em">ご予約はプロフィールのリンクから</div>
  <div class="cta" style="font-size:1.25em;padding:.65em 2.2em">チケットのご購入はスタッフまで</div>${sp(.8)}${foot}${sp(5)}`],
 ['LINE配信用_1040x1040',1040,1040,16.6,`${sp(2.4)}${head(.92)}${sp(1.7)}${plans(.85)}${sp(1.2)}${menu(.95)}${fl(1)}
  <div class="cta" style="font-size:1.15em;padding:.55em 2em">チケットのご購入はスタッフまで</div><div style="font-size:.9em;font-weight:700;color:#6f5f5c;margin-top:.5em">ご予約・ご購入はご来店時にお声がけください</div>${sp(2.4)}`],
 ['店頭POP_A4',794,1123,16.2,`${sp(4)}${head()}${sp(2.3)}${plans(1.2)}${sp(1.8)}${menu()}${fl(1)}
  <div class="cta" style="font-size:1.3em;padding:.65em 2.4em">チケットのご購入はスタッフまで</div>${sp(.8)}
  <div class="foot" style="font-size:.85em">※1月中の販売／なくなり次第終了</div>${sp(3.6)}`],
];
(async()=>{const b=await chromium.launch();
for(const [name,w,h,f,inner] of jobs){fs.writeFileSync(name+'.html',page(w,h,f,inner));
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:name.startsWith('店頭')?3:1});
 await p.goto('file://'+process.cwd()+'/'+name+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 await p.screenshot({path:`${OUT}/${name}.png`});
 if(name.startsWith('店頭')) await p.pdf({path:`${OUT}/${name}_印刷用.pdf`,width:'210mm',height:'297mm',printBackground:true,pageRanges:'1'});
 await p.close();}
await b.close();})();
