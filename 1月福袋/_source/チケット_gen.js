const fs=require('fs');const {chromium}=require('playwright');
const OUT=process.argv[2];
const css=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&family=Shippori+Mincho:wght@800&family=Cormorant+Garamond:wght@600&display=swap');
*{margin:0;padding:0;box-sizing:border-box}
:root{--red:#b8232f;--gold:#b8913f;--gold2:#e2c27a;--ink:#3a2a2a;--cream:#fdf8f0;--sub:#6f5f5c}
body{font-family:'Zen Maru Gothic',sans-serif;color:var(--ink);-webkit-print-color-adjust:exact;print-color-adjust:exact}
.sheet{width:210mm;height:297mm;display:grid;grid-template-columns:91mm 91mm;grid-auto-rows:55mm;justify-content:center;align-content:center;page-break-after:always}
.card{width:91mm;height:55mm;position:relative;overflow:hidden;outline:.1mm dashed #bbb}
.bg{background-color:var(--cream);background-image:radial-gradient(circle at 50% 100%,transparent 38%,rgba(184,145,63,.13) 39%,rgba(184,145,63,.13) 41%,transparent 42%,transparent 55%,rgba(184,145,63,.13) 56%,rgba(184,145,63,.13) 58%,transparent 59%,transparent 72%,rgba(184,145,63,.13) 73%,rgba(184,145,63,.13) 75%,transparent 76%);background-size:6mm 3mm}
.frame{position:absolute;inset:2mm;border:.4mm solid var(--gold);border-radius:2mm}
.min{font-family:'Shippori Mincho',serif;font-weight:800}
.en{font-family:'Cormorant Garamond',serif;letter-spacing:.3em;color:var(--gold)}
.line{border-bottom:.25mm solid #9a8a86;flex:1;height:4mm}
.f{display:flex;align-items:flex-end;gap:1.5mm;font-size:2.6mm;font-weight:700;color:var(--sub)}
.stamp{border:.35mm dashed var(--gold);border-radius:50%;background:#fff;display:flex;flex-direction:column;align-items:center;justify-content:center;color:var(--gold)}
.stamp .n{font-family:'Cormorant Garamond',serif;font-weight:600;line-height:1}
.stamp .d{font-size:1.7mm;color:#b9a9a0}
.pill{background:var(--red);color:#fff;border-radius:99mm;font-weight:900;display:inline-block}
.box{border:.5mm solid #8a7470;background:#fff;border-radius:.8mm}
`;
const ume=(c,s,pos)=>`<svg style="position:absolute;${pos};width:${s}mm;height:${s}mm" viewBox="-50 -50 100 100">${[0,72,144,216,288].map(a=>`<circle cx="${28*Math.sin(a*Math.PI/180)}" cy="${-28*Math.cos(a*Math.PI/180)}" r="24" fill="${c}"/>`).join('')}<circle r="12" fill="#e2c27a"/></svg>`;
const P={
 A:{t:'5回チケット',price:'30,000円',sub:'1回あたり 6,000円',n:5,hbl:false},
 B:{t:'11回チケット',price:'60,000円',sub:'1回あたり 約5,450円',n:11,hbl:true},
 C:{t:'6ヶ月 通い放題',price:'90,000円',sub:'毎月1回フル施術OK',n:6,hbl:true},
};
const menuTxt=k=>`対象：パリジェンヌ・眉毛WAX・眉毛ナチュラルパーマ・フェイシャル${P[k].hbl?'・HBL':''}`;
// ---------- customer front
const front=k=>`<div class="card bg"><div class="frame"></div>
 ${ume('#b8232f',7,'left:3.2mm;top:3.2mm')}${ume('#f2c9cc',4.5,'left:8.5mm;top:8.5mm')}
 <div style="position:absolute;left:0;right:0;top:5mm;text-align:center">
  <div class="en" style="font-size:2.2mm">2027 NEW YEAR</div>
  <div class="min" style="font-size:6.6mm;line-height:1.1;margin-top:.6mm">福袋<span style="color:var(--red)">チケット</span></div>
  <div style="margin-top:1.2mm"><span class="pill" style="font-size:3mm;padding:.5mm 3mm">${k}　${P[k].t}</span></div>
 </div>
 <div style="position:absolute;left:7mm;right:7mm;top:27.5mm;display:flex;flex-direction:column;gap:1.8mm">
  <div class="f">お名前<div class="line"></div>様</div>
  <div style="display:flex;gap:3mm">
   <div class="f" style="flex:1">ご購入日<div class="line"></div></div>
   <div class="f" style="flex:1">有効期限<div class="line"></div></div></div>
  <div style="text-align:right;font-size:1.9mm;font-weight:700;color:var(--red);margin-top:-1mm">※有効期限はご購入日から6ヶ月</div>
  <div style="text-align:center;font-size:2.2mm;font-weight:700;color:var(--gold);margin-top:.8mm">${P[k].sub}${P[k].hbl?'　｜　HBLも対象':''}</div>
 </div>
 <div style="position:absolute;left:0;right:0;bottom:3.6mm;text-align:center;font-size:2mm;font-weight:700;color:var(--sub)">
  <b style="color:var(--red)">+Smile. プリュスマイル</b>　熊本市東区尾ノ上1丁目38-24　080-9365-7551</div>
</div>`;
// ---------- customer back
const tbox=(lab,w,h,head)=>`<div style="width:${w}mm;height:${h}mm;border:.55mm solid var(--gold);border-radius:1.2mm;background:#fff;display:flex;flex-direction:column;overflow:hidden">
 <div style="background:${head?'var(--red)':'var(--gold)'};color:#fff;font-weight:900;font-size:${head?1.9:2.3}mm;display:flex;align-items:center;justify-content:space-between;padding:.2mm 1mm;line-height:1.25"><span>${lab}</span><span style="font-weight:700;font-size:1.7mm;opacity:.95">／</span></div>
 <div style="flex:1;position:relative"><div style="position:absolute;left:.8mm;top:.4mm;font-size:1.45mm;color:#b9a9a0;font-weight:700">施術内容</div></div></div>`;
const stamps=(k)=>{
 if(k==='A') return `<div style="display:flex;gap:1.6mm;justify-content:center">${[1,2,3,4,5].map(i=>tbox(i+'回目',14.6,28)).join('')}</div>`;
 if(k==='B') return `<div style="display:grid;grid-template-columns:repeat(6,12.6mm);gap:1.4mm 1.4mm;justify-content:center">${[...Array(12)].map((_,i)=>i<11?tbox(i+1,12.6,15.6):`<div style="width:12.6mm;height:15.6mm;border-radius:1.2mm;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:center;font-size:2.1mm;font-weight:900;text-align:center;line-height:1.2">THANK<br>YOU</div>`).join('')}</div>`;
 return `<div style="display:grid;grid-template-columns:repeat(6,12.6mm);gap:1.4mm;justify-content:center">${[1,2,3,4,5,6].map(i=>tbox(i+'ヶ月目',12.6,25,1)).join('')}</div>
 <div class="f" style="margin:1.8mm 5mm 0;font-size:2.2mm">通い放題期間<div class="line" style="height:3mm"></div>〜<div class="line" style="height:3mm"></div></div>`;};
const back=k=>`<div class="card bg" style="background-color:#fff;outline:none">
 <div style="position:absolute;left:0;right:0;top:3.8mm;text-align:center">
  <div style="font-size:2.9mm;font-weight:900">${k==='C'?'ご来店チェック':'スタンプカード'}<span style="font-size:2.3mm;color:var(--sub);font-weight:700">　${k}　${P[k].t}</span></div>
 </div>
 <div style="position:absolute;left:0;right:0;top:${k==='B'?9.6:k==='A'?11:9.6}mm">${stamps(k)}</div>
 <div style="position:absolute;left:4mm;right:4mm;bottom:3mm;text-align:center;font-size:1.6mm;line-height:1.35;color:var(--sub);font-weight:700">
  ${menuTxt(k)}　｜　ご本人様のみ有効</div>
</div>`;
// ---------- karte card
const karte=k=>{const p=P[k];
 const cell=(lab,w,h)=>`<div class="box" style="width:${w}mm;height:${h}mm;position:relative"><div style="position:absolute;left:.6mm;top:.3mm;font-size:${k==='C'?1.7:2.1}mm;font-weight:900;color:var(--red)">${lab}</div><div style="position:absolute;right:.8mm;top:.4mm;font-size:1.6mm;color:#aaa">／</div><div style="position:absolute;left:.6mm;top:3mm;font-size:1.35mm;color:#bbb">施術</div><div style="position:absolute;right:.6mm;bottom:.4mm;font-size:1.4mm;color:#aaa">担当</div></div>`;
 let grid;
 if(k==='A') grid=`<div style="display:grid;grid-template-columns:repeat(5,15.4mm);gap:1mm">${[1,2,3,4,5].map(i=>cell(i+'回目',15.4,22)).join('')}</div>`;
 else if(k==='B') grid=`<div style="display:grid;grid-template-columns:repeat(6,12.8mm);gap:.8mm">${[...Array(12)].map((_,i)=>i<11?cell(i+1,12.8,12.6):`<div style="width:12.8mm;height:12.6mm;display:flex;align-items:center;justify-content:center;font-size:2mm;font-weight:900;color:var(--sub);border:.3mm dashed #ccc">完了</div>`).join('')}</div>`;
 else grid=`<div style="display:grid;grid-template-columns:repeat(6,12.8mm);gap:.8mm">${[1,2,3,4,5,6].map(i=>`<div class="box" style="width:12.8mm;height:27mm;display:flex;flex-direction:column;font-size:1.6mm;font-weight:700;color:var(--sub)">
   <div style="background:var(--red);color:#fff;text-align:center;font-weight:900;font-size:1.9mm;padding:.3mm 0">${i}ヶ月目</div>
   <div style="padding:.5mm .6mm;border-bottom:.2mm solid #ddd">□フル <span style="color:#bbb">／</span></div>
   <div style="padding:.5mm .6mm;flex:1">来店回数<br><span style="color:#bbb">（正の字）</span></div></div>`).join('')}</div>`;
 return `<div class="card" style="background:#fff;outline-color:#999">
 <div style="position:absolute;left:0;right:0;top:0;height:6mm;background:var(--red);color:#fff;display:flex;align-items:center;justify-content:space-between;padding:0 3mm">
  <div style="font-size:2.9mm;font-weight:900">福袋チケット管理　<span class="pill" style="background:#fff;color:var(--red);font-size:2.4mm;padding:0 2mm">${k}　${p.t}</span></div>
  <div style="font-size:2mm;font-weight:700">カルテ貼付用</div></div>
 <div style="position:absolute;left:3mm;right:3mm;top:7.4mm;display:flex;flex-direction:column;gap:1.1mm">
  <div style="display:flex;gap:3mm"><div class="f" style="flex:1.4;font-size:2.2mm">お名前<div class="line"></div>様</div><div class="f" style="flex:1;font-size:2.2mm">購入日<div class="line"></div></div></div>
  <div style="display:flex;gap:3mm;align-items:flex-end"><div class="f" style="font-size:2.2mm">${p.price}　□現金 □カード □他</div><div class="f" style="flex:1;font-size:2.2mm">期限<span style="font-size:1.6mm;color:var(--red)">(購入日+6ヶ月)</span><div class="line"></div></div></div>
 </div>
 <div style="position:absolute;left:0;right:0;top:${k==='C'?18.4:k==='A'?20:18.6}mm;display:flex;justify-content:center">${grid}</div>
 <div style="position:absolute;left:3mm;right:3mm;bottom:1.2mm;font-size:1.6mm;color:var(--sub);font-weight:700;text-align:center">日付・施術内容（パ／眉W／眉P／F${p.hbl?'／HBL':''}）・担当を記入</div>
</div>`;};
const DX=parseFloat(process.env.BACK_DX||'0'),DY=parseFloat(process.env.BACK_DY||'0');
const sheet=(f,isBack)=>`<div class="sheet" style="${isBack&&(DX||DY)?`transform:translate(${DX}mm,${DY}mm)`:''}">${Array(10).fill(f).join('')}</div>`;
const doc=b=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}@page{size:A4;margin:0}</style></head><body>${b}</body></html>`;
const prev=b=>`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}body{background:#e9e4df;padding:6mm}.grid{display:grid;grid-template-columns:repeat(3,91mm);gap:5mm 6mm}.lab{font-size:3.4mm;font-weight:900;margin:0 0 1.5mm}.card{outline:none;box-shadow:0 .6mm 2mm rgba(0,0,0,.15)}</style></head><body>${b}</body></html>`;
(async()=>{const br=await chromium.launch();const pg=await br.newPage();
 const go=async(html,f)=>{fs.writeFileSync('t.html',html);await pg.goto('file://'+process.cwd()+'/t.html');await pg.evaluate(()=>document.fonts.ready);await pg.waitForTimeout(700);await f();};
 await go(doc(['A','B','C'].map(k=>sheet(front(k))+sheet(back(k),true)).join('')),()=>pg.pdf({path:`${OUT}/お客様用チケット_A4印刷用_両面.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true}));
 await go(doc(['A','B','C'].map(k=>sheet(karte(k))).join('')),()=>pg.pdf({path:`${OUT}/カルテ貼付用カード_A4印刷用.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true}));
 const pv=await br.newPage({deviceScaleFactor:2});
 const shot=async(html,path)=>{fs.writeFileSync('t.html',html);await pv.goto('file://'+process.cwd()+'/t.html');await pv.evaluate(()=>document.fonts.ready);await pv.waitForTimeout(700);const el=await pv.$('body > div');await el.screenshot({path});};
 const col=(k,c)=>`<div><div class="lab">${k}</div>${c}</div>`;
 await shot(prev(`<div class="grid">${['A','B','C'].map(k=>col(`${k} 表`,front(k))).join('')}${['A','B','C'].map(k=>col(`${k} 裏（スタンプ面）`,back(k))).join('')}</div>`),`${OUT}/お客様用チケット_プレビュー.png`);
 await shot(prev(`<div class="grid">${['A','B','C'].map(k=>col(`${k} カルテ貼付用`,karte(k))).join('')}</div>`),`${OUT}/カルテ貼付用カード_プレビュー.png`);
 await br.close();})();
