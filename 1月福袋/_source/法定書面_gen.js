const fs=require('fs');const {chromium}=require('playwright');const OUT=process.argv[2];
const css=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap');
@page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Zen Maru Gothic',sans-serif;color:#222;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:11mm 13mm;page-break-after:always;position:relative;font-size:3.1mm;line-height:1.5}
h1{font-size:6mm;text-align:center;letter-spacing:.2em;font-weight:900}
.lead{text-align:center;font-size:3mm;margin-top:1mm}
.redbox{border:.6mm solid #d0101b;color:#d0101b;padding:2mm 3mm;margin-top:2.5mm;font-weight:700}
.redbox h3{font-size:3.6mm;margin-bottom:.8mm}
table{width:100%;border-collapse:collapse;margin-top:2.5mm}
th,td{border:.3mm solid #555;padding:1.2mm 2mm;vertical-align:top;text-align:left}
th{width:30mm;background:#f2ede8;font-weight:900}
.blank{display:inline-block;border-bottom:.3mm solid #333;min-width:28mm}
.note{font-size:3mm;color:#444;margin-top:2mm}
.tag{position:absolute;right:13mm;top:9mm;border:.4mm solid #333;padding:.5mm 3mm;font-weight:900;font-size:3.2mm}
.sign{display:flex;gap:6mm;margin-top:3mm}.sign div{flex:1;border-bottom:.3mm solid #333;padding-top:6mm;font-weight:700}
ul{padding-left:4.5mm}`;
const shop=`<b>+Smile.【プリュスマイル】</b>　事業者氏名（代表者）：<span class="blank" style="min-width:40mm"></span><br>
住所：〒862-0913 熊本県熊本市東区尾ノ上1丁目38-24　電話：080-9365-7551`;
const plans=(check)=>`<b>${check?'□ ':''}Bプラン：11回チケット</b>　対象メニューの施術 11回（1回あたり 5,454円）<br>
<b>${check?'□ ':''}Cプラン：6ヶ月 通い放題</b>　期間中、対象メニューの施術を受け放題（うちフル施術は月1回まで／1ヶ月あたり 15,000円）<br>
対象メニュー：パリジェンヌラッシュリフト・眉毛WAX・眉毛ナチュラルパーマ・フェイシャル・ハリウッドブロウリフト（HBL）`;
const cooling=`<div class="redbox"><h3>【クーリング・オフについて】</h3>
契約書面を受け取った日から数えて<u>8日以内</u>であれば、お客様は書面または電磁的記録（メール等）により、無条件で契約を解除できます（クーリング・オフ）。
<ul><li>クーリング・オフの効力は、通知を発信した時に生じます。</li>
<li>当店は損害賠償・違約金を請求しません。すでに施術を受けていても、その代金を請求しません。受け取った代金は速やかに全額返金します。</li>
<li>関連商品を購入した場合は、その契約も解除できます（本契約に関連商品はありません）。</li>
<li>当店が事実と違うことを告げたり威迫したりして、お客様が誤認・困惑してクーリング・オフをしなかった場合は、当店があらためて書面を渡し、その受領日から8日を経過するまでクーリング・オフができます。</li></ul></div>`;
const chuto=`<table><tr><th>中途解約</th><td>クーリング・オフ期間を過ぎても、お客様は将来に向かって契約を解除（中途解約）できます。その場合、当店がお客様に請求できる額は次の上限までです。受け取った代金のうち、これを超える額はお返しします。
<ul><li><b>施術開始前</b>：20,000円</li>
<li><b>施術開始後</b>：①提供済みの施術の対価 ＋ ②「20,000円」と「契約残額の10%」のいずれか低い額<br>
①の計算：Bプラン＝利用回数 × 5,454円／Cプラン＝経過月数（1ヶ月未満は1ヶ月）× 15,000円</li></ul>
例）Bプランを3回利用して解約：60,000円 −（3回×5,454円 ＋ 契約残額43,638円の10%＝4,363円）＝ <b>39,275円を返金</b></td></tr></table>`;
const common=(contract)=>`
<table>
<tr><th>事業者</th><td>${shop}</td></tr>
<tr><th>役務の内容</th><td>${plans(contract)}</td></tr>
<tr><th>関連商品</th><td>なし（購入が必要な商品はありません）</td></tr>
<tr><th>代金</th><td>${contract?'□ ':''}Bプラン 60,000円（税込）　${contract?'□ ':''}Cプラン 90,000円（税込）<br>上記以外に支払う金銭はありません。</td></tr>
<tr><th>支払時期・方法</th><td>契約時に一括払い（現金・クレジットカード・電子マネー等）${contract?'<br>お支払い方法：□現金　□クレジットカード　□その他（　　　　　　）':''}<br>
クレジットカードの分割払い・リボ払い等の場合、割賦販売法に基づき、当店に対して生じている事由（解約等）をカード会社に主張できる場合があります（抗弁の接続）。</td></tr>
<tr><th>役務の提供期間</th><td>${contract?`□ Bプラン：<span class="blank" style="min-width:16mm"></span>年<span class="blank" style="min-width:10mm"></span>月<span class="blank" style="min-width:10mm"></span>日 ～ <span class="blank" style="min-width:16mm"></span>年<span class="blank" style="min-width:10mm"></span>月<span class="blank" style="min-width:10mm"></span>日<br>□ Cプラン：<span class="blank" style="min-width:16mm"></span>年<span class="blank" style="min-width:10mm"></span>月<span class="blank" style="min-width:10mm"></span>日 ～ <span class="blank" style="min-width:16mm"></span>年<span class="blank" style="min-width:10mm"></span>月<span class="blank" style="min-width:10mm"></span>日（6ヶ月）`:'Bプラン：ご購入日から（　　）ヶ月／Cプラン：ご購入日から6ヶ月'}</td></tr>
<tr><th>前受金の保全措置</th><td>なし（お預かりした代金について、保証・保険等の保全措置は講じていません）</td></tr>
<tr><th>その他の取り決め</th><td>ご本人様のみ利用可（譲渡不可）／他の割引との併用不可／お肌・体調により施術をお断り・変更する場合があります。<br>※これらの取り決めは、クーリング・オフおよび中途解約の権利を制限するものではありません。</td></tr>
</table>`;
const gaiyo=`<div class="pg"><h1>概要書面</h1>
<div class="lead">福袋チケット（特定継続的役務提供）について　― ご契約前にお渡しする書面です ―</div>
<div class="redbox" style="text-align:center;font-size:3.6mm">この書面の内容を十分にお読みください。</div>
${common(false)}${cooling}${chuto}
<div class="note">交付日：　　　　年　　月　　日　　担当：<span class="blank"></span></div></div>`;
const keiyaku=(label)=>`<div class="pg"><div class="tag">${label}</div><h1>契約書面</h1>
<div class="lead">福袋チケット（特定継続的役務提供）契約書</div>
<div class="redbox" style="text-align:center;font-size:3.6mm">この書面の内容を十分にお読みください。</div>
${common(true)}${cooling}${chuto}
<table><tr><th>契約締結日</th><td style="width:62mm">　　　　年　　月　　日</td><th>契約担当者</th><td></td></tr>
<tr><th>お客様氏名</th><td></td><th>お電話</th><td></td></tr>
<tr><th>お客様住所</th><td colspan="3"></td></tr></table>
<div class="note">上記の内容で契約し、本書面を受け取りました。　お客様署名：<span class="blank" style="min-width:60mm"></span></div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:1.5});
const run=async(name,body,shots)=>{fs.writeFileSync('h.html',`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
 await p.goto('file://'+process.cwd()+'/h.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 await p.pdf({path:`${OUT}/${name}.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true});
 const h=await p.evaluate(()=>[...document.querySelectorAll('.pg')].map(e=>e.scrollHeight));console.log(name,h);
 await p.screenshot({path:`${OUT}/${name}_プレビュー.png`,clip:{x:0,y:0,width:794,height:1123}});};
await run('概要書面_BCプラン',gaiyo);
await run('契約書面_BCプラン_お客様用と店舗控え',keiyaku('お客様用')+keiyaku('店舗控え'));
await b.close();})();
