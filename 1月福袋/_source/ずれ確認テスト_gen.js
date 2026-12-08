const fs=require('fs');const {chromium}=require('playwright');const OUT=process.argv[2];
const Y=[38.5,148.5,258.5];
const font=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@700;900&display=swap');@page{size:A4;margin:0}*{margin:0;padding:0}body{font-family:'Zen Maru Gothic'}.pg{width:210mm;height:297mm;position:relative;page-break-after:always;overflow:hidden}.a{position:absolute}`;
const front=`<div class="pg"><div class="a" style="left:105mm;top:0;width:.25mm;height:297mm;background:#000;transform:translateX(-50%)"></div>
${Y.map(y=>`<div class="a" style="top:${y}mm;left:0;width:210mm;height:.25mm;background:#000;transform:translateY(-50%)"></div>`).join('')}
<div class="a" style="left:10mm;top:${Y[0]+8}mm;font-size:4mm;font-weight:900">テスト用紙【表】　この面の黒い線を、裏の目盛りで読みます</div></div>`;
const ruler=(y)=>{let h='';const ry=y+12,rx=140;
 h+=`<div class="a" style="left:${105-8}mm;top:${ry}mm;width:16mm;height:.2mm;background:#d0101b"></div>`;
 h+=`<div class="a" style="left:${rx}mm;top:${y-8}mm;width:.2mm;height:16mm;background:#1a4fd0"></div>`;
 for(let i=-8;i<=8;i++){const L=i===0?7:(i%2===0?4.5:3);
  h+=`<div class="a" style="left:${105+i}mm;top:${ry-L}mm;width:${i===0?.35:.2}mm;height:${L}mm;background:#d0101b"></div>`;
  if(i%2===0) h+=`<div class="a" style="left:${105+i}mm;top:${ry+1+(i%4===0?0:2.6)}mm;font-size:2.2mm;font-weight:700;color:#d0101b;transform:translateX(-50%)">${i>0?'+'+i:i}</div>`;
  h+=`<div class="a" style="top:${y+i}mm;left:${rx-L}mm;height:${i===0?.35:.2}mm;width:${L}mm;background:#1a4fd0"></div>`;
  if(i%2===0) h+=`<div class="a" style="top:${y+i}mm;left:${rx+1.5}mm;font-size:2.2mm;font-weight:700;color:#1a4fd0;transform:translateY(-50%)">${i>0?'+'+i:i}</div>`;}
 h+=`<div class="a" style="left:${105-8}mm;top:${ry+6.5}mm;font-size:2.6mm;color:#d0101b;font-weight:900">左右（右が＋）</div><div class="a" style="left:${rx+8}mm;top:${y-1.5}mm;font-size:2.6mm;color:#1a4fd0;font-weight:900">上下（下が＋）</div>`;
 return h;};
const back=`<div class="pg">${Y.map(ruler).join('')}
<div class="a" style="left:12mm;top:72mm;width:186mm;font-size:3.6mm;line-height:1.7;font-weight:700">
<div style="font-size:5mm;font-weight:900;margin-bottom:2mm">テスト用紙【裏】の読み方</div>
① 表と同じ設定（両面・長辺とじ）で印刷します。<br>
② この面を上にして光にすかすと、表の黒い線が透けて見えます。<br>
③ 真ん中の目盛りで、<b style="color:#d0101b">黒い縦線が赤い目盛りのどこを通っているか</b>（左右のずれ・右が＋）と、<b style="color:#1a4fd0">黒い横線が青い目盛りのどこを通っているか</b>（上下のずれ・下が＋）を読みます。ぴったり0なら、ずれていません。<br>
④ 例：「左右 +2、上下 −1」のように教えてください。裏面をその分ずらしたPDFを作ります。<br>
※ 上・真ん中・下の3か所で数字が違う場合は、3つとも教えてください。</div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage();fs.writeFileSync('tt.html',`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${font}</style></head><body>${front}${back}</body></html>`);
await p.goto('file://'+process.cwd()+'/tt.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(700);
await p.pdf({path:OUT+'/両面ずれ確認テスト用紙.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});await b.close();})();
