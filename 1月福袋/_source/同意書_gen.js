const fs=require('fs');const {chromium}=require('playwright');const OUT=process.argv[2];
const items=[
 ['<b>返金について</b>','Aプランは、お客様のご都合による返金・払い戻し・現金への交換はできません。B・Cプランは、別紙の契約書面のとおり、クーリング・オフおよび中途解約ができます。'],
 ['<b>キャンセル</b>','ご予約の変更・キャンセルは、営業時間内（9:00〜17:00）にお電話（080-9365-7551）でご連絡ください。<b class="r">当日キャンセル（無断・15分以上の遅刻・当日の大幅な時間変更を含む）は1回分を消化</b>（Cプランはその月のフル施術1回分）、<b class="r">前日キャンセルは施術料金の50%</b>をいただきます。10分以上の遅刻は施術内容が変わる場合があります。'],
 ['<b>ご利用者</b>','チケットはご購入者様ご本人のみご利用いただけます。ご家族・ご友人への譲渡や共有はできません。'],
 ['<b>有効期限</b>','<b class="r">有効期限は、すべてのプランでご購入日から6ヶ月です。</b>期限を過ぎた残りの回数・期間は無効となります。期限の延長はできません。'],
 ['<b>プラン変更</b>','ご購入後のプラン変更、および差額の返金はできません。'],
 ['<b>対象メニュー</b>','パリジェンヌ・眉毛WAX・眉毛ナチュラルパーマ・フェイシャル（B・Cプランのみハリウッドブロウリフト〈HBL〉も対象）。'],
 ['<b>Cプラン</b>','通い放題はご購入時に定めた6ヶ月間のみ有効です。フル施術は毎月1回までで、翌月への繰り越しはできません。'],
 ['<b>施術について</b>','お肌・まつげ・眉毛の状態や体調によっては、施術をお断りする場合やメニューを変更させていただく場合があります。'],
 ['<b>併用</b>','他のクーポン・割引との併用はできません。'],
 ['<b>カード紛失</b>','チケットカードを紛失された場合はスタッフへお申し出ください。店舗の記録で確認いたします。'],
];
const html=`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>
@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&family=Shippori+Mincho:wght@800&display=swap');
@page{size:A4;margin:0}*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Zen Maru Gothic',sans-serif;color:#3a2a2a;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.pg{width:210mm;height:297mm;padding:12mm 16mm 10mm;position:relative}
.pg:before{content:'';position:absolute;inset:7mm;border:.5mm solid #b8913f;border-radius:2mm}
h1{font-family:'Shippori Mincho',serif;font-size:7.6mm;text-align:center;letter-spacing:.15em}
.sub{text-align:center;font-size:3.4mm;font-weight:700;color:#6f5f5c;margin-top:1.5mm}
.warn{margin:4mm 0 2.5mm;background:#b8232f;color:#fff;text-align:center;border-radius:1.5mm;padding:2.6mm 0;font-size:5mm;font-weight:900;letter-spacing:.05em}
.warn small{display:block;font-size:2.8mm;font-weight:700;margin-top:.6mm;opacity:.95}
ol{list-style:none;counter-reset:n}
li{counter-increment:n;display:flex;gap:2.5mm;font-size:3.05mm;line-height:1.5;padding:1mm 0;border-bottom:.2mm dashed #d8cbc0}
li:before{content:counter(n);flex:none;width:5mm;height:5mm;border-radius:50%;background:#b8913f;color:#fff;font-size:2.8mm;font-weight:900;display:flex;align-items:center;justify-content:center;margin-top:.3mm}
li .h{flex:none;width:21mm}
.r{color:#b8232f}.s{font-size:2.6mm;color:#6f5f5c}
.agree{margin-top:3mm;text-align:center;font-size:3.6mm;font-weight:900}
.cb{display:flex;align-items:center;justify-content:center;gap:2mm;margin-top:1.8mm;font-size:3.4mm;font-weight:900;color:#b8232f}
.cb i{width:5mm;height:5mm;border:.4mm solid #b8232f;display:inline-block}
table{width:100%;border-collapse:collapse;margin-top:3mm;font-size:3.2mm}
td{border:.3mm solid #9a8a86;padding:0 2.5mm;height:8.4mm}
td.l{width:27mm;background:#faf3ea;font-weight:900}
.shop{margin-top:3mm;display:flex;justify-content:space-between;font-size:2.8mm;font-weight:700;color:#6f5f5c}
.shop b{color:#b8232f}
.cut{margin-top:3.5mm;text-align:center;font-size:2.6mm;color:#9a8a86;letter-spacing:.05em}
.slip{margin-top:2.5mm;border:.4mm solid #b8913f;border-radius:1.5mm;padding:3mm 4mm}
.st{font-family:'Shippori Mincho',serif;font-size:4.6mm;display:flex;justify-content:space-between;align-items:center}
.st span{font-family:'Zen Maru Gothic';font-size:2.8mm;color:#fff;background:#b8913f;border-radius:99mm;padding:.4mm 3mm}
.sw{margin-top:2mm;background:#b8232f;color:#fff;font-weight:900;font-size:3.2mm;padding:1.6mm 3mm;border-radius:1mm;text-align:center}
.sg{display:grid;grid-template-columns:1fr 1fr;gap:2.6mm 6mm;margin-top:3mm;font-size:3.1mm;font-weight:700}
.sg div{display:flex;align-items:flex-end;gap:1.5mm}.sg i{flex:1;border-bottom:.25mm solid #9a8a86;height:4mm}
.sn{margin-top:2.2mm;font-size:2.6mm;line-height:1.65;color:#5a4a48;font-weight:700}
</style></head><body><div class="pg">
<h1>福袋チケット ご購入同意書</h1>
<div class="sub">2027年1月限定 福袋（A 5回チケット／B 11回チケット／C 6ヶ月通い放題）</div>
<div class="warn">ご購入前に、以下の内容を必ずご確認ください<small>返金・キャンセルのルールもこちらに記載しています</small></div>
<ol>${items.map(([h,t])=>`<li><span class="h">${h}</span><span>${t}</span></li>`).join('')}</ol>
<div class="agree">上記の内容（返金・キャンセルのルールを含む）をすべて確認し、同意のうえ購入します。</div>
<div class="cb"><i></i>返金・キャンセルのルールについて説明を受け、理解しました</div>
<table>
<tr><td class="l">ご記入日</td><td>　　　　年　　　月　　　日</td><td class="l">お電話番号</td><td></td></tr>
<tr><td class="l">ご署名</td><td colspan="3"></td></tr>
<tr><td class="l">ご購入プラン</td><td>□ A 30,000円　□ B 60,000円　□ C 90,000円</td><td class="l">お支払い</td><td>□現金 □カード □他</td></tr>
<tr><td class="l">有効期限</td><td>　　　　年　　　月　　　日まで<span style="font-size:2.4mm;color:#b8232f">（購入日から6ヶ月）</span></td><td class="l">担当スタッフ</td><td></td></tr>
</table>
<div class="shop"><span><b>+Smile. プリュスマイル</b>　熊本市東区尾ノ上1丁目38-24　TEL 080-9365-7551</span><span>店舗控え</span></div>
<div class="cut">✂ ― ― ― ― ― ― ― ― 切り取ってお客様へお渡しください ― ― ― ― ― ― ― ―</div>
<div class="slip">
 <div class="st">福袋チケット ご購入控え<span>お客様控え</span></div>
 <div class="sw">当日キャンセル（無断・15分以上の遅刻含む）は1回分消化／前日キャンセルは50%</div>
 <div class="sg">
  <div>お名前<i></i>様</div><div>ご購入日<i></i></div>
  <div>プラン　□A　□B　□C</div><div>有効期限<i></i>まで（6ヶ月）</div>
 </div>
 <div class="sn">・変更・キャンセルはお電話で（080-9365-7551／9:00〜17:00）　・Aプランはお客様都合の返金不可（B・Cは契約書面のとおり）<br>・ご本人様のみ有効（譲渡・共有不可）　・期限後の残り回数／期間は無効　・プラン変更不可<br>・他のクーポン・割引との併用不可　・ご来店時はチケットカードをお持ちください</div>
 <div class="shop" style="margin-top:2mm"><span><b>+Smile. プリュスマイル</b>　熊本市東区尾ノ上1丁目38-24　TEL 080-9365-7551</span></div>
</div>
</div></body></html>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:794,height:1123},deviceScaleFactor:2});
fs.writeFileSync('d.html',html);await p.goto('file://'+process.cwd()+'/d.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
await p.pdf({path:OUT+'/福袋_購入同意書_A4.pdf',format:'A4',printBackground:true,preferCSSPageSize:true});
await p.screenshot({path:OUT+'/福袋_購入同意書_プレビュー.png'});await b.close();})();
