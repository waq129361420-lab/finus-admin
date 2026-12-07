// V145 一條龍: the real designer setup page. Sign in with the invited Gmail (Google), then: 基本資料 → 時段 → 綁定 LINE →
// 本人測試 → 送出核准. The API only ever returns this designer's own data. Nothing secret is kept in the page: the LINE keys
// are sent once and never shown again.
const CFG = window.FINUS_ADMIN_CONFIG || {};
const main = document.getElementById('main'), whoEl = document.getElementById('who');
const h = (tag, attrs, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(attrs || {})) {
  if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'style') Object.assign(e.style, v); else if (v != null && v !== false) e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat()) if (c != null && c !== false) e.append(c.nodeType ? c : document.createTextNode(String(c))); return e; };
const card = (title, ...kids) => h('section', {class: 'card'}, h('h2', null, title), ...kids);
const store = {get: () => { try { return sessionStorage.getItem('finus_designer_token'); } catch { return null; } }, set: v => { try { v ? sessionStorage.setItem('finus_designer_token', v) : sessionStorage.removeItem('finus_designer_token'); } catch {} }};
// 上班時間 12:00～20:30 (JUN 2026-12-02).
const MINUTES = []; for (let m = 30; m <= 300; m += 30) MINUTES.push(m); // V155 服務時間 choices (same as isoPOS)
const HOURS = []; for (let m = 12 * 60; m <= 20 * 60 + 30; m += 30) HOURS.push(String(Math.floor(m / 60)).padStart(2, '0') + ':' + (m % 60 ? '30' : '00'));
const REASON = {employee_taken: '這個 isoPOS 名字已經有人用了', unknown_employee: '請從清單選 isoPOS 名字', invalid_slots: '時段格式不對（燙染只能整點）', invalid_name: '稱呼請填 1～12 個字',
  not_editable: '現在不能修改，請找 JUN', employee_locked: '已開放後 isoPOS 名字不能改，請找 JUN', secret_format: 'Channel secret 格式不對（32 碼英數字）', token_format: 'Channel access token 格式不對，請整段複製',
  token_rejected: 'LINE 不接受這組 access token，請重新發行後再貼', line_unreachable: '暫時連不到 LINE，稍後再試', bot_in_use: '這個 LINE 官方帳號已經綁在別人身上',
  checklist_incomplete: '還有項目沒完成', invalid_minutes: '服務時間請選 30～300 分鐘', not_allowed: 'JUN 還沒允許你自己開關，需要時請找 JUN', not_invited: '這個 Gmail 沒有被邀請，請找 JUN 確認', invite_expired: '邀請已過期，請 JUN 重新寄一次', disabled: '這個帳號已停用'};
// V146 店長代管: the owner opened this page from the owner backend (no designer login). Short session (1 hour).
const ownerMode = () => { try { return sessionStorage.getItem('finus_designer_owner') === '1'; } catch { return false; } };
function backToOwner() { store.set(null); try { sessionStorage.removeItem('finus_designer_owner'); } catch {} location.href = 'index.html#designers'; throw {code: 401}; }
async function api(path, init = {}) {
  const t = store.get();
  const r = await fetch(CFG.API_BASE + path, {...init, headers: {'content-type': 'application/json', ...(t ? {authorization: 'Bearer ' + t} : {}), ...(init.headers || {})}});
  if (r.status === 401) { store.set(null); if (ownerMode()) return backToOwner(); login(); throw {code: 401}; }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw {code: r.status, reason: body.reason || body.error};
  return body;
}
function login(message) {
  whoEl.textContent = '設計師設定';
  main.replaceChildren(card('用 Google 登入', h('p', null, '請用 JUN 邀請你的 Gmail 登入。只有那個 Gmail 進得來。'),
    message ? h('p', {class: 'warn'}, message) : null,
    CFG.GOOGLE_CLIENT_ID ? h('div', {id: 'gbtn'}) : h('p', {class: 'muted'}, 'Google 登入還沒設定好，請找 JUN。'),
    CFG.GOOGLE_CLIENT_ID ? h('p', {class: 'muted small'}, '手機按了沒反應或一片空白？', h('button', {class: 'btn', onclick: googleRedirect}, '改用整頁登入')) : null));
  if (!CFG.GOOGLE_CLIENT_ID) return;
  const ready = () => {
    google.accounts.id.initialize({client_id: CFG.GOOGLE_CLIENT_ID, callback: async r => {
      signIn(r.credential); }});
    google.accounts.id.renderButton(document.getElementById('gbtn'), {theme: 'outline', size: 'large', text: 'signin_with', locale: 'zh-TW'});
  };
  if (window.google?.accounts?.id) ready(); else window.addEventListener('load', () => window.google?.accounts?.id ? ready() : login('Google 登入載入失敗，請重新整理'), {once: true});
}
const DEV_URL = 'https://developers.line.biz/console/', OA_URL = 'https://manager.line.biz/';
const link = u => h('a', {href: u, target: '_blank', rel: 'noopener', style: {wordBreak: 'break-all'}}, u);
const agoText = v => { const m = Math.max(0, Math.round((Date.now() - Date.parse(v)) / 60000)); return !Number.isFinite(m) ? '' : m < 60 ? `${m} 分鐘` : m < 1440 ? `${Math.floor(m / 60)} 小時` : `${Math.floor(m / 1440)} 天`; };
// V168: Lucide-style line icons (stroke only), replacing emoji. Built with createElementNS, no innerHTML.
const ICONS = {msg: ['M7.9 20A9 9 0 1 0 4 16.1L2 22Z'], user: ['M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2', 'M5 7a4 4 0 1 0 8 0a4 4 0 1 0-8 0', 'M16 11l2 2 4-4'],
  alert: ['m21.73 18-8-14a2 2 0 0 0-3.48 0l-8 14A2 2 0 0 0 4 21h16a2 2 0 0 0 1.73-3', 'M12 9v4', 'M12 17h.01'],
  cal: ['M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z', 'M16 2v4', 'M8 2v4', 'M3 10h18'],
  check: ['M20 6 9 17l-5-5'], circle: ['M3 12a9 9 0 1 0 18 0a9 9 0 1 0-18 0'], chev: ['m9 18 6-6-6-6']};
function icon(name) {
  const NS = 'http://www.w3.org/2000/svg', s = document.createElementNS(NS, 'svg');
  s.setAttribute('viewBox', '0 0 24 24'); s.setAttribute('class', 'i'); s.setAttribute('aria-hidden', 'true');
  for (const d of ICONS[name]) { const p = document.createElementNS(NS, 'path'); p.setAttribute('d', d); s.append(p); }
  return s;
}
const mark = ok => h('span', {class: 'mk ' + (ok ? 'ok' : 'muted')}, icon(ok ? 'check' : 'circle'));
function grid(name, chosen, onlyHours) {
  return h('div', {class: 'grid3'}, ...HOURS.filter(t => !onlyHours || t.endsWith(':00')).map(t => h('label', {class: 'slot'}, h('input', {type: 'checkbox', name, value: t, checked: chosen.includes(t)}), t)));
}
let poll = null, pairing = null;
async function render() {
  clearTimeout(poll);
  let data; try { data = await api('/me'); data.months = (await api('/me/months').catch(() => null))?.months; if (['active', 'paused'].includes(data.me?.status)) data.waiting = (await api('/me/waiting').catch(() => null))?.waiting; } catch (e) { if (e.code !== 401) main.replaceChildren(card('暫時讀不到', h('p', null, '稍後再試。'))); return; }
  const me = data.me, steps = [];
  whoEl.textContent = me.name + '・' + (me.store || '');
  const st = {setup: '設定中', pending: '等 JUN 核准', active: '已開放', paused: '自動回覆暫停中'}[me.status] || me.status;
  // V160 立即更新: re-read my today and tomorrow from isoPOS now.
  const msgR = h('p', {class: 'muted small'}, '今天和明天每 10 分鐘會自動從 isoPOS 更新。剛在 isoPOS 改了預約、班表，可以按一下馬上更新。');
  const refreshCard = card('從 isoPOS 更新', msgR, h('button', {class: 'btn', onclick: async e => {
    e.target.disabled = true; msgR.textContent = '更新中…';
    try { await api('/me/refresh', {method: 'POST', body: '{}'}); msgR.textContent = '✓ 已更新今天和明天。'; }
    catch (err) { msgR.textContent = err?.reason === 'too_soon' ? '剛剛才更新過，等一下再按。' : '更新失敗，稍後再試'; }
    setTimeout(() => { e.target.disabled = false; }, 5000);
  }}, '立即更新'));
  steps.push(card('目前進度', h('p', null, '狀態：', h('strong', null, st)),
    h('ul', {class: 'muted small'}, ...[['基本資料與 isoPOS', me.profile], ['綁定 LINE 官方帳號', me.line_bound], ['LINE Webhook 驗證', me.webhook], ['本人配對', me.tester], ['小幫手已回覆你', me.test_reply], ['班表已從 isoPOS 載入', me.schedule]]
      .map(([t, ok]) => h('li', null, mark(ok), ' ', t)))));
  const acting = data.actingAsOwner === true;
  if (acting) steps.unshift(h('div', {class: 'demo'}, `店長代管中：你正在直接修改 ${me.name} 的設定（不用他登入）。進入紀錄會留在系統裡，1 小時後自動結束。`,
    ' ', h('button', {class: 'btn', onclick: () => { try { backToOwner(); } catch {} }}, '結束代管，回店長後台')));
  // V167: designers change their own 時段 at any time (also after approval); the isoPOS name is locked once open (owner via 代管).
  const editable = ['setup', 'pending', 'active', 'paused'].includes(me.status), lockEmployee = ['active', 'paused'].includes(me.status) && !acting;
  // 1. 基本資料 + 時段
  const msg1 = h('p', {class: 'warn'});
  const nameI = h('input', {type: 'text', value: me.name || '', maxlength: 12});
  const staff = (data.staff || []).filter(s => !s.taken);
  const sel = h('select', {disabled: lockEmployee}, h('option', {value: ''}, '請選擇'), ...staff.map(s => h('option', {value: s.id, selected: s.id === me.employee}, s.name)));
  const cut = me.slots?.cutSlots || [], perm = me.slots?.permColorSlots || [];
  steps.push(card(['active', 'paused'].includes(me.status) ? '基本資料與時段' : '1 基本資料與時段',
    h('label', {class: 'f'}, '稱呼（客人看到的名字）', nameI),
    h('label', {class: 'f'}, '你在 isoPOS 的名字', sel, h('span', {class: 'hint'}, lockEmployee ? '已開放後不能改；要改請找 JUN。' : '名單每小時從 isoPOS 更新；找不到自己請找 JUN。')),
    h('p', {class: 'muted small'}, '上班時間 12:00～20:30。'),
    h('div', {class: 'f'}, '洗剪可約時段', grid('cut', cut)), h('div', {class: 'f'}, '燙染可約時段（整點）', grid('perm', perm, true)),
    msg1, editable ? h('button', {class: 'btn primary', onclick: async e => {
      e.target.disabled = true; msg1.textContent = '';
      const pick = n => [...document.querySelectorAll(`input[name=${n}]:checked`)].map(x => x.value);
      try { await api('/me/profile', {method: 'POST', body: JSON.stringify({displayName: nameI.value, employee: Number(sel.value) || null, cut: pick('cut'), perm: pick('perm')})}); msg1.className = 'ok'; msg1.textContent = '✓ 已儲存，幾分鐘內客人就會看到新的時段。'; setTimeout(render, 1500); }
      catch (err) { msg1.className = 'warn'; msg1.textContent = REASON[err.reason] || '儲存失敗'; e.target.disabled = false; }
    }}, '儲存') : null));
  // V155 服務時間: own 洗剪 / 燙染 length, any time (also after approval). Starts that would not fit are not offered.
  const msgM = h('p', {class: 'warn'});
  const minSel = (cur, def) => h('select', null, ...MINUTES.map(m => h('option', {value: m, selected: m === (Number.isInteger(cur) ? cur : def)}, `${m} 分鐘`)));
  const cutM = minSel(me.slots?.cutMinutes, 60), permM = minSel(me.slots?.permMinutes, 90);
  steps.push(card('服務時間', h('p', {class: 'muted small'}, '照你自己的速度設定。做不完的時段不會開給客人：服務要在下班前做完，也不會碰到 isoPOS 裡已有的預約。隨時可以改，下一次更新空位（約 1 小時內）生效。'),
    h('label', {class: 'f'}, '洗剪', cutM), h('label', {class: 'f'}, '燙染', permM), msgM,
    h('button', {class: 'btn primary', onclick: async e => {
      e.target.disabled = true; msgM.className = 'warn'; msgM.textContent = '';
      try { await api('/me/minutes', {method: 'POST', body: JSON.stringify({cutMinutes: Number(cutM.value), permMinutes: Number(permM.value)})}); msgM.className = 'ok'; msgM.textContent = '已儲存'; }
      catch (err) { msgM.textContent = REASON[err.reason] || '儲存失敗'; }
      e.target.disabled = false;
    }}, '儲存服務時間')));
  // V148: 配色與文字 (any time, also after approval; takes effect on the next message).
  if (window.FinusAppearance) steps.push(card('配色與文字', h('p', {class: 'muted small'}, '隨時可以改，存好後下一則訊息起客人就會看到。'),
    window.FinusAppearance.editor({name: me.name, value: {theme: me.theme, texts: me.texts}, onSave: v => api('/me/appearance', {method: 'POST', body: JSON.stringify(v)})})));
  // V156 預約完成通知: the designer decides (it uses her paid LINE quota). Off by default.
  const msgN = h('p', {class: 'warn'});
  const notifyOn = me.notify?.on === true, mayToggle = me.notify?.canToggle === true;
  const setNotify = async (on, btn) => {
    if (on && !confirm('打開後，客人預約成功時會用你的 LINE 推播額度送出「預約完成」通知。確定要打開嗎？')) return;
    btn.disabled = true; msgN.className = 'warn'; msgN.textContent = '';
    try { await api('/me/confirm-notify', {method: 'POST', body: JSON.stringify({on})}); render(); }
    catch (err) { msgN.textContent = REASON[err.reason] || '儲存失敗'; btn.disabled = false; }
  };
  steps.push(card('預約完成通知',
    h('p', {class: 'muted small'}, '客人預約成功時，LINE 會送一則「預約完成」給客人。這會用你的 LINE 推播額度，所以由你決定要不要打開，隨時可以關。'),
    h('p', null, '目前：', h('strong', null, notifyOn ? '已打開' : '已關閉'),
      me.notify ? `（本月已送出 ${me.notify.sentThisMonth} 則）` : ''),
    msgN,
    mayToggle ? null : h('p', {class: 'muted small'}, 'JUN 還沒允許你自己開關，需要時請找 JUN。'),
    h('button', {class: 'btn primary', disabled: !mayToggle, onclick: e => setNotify(!notifyOn, e.target)}, notifyOn ? '關閉通知' : '打開通知')));
  // 2. 綁定 LINE
  const msg2 = h('p', {class: 'warn'});
  const sec = h('input', {type: 'password', autocomplete: 'off', placeholder: 'Channel secret'}), tok = h('input', {type: 'password', autocomplete: 'off', placeholder: 'Channel access token'});
  steps.push(card('2 綁定你的 LINE 官方帳號',
    me.line_bound ? h('p', null, '已綁定：', h('strong', null, me.line_name || ''), ' ', me.line_id || '') : null,
    h('ol', {class: 'small'},
      h('li', null, '用 Safari / Chrome 打開 ', link(DEV_URL), '，用管理你官方帳號的 LINE 登入 → Providers → 你的官方帳號 → Messaging API 類型的 channel'),
      h('li', null, '「Basic settings」分頁複製 Channel secret；「Messaging API」分頁最下面複製 Channel access token，貼到下面按「檢查並綁定」。',
        h('strong', null, '已經有 token 就直接複製，不要按 Reissue'), '（會讓舊的連線馬上失效）'),
      h('li', null, h('strong', null, 'Webhook 不用自己設定'), '：綁好後跟 JUN 說，JUN 會在後台按「切換到小幫手」。切換後客人的訊息就改由小幫手處理，原本的設定會先記下來，隨時可以退回。',
        h('span', {class: 'muted'}, '（JUN 請你手動設定時才用：', h('code', {style: {wordBreak: 'break-all'}}, data.webhookUrl), ' ', h('button', {class: 'btn', onclick: e => { navigator.clipboard?.writeText(data.webhookUrl); e.target.textContent = '已複製'; }}, '複製'), '）')),
      h('li', null, '打開 ', link(OA_URL), ' → 你的官方帳號 → 設定 → 回應設定：關閉「自動回應訊息」')),
    h('label', {class: 'f'}, 'Channel secret', sec), h('label', {class: 'f'}, 'Channel access token', tok), msg2,
    h('button', {class: 'btn primary', onclick: async e => {
      e.target.disabled = true; msg2.textContent = '';
      try { const r = await api('/me/line', {method: 'POST', body: JSON.stringify({channelSecret: sec.value.trim(), accessToken: tok.value.trim()})}); sec.value = tok.value = ''; msg2.className = 'ok'; msg2.textContent = '已連上：' + r.botName; setTimeout(render, 1200); }
      catch (err) { msg2.className = 'warn'; msg2.textContent = REASON[err.reason] || '綁定失敗'; e.target.disabled = false; }
    }}, me.line_bound ? '換一組金鑰' : '檢查並綁定'),
    h('p', {class: 'muted small'}, '金鑰會加密保存，送出後不會再顯示，也不會出現在任何聊天或畫面。')));
  // 3. 本人測試
  // The checklist refreshes every 8 s; the pairing code is kept (valid 30 minutes) so it no longer disappears.
  const codeBox = h('p', {class: 'code'});
  const showCode = () => { if (pairing && pairing.until > Date.now()) { const m = Math.max(1, Math.ceil((pairing.until - Date.now()) / 60000));
    codeBox.replaceChildren(`傳這句給你的官方帳號：FINUS測試 ${pairing.code}`, h('br'), h('span', {class: 'muted small'}, `（${m} 分鐘內有效，只能用一次）`), ' ',
      h('button', {class: 'btn', onclick: e => { navigator.clipboard?.writeText('FINUS測試 ' + pairing.code); e.target.textContent = '已複製'; }}, '複製')); } };
  showCode();
  steps.push(card('3 本人測試',
    h('p', {class: 'small'}, '先用你自己的手機加入你的官方帳號，然後：'),
    h('button', {class: 'btn', onclick: async () => { try { const r = await api('/me/pairing', {method: 'POST', body: '{}'}); pairing = {code: r.code, until: Date.now() + 30 * 60000}; showCode(); } catch { codeBox.textContent = '產生失敗，稍後再試'; } }}, '產生配對碼'), codeBox,
    h('p', {class: 'small'}, '收到「連線成功」後，再傳「快速預約」從頭試一次。'),
    h('p', {class: 'muted small'}, '還沒核准前，小幫手只會回你本人，客人傳訊息不會收到回覆。')));
  // 4. 送出
  const ready = me.profile && me.line_bound && me.webhook && me.test_reply && me.schedule;
  const msg4 = h('p', {class: 'warn'});
  steps.push(card('4 送出核准',
    me.status === 'setup' ? h('button', {class: 'btn primary', disabled: !ready, onclick: async e => { e.target.disabled = true;
      try { await api('/me/submit', {method: 'POST', body: '{}'}); render(); } catch (err) { msg4.textContent = REASON[err.reason] || '送出失敗'; e.target.disabled = false; } }}, ready ? '送出給 JUN 核准' : '完成上面所有項目後才能送出')
      : h('p', null, me.status === 'pending' ? '已送出，等 JUN 核准。核准後客人就能在你的官方帳號預約。' : '已開放！'), msg4));
  // V166: once open, the designer handles their own customers and can pause today (JUN is not involved).
  if (['active', 'paused'].includes(me.status)) {
    const wl = data.waiting || [], msgW = h('p', {class: 'warn'});
    steps.unshift(card(`等你回覆 ${wl.length} 位`,
      wl.length ? h('p', {class: 'muted small'}, '在 LINE 回完客人後按「已回覆」，小幫手就會繼續幫你回覆這位客人。沒按也沒關係：客人等滿 24 小時，小幫手會自動接手。') : h('p', {class: 'ok-line'}, icon('check'), '沒有客人在等'),
      ...wl.map(w => h('div', {class: 'item'}, h('div', null, h('strong', null, w.name), h('div', {class: 'muted small'}, '等了 ' + agoText(w.since))),
        h('button', {class: 'btn primary', onclick: async e => { e.target.disabled = true;
          try { await api('/me/waiting/resolve', {method: 'POST', body: JSON.stringify({ref: w.ref})}); render(); }
          catch (err) { msgW.textContent = err.code === 409 ? '這位客人剛剛又有新動作，已重新整理' : '沒有完成，稍後再試'; render(); } }}, '已回覆'))), msgW));
    const paused = me.status === 'paused', msgP = h('p', {class: 'warn'});
    steps.unshift(card('自動回覆', h('p', {class: 'small'}, h('strong', null, paused ? '今天暫停中：客人傳訊息小幫手不會回，要你自己回。明天早上 8 點自動恢復。' : '開著：客人在 LINE 可以自己約。')),
      h('button', {class: 'btn', onclick: async e => { e.target.disabled = true;
        try { await api('/me/pause', {method: 'POST', body: JSON.stringify({on: !paused})}); render(); }
        catch (err) { msgP.textContent = err.reason === 'not_paused_today' ? '這是 JUN 幫你關的，要打開請找 JUN。' : '沒有完成，稍後再試'; e.target.disabled = false; } }}, paused ? '恢復自動回覆' : '今天暫停'), msgP));
  }
  // V165: the designer opens their own next month after filling in isoPOS (manual; JUN can also open it).
  if (me.profile && Array.isArray(data.months)) {
    const ML = m => Number(m.slice(5, 7)) + '月', ST = {open: '已開放', approved: '已開放・載入中', closed: '還沒開放'}, msgMo = h('p', {class: 'warn'});
    steps.push(card('開放月份', h('p', {class: 'muted small'}, '在 isoPOS 排好下個月的班（休假、上下班）之後，按「開放」，一小時內客人就約得到。'),
      ...data.months.map(m => h('div', {class: 'item'}, h('strong', null, ML(m.month)), h('span', null, h('span', {class: 'muted small'}, ST[m.status] || m.status), ' ',
        m.can_approve ? h('button', {class: 'btn', onclick: async e => { if (!confirm(`${ML(m.month)} 的班表已經在 isoPOS 排好了嗎？`)) return; e.target.disabled = true;
          try { await api('/me/months/approve', {method: 'POST', body: JSON.stringify({month: m.month})}); render(); } catch { msgMo.textContent = '開放失敗，稍後再試'; e.target.disabled = false; } }}, '開放') : null,
        m.can_revoke ? h('button', {class: 'btn', onclick: async e => { e.target.disabled = true;
          try { await api('/me/months/revoke', {method: 'POST', body: JSON.stringify({month: m.month})}); render(); } catch { msgMo.textContent = '取消失敗（可能已經載入）'; e.target.disabled = false; } }}, '取消') : null))), msgMo));
  }
  if (me.profile) steps.push(refreshCard);
  main.replaceChildren(...steps);
  // Refresh the checklist every 8 s, but never while someone is typing or has unsaved 配色與文字 changes.
  const busy = () => (document.activeElement && ['INPUT', 'SELECT', 'TEXTAREA'].includes(document.activeElement.tagName)) || !!document.querySelector('.appearance[data-dirty]');
  const tick = () => { poll = busy() ? setTimeout(tick, 8000) : (render(), null); };
  poll = setTimeout(tick, ['active', 'paused'].includes(me.status) ? 60000 : 8000); // V166: open designers refresh every minute (their waiting list)
}
async function signIn(credential) {
  try { const s = await fetch(CFG.API_BASE + '/designer/google', {method: 'POST', headers: {'content-type': 'application/json'}, body: JSON.stringify({credential})});
    const b = await s.json().catch(() => ({}));
    if (!s.ok) return login(REASON[b.error] || '登入失敗，請再試一次');
    store.set(b.token); render();
  } catch { login('暫時連不到系統，稍後再試'); }
}
// Mobile: a full-page Google sign-in (no popup). Google sends the ID token back in the address fragment; the API checks it
// exactly as it checks the button's. The nonce stops a token made for another page from being replayed here.
const PAGE = location.origin + location.pathname;
function googleRedirect() {
  const nonce = Array.from(crypto.getRandomValues(new Uint8Array(16)), b => b.toString(16).padStart(2, '0')).join('');
  try { sessionStorage.setItem('finus_google_nonce', nonce); } catch {}
  location.href = 'https://accounts.google.com/o/oauth2/v2/auth?' + new URLSearchParams({client_id: CFG.GOOGLE_CLIENT_ID, redirect_uri: PAGE,
    response_type: 'id_token', scope: 'openid email', nonce, state: nonce, prompt: 'select_account'});
}
function googleReturn() {
  if (!/(^#|&)(id_token|error)=/.test(location.hash)) return false;
  const q = new URLSearchParams(location.hash.slice(1)); history.replaceState(null, '', PAGE + location.search);
  let want = null; try { want = sessionStorage.getItem('finus_google_nonce'); sessionStorage.removeItem('finus_google_nonce'); } catch {}
  const tok = q.get('id_token');
  let nonce = null; try { nonce = JSON.parse(atob(tok.split('.')[1].replace(/-/g, '+').replace(/_/g, '/'))).nonce; } catch {}
  if (!tok || !want || q.get('state') !== want || nonce !== want) { login(q.get('error') === 'access_denied' ? '已取消登入' : '登入沒有完成，請再試一次'); return true; }
  signIn(tok); return true;
}
// Google refuses sign-in inside app browsers (LINE, Facebook, Instagram). LINE can hand the page to Safari/Chrome itself.
function inAppBrowser() {
  const ua = navigator.userAgent || '';
  if (/\bLine\//i.test(ua)) {
    const u = new URL(location.href);
    if (u.searchParams.get('openExternalBrowser') !== '1') { u.searchParams.set('openExternalBrowser', '1'); location.replace(u.href); return true; }
  }
  if (!/\bLine\/|FBAN|FBAV|Instagram|MicroMessenger/i.test(ua)) return false;
  whoEl.textContent = '設計師設定';
  const copied = h('p', {class: 'ok'});
  main.replaceChildren(card('請改用 Safari 或 Chrome 開啟', h('p', null, 'Google 不允許在 LINE 等 App 裡面登入。'),
    h('ol', null, h('li', null, '按右上角「⋯」或分享鍵，選「用瀏覽器開啟」'), h('li', null, '或按下面複製連結，貼到 Safari / Chrome')),
    h('button', {class: 'btn primary', onclick: () => navigator.clipboard?.writeText(location.href.replace(/[?&]openExternalBrowser=1/, '')).then(() => { copied.textContent = '已複製，請貼到 Safari / Chrome'; }, () => { copied.textContent = location.href; })}, '複製連結'), copied));
  return true;
}
if (!googleReturn()) store.get() ? render() : ownerMode() ? (() => { try { backToOwner(); } catch {} })() : inAppBrowser() || login();
