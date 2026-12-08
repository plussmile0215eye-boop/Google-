const fs=require('fs');const {chromium}=require('playwright');const OUT=process.argv[2];
const css=`@import url('https://fonts.googleapis.com/css2?family=Zen+Maru+Gothic:wght@500;700;900&display=swap');
@page{size:A4;margin:11mm 13mm}*{margin:0;padding:0;box-sizing:border-box}
body{font-family:'Zen Maru Gothic',sans-serif;color:#222;font-size:3.05mm;line-height:1.55;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.doc{page-break-after:always;position:relative}.doc:last-child{page-break-after:auto}
h1{font-size:5.6mm;text-align:center;letter-spacing:.15em;font-weight:900}
.lead{text-align:center;font-size:3mm;margin-top:.8mm}
.read{border:.6mm solid #d0101b;color:#d0101b;text-align:center;font-weight:900;font-size:3.6mm;padding:1.6mm;margin:2.5mm 0}
h2{font-size:3.5mm;font-weight:900;margin:3mm 0 1mm;padding-left:2mm;border-left:1.2mm solid #8a7470;page-break-after:avoid}
.red{border:.6mm solid #d0101b;color:#d0101b;padding:2mm 3mm;font-weight:700;page-break-inside:avoid}
ul,ol{padding-left:5mm}
.b{display:inline-block;border-bottom:.3mm solid #333;min-width:30mm;height:4mm;vertical-align:bottom}
.tag{position:absolute;right:0;top:0;border:.4mm solid #333;padding:.4mm 3mm;font-weight:900}
table{width:100%;border-collapse:collapse;margin-top:1mm;page-break-inside:avoid}td,th{border:.3mm solid #666;padding:1mm 2mm;text-align:left;vertical-align:top}th{background:#f2ede8;width:30mm}
.sign{page-break-inside:avoid}
.small{font-size:3mm;color:#444}`;
const ADDR='〒862-0913 熊本県熊本市東区尾ノ上1丁目38-24（理容室横・1階）';
const TEL='080-9365-7551';
const menu='パリジェンヌ／眉毛WAX／眉毛ナチュラルパーマ／フェイシャル／ハリウッドブロウリフト（HBL）';
const cooling=`<div class="red"><div style="font-size:3.5mm;font-weight:900;margin-bottom:.8mm">【クーリング・オフについて】</div><ol>
<li>お客様は、契約書面を受領した日を含めて8日間は、書面または電磁的記録（メール・公式LINE等）により、無条件で本契約の解除（クーリング・オフ）を行うことができます。</li>
<li>クーリング・オフの効力は、書面または電磁的記録を発信した時（郵便の消印日付または送信日時）から生じます。</li>
<li>クーリング・オフに伴う損害賠償または違約金の支払いを請求することはありません。</li>
<li>すでに施術が提供されている場合であっても、当該施術の対価その他の金銭の支払いを請求することはありません。</li>
<li>すでに受領している代金がある場合は、速やかに全額を返還いたします。</li>
<li>事業者による不実告知や威迫により誤認・困惑してクーリング・オフを行わなかった場合は、改めてクーリング・オフができる旨の書面を受領した日を含めて8日間を経過するまで、クーリング・オフが可能です。</li></ol>
<div style="margin-top:1mm">【通知先】郵送：${ADDR}　+Smile.（プリュスマイル）宛<br>メール：hiraki@smile-eye.jp　公式LINE：@eey7298l</div></div>`;
const chuto=`<p>クーリング・オフ期間経過後であっても、契約期間内であればいつでも将来に向かって本契約を中途解約することができます。その場合、受領済みの代金から以下の金額を差し引いた残額を返還いたします。</p>
<ul><li><b>施術開始前</b>：解約手数料 20,000円</li><li><b>施術開始後</b>：すでに提供された施術の対価（※1）＋ 解約手数料（※2）</li></ul>
<p>（※1）提供済みの対価の計算方法　Bプラン：1回単価 5,454円 × 利用回数／Cプラン：1ヶ月単価 15,000円 × 経過月数（1ヶ月未満の端数は日割り計算）<br>
（※2）解約手数料の上限：20,000円 または 契約残額（支払総額 − 提供済み対価）の10%に相当する額 のいずれか低い額<br>
<span class="small">例）Bプランを3回利用後に解約：60,000円 −（5,454円×3回＝16,362円）−（残額43,638円の10%＝4,363円）＝ 39,275円を返還</span></p>`;
const tokuyaku=`<ol>
<li>有効期限を過ぎた未消化分については権利が消滅します（ただし、法令に基づくクーリング・オフおよび中途解約の権利を妨げるものではありません）。</li>
<li>チケットはご契約者様ご本人のみご利用いただけます（譲渡・共有不可）。他のクーポン・割引との併用はできません。</li>
<li>予約の変更・キャンセルは、営業時間内（9:00〜17:00）にお電話（080-9365-7551）でご連絡ください。キャンセルの扱いは当店のキャンセルポリシーによります。
<ul><li><b>当日キャンセル</b>（無断キャンセル、15分以上の遅刻、当日の大幅な時間変更を含む）：Bプランはチケット1回分、Cプランはその月のフル施術1回分を消化扱いとします。</li>
<li><b>前日キャンセル</b>：ご予約メニューの施術料金の50%をいただきます（Bプランは1回単価5,454円の50%＝2,727円）。</li>
<li>10分以上の遅刻の場合、施術内容が変更になる場合があります。遅れる場合は、ご来店前に必ずお電話ください。</li></ul>
ただし、法定の中途解約時の精算においては、実際に提供された施術の対価のみを差し引きます。</li>
<li>皮膚疾患・アレルギー・妊娠中・直近の美容医療施術歴・服薬などがある場合は、必ず施術前にお申し出ください。お肌や体調の状態により、施術をお断り・変更する場合があります。</li></ol>`;
const plans=`<p>対象メニュー（B・C共通）：${menu}<br>1回あたりの標準施術時間：約60〜90分（選択メニューにより異なります）</p>
<table><tr><th>□ Bプラン<br>11回チケット</th><td>回数：全11回<br>契約期間（有効期限）：　　　　年　　月　　日 〜 　　　　年　　月　　日（□6ヶ月間　□1年間）</td></tr>
<tr><th>□ Cプラン<br>6ヶ月 通い放題</th><td>利用条件：契約期間中、対象メニューの施術をご利用いただけます（フル施術は毎月1回まで。その他の制限：<span class="b" style="min-width:45mm"></span>）<br>契約期間：　　　　年　　月　　日 〜 　　　　年　　月　　日（6ヶ月間）</td></tr></table>`;
const pay=`<table><tr><th>入会金</th><td>0円</td></tr>
<tr><th>施術料金（税込）</th><td>□ Bプラン：60,000円（1回あたり換算単価 5,454円）<br>□ Cプラン：90,000円（1ヶ月あたり換算単価 15,000円）</td></tr>
<tr><th>関連商品</th><td>なし（購入義務のある化粧品等はございません）</td></tr>
<tr><th>支払総額（税込）</th><td><span class="b" style="min-width:35mm"></span> 円（上記以外にお支払いいただく金銭はありません）</td></tr>
<tr><th>支払時期・方法</th><td>契約締結時に一括払い：□現金　□クレジットカード　□QR決済・電子マネー</td></tr></table>`;
const koben=`<ul><li>クレジットカードの分割払い等（割賦購入あっせん）をご利用の場合、事業者に対して生じている事由をもって、クレジット会社からの支払請求を拒むことができます（抗弁権の接続）。</li><li>前受金の保全措置は講じておりません。</li></ul>`;
const jigyo=`<table><tr><th>店舗名（屋号）</th><td>+Smile.（プリュスマイル）</td></tr><tr><th>代表者氏名</th><td>田中 詩織</td></tr>
<tr><th>所在地</th><td>${ADDR}</td></tr><tr><th>電話番号</th><td>${TEL}</td></tr></table>`;
const gaiyo=`<div class="doc"><h1>特定継続的役務提供 概要書面</h1><div class="lead">（事前説明書）</div>
<div class="read">この書面の内容を十分にお読みください。</div>
<p>交付日：　　　　年　　月　　日　　お客様氏名：<span class="b" style="min-width:50mm"></span> 様　　説明担当者：<span class="b"></span></p>
<p style="margin-top:1.5mm">本概要書面は、特定商取引に関する法律第42条第1項に基づき、契約締結前に契約内容の概要をご説明するものです。内容を十分にご確認のうえ、ご検討ください。</p>
<h2>1. 事業者情報</h2>${jigyo}
<h2>2. 役務（施術）の内容・期間・回数</h2>${plans}
<h2>3. 支払総額・内訳・支払方法</h2>${pay}
<h2>4. クーリング・オフに関する事項</h2>${cooling}
<h2>5. 中途解約に関する事項</h2>${chuto}
<h2>6. 抗弁権の接続・前受金の保全措置</h2>${koben}
<h2>7. その他の特約</h2>${tokuyaku}</div>`;
const keiyaku=(label)=>`<div class="doc"><div class="tag">${label}</div><h1>特定継続的役務提供 契約書面</h1>
<div class="read">この書面の内容を十分にお読みください。</div>
<p>契約締結日：　　　　年　　月　　日</p>
<p style="margin-top:1mm">特定商取引に関する法律第42条第2項に基づき、以下の内容にて契約を締結いたします。本書面を2通作成し、甲（事業者）・乙（お客様）各1通を保有するものとします。</p>
<h2>第1条（契約内容・支払総額）</h2><p>甲は乙に対し、以下の内容にてエステティック施術（以下「本役務」）を提供し、乙はこれに対し代金を支払います。</p>${plans}${pay}
<h2>第2条（クーリング・オフに関する事項）</h2>${cooling}
<h2>第3条（中途解約に関する事項）</h2>${chuto}
<h2>第4条（抗弁権の接続・前受金の保全措置）</h2>${koben}
<h2>第5条（特約・施術上の注意事項）</h2>${tokuyaku}
<h2>第6条（個人情報・紛争の解決）</h2><ol><li>甲は、本契約により取得した乙の個人情報を、施術の提供およびサロンからのご連絡の目的以外には使用しません。</li><li>本契約に関して紛争が生じた場合は、甲乙誠実に協議のうえ解決するものとし、裁判による場合は法令の定める裁判所によるものとします。</li></ol>
<div class="sign"><h2>契約当事者 署名欄</h2>
<table><tr><th>甲（事業者）</th><td>+Smile.（プリュスマイル）<br>${ADDR}　TEL ${TEL}<br>代表者氏名：田中 詩織　　　　印<br>契約担当者氏名：<span class="b" style="min-width:45mm"></span></td></tr>
<tr><th>乙（お客様）</th><td>私は、事前に概要書面の交付を受けて内容の説明を受けたうえ、本契約書面を受領し、上記内容にて契約を締結いたします。<br>
ご住所：〒<span class="b" style="min-width:18mm"></span> <span class="b" style="min-width:95mm"></span><br>
お名前（ご署名）：<span class="b" style="min-width:60mm"></span>　お電話番号：<span class="b" style="min-width:40mm"></span><br>
□ 18歳以上です（18歳未満の方は保護者の同意が必要です）</td></tr></table></div></div>`;
(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:794,height:1123}});
const run=async(name,body)=>{fs.writeFileSync('h2.html',`<!DOCTYPE html><html lang="ja"><head><meta charset="utf-8"><style>${css}</style></head><body>${body}</body></html>`);
 await p.goto('file://'+process.cwd()+'/h2.html');await p.evaluate(()=>document.fonts.ready);await p.waitForTimeout(800);
 await p.pdf({path:`${OUT}/${name}.pdf`,format:'A4',printBackground:true,preferCSSPageSize:true});};
await run('概要書面_BCプラン',gaiyo);
await run('契約書面_BCプラン_お客様用と店舗控え',keiyaku('お客様用')+keiyaku('店舗控え'));
await b.close();})();
