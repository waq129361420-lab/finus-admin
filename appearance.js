// V148 我的設定: the same palette + text editor for the owner (設定) and designers (designer.html). The palettes are the
// 16 approved presets (JUN: 「顏色可以多沒關係」); the preview is what customers see in LINE.
(function () {
const THEMES = [{"id":"greige","name":"灰褐","note":"目前使用中","c":{"paper":"#F2F1EC","surface":"#FAF9F6","ink":"#302E2A","accent":"#5F5A52","muted":"#6E6A62","warn":"#A65D4E","line":"#DAD7D0"},"svc":{"洗剪":["#ECEAE3","#2D2C29","#5F5A52"],"燙髮":["#E3E1D9","#2D2C29","#5F5A52"],"染髮":["#D6D2C7","#2D2C29","#5F5A52"]},"rows":["#EEECE6","#E5E2DA","#DAD6CC","#CFCABE"]},{"id":"milktea","name":"奶茶","note":"溫暖、柔和","c":{"paper":"#F5EFE6","surface":"#FBF8F3","ink":"#3A2F25","accent":"#7A5E44","muted":"#6F6152","warn":"#A65D4E","line":"#E2D6C6"},"svc":{"洗剪":["#EAE2D6","#3F352B","#6F5C48"],"燙髮":["#DFD0BC","#3D2F22","#7E5F42"],"染髮":["#D2BCA3","#33261B","#664832"]},"rows":["#EFE8DD","#E5D9C8","#DACBB6","#CFBCA4"]},{"id":"mist","name":"霧藍","note":"乾淨、俐落","c":{"paper":"#EEF1F3","surface":"#F8FAFB","ink":"#26313A","accent":"#4D6577","muted":"#5F6B74","warn":"#A65D4E","line":"#D3DAE0"},"svc":{"洗剪":["#E6ECF0","#26313A","#4D6577"],"燙髮":["#D9E2E9","#22303B","#45607A"],"染髮":["#C9D6E0","#1F2C37","#3E5870"]},"rows":["#E9EEF2","#DEE6EC","#D2DDE5","#C5D3DD"]},{"id":"sage","name":"鼠尾草","note":"自然、清新","c":{"paper":"#EFF1EC","surface":"#F8FAF6","ink":"#2B322A","accent":"#566650","muted":"#636B5F","warn":"#A65D4E","line":"#D5DBCF"},"svc":{"洗剪":["#E7ECE2","#2B322A","#566650"],"燙髮":["#DCE3D5","#283024","#52624A"],"染髮":["#CED8C5","#232B20","#4A5A43"]},"rows":["#EAEEE5","#E0E6D9","#D4DCCB","#C8D2BD"]},{"id":"rose","name":"乾燥玫瑰","note":"溫柔、細膩","c":{"paper":"#F4EEEE","surface":"#FBF8F8","ink":"#3A2C2E","accent":"#7D5A5F","muted":"#6F6264","warn":"#9C4F43","line":"#E3D5D6"},"svc":{"洗剪":["#EEE4E4","#3A2C2E","#7D5A5F"],"燙髮":["#E5D6D7","#362729","#75525A"],"染髮":["#D9C4C6","#2F2124","#6A4950"]},"rows":["#F0E8E8","#E7DADB","#DDCDCE","#D2BFC1"]},{"id":"charcoal","name":"墨灰","note":"沉穩、男士風","c":{"paper":"#ECECEB","surface":"#F7F7F6","ink":"#1F1F1E","accent":"#3F3F3D","muted":"#5C5C5A","warn":"#A65D4E","line":"#D2D2D0"},"svc":{"洗剪":["#E6E6E4","#1F1F1E","#3F3F3D"],"燙髮":["#D9D9D6","#1C1C1B","#3A3A38"],"染髮":["#C9C9C5","#181817","#353533"]},"rows":["#E8E8E6","#DCDCD9","#D0D0CC","#C3C3BF"]},{"id":"caramel","name":"焦糖","note":"香甜、溫潤","c":{"paper":"#F2F0EE","surface":"#FAF9F8","ink":"#332E29","accent":"#815C37","muted":"#787069","warn":"#9C4F43","line":"#DDD9D4"},"svc":{"洗剪":["#EDE8E3","#312B25","#86613C"],"燙髮":["#E4DDD6","#312B25","#86613C"],"染髮":["#D9D0C6","#312B25","#86613C"]},"rows":["#F0EDEA","#E8E3DE","#E0D9D2","#D7CFC6"]},{"id":"apricot","name":"杏桃","note":"明亮、親切","c":{"paper":"#F2EFED","surface":"#FAF8F7","ink":"#352C27","accent":"#8D4F2A","muted":"#7A6E66","warn":"#9C4F43","line":"#DED7D3"},"svc":{"洗剪":["#EEE6E2","#332924","#92542F"],"燙髮":["#E6DAD3","#332924","#92542F"],"染髮":["#DDCCC3","#332924","#92542F"]},"rows":["#F1ECE9","#EAE1DC","#E2D6D0","#DACBC3"]},{"id":"coral","name":"珊瑚","note":"活潑、有朝氣","c":{"paper":"#F2EEED","surface":"#FAF8F7","ink":"#342A28","accent":"#893E2E","muted":"#796A67","warn":"#9C4F43","line":"#DED5D3"},"svc":{"洗剪":["#EEE4E2","#332724","#8E4334"],"燙髮":["#E5D7D4","#332724","#8E4334"],"染髮":["#DCC8C4","#332724","#8E4334"]},"rows":["#F1EBE9","#E9DFDD","#E1D3D0","#D9C7C4"]},{"id":"peach","name":"蜜桃粉","note":"甜美、可愛","c":{"paper":"#F2EEEF","surface":"#FAF8F8","ink":"#33292B","accent":"#813749","muted":"#78696C","warn":"#9C4F43","line":"#DDD4D7"},"svc":{"洗剪":["#EDE3E6","#312528","#863C4E"],"燙髮":["#E4D6D9","#312528","#863C4E"],"染髮":["#D9C6CB","#312528","#863C4E"]},"rows":["#F0EAEC","#E8DEE0","#E0D2D5","#D7C6CA"]},{"id":"lavender","name":"薰衣草","note":"浪漫、柔和","c":{"paper":"#EFEEF1","surface":"#F9F8F9","ink":"#2D2A31","accent":"#584375","muted":"#6F6B75","warn":"#9C4F43","line":"#D8D6DC"},"svc":{"洗剪":["#E8E5EB","#2B272F","#5D487A"],"燙髮":["#DCD8E1","#2B272F","#5D487A"],"染髮":["#CFC9D6","#2B272F","#5D487A"]},"rows":["#EDEBEF","#E2E0E6","#D8D4DD","#CEC9D4"]},{"id":"plum","name":"霧紫","note":"優雅、有質感","c":{"paper":"#F0EFF1","surface":"#F9F8F9","ink":"#2F2B30","accent":"#654A6E","muted":"#726C74","warn":"#9C4F43","line":"#DAD7DB"},"svc":{"洗剪":["#E9E6EA","#2D282E","#6A4F73"],"燙髮":["#DED9E0","#2D282E","#6A4F73"],"染髮":["#D2CBD4","#2D282E","#6A4F73"]},"rows":["#EEECEF","#E4E0E5","#DAD5DC","#D1CAD3"]},{"id":"wine","name":"酒紅","note":"成熟、高級","c":{"paper":"#F2EEEE","surface":"#FAF8F8","ink":"#32292B","accent":"#7D3B46","muted":"#77696C","warn":"#9C4F43","line":"#DDD5D6"},"svc":{"洗剪":["#ECE4E5","#312628","#82404B"],"燙髮":["#E3D6D8","#312628","#82404B"],"染髮":["#D8C7CA","#312628","#82404B"]},"rows":["#F0EAEB","#E7DEE0","#DFD3D5","#D6C7C9"]},{"id":"matcha","name":"抹茶","note":"日系、清爽","c":{"paper":"#F0F1EE","surface":"#F9F9F8","ink":"#2E312A","accent":"#607543","muted":"#6E7369","warn":"#9C4F43","line":"#D9DCD6"},"svc":{"洗剪":["#E9EBE5","#2C2F27","#627646"],"燙髮":["#DDE1D8","#2C2F27","#627646"],"染髮":["#D1D6C9","#2C2F27","#627646"]},"rows":["#EEEFEB","#E4E6E0","#DADDD4","#D0D4C9"]},{"id":"forest","name":"深綠","note":"穩重、自然","c":{"paper":"#EFF1F0","surface":"#F8F9F9","ink":"#2B312E","accent":"#47705C","muted":"#6A726E","warn":"#9C4F43","line":"#D6DBD9"},"svc":{"洗剪":["#E5EBE8","#282F2B","#4C7561"],"燙髮":["#D9E0DD","#282F2B","#4C7561"],"染髮":["#CBD5D0","#282F2B","#4C7561"]},"rows":["#EBEFED","#E0E6E3","#D5DDD9","#CAD3CF"]},{"id":"navy","name":"海軍藍","note":"專業、經典","c":{"paper":"#EEEFF2","surface":"#F8F8FA","ink":"#292D32","accent":"#3B567D","muted":"#696F77","warn":"#9C4F43","line":"#D5D8DD"},"svc":{"洗剪":["#E4E7EC","#262A31","#405B82"],"燙髮":["#D6DCE3","#262A31","#405B82"],"染髮":["#C7CED8","#262A31","#405B82"]},"rows":["#EAEDF0","#DEE2E7","#D3D8DF","#C7CDD6"]}];
const DEFAULT_TEXTS = {notice: '這個時段幫你留好囉！\n有變動提早說，峻比較好安排預約，謝謝你～', wait: '收到～請直接留下你的需求，我忙完會親自回覆你。'};
const FIELDS = [['notice', '留時段的提醒', '客人拿到預約連結（或「預約完成」通知）時，最下面的紅字'], ['wait', '等回覆時的回覆', '客人按「等回覆」之後，小幫手回的話']];
const MAX = 60;
const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) {
  if (v == null || v === false) continue; if (k === 'class') e.className = v; else if (k === 'style') Object.assign(e.style, v); else if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); return e; };
const valid = v => typeof v === 'string' && v.trim().length > 0 && v.trim().length <= MAX && !/[<>]/.test(v) && (v.trim().match(/\n/g) || []).length <= 1;

// name: the designer's display name (峻 for JUN). value: {theme, texts}. onSave({theme, texts}) -> Promise.
function editor({name, value, onSave}) {
  const who = name || '峻';
  const S = {theme: THEMES.some(t => t.id === value?.theme) ? value.theme : 'greige', texts: {...(value?.texts || {})}};
  const def = k => DEFAULT_TEXTS[k].replaceAll('峻', who);
  const text = k => (S.texts[k] ?? '').trim() || def(k);
  const root = h('div', {class: 'appearance'}), pvBox = h('div'), msg = h('p', {class: 'small'});
  const buildPreview = () => {
    const t = THEMES.find(x => x.id === S.theme), c = t.c;
    const b = (...k) => h('div', {class: 'bub', style: {background: c.surface, color: c.ink}}, ...k);
    const tx = (v, color, size) => h('div', {style: {color, fontSize: size || '13px', whiteSpace: 'pre-line'}}, v);
    const btn = (v, solid) => h('div', {style: {background: solid ? c.accent : 'transparent', color: solid ? c.surface : c.accent, border: '1px solid ' + c.accent, borderRadius: '10px', padding: '9px', textAlign: 'center', fontWeight: 700, fontSize: '14px'}}, v);
    return h('div', {class: 'chat'},
      b(h('div', {class: 'h'}, '想做什麼服務？'), ...Object.entries({洗剪: ['單純洗剪', '洗剪＋護髮'], 燙髮: ['燙髮', '燙髮＋護髮'], 染髮: ['染髮', '染髮＋護髮']}).map(([k, it]) =>
        h('div', null, h('div', {style: {color: t.svc[k][2], fontSize: '12px', fontWeight: 700}}, k), h('div', {class: 'cr'}, ...it.map(x => h('span', {class: 'cp', style: {background: t.svc[k][0], color: t.svc[k][1]}}, x)))))),
      b(h('div', {class: 'h'}, '選時段・洗剪'), ...[['12/3（四）', ['13:30', '15:30', '17:30']], ['12/4（五）', ['14:30', '16:30', '18:30']], ['12/5（六）', ['15:30', '18:00', '19:00']]].map(([d, ts], i) =>
        h('div', {class: 'cr', style: {alignItems: 'center'}}, h('b', {style: {fontSize: '13px', width: '76px'}}, d), ...ts.map(x => h('span', {class: 'cp', style: {background: t.rows[i], color: c.ink}}, x))))),
      h('div', {class: 'me'}, '12/3（四）15:30'),
      b(h('div', {class: 'h'}, '還差最後一步喔'), tx('目前還沒完成預約', c.warn),
        h('div', {style: {background: c.paper, borderRadius: '10px', padding: '10px'}}, h('b', null, '12/3（四）15:30・洗剪＋護髮')),
        btn('前往完成預約', true), btn('重新選擇'), tx(text('notice'), c.warn, '12px')),
      h('div', {class: 'me'}, '等' + who + '回覆'), b(tx(text('wait'), c.ink, '14px')));
  };
  const refresh = () => pvBox.replaceChildren(buildPreview());
  const render = () => {
    root.replaceChildren(
      h('h3', null, '配色'), h('p', {class: 'muted small'}, '整組選，不能單獨改顏色。點一組，下面的預覽會跟著換。'),
      h('div', {class: 'pal'}, ...THEMES.map(x => h('button', {type: 'button', class: S.theme === x.id ? 'on' : '', 'aria-pressed': String(S.theme === x.id), onclick: () => { S.theme = x.id; root.dataset.dirty = '1'; render(); }},
        h('div', {class: 'bar'}, ...[x.c.surface, ...Object.values(x.svc).map(s => s[0]), ...x.rows, x.c.accent].map(col => h('i', {style: {background: col}}))), h('span', null, x.name + (x.id === 'greige' ? '（店內標準）' : ''))))),
      h('h3', null, '自訂文字'), h('p', {class: 'muted small'}, `每句最多 ${MAX} 字、最多兩行；清空就用回預設句。`),
      ...FIELDS.map(([k, label, where]) => {
        const val = S.texts[k] ?? def(k), cnt = h('div', {class: 'cnt'}, val.length + ' / ' + MAX);
        const ta = h('textarea', {maxlength: MAX, oninput: e => { S.texts[k] = e.target.value; root.dataset.dirty = '1'; cnt.textContent = e.target.value.length + ' / ' + MAX; refresh(); }}, val);
        return [h('label', {class: 'f'}, label, ta, h('span', {class: 'hint'}, where)), cnt];
      }).flat(),
      h('button', {type: 'button', class: 'btn', onclick: () => { S.texts = {}; root.dataset.dirty = '1'; render(); }}, '文字全部恢復預設'),
      h('h3', null, '預覽'), h('p', {class: 'muted small'}, '客人在 LINE 上會看到的樣子（範例日期）。'), pvBox,
      msg,
      h('button', {type: 'button', class: 'btn primary', onclick: async e => {
        const texts = {};
        for (const [k] of FIELDS) {
          const v = (S.texts[k] ?? '').trim();
          if (!v || v === def(k)) continue;
          if (!valid(v)) { msg.className = 'small warn'; msg.textContent = '文字太長、超過兩行或有 < > 符號，請修改。'; return; }
          texts[k] = v;
        }
        e.target.disabled = true; msg.className = 'small'; msg.textContent = '儲存中…';
        try { await onSave({theme: S.theme, texts}); delete root.dataset.dirty; msg.className = 'small ok'; msg.textContent = '✓ 已儲存，下一則訊息起客人就會看到。'; }
        catch (err) { msg.className = 'small warn'; msg.textContent = err?.reason === 'invalid_text' ? '文字格式不對，請修改。' : '儲存失敗，稍後再試。'; }
        e.target.disabled = false;
      }}, '儲存並套用'));
    refresh();
  };
  render();
  return root;
}
window.FinusAppearance = {THEMES, DEFAULT_TEXTS, editor};
})();
