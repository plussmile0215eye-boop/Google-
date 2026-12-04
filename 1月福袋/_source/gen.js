const fs=require('fs');const {chromium}=require('playwright');
const OUT=process.argv[2];
const plans=(o={})=>`
<div class="plans" style="display:flex;flex-direction:column;gap:${o.gap||.9}em;width:100%">
 <div class="plan" style="padding:1em 1.3em;gap:1em">
  <div class="badge" style="width:2.6em;height:2.6em;font-size:1.3em">A</div>
  <div class="body"><div class="name" style="font-size:1.45em">5回チケット</div>
   <div class="sub" style="font-size:.95em;margin-top:.25em">1回あたり <b style="color:var(--mauve)">6,000円</b></div></div>
  <div class="price" style="font-size:2.5em">30,000<small>円</small></div></div>
 <div class="plan" style="padding:1em 1.3em;gap:1em">
  <div class="badge" style="width:2.6em;height:2.6em;font-size:1.3em">B</div>
  <div class="body"><div class="name" style="font-size:1.45em">11回チケット</div>
   <div class="sub" style="font-size:.95em;margin-top:.25em">1回あたり <b style="color:var(--mauve)">約5,450円</b>
   <span class="hbl" style="font-size:.85em;padding:.05em .7em;margin-left:.3em">HBLもOK</span></div></div>
  <div class="price" style="font-size:2.5em">60,000<small>円</small></div></div>
 <div class="plan c" style="padding:1em 1.3em;gap:1em;border:3px solid var(--gold)">
  <div class="otoku" style="font-size:.95em;padding:.25em 1em;top:-.9em;right:1.2em">12万円相当が 3万円おトク！</div>
  <div class="badge" style="width:2.6em;height:2.6em;font-size:1.3em">C</div>
  <div class="body"><div class="name" style="font-size:1.45em">6ヶ月 通い放題</div>
   <div class="sub" style="font-size:.95em;margin-top:.25em">毎月1回フル施術OK
   <span class="hbl" style="font-size:.85em;padding:.05em .7em;margin-left:.3em">HBLもOK</span></div></div>
  <div class="price" style="font-size:2.5em">90,000<small>円</small></div></div>
</div>`;
const head=(t=1)=>`
 <div class="en" style="font-size:${1.1*t}em">2027 NEW YEAR</div>
 <div class="title" style="font-size:${5.2*t}em;margin-top:.15em;letter-spacing:.06em;white-space:nowrap">1月限定<span class="bag">福袋</span></div>
 <div class="goldline" style="width:70%;margin:${.9*t}em 0 ${.8*t}em"></div>
 <div style="font-size:${1.5*t}em;font-weight:900;color:var(--deep)">いつもありがとうございます</div>
 <div class="tag" style="font-size:${1.25*t}em;padding:.35em 1.4em;margin-top:.6em">リピーター様 先着5名様限定</div>`;
const menu=(t=1)=>`
 <div style="font-size:${1*t}em;font-weight:700;color:var(--gold);letter-spacing:.2em">対象メニュー</div>
 <div class="menu" style="gap:.5em;margin-top:.5em;font-size:${1.05*t}em">
  <span style="padding:.35em 1.1em">パリジェンヌ</span><span style="padding:.35em 1.1em">眉毛WAX</span><span style="padding:.35em 1.1em">フェイシャル</span></div>`;
const deco=`<div class="circle" style="width:30em;height:30em;right:-12em;top:-14em"></div>
<div class="circle" style="width:22em;height:22em;left:-11em;bottom:-11em"></div>`;
const foot=`<div class="foot" style="font-size:.95em"><b>+Smile. プリュスマイル</b>　熊本市東区尾ノ上｜@smile_0215_</div>`;
const page=(w,h,fs,inner)=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><link rel="stylesheet" href="style.css">
<style>html,body{width:${w}px;height:${h}px}.page{width:${w}px;height:${h}px;font-size:${fs}px}</style></head>
<body><div class="page">${deco}<div style="position:relative;display:flex;flex-direction:column;align-items:center;width:100%;height:100%;padding:0 3em">${inner}</div></div></body></html>`;
const jobs=[
 ['Instagram投稿_1080x1350',1080,1350,25,`<div style="height:2.2em"></div>${head()}<div style="height:2.2em"></div>${plans()}<div style="height:1.5em"></div>${menu()}<div style="flex:1;min-height:1.4em"></div>
  <div class="cta" style="font-size:1.3em;padding:.7em 2.2em">ご予約・ご購入はスタッフまで</div><div style="height:.9em"></div>${foot}<div style="height:1.6em"></div>`],
 ['Instagramストーリーズ_1080x1920',1080,1920,28,`<div style="height:5.5em"></div>${head(.98)}<div style="height:3em"></div>${plans({gap:1.3})}<div style="height:2.4em"></div>${menu(1.1)}<div style="flex:1;min-height:2em"></div>
  <div style="font-size:1.05em;font-weight:700;color:#7a6468;margin-bottom:.8em">DM・LINE・ご来店時にお声がけください</div>
  <div class="cta" style="font-size:1.3em;padding:.7em 2.2em">ご予約はプロフィールのリンクから</div><div style="height:.9em"></div>${foot}<div style="height:6em"></div>`],
 ['LINE配信用_1040x1040',1040,1040,21,`<div style="height:2em"></div>${head(.92)}<div style="height:1.7em"></div>${plans({gap:1})}<div style="height:1.3em"></div>${menu(.95)}<div style="flex:1"></div>
  <div class="cta" style="font-size:1.2em;padding:.6em 2em">このLINEに「福袋」と送ってご予約</div><div style="height:1.6em"></div>`],
 ['店頭POP_A4',794,1123,19.5,`<div style="height:3em"></div>${head()}<div style="height:2.4em"></div>${plans({gap:1.2})}<div style="height:2em"></div>${menu()}<div style="flex:1"></div>
  <div class="cta" style="font-size:1.35em;padding:.7em 2.4em">ご購入はお気軽にスタッフまで</div><div style="height:.9em"></div>
  <div class="foot" style="font-size:.85em">※1月中の販売／なくなり次第終了</div><div style="height:2.4em"></div>`],
];
(async()=>{const b=await chromium.launch();
for(const [name,w,h,f,inner] of jobs){fs.writeFileSync(name+'.html',page(w,h,f,inner));
 const p=await b.newPage({viewport:{width:w,height:h},deviceScaleFactor:name.startsWith('店頭')?3:1});
 await p.goto('file://'+process.cwd()+'/'+name+'.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 await p.screenshot({path:`${OUT}/${name}.png`});
 if(name.startsWith('店頭')) await p.pdf({path:`${OUT}/${name}_印刷用.pdf`,width:'210mm',height:'297mm',printBackground:true,pageRanges:'1'});
 await p.close();}
await b.close();})();
