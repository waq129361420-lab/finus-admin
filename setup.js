// Designer setup wizard, TEST VERSION (JUN 2026-12-01: 「把所有可以客製化…全部都做上去，我先做測試」).
// Static demo: nothing is saved and the live LINE bot is untouched. Every customization agreed so far (texts default to JUN's live copy, edits apply without approval):
// store (phone follows the store), isoPOS employee pick, reply-time hint, cut/perm slots (store standard
// pre-checked), one whole palette out of 16, and the three self-written lines (60 chars, defaults when blank).
(() => {
'use strict';
const THEMES = [{"id":"greige","name":"灰褐","note":"目前使用中","c":{"paper":"#F2F1EC","surface":"#FAF9F6","ink":"#302E2A","accent":"#5F5A52","muted":"#6E6A62","warn":"#A65D4E","line":"#DAD7D0"},"svc":{"洗剪":["#ECEAE3","#2D2C29","#5F5A52"],"燙髮":["#E3E1D9","#2D2C29","#5F5A52"],"染髮":["#D6D2C7","#2D2C29","#5F5A52"]},"rows":["#EEECE6","#E5E2DA","#DAD6CC","#CFCABE"]},{"id":"milktea","name":"奶茶","note":"溫暖、柔和","c":{"paper":"#F5EFE6","surface":"#FBF8F3","ink":"#3A2F25","accent":"#7A5E44","muted":"#6F6152","warn":"#A65D4E","line":"#E2D6C6"},"svc":{"洗剪":["#EAE2D6","#3F352B","#6F5C48"],"燙髮":["#DFD0BC","#3D2F22","#7E5F42"],"染髮":["#D2BCA3","#33261B","#664832"]},"rows":["#EFE8DD","#E5D9C8","#DACBB6","#CFBCA4"]},{"id":"mist","name":"霧藍","note":"乾淨、俐落","c":{"paper":"#EEF1F3","surface":"#F8FAFB","ink":"#26313A","accent":"#4D6577","muted":"#5F6B74","warn":"#A65D4E","line":"#D3DAE0"},"svc":{"洗剪":["#E6ECF0","#26313A","#4D6577"],"燙髮":["#D9E2E9","#22303B","#45607A"],"染髮":["#C9D6E0","#1F2C37","#3E5870"]},"rows":["#E9EEF2","#DEE6EC","#D2DDE5","#C5D3DD"]},{"id":"sage","name":"鼠尾草","note":"自然、清新","c":{"paper":"#EFF1EC","surface":"#F8FAF6","ink":"#2B322A","accent":"#566650","muted":"#636B5F","warn":"#A65D4E","line":"#D5DBCF"},"svc":{"洗剪":["#E7ECE2","#2B322A","#566650"],"燙髮":["#DCE3D5","#283024","#52624A"],"染髮":["#CED8C5","#232B20","#4A5A43"]},"rows":["#EAEEE5","#E0E6D9","#D4DCCB","#C8D2BD"]},{"id":"rose","name":"乾燥玫瑰","note":"溫柔、細膩","c":{"paper":"#F4EEEE","surface":"#FBF8F8","ink":"#3A2C2E","accent":"#7D5A5F","muted":"#6F6264","warn":"#9C4F43","line":"#E3D5D6"},"svc":{"洗剪":["#EEE4E4","#3A2C2E","#7D5A5F"],"燙髮":["#E5D6D7","#362729","#75525A"],"染髮":["#D9C4C6","#2F2124","#6A4950"]},"rows":["#F0E8E8","#E7DADB","#DDCDCE","#D2BFC1"]},{"id":"charcoal","name":"墨灰","note":"沉穩、男士風","c":{"paper":"#ECECEB","surface":"#F7F7F6","ink":"#1F1F1E","accent":"#3F3F3D","muted":"#5C5C5A","warn":"#A65D4E","line":"#D2D2D0"},"svc":{"洗剪":["#E6E6E4","#1F1F1E","#3F3F3D"],"燙髮":["#D9D9D6","#1C1C1B","#3A3A38"],"染髮":["#C9C9C5","#181817","#353533"]},"rows":["#E8E8E6","#DCDCD9","#D0D0CC","#C3C3BF"]},{"id":"caramel","name":"焦糖","note":"香甜、溫潤","c":{"paper":"#F2F0EE","surface":"#FAF9F8","ink":"#332E29","accent":"#815C37","muted":"#787069","warn":"#9C4F43","line":"#DDD9D4"},"svc":{"洗剪":["#EDE8E3","#312B25","#86613C"],"燙髮":["#E4DDD6","#312B25","#86613C"],"染髮":["#D9D0C6","#312B25","#86613C"]},"rows":["#F0EDEA","#E8E3DE","#E0D9D2","#D7CFC6"]},{"id":"apricot","name":"杏桃","note":"明亮、親切","c":{"paper":"#F2EFED","surface":"#FAF8F7","ink":"#352C27","accent":"#8D4F2A","muted":"#7A6E66","warn":"#9C4F43","line":"#DED7D3"},"svc":{"洗剪":["#EEE6E2","#332924","#92542F"],"燙髮":["#E6DAD3","#332924","#92542F"],"染髮":["#DDCCC3","#332924","#92542F"]},"rows":["#F1ECE9","#EAE1DC","#E2D6D0","#DACBC3"]},{"id":"coral","name":"珊瑚","note":"活潑、有朝氣","c":{"paper":"#F2EEED","surface":"#FAF8F7","ink":"#342A28","accent":"#893E2E","muted":"#796A67","warn":"#9C4F43","line":"#DED5D3"},"svc":{"洗剪":["#EEE4E2","#332724","#8E4334"],"燙髮":["#E5D7D4","#332724","#8E4334"],"染髮":["#DCC8C4","#332724","#8E4334"]},"rows":["#F1EBE9","#E9DFDD","#E1D3D0","#D9C7C4"]},{"id":"peach","name":"蜜桃粉","note":"甜美、可愛","c":{"paper":"#F2EEEF","surface":"#FAF8F8","ink":"#33292B","accent":"#813749","muted":"#78696C","warn":"#9C4F43","line":"#DDD4D7"},"svc":{"洗剪":["#EDE3E6","#312528","#863C4E"],"燙髮":["#E4D6D9","#312528","#863C4E"],"染髮":["#D9C6CB","#312528","#863C4E"]},"rows":["#F0EAEC","#E8DEE0","#E0D2D5","#D7C6CA"]},{"id":"lavender","name":"薰衣草","note":"浪漫、柔和","c":{"paper":"#EFEEF1","surface":"#F9F8F9","ink":"#2D2A31","accent":"#584375","muted":"#6F6B75","warn":"#9C4F43","line":"#D8D6DC"},"svc":{"洗剪":["#E8E5EB","#2B272F","#5D487A"],"燙髮":["#DCD8E1","#2B272F","#5D487A"],"染髮":["#CFC9D6","#2B272F","#5D487A"]},"rows":["#EDEBEF","#E2E0E6","#D8D4DD","#CEC9D4"]},{"id":"plum","name":"霧紫","note":"優雅、有質感","c":{"paper":"#F0EFF1","surface":"#F9F8F9","ink":"#2F2B30","accent":"#654A6E","muted":"#726C74","warn":"#9C4F43","line":"#DAD7DB"},"svc":{"洗剪":["#E9E6EA","#2D282E","#6A4F73"],"燙髮":["#DED9E0","#2D282E","#6A4F73"],"染髮":["#D2CBD4","#2D282E","#6A4F73"]},"rows":["#EEECEF","#E4E0E5","#DAD5DC","#D1CAD3"]},{"id":"wine","name":"酒紅","note":"成熟、高級","c":{"paper":"#F2EEEE","surface":"#FAF8F8","ink":"#32292B","accent":"#7D3B46","muted":"#77696C","warn":"#9C4F43","line":"#DDD5D6"},"svc":{"洗剪":["#ECE4E5","#312628","#82404B"],"燙髮":["#E3D6D8","#312628","#82404B"],"染髮":["#D8C7CA","#312628","#82404B"]},"rows":["#F0EAEB","#E7DEE0","#DFD3D5","#D6C7C9"]},{"id":"matcha","name":"抹茶","note":"日系、清爽","c":{"paper":"#F0F1EE","surface":"#F9F9F8","ink":"#2E312A","accent":"#607543","muted":"#6E7369","warn":"#9C4F43","line":"#D9DCD6"},"svc":{"洗剪":["#E9EBE5","#2C2F27","#627646"],"燙髮":["#DDE1D8","#2C2F27","#627646"],"染髮":["#D1D6C9","#2C2F27","#627646"]},"rows":["#EEEFEB","#E4E6E0","#DADDD4","#D0D4C9"]},{"id":"forest","name":"深綠","note":"穩重、自然","c":{"paper":"#EFF1F0","surface":"#F8F9F9","ink":"#2B312E","accent":"#47705C","muted":"#6A726E","warn":"#9C4F43","line":"#D6DBD9"},"svc":{"洗剪":["#E5EBE8","#282F2B","#4C7561"],"燙髮":["#D9E0DD","#282F2B","#4C7561"],"染髮":["#CBD5D0","#282F2B","#4C7561"]},"rows":["#EBEFED","#E0E6E3","#D5DDD9","#CAD3CF"]},{"id":"navy","name":"海軍藍","note":"專業、經典","c":{"paper":"#EEEFF2","surface":"#F8F8FA","ink":"#292D32","accent":"#3B567D","muted":"#696F77","warn":"#9C4F43","line":"#D5D8DD"},"svc":{"洗剪":["#E4E7EC","#262A31","#405B82"],"燙髮":["#D6DCE3","#262A31","#405B82"],"染髮":["#C7CED8","#262A31","#405B82"]},"rows":["#EAEDF0","#DEE2E7","#D3D8DF","#C7CDD6"]}];
const STORES = {minsheng: {name: '民生店', phone: '03-3366766', staff: ['峻', 'VJ', 'Amy（示範）']}, andong: {name: '安東店', phone: '03-3366767', staff: ['（第一次呼叫 API 時讀取）']}};
const HOURS = []; for (let h = 12; h <= 20; h++) for (const m of ['00', '30']) if (!(h === 20 && m === '30')) HOURS.push(String(h).padStart(2, '0') + ':' + m);
const STD = {cut: ['12:30','13:30','14:30','15:30','16:30','17:30','18:00','18:30','19:00','19:30'], perm: ['12:00','13:00','14:00','15:00','16:00','17:00','18:00']};
const DEF = {
 remind: '這個時段是特別幫你留的，約好了就盡量不要臨時取消，謝謝你。',
 change: '要改時間的話，提前一天跟{n}說就好。',
 notice: '要改期或取消，提前 24 小時 LINE 跟{n}說。',
 wait: '收到～請直接留下你的需求，我忙完會親自回覆你。'};
const FIELDS = [['remind', '約好時的提醒', '「預約成功」通知上（之後加入）'], ['change', '改時間的說明', '「預約成功」通知上（之後加入）'],
 ['notice', '最後一步的注意事項', '「還差最後一步喔」卡片最下面的紅字'], ['wait', '等回覆時的回覆', '客人按「等回覆」之後']];
const S = {name: '', store: 'minsheng', staff: '', reply: '晚上 9:00', cut: [...STD.cut], perm: [...STD.perm], theme: 'greige', remind: null, change: null, notice: null, wait: null, step: 0};
const STEPS = ['基本資料', '可約時段', '配色', '自訂文字', '預覽並完成'];
const main = document.getElementById('main'), nav = document.getElementById('steps');
const h = (t, a = {}, ...k) => { const e = document.createElement(t); for (const [x, v] of Object.entries(a || {})) { if (v == null || v === false) continue; if (x === 'class') e.className = v; else if (x === 'style') Object.assign(e.style, v); else if (x.startsWith('on')) e.addEventListener(x.slice(2), v); else e.setAttribute(x, v === true ? '' : v); } for (const c of k.flat()) if (c != null && c !== false) e.append(c instanceof Node ? c : String(c)); return e; };
const card = (title, ...k) => h('section', {class: 'card'}, title ? h('h2', null, title) : null, ...k);
const theme = () => THEMES.find(t => t.id === S.theme);
const who = () => (S.name || '').trim() || '設計師';
const fill = k => DEF[k].replaceAll('{n}', who());
const line = k => (S[k] == null ? fill(k) : S[k].trim() || fill(k));
const go = i => { S.step = i; render(); window.scrollTo(0, 0); };
const navBtns = () => h('div', {class: 'nav'}, S.step > 0 ? h('button', {class: 'btn', onclick: () => go(S.step - 1)}, '上一步') : h('span'), S.step < STEPS.length - 1 ? h('button', {class: 'btn primary', onclick: () => go(S.step + 1)}, '下一步') : null);
function field(label, input, hint) { return h('label', {class: 'f'}, label, input, hint ? h('span', {class: 'hint'}, hint) : null); }
function grid(kind) { return h('div', {class: 'grid3'}, ...HOURS.map(t => h('label', {class: 'slot'}, h('input', {type: 'checkbox', id: kind + t, checked: S[kind].includes(t), onchange: e => { S[kind] = e.target.checked ? [...S[kind], t].sort() : S[kind].filter(x => x !== t); }}), t))); }
const screens = [
 () => card('1 基本資料',
   field('設計師稱呼', h('input', {type: 'text', id: 'nm', value: S.name, placeholder: '例如 VJ', maxlength: 12, oninput: e => S.name = e.target.value}), '客人在 LINE 看到的名字'),
   field('服務店別', h('select', {id: 'st', onchange: e => { S.store = e.target.value; S.staff = ''; render(); }}, ...Object.entries(STORES).map(([k, v]) => h('option', {value: k, selected: S.store === k}, v.name + '（' + v.phone + '）'))), '卡片上的電話會自動用這家店的'),
   field('在 isoPOS 是哪一位', h('select', {id: 'sf', onchange: e => S.staff = e.target.value}, h('option', {value: ''}, '請選擇'), ...STORES[S.store].staff.map(x => h('option', {value: x, selected: S.staff === x}, x))), '從 isoPOS 自動抓的名單，不用打字'),
   navBtns()),
 () => card('2 可約時段', h('p', {class: 'muted small'}, '已經先勾好店內標準，只改跟別人不一樣的地方。'), h('h3', null, '洗剪'), grid('cut'), h('h3', null, '燙髮／染髮'), grid('perm'),
   h('button', {class: 'btn', onclick: () => { S.cut = [...STD.cut]; S.perm = [...STD.perm]; render(); }}, '恢復店內標準'), navBtns()),
 () => card('3 配色', h('p', {class: 'muted small'}, '整組選，不能單獨改顏色。'), h('div', {class: 'pal'}, ...THEMES.map(t => h('button', {class: S.theme === t.id ? 'on' : '', onclick: () => { S.theme = t.id; render(); }},
   h('div', {class: 'bar'}, ...[t.c.surface, ...Object.values(t.svc).map(s => s[0]), ...t.rows, t.c.accent].map(c => h('i', {style: {background: c}}))), h('span', null, t.name)))), preview(['svc']), navBtns()),
 () => card('4 自訂文字', h('p', {class: 'muted small'}, '已經先填好峻現在用的句子，直接在上面改就好；每句最多 60 字，清空就會用回預設句。改完立刻生效，不用峻核准。'),
   ...FIELDS.map(([k, l, where]) => {
     const val = S[k] == null ? fill(k) : S[k];
     const cnt = h('div', {class: 'cnt'}, val.length + ' / 60');
     return [field(l, h('textarea', {id: 'tx' + k, maxlength: 60, oninput: e => { S[k] = e.target.value; cnt.textContent = e.target.value.length + ' / 60'; }}, val), where), cnt]; }).flat(),
   h('button', {class: 'btn', onclick: () => { for (const [k] of FIELDS) S[k] = null; render(); }}, '全部恢復預設'), navBtns()),
 () => card('5 預覽並完成', h('p', {class: 'muted small'}, '這是客人在 LINE 上會看到的樣子：'), preview(['svc', 'time', 'final', 'wait']), h('h3', null, '設定總整理'), h('dl', {class: 'rows'}, ...[['稱呼', S.name || '（未填）'], ['店別', STORES[S.store].name + ' ' + STORES[S.store].phone], ['isoPOS', S.staff || '（未選）'], ['洗剪時段', S.cut.length + ' 個'], ['燙染時段', S.perm.length + ' 個'], ['配色', theme().name], ['自訂文字', FIELDS.filter(([k]) => S[k] != null && S[k].trim() && S[k].trim() !== fill(k)).length + ' 句有修改']].flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)])),
   h('button', {class: 'btn primary', onclick: e => { e.target.replaceWith(h('p', {class: 'ok'}, '✓ 設定完成（測試版不會儲存）。正式版：完成後直接開放給客人，不用峻核准；時段和文字之後也可以隨時自己改。')); }}, '完成設定'), navBtns())
];
function preview(parts) {
 const t = theme(), c = t.c, n = who(), st = STORES[S.store];
 const b = (...k) => h('div', {class: 'bub', style: {background: c.surface, color: c.ink}}, ...k);
 const tx = (v, color, size) => h('div', {style: {color, fontSize: size || '13px'}}, v);
 const kv = rows => h('div', {style: {background: t.c.paper, borderRadius: '10px', padding: '10px', display: 'grid', gap: '4px'}}, ...rows.map(([k, v]) => h('div', {style: {display: 'flex', justifyContent: 'space-between', gap: '8px', fontSize: '13px'}}, h('span', {style: {color: c.muted}}, k), h('b', null, v))));
 const btn = (v, solid) => h('div', {style: {background: solid ? c.accent : 'transparent', color: solid ? c.surface : c.accent, border: '1px solid ' + c.accent, borderRadius: '10px', padding: '9px', textAlign: 'center', fontWeight: 700, fontSize: '14px'}}, v);
 const time = S.cut[1] || '13:30', out = [];
 if (parts.includes('svc')) out.push(b(h('div', {class: 'h'}, '想做什麼服務？'), ...Object.entries({洗剪: ['單純洗剪', '洗剪＋護髮'], 燙髮: ['燙髮', '燙髮＋護髮'], 染髮: ['染髮', '染髮＋護髮']}).map(([k, it]) => h('div', null, h('div', {style: {color: t.svc[k][2], fontSize: '12px', fontWeight: 700}}, k), h('div', {class: 'cr'}, ...it.map(x => h('span', {class: 'cp', style: {background: t.svc[k][0], color: t.svc[k][1]}}, x)))))));
 if (parts.includes('time')) out.push(h('div', {class: 'me'}, '洗剪＋護髮'), b(tx('最近可約・左右滑動，點時間就好', c.muted, '11px'), h('div', {class: 'h'}, '選時段・洗剪'), ...['12/3（四）', '12/4（五）', '12/5（六）'].map((d, i) => h('div', {class: 'cr', style: {alignItems: 'center'}}, h('b', {style: {fontSize: '13px', width: '76px'}}, d), ...S.cut.slice(i * 3, i * 3 + 3).map(x => h('span', {class: 'cp', style: {background: t.rows[i], color: c.ink}}, x)))), tx('一排是最近 9 天，往右滑到最後可以看更晚的日期', c.muted, '12px')),
  b(h('div', {class: 'h'}, '想約更晚？'), tx('點日期範圍看看', c.muted, '12px'), h('div', {class: 'cr'}, ...['12/13～12/22', '12/23～12/31', '1月'].map(x => h('span', {class: 'cp', style: {background: t.rows[1], color: c.ink}}, x)))));
 if (parts.includes('final')) out.push(h('div', {class: 'me'}, '12/3（四）' + time), b(tx('FINUS × ' + n, c.muted, '11px'), h('div', {class: 'h'}, '還差最後一步喔'), tx('目前還沒完成預約', c.warn),
   h('div', {style: {background: c.surface, borderRadius: '10px', padding: '10px'}}, h('b', null, '12/3（四）' + time + '・洗剪＋護髮'), h('div', {style: {color: c.muted, fontSize: '12px'}}, n + '・FINUS ' + st.name)),
   btn('前往完成預約', true), tx('今天 22:30 前有效，只限你本人使用', c.muted, '12px'), btn('重新選擇'),
   tx('老顧客選「已有帳號」，第一次來先註冊。' + n + '確認後才算約好喔。', c.ink, '12px'), tx(line('notice'), c.warn, '12px')));
 if (parts.includes('wait')) out.push(h('div', {class: 'me'}, '等' + n + '回覆'), b(tx(line('wait'), c.ink, '14px')));
 return h('div', {class: 'chat'}, ...out);
}
function render() {
 nav.replaceChildren(...STEPS.map((s, i) => h('button', {class: i === S.step ? 'on' : i < S.step ? 'done' : '', onclick: () => go(i)}, (i + 1) + ' ' + s)));
 main.replaceChildren(screens[S.step]());
}
render();
})();
