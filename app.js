// Copyright (c) 2026 FINUS SALON (JUN). All rights reserved. Proprietary; see LICENSE.
// FINUS owner backend (front end). Static page; all data comes from the finus-admin Edge function after
// LINE Login proves the viewer is the owner. Nothing here is secret. DOM is built with textContent only.
(() => {
'use strict';
const CFG = window.FINUS_ADMIN_CONFIG || {};
const DEMO = new URLSearchParams(location.search).has('demo');
const main = document.getElementById('main');
const tabs = document.getElementById('tabs');
const WEEK = ['日', '一', '二', '三', '四', '五', '六'];
const JOB = {succeeded: '正常', failed: '失敗', running: '執行中'};
const STATUS = {active: '使用中', paused: '已暫停', left: '已停用', draft: '設定中'};
const LINK = {active: '連結有效', expired: '連結過期', issuing: '連結產生中', none: '還沒發連結'};
let token = null, current = 'home', cache = {};
// V144: holds and waiting can be viewed per designer; tabs show when more than one designer is active or paused.
let viewDesigner = 'jun';
const dq = () => viewDesigner === 'jun' ? '' : '?designer=' + encodeURIComponent(viewDesigner);
const whoName = () => viewDesigner === 'jun' ? 'JUN' : ((cache.overview?.designers || []).find(d => d.id === viewDesigner)?.name || viewDesigner);

function h(tag, attrs, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (v == null || v === false) continue;
    if (k === 'class') el.className = v; else if (k.startsWith('on')) el.addEventListener(k.slice(2), v); else el.setAttribute(k, v === true ? '' : v);
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid instanceof Node ? kid : String(kid));
  return el;
}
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
const show = (...nodes) => { main.replaceChildren(...(DEMO ? [h('div', {class: 'demo'}, '示範模式：以下是假資料，不是正式資料。')] : []), ...nodes.filter(n => n != null && n !== false)); };
const card = (title, ...kids) => h('section', {class: 'card'}, title ? h('h2', null, title) : null, ...kids);
const rows = list => h('dl', {class: 'rows'}, list.flatMap(([k, v]) => [h('dt', null, k), h('dd', null, v)]));
// The session token is kept on this phone so JUN stays signed in; when it ends, login() renews it silently.
const box = kind => { try { return window[kind]; } catch { return null; } };
const mk = kind => ({get: k => { try { return box(kind)?.getItem(k) ?? null; } catch { return null; } }, set: (k, v) => { try { v == null ? box(kind)?.removeItem(k) : box(kind)?.setItem(k, v); } catch {} }});
const store = mk('localStorage'), once = mk('sessionStorage');

const TAIPEI = new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Taipei', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23'});
function dayLabel(day) {
  const m = String(day || '').match(/^(\d{4})-(\d{2})-(\d{2})$/);
  return m ? `${Number(m[2])}/${Number(m[3])}（${WEEK[new Date(day + 'T00:00:00Z').getUTCDay()]}）` : String(day || '');
}
function when(value) {
  const t = Date.parse(value || ''); if (!Number.isFinite(t)) return null;
  const p = Object.fromEntries(TAIPEI.formatToParts(new Date(t)).map(x => [x.type, x.value]));
  return `${dayLabel(`${p.year}-${p.month}-${p.day}`)} ${p.hour}:${p.minute}`;
}
function ago(value) {
  const m = Math.max(0, Math.round((Date.now() - Date.parse(value)) / 60000));
  if (!Number.isFinite(m)) return '';
  return m < 60 ? `${m} 分鐘` : m < 1440 ? `${Math.floor(m / 60)} 小時` : `${Math.floor(m / 1440)} 天`;
}
const hhmm = t => String(t || '').slice(0, 5);

// Same rules as the LINE 「狀態」 card (runtime/owner-status.mjs in finus-jun-booking).
function summarize(s) {
  const issues = [], now = Date.now(), expires = Date.parse(s?.snapshot_expires || '');
  if (!s || !s.snapshot_newest) issues.push('目前沒有空位資料');
  else if (!Number.isFinite(expires) || expires <= now) issues.push('空位資料已過期，客人看不到可約時段');
  else if (s.past_daily_due && !s.refreshed_today) issues.push(s.stale_working_days > 0 ? `今天有 ${s.stale_working_days} 個上班日的空位沒更新` : '今天還沒從 isoPOS 更新空位');
  if (s && s.designer_status !== 'active') issues.push('LINE 自動回覆目前是關閉的');
  for (const [name, label] of [['jun-retention-cleanup', '自動清理'], ['jun-snapshot-alert', '過期警報']])
    if (s?.jobs?.[name]?.status === 'failed') issues.push(`${label}上次執行失敗`);
  return issues;
}
const job = (s, name) => { const j = s?.jobs?.[name]; return j?.status ? `${JOB[j.status] || j.status}${when(j.at) ? '（' + when(j.at) + '）' : ''}` : '尚未執行'; };

async function api(path, init = {}) {
  if (DEMO) return demo(path, init);
  const r = await fetch(CFG.API_BASE + path, {...init, headers: {'content-type': 'application/json', ...(token ? {authorization: 'Bearer ' + token} : {}), ...(init.headers || {})}});
  if (r.status === 401) { store.set('finus-admin-token', null); token = null; throw Object.assign(Error('unauthorized'), {code: 401}); }
  const body = await r.json().catch(() => ({}));
  if (!r.ok) throw Object.assign(Error(body.error || 'error'), {code: r.status, body});
  return body;
}

// ---------- screens ----------
const ONB = {invited: '已邀請・等登入', setup: '設定中', pending: '等你核准', active: '已開放', paused: '已暫停'};
function onboardingCard(o) {
  return card(null,
    h('div', {class: 'row'}, h('div', null, h('div', {class: 'head'}, o.name), h('div', {class: 'muted small'}, `${o.store || ''}・${ONB[o.status] || o.status}・${o.email || ''}`))),
    ...onboardingParts(o));
}
function onboardingParts(o) {
  const items = [['基本資料與 isoPOS', o.profile], ['綁定 LINE', o.line_bound], ['Webhook 驗證', o.webhook], ['本人配對', o.tester], ['小幫手回覆', o.test_reply], ['班表載入', o.schedule]];
  const act = (action, label, primary) => h('button', {class: 'btn' + (primary ? ' primary' : ''), onclick: () => confirmDecide(o, action, label)}, label);
  return [
    h('ul', {class: 'muted small'}, ...items.map(([t, ok]) => h('li', null, h('span', {class: 'mk ' + (ok ? 'ok' : 'muted')}, icon(ok ? 'check' : 'circle')), t))),
    o.line_name ? h('p', {class: 'muted small'}, `LINE：${o.line_name} ${o.line_id || ''}`) : null,
    o.line_bound ? webhookBox(o) : null,
    h('div', {class: 'actions'},
      o.status === 'pending' ? act('approve', '核准開放', true) : null,
      o.status === 'pending' ? act('send_back', '退回修改') : null,
      ['invited', 'setup'].includes(o.status) ? h('button', {class: 'btn', onclick: async e => { e.target.disabled = true;
        try { const r = await api('/designers/reinvite', {method: 'POST', body: JSON.stringify({designer: o.designer})}); showInvite(o.name, r.inviteUrl); } catch (err) { e.target.disabled = false; oops(err); } }}, '重新產生邀請') : null,
      ['invited', 'setup', 'pending'].includes(o.status) ? act('void', '作廢') : null,
      ['active', 'paused'].includes(o.status) ? act('disable', '停用（離職）') : null),
    // V146 店長代管: open their setup page directly, without their login.
    h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: e => actAs(o, e.target)}, '進入他的設定頁（代管）'))];
}
// V158 一鍵切換: where the designer's LINE messages go. Only the owner can switch; customers are affected at once.
function webhookBox(o) {
  const w = o.webhook_state || {}, onUs = w.mode === 'assistant';
  const where = onUs ? '目前：客人訊息由小幫手處理' : w.mode === 'previous' ? `目前：已退回原本設定（${w.previous_host || ''}）` : '目前：還沒切換（照原本的設定）';
  return h('div', {class: 'webhook'},
    h('p', {class: 'small'}, h('strong', null, where)),
    w.previous_host ? h('p', {class: 'muted small'}, `原本的設定已記下：${w.previous_host}`) : null,
    h('div', {class: 'actions'},
      !onUs ? h('button', {class: 'btn primary', onclick: () => confirmWebhook(o, 'assistant')}, '切換到小幫手') : null,
      onUs && w.previous_host && !['active', 'paused'].includes(o.status) ? h('button', {class: 'btn', onclick: () => confirmWebhook(o, 'previous')}, '退回原本設定') : null),
    // V163: once open, going back would send customers to the old system (GPT's pilot is paused), so it is not offered here.
    onUs && ['active', 'paused'].includes(o.status) ? h('p', {class: 'muted small'}, '已開放：要退回原本設定，請先跟 Claude 確認原本的系統還在運作。') : null);
}
const WEBHOOK_REASON = {not_bound: '還沒綁定 LINE 金鑰', no_previous: '沒有記下原本的設定，無法退回', token_rejected: 'LINE 不接受這組金鑰，請重新綁定', line_unreachable: '暫時連不到 LINE，稍後再試', line_error: 'LINE 回傳錯誤，稍後再試'};
function confirmWebhook(o, mode) {
  const close = () => box.remove(), toUs = mode === 'assistant', msg = h('p', {class: 'warn'});
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(toUs ? `把 ${o.name} 切換到小幫手？` : `把 ${o.name} 退回原本設定？`,
      h('p', null, toUs ? '按下後，客人傳到他官方帳號的訊息馬上改由小幫手處理。核准開放前，小幫手只回已配對的測試者，客人暫時不會收到回覆。原本的設定已記下，隨時可以退回。'
        : `按下後，客人的訊息馬上回到原本的設定（${o.webhook_state?.previous_host || ''}），小幫手不再收到。`), msg,
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => { e.target.disabled = true; msg.textContent = '切換中…';
          try {
            const r = await api('/designers/webhook', {method: 'POST', body: JSON.stringify({designer: o.designer, mode})});
            const notes = [r.verified ? 'LINE 測試成功' : `LINE 測試沒有成功（${r.statusCode ?? '沒有回應'}），請稍後在 LINE Developers 按 Verify 再確認`];
            if (r.useWebhook === false) notes.push('「Use webhook」是關的：請到 LINE Developers → Messaging API 打開 Use webhook，客人的訊息才會送進來');
            if (toUs) notes.push('記得到「LINE 官方帳號」App → 設定 → 回應設定，關閉「自動回應訊息」');
            box.replaceChildren(card(toUs ? '已切換到小幫手' : '已退回原本設定', ...notes.map(t => h('p', {class: 'small'}, t)),
              h('div', {class: 'actions'}, h('button', {class: 'btn primary', onclick: () => { close(); cache = {}; reload(); }}, '好'))));
          } catch (err) { e.target.disabled = false; msg.textContent = WEBHOOK_REASON[err?.body?.reason] || '切換失敗，稍後再試'; } }}, toUs ? '切換' : '退回'))));
  document.body.append(box);
}
async function actAs(o, btn) {
  if (DEMO) { main.prepend(h('div', {class: 'demo'}, `示範模式：正式版會直接打開 ${o.name} 的設定頁。`)); return; }
  btn.disabled = true;
  try {
    const r = await api('/designers/act-as', {method: 'POST', body: JSON.stringify({designer: o.designer})});
    try { sessionStorage.setItem('finus_designer_token', r.token); sessionStorage.setItem('finus_designer_owner', '1'); } catch {}
    location.href = 'designer.html';
  } catch (err) { btn.disabled = false; oops(err); }
}
function inviteCard(stores) {
  const name = h('input', {type: 'text', maxlength: 12, placeholder: '例如：VJ'}), email = h('input', {type: 'text', inputmode: 'email', placeholder: '設計師的 Gmail'});
  // V149: 民生店 (isoPOS 1店) and 安東店 (2店) from the database.
  const list = Array.isArray(stores) && stores.length ? stores : [{id: 'finus-1', label: '民生店', branchId: 1}];
  const storeSel = h('select', null, ...list.map(x => h('option', {value: x.id}, `${x.label}（isoPOS ${x.branchId}店）`)));
  const msg = h('p', {class: 'muted small'});
  return card('新增設計師',
    h('p', {class: 'muted small'}, '填好後按「產生邀請」，把連結用 LINE 傳給設計師。只有這個 Gmail 能用連結登入，24 小時內有效。'),
    h('label', {class: 'f'}, '稱呼', name), h('label', {class: 'f'}, '店別', storeSel), h('label', {class: 'f'}, 'Gmail', email), msg,
    h('button', {class: 'btn primary', onclick: async e => {
      e.target.disabled = true; msg.textContent = '';
      try { const r = await api('/designers/invite', {method: 'POST', body: JSON.stringify({name: name.value.trim(), store: storeSel.value, email: email.value.trim()})}); delete cache.overview; await reload(); showInvite(name.value.trim(), r.inviteUrl); }
      catch (err) { const why = err?.body?.reason || err?.body?.error; msg.textContent = why === 'email_in_use' ? '這個 Gmail 已經邀請過了' : why === 'invalid_request' ? '請確認稱呼和 Gmail' : why === 'unknown_store' ? '找不到這個店別' : '產生失敗，稍後再試'; e.target.disabled = false; }
    }}, '產生邀請')
  );
}
function showInvite(name, url) {
  const close = () => box.remove();
  const text = `${name}，這是 FINUS 預約小幫手的設定連結，請用你的 Gmail 登入，照步驟完成就好：\n${url}`;
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`${name} 的邀請連結`, h('p', {class: 'small', style: {wordBreak: 'break-all'}}, url),
      h('div', {class: 'actions'},
        h('button', {class: 'btn', onclick: e => { navigator.clipboard?.writeText(text); e.target.textContent = '已複製'; }}, '複製訊息'),
        h('a', {class: 'btn primary', href: 'https://line.me/R/share?text=' + encodeURIComponent(text), style: 'text-decoration:none'}, '用 LINE 傳'),
        h('button', {class: 'btn', onclick: close}, '關閉'))));
  document.body.append(box);
}
function confirmDecide(o, action, label) {
  const close = () => box.remove();
  const why = {approve: '核准後，客人就能在他的 LINE 官方帳號預約。', send_back: '退回後他可以再修改，改好再送出。', void: '作廢後邀請失效、已綁定的金鑰會刪除。', disable: '停用後小幫手停止回覆、金鑰刪除、他不能再登入。'}[action];
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`${label}：${o.name}？`, h('p', null, why),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => { e.target.disabled = true;
          try { await api('/designers/decide', {method: 'POST', body: JSON.stringify({designer: o.designer, action})}); cache = {}; close(); reload(); }
          catch (err) { close(); oops(err); } }}, label))));
  document.body.append(box);
}

function confirmSwitch(d, status) {
  const close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(status === 'paused' ? `關閉 ${d.name} 的自動回覆？` : `打開 ${d.name} 的自動回覆？`,
      h('p', null, status === 'paused' ? '關閉後，客人傳訊息小幫手不會回，要你自己回。已經約好的不受影響。' : '打開後，小幫手會照規則回覆客人、提供可約時段。'),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try { await api('/designer-status', {method: 'POST', body: JSON.stringify({designer: d.id, status})}); cache = {}; close(); reload(); }
          catch (err) { close(); oops(err); }
        }}, '確定'))));
  document.body.append(box);
}

function confirmResolveAll(items) {
  const close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`這 ${items.length} 位都回覆完了嗎？`,
      h('p', null, `按下後，清單上這 ${items.length} 位客人之後傳訊息，都會由小幫手自動回覆。`),
      h('p', {class: 'muted small'}, '只會處理現在畫面上的這幾位；打開這頁之後才新來的客人，會留在清單上。'),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try {
            const r = await api('/waiting/resolve-all' + dq(), {method: 'POST', body: JSON.stringify({refs: items.map(w => w.ref)})});
            close(); await reload();
            if (r?.changed > 0) main.prepend(h('div', {class: 'demo'}, `已處理 ${r.resolved} 位；有 ${r.changed} 位剛剛又按了「等峻回覆」，留在清單上。`));
          } catch (err) { close(); oops(err); }
        }}, '全部已回覆'))));
  document.body.append(box);
}

function confirmResolve(w) {
  const close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`${w.name} 已經回覆完了嗎？`,
      h('p', null, '按下後，這位客人之後傳訊息會由小幫手自動回覆。'),
      h('p', {class: 'muted small'}, '按錯也沒關係：客人再按一次「等峻回覆」就會回到等你的狀態。'),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try { await api('/waiting/resolve' + dq(), {method: 'POST', body: JSON.stringify({ref: w.ref})}); close(); reload(); }
          catch (err) {
            close();
            if (err?.code === 409) { await reload(); main.prepend(h('div', {class: 'demo'}, '這位客人剛剛又有新動作，清單已更新，請再看一次。')); }
            else oops(err);
          }
        }}, '已回覆'))));
  document.body.append(box);
}

// V142 預約完成通知: one switch per designer. Pushes use the designer's paid LINE message quota.
const NOTIFY_HELP = [
  '打開：客人在 isoPOS 送出預約後，系統大約 30 秒內核對到，就自動傳一則「預約完成囉！」給客人，裡面有日期、時間、服務和提醒。',
  '關閉：不會自動傳，請你自己在 LINE 回覆客人「約好囉」。',
  '每則通知會用掉 1 則 LINE 官方帳號的主動訊息（付費方案的則數）。沒有付費方案、或則數不夠的，建議關閉。',
  '則數快用完時，系統會自動停發、改回手動回覆，不會多收費。同一筆預約只會通知一次。',
  '打開後，只有之後才確認的預約會收到通知，以前的不會補發。'];
function notifyCard(d) {
  const on = d.confirm_notify === true, m = d.notify_month || {}, may = d.designer_can_toggle === true;
  return card('預約完成通知',
    h('div', {class: 'item'}, h('div', null, h('strong', null, '預約成功自動通知客人'),
        h('div', {class: 'muted small'}, `這個月已通知 ${m.sent ?? 0} 則` + ((m.skipped ?? 0) ? `，${m.skipped} 則沒發出（請手動回覆）` : ''))),
      h('div', {class: 'row'}, h('span', {class: 'tag' + (on ? '' : ' warn')}, on ? '已打開' : '已關閉'),
        h('button', {class: 'btn', onclick: () => confirmNotify(d, !on)}, on ? '關閉' : '打開'))),
    // V156: the owner keeps control. Only when allowed can the designer switch it herself (not for JUN's own).
    d.id === 'jun' ? null : h('div', {class: 'item'}, h('div', null, h('strong', null, `允許 ${d.name} 自己開關`),
        h('div', {class: 'muted small'}, may ? '已允許：她可以在設定頁自己打開或關閉。' : '未允許：她不能自己改，只有你能在這裡改。')),
      h('div', {class: 'row'}, h('span', {class: 'tag' + (may ? '' : ' warn')}, may ? '已允許' : '未允許'),
        h('button', {class: 'btn', onclick: () => setCanToggle(d, !may)}, may ? '收回' : '允許'))),
    h('details', {class: 'help'}, h('summary', null, '說明'), h('ul', {class: 'muted small'}, ...NOTIFY_HELP.map(t => h('li', null, t)))));
}
function setCanToggle(d, allowed) {
  const msg = allowed ? `允許 ${d.name} 自己打開或關閉預約完成通知？` : `收回後她就不能自己改，而且會一起把通知關掉。收回 ${d.name} 的權限？`;
  if (!confirm(msg)) return;
  api('/designers/can-toggle', {method: 'POST', body: JSON.stringify({designer: d.id, allowed})}).then(() => { delete cache.overview; reload(); }).catch(oops);
}
function confirmNotify(d, on) {
  const close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(on ? '打開預約完成通知？' : '關閉預約完成通知？',
      h('p', null, on ? '之後確認的預約，系統會自動傳「預約完成囉！」給客人，每則用掉 1 則 LINE 主動訊息。' : '之後不會自動傳通知，請你自己回覆客人。'),
      h('p', {class: 'muted small'}, on ? '「還差最後一步喔」卡片也會改成：收到「預約完成」通知，就算約好囉。' : '「還差最後一步喔」卡片會改回：峻確認後，才算約好喔。'),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try { await api('/confirm-notify', {method: 'POST', body: JSON.stringify({designer: d.id, on})}); close(); delete cache.overview; reload(); }
          catch (err) { close(); oops(err); }
        }}, on ? '打開' : '關閉'))));
  document.body.append(box);
}

// V147 淡季模式 (JUN only): 總開關 + 一到四 + 全時段.
const OFFPEAK_LABEL = {season: '淡季總開關', mon_thu: '一到四', all_days: '全時段'};
function offpeakCard(d) {
  const o = d.offpeak || {}, days = o.days_before || 2;
  const sw = (key, title, sub, disabled) => h('div', {class: 'item'},
    h('div', null, h('strong', null, title), h('div', {class: 'muted small'}, sub)),
    h('div', {class: 'row'}, h('span', {class: 'tag' + (o[key] ? '' : ' warn')}, o[key] ? '已打開' : '已關閉'),
      h('button', {class: 'btn', disabled: !!disabled, onclick: () => confirmOffpeak(d, key, !o[key])}, o[key] ? '關閉' : '打開')));
  const state = !o.season ? '淡季模式關閉中：照平常規則。' : !(o.mon_thu || o.all_days) ? '總開關已打開，但還沒選日子（一到四或全時段），目前不會加開。' : o.all_days ? '每天加開。' : '禮拜一到禮拜四加開。';
  return h('details', {class: 'card more'}, h('summary', null, '淡季模式・', state.replace(/：.*$/, '').replace(/。$/, '')),
    h('p', {class: 'small'}, h('strong', null, state)),
    sw('season', '淡季總開關', '關掉就全部回到平常規則'),
    sw('mon_thu', '一到四', '禮拜一到禮拜四加開', !o.season),
    sw('all_days', '全時段', '每天都加開（含週末）', !o.season),
    h('ul', {class: 'muted small'},
      h('li', null, Number.isInteger(o.weekend_days_before) && o.weekend_days_before !== days ? `加開的時段：禮拜一到四在預約日前 ${days} 天、禮拜五六日在前 ${o.weekend_days_before} 天 00:00 開放。` : `加開的時段在預約日前 ${days} 天 00:00 開放。`),
      h('li', null, '下面勾選的整點，沒人約燙染時也開給洗剪；每個時段只能約一項（洗剪或燙染），先約到的那位，這個時段就不再開放。'),
      h('li', null, '下面勾選的半點也開給燙染（燙染最晚 18:00 開始）。半點有人約洗剪就不開燙染，有人約燙染就不開洗剪。'),
      h('li', null, '關掉後馬上回到平常規則，已經約好的不受影響。只有你的帳號有淡季模式。')),
    offpeakHours(d, o));
}
// V174 過年旺季 (JUN only): one switch; the dates and rules were set with JUN (ask Claude to change them).
const md = s => { const m = String(s || '').match(/^\d{4}-(\d{2})-(\d{2})$/); return m ? `${Number(m[1])}/${Number(m[2])}` : '—'; };
function peakCard(d) {
  const p = d.peak || {}, on = p.on === true;
  const ranges = (p.peakDays || []).map(r => `${md(r[0])}～${md(r[1])}`).join('、') || '—';
  return h('details', {class: 'card more'}, h('summary', null, '過年旺季・', on ? '已打開' : '已關閉'),
    h('div', {class: 'item'},
      h('div', null, h('strong', null, '過年旺季開關'), h('div', {class: 'muted small'}, `${md(p.windowFrom)}～${md(p.windowTo)} 期間生效，其他日子不受影響`)),
      h('div', {class: 'row'}, h('span', {class: 'tag' + (on ? '' : ' warn')}, on ? '已打開' : '已關閉'),
        h('button', {class: 'btn', onclick: () => confirmPeak(d, !on)}, on ? '關閉' : '打開'))),
    h('ul', {class: 'small'},
      h('li', null, `燙染：${md(p.windowFrom)}～${md(p.windowTo)} 每 30 分鐘都可以約，最晚 18:00 開始。`),
      h('li', null, `洗剪：${ranges} 只開 ${p.cutFrom || '17:30'} 以後（含 ${p.cutFrom || '17:30'}），卡片會請客人私訊峻問有沒有其他空檔。其他日子照平常。`),
      (p.closedTimes || []).length ? h('li', null, `${md(p.closedFrom)}～${md(p.closedTo)}：${p.closedTimes.join('、')} 不開放任何預約。`) : null),
    h('p', {class: 'muted small'}, '時段在 isoPOS 有人就不會開，已經約好的不受影響。要改日期或規則，請跟 Claude 說。'));
}
function confirmPeak(d, on) {
  const close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`${on ? '打開' : '關閉'}「過年旺季」？`,
      h('p', null, on ? '打開後，旺季期間的時段馬上照旺季規則開放。' : '關閉後，馬上回到平常規則，已經約好的不受影響。'),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try { await api('/peak', {method: 'POST', body: JSON.stringify({designer: d.id, on})}); close(); delete cache.overview; reload(); }
          catch (err) { close(); oops(err); }
        }}, on ? '打開' : '關閉'))));
  document.body.append(box);
}
// V150: which hours 淡季 opens (JUN: 「12:00 不加開洗剪」「12:30 可以加開燙」).
function offpeakHours(d, o) {
  const CUT = ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'], PERM = ['12:30', '13:30', '14:30', '15:30', '16:30', '17:30'];
  const cut = new Set(o.cut_hours || CUT.slice(1)), perm = new Set(o.perm_halves || PERM);
  const msg = h('p', {class: 'small'});
  const grid = (list, set) => h('div', {class: 'grid3'}, ...list.map(t => h('label', {class: 'slot'},
    h('input', {type: 'checkbox', checked: set.has(t), onchange: e => { e.target.checked ? set.add(t) : set.delete(t); msg.textContent = ''; }}), t)));
  return h('div', {class: 'offpeak-hours'},
    h('h3', null, '淡季加開哪些時段'),
    h('div', {class: 'small'}, h('strong', null, '整點加開洗剪')), grid(CUT, cut),
    h('div', {class: 'small'}, h('strong', null, '半點加開燙染')), grid(PERM, perm),
    msg,
    h('button', {class: 'btn primary', onclick: async e => {
      e.target.disabled = true; msg.textContent = '儲存中…';
      try { await api('/offpeak/hours', {method: 'POST', body: JSON.stringify({designer: d.id, cutHours: [...cut].sort(), permHalves: [...perm].sort()})}); msg.textContent = '✓ 已儲存，馬上生效。'; delete cache.overview; }
      catch (err) { msg.textContent = '儲存失敗，稍後再試。'; }
      e.target.disabled = false;
    }}, '儲存時段'));
}
function confirmOffpeak(d, key, on) {
  const close = () => box.remove();
  const label = OFFPEAK_LABEL[key];
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`${on ? '打開' : '關閉'}「${label}」？`,
      h('p', null, key === 'season' ? (on ? '打開後，再選「一到四」或「全時段」才會加開。' : '關閉後，馬上回到平常規則，已經約好的不受影響。') : (on ? `打開後，${key === 'all_days' ? '每天' : '禮拜一到禮拜四'}都會加開。` : '關閉後，這些日子回到平常規則。')),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => {
          e.target.disabled = true;
          try { await api('/offpeak', {method: 'POST', body: JSON.stringify({designer: d.id, switch: key, on})}); close(); delete cache.overview; reload(); }
          catch (err) { close(); oops(err); }
        }}, on ? '打開' : '關閉'))));
  document.body.append(box);
}

// V148 我的設定: the same palette + text editor designers get (JUN: 「給我的模板是之後你會給設計師看到那些設定方式」).
function appearanceCard(look) {
  const A = window.FinusAppearance;
  if (!A || !look) return null;
  const name = (A.THEMES.find(t => t.id === look.theme) || A.THEMES[0]).name;
  const own = Object.keys(look.texts || {}).length;
  const body = h('div');
  const open = h('button', {class: 'btn primary', onclick: () => {
    open.remove();
    body.replaceChildren(A.editor({name: '峻', value: look, onSave: async v => { await api('/appearance', {method: 'POST', body: JSON.stringify({designer: 'jun', ...v})}); }}));
  }}, '修改配色與文字');
  return card('我的設定：配色與文字',
    h('p', {class: 'small'}, h('strong', null, `目前：${name}・文字${own ? `改了 ${own} 句` : '用預設'}`)),
    h('p', {class: 'muted small'}, '這一頁就是之後設計師會看到的設定方式。存好後，下一則訊息起客人就會看到。'), open, body);
}

// ---------- V165 screens: 首頁 / 設計師 / 客人 / 店的設定 (built for about 10 designers) ----------
let personId = null, guestView = 'waiting';
const reload = () => go(current);
const tpeHour = () => Number(new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Taipei', hour: '2-digit', hourCycle: 'h23'}).format(new Date()));
const tpeDay = () => Number(new Intl.DateTimeFormat('en-GB', {timeZone: 'Asia/Taipei', day: '2-digit'}).format(new Date()));
const nameOf = d => d.id === 'jun' ? 'JUN' : (d.name || d.id);
const STORE_LABEL = {'finus-1': '民生店', 'finus-2': '安東店'};
const monthLabel = m => Number(String(m).slice(5, 7)) + '月';
const nextMonthKey = () => { const t = new Date(Date.now() + 8 * 3600e3); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + 1); return t.toISOString().slice(0, 7); };
// Health of one designer: ok / warn (needs JUN) / bad (problem) / off.
function health(d) {
  if (d.status === 'pending') return {tone: 'warn', line: '設定好了，等你核准', pill: '核准'};
  if (['invited', 'setup'].includes(d.status)) return {tone: 'off', line: d.status === 'invited' ? '已邀請，等他登入' : '設定中', pill: ONB[d.status]};
  if (d.status === 'paused') return {tone: 'off', line: '自動回覆關著', pill: '休息中'};
  const age = d.last_checked ? (Date.now() - Date.parse(d.last_checked)) / 60000 : Infinity, h = tpeHour();
  if (h >= 9 && h < 22 && age > 30) return {tone: 'bad', line: Number.isFinite(age) ? `空位 ${ago(d.last_checked)}沒更新` : '還沒有空位資料', pill: '要處理'};
  const line = `${ago(d.last_checked)}前更新・之後 ${d.open_days ?? 0} 天有上班`;
  return {tone: d.waiting ? 'warn' : 'ok', line, pill: d.waiting ? `${d.waiting} 等回覆` : null};
}
const avatar = (d, tone) => h('span', {class: 'av'}, nameOf(d).slice(0, 2), h('i', {class: 'dot ' + tone}));
function designerRow(d) {
  const x = health(d);
  return h('button', {class: 'drow', onclick: () => openPerson(d.id)}, avatar(d, x.tone),
    h('span', {class: 't'}, h('b', null, nameOf(d)), h('small', null, x.line)),
    x.pill ? h('span', {class: 'pill' + (x.tone === 'ok' || x.tone === 'off' ? '' : ' warn')}, x.pill) : null, h('span', {class: 'chev'}, icon('chev')));
}
function grouped(board) {
  const stores = [...new Set(board.map(d => d.store_id))];
  return stores.flatMap(st => [h('div', {class: 'store'}, STORE_LABEL[st] || st), h('div', {class: 'list'}, ...board.filter(d => d.store_id === st).map(designerRow))]);
}
const openPerson = id => { personId = id; go('person'); };
const openGuests = (id, view) => { viewDesigner = id; guestView = view; go('guests'); };

async function home() {
  const [{board}, ov] = await Promise.all([api('/board'), cache.overview ? Promise.resolve(cache.overview) : api('/overview')]);
  cache.overview = ov; cache.board = board;
  const todo = [];
  const item = (ic, tone, title, sub, onclick) => h('button', {class: 'todo', onclick}, h('span', {class: 'ico ' + tone}, icon(ic)), h('span', {class: 't'}, h('b', null, title), sub ? h('small', null, sub) : null), h('span', {class: 'chev'}, icon('chev')));
  for (const d of board) {
    // JUN 2026-12-04: only what needs JUN himself. Other designers handle their own customers and months.
    if (d.waiting && d.id === 'jun') todo.push(item('msg', 'w', `${nameOf(d)} 有 ${d.waiting} 位客人等回覆`, d.oldest_wait ? `最久等了 ${ago(d.oldest_wait)}` : '', () => openGuests(d.id, 'waiting')));
    if (d.status === 'pending') todo.push(item('user', 'a', `${nameOf(d)} 設定好了，等你核准`, STORE_LABEL[d.store_id] || '', () => openPerson(d.id)));
    const x = health(d);
    if (x.tone === 'bad') todo.push(item('alert', 'w', `${nameOf(d)} ${x.line}`, 'isoPOS 可能讀不到他的班表，請跟 Claude 說', () => openPerson(d.id)));
    if (d.id === 'jun' && d.next_month === 'closed' && tpeDay() >= 20)
      todo.push(item('cal', 'a', `${nameOf(d)} 的 ${monthLabel(nextMonthKey())} 還沒開放`, 'isoPOS 排好班後，按開放客人才約得到', () => openPerson(d.id)));
  }
  for (const t of summarize(ov?.status).filter(t => !/空位|更新/.test(t))) todo.push(item('alert', 'w', `JUN：${t}`, '', () => openPerson('jun')));
  show(
    h('div', {class: 'card'}, h('h2', null, '今天要處理'), ...(todo.length ? todo : [h('p', {class: 'ok-line'}, icon('check'), '目前沒有要處理的事')])),
    ...grouped(board),
    refreshLine()
  );
}
// 立即更新 as one small line (the 10-minute refresh runs by itself).
function refreshLine(designer) {
  const msg = h('span', null, '今天和明天每 10 分鐘自動從 isoPOS 更新。');
  return h('p', {class: 'muted small refresh'}, msg, ' ', h('button', {class: 'btn mini', onclick: async e => {
    e.target.disabled = true; msg.textContent = '更新中…';
    try { const r = DEMO ? {ok: true} : await api('/refresh-now', {method: 'POST', body: JSON.stringify(designer ? {designer} : {})}); msg.textContent = r.ok ? '✓ 已更新今天和明天。' : '更新失敗，稍後再試。'; }
    catch (err) { const b = err?.body || {}; msg.textContent = b.reason === 'too_soon' ? `剛剛才更新過，${b.retryAfter || 30} 秒後可以再按。` : '更新失敗，稍後再試。'; }
    setTimeout(() => { e.target.disabled = false; }, 5000);
  }}, '立即更新'));
}

async function designers() {
  const [{board}, onb] = await Promise.all([api('/board'), api('/onboarding').catch(err => { if (err?.code === 401) throw err; return null; })]);
  cache.board = board;
  // Needs-you first (pending, problems), then by store.
  const rank = d => d.status === 'pending' ? 0 : health(d).tone === 'bad' ? 1 : 2;
  const sorted = [...board].sort((a, b) => rank(a) - rank(b));
  show(...grouped(sorted), onb ? inviteCard(onb.stores) : null);
}

async function person() {
  const [{board}, ov, onb] = await Promise.all([api('/board'), api('/overview'), api('/onboarding').catch(() => null)]);
  cache.overview = ov;
  const b = board.find(x => x.id === personId), d = (ov.designers || []).find(x => x.id === personId) || {id: personId, name: b?.name, status: b?.status};
  const o = (onb?.designers || []).find(x => x.designer === personId);
  if (!b) return show(card('找不到這位設計師', h('button', {class: 'btn', onclick: () => go('designers')}, '回設計師列表')));
  const open = ['active', 'paused'].includes(b.status), x = health(b);
  const [months, look] = await Promise.all([api('/months?designer=' + encodeURIComponent(b.id)).catch(() => null),
    b.id === 'jun' ? api('/appearance?designer=jun').catch(() => null) : Promise.resolve(null)]);
  const v = d.settings?.template_values || {};
  const num = (n, label, onclick) => h('button', {class: 'num' + (n ? ' warn' : ''), onclick}, h('span', {class: 'big'}, n ?? '—'), h('span', {class: 'muted small'}, label));
  show(
    h('button', {class: 'back', onclick: () => go('designers')}, '‹ 設計師'),
    h('div', {class: 'pname'}, avatar(b, x.tone), h('div', null, h('div', {class: 'head'}, nameOf(b)), h('div', {class: 'muted small'}, `${STORE_LABEL[b.store_id] || ''}・${ONB[b.status] || STATUS[b.status] || b.status}`))),
    open ? card(null, h('div', {class: 'row'}, h('div', null, h('b', null, '自動回覆'), h('div', {class: 'muted small'}, b.status === 'active' ? '開著：客人在 LINE 可以自己約' : '關著：小幫手不回，要你自己回')),
      h('button', {class: 'switch', role: 'switch', 'aria-checked': String(b.status === 'active'), 'aria-label': '自動回覆', onclick: () => confirmSwitch({...d, name: nameOf(b)}, b.status === 'active' ? 'paused' : 'active')}))) : null,
    open ? h('div', {class: 'nums'}, num(b.waiting, '位等回覆', () => openGuests(b.id, 'waiting')), num(b.held, '筆未確認保留', () => openGuests(b.id, 'holds'))) : null,
    open ? card('狀態', rows([['isoPOS 更新', x.tone === 'bad' ? x.line : (b.last_checked ? `✓ ${ago(b.last_checked)}前` : '—')],
      ['LINE', b.line_connected ? (o?.line_name ? `${o.line_name}` : '已連接') : '未連接'], ['預約完成通知', d.confirm_notify ? '開著' : '關著']]), refreshLine(b.id)) : null,
    months?.months ? monthsCard(b, months.months) : null,
    open && typeof d.confirm_notify === 'boolean' ? notifyCard({...d, name: nameOf(b)}) : null,
    d.settings ? card('時段', rows([['洗剪', (v.cutSlots || []).join('、') || '—'], ['燙染', (v.permColorSlots || []).join('、') || '—'],
      ...(b.id !== 'jun' ? [['服務時間', `洗剪 ${Number.isInteger(v.cutMinutes) ? v.cutMinutes : 60}・燙染 ${Number.isInteger(v.permMinutes) ? v.permMinutes : 90} 分鐘`]] : [])]),
      h('p', {class: 'muted small'}, b.id === 'jun' ? '要改時段，請跟 Claude 說。' : '設計師在自己的設定頁可以改。')) : null,
    b.id === 'jun' && d.offpeak ? offpeakCard(d) : null,
    b.id === 'jun' && d.peak ? peakCard(d) : null,
    look && look.theme ? appearanceCard(look) : null,
    o && !open ? card('設定進度', ...onboardingParts(o)) : null,
    o && open ? h('details', {class: 'card more'}, h('summary', null, 'LINE 和其他操作'), ...onboardingParts(o)) : null);
}

async function guests() {
  const board = cache.board || (await api('/board')).board; cache.board = board;
  const open = board.filter(d => ['active', 'paused'].includes(d.status));
  if (!open.some(d => d.id === viewDesigner)) viewDesigner = open[0]?.id || 'jun';
  const chips = h('div', {class: 'chips'}, ...open.map(d => h('button', {class: 'chip' + (d.id === viewDesigner ? ' on' : ''), onclick: () => { viewDesigner = d.id; reload(); }},
    nameOf(d) + (d.waiting ? `・${d.waiting}` : ''))));
  const cur = open.find(d => d.id === viewDesigner) || {};
  const seg = h('div', {class: 'seg'}, ...[['waiting', `等回覆 ${cur.waiting ?? ''}`], ['holds', `未確認保留 ${cur.held ?? ''}`]].map(([k, label]) =>
    h('button', {class: k === guestView ? 'on' : '', onclick: () => { guestView = k; reload(); }}, label)));
  show(chips, seg, ...(guestView === 'holds' ? await holdsList() : await waitingList()));
}
async function waitingList() {
  const {waiting: list} = await api('/waiting' + dq());
  const refs = (list || []).filter(w => w.ref);
  return [card(null,
    ...(refs.length > 1 ? [h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: () => confirmResolveAll(refs)}, `全部已回覆（${refs.length} 位）`))] : []),
    ...(list?.length ? list.map(w => h('div', {class: 'item'}, h('span', {class: 'av'}, String(w.name || '客').slice(0, 1)),
      h('div', {class: 't'}, h('div', null, w.name), h('div', {class: 'muted small'}, '等了 ' + ago(w.since))),
      w.ref ? h('button', {class: 'btn primary', onclick: () => confirmResolve(w)}, '已回覆') : null)) : [h('p', {class: 'ok-line'}, icon('check'), '沒有客人在等')])),
    h('p', {class: 'muted small'}, `在 LINE 回完客人後按「已回覆」，小幫手就會恢復回覆這位客人。`)];
}
async function holdsList() {
  const {holds: list} = await api('/holds' + dq());
  if (!list?.length) return [card(null, h('p', {class: 'ok-line'}, icon('check'), '沒有未確認的保留'))];
  const byDay = {};
  for (const x of list) (byDay[x.day] ||= []).push(x);
  return [card(null, ...Object.entries(byDay).flatMap(([day, items]) => [h('div', {class: 'day'}, dayLabel(day)),
      ...items.map(x => h('div', {class: 'item'}, h('div', null, h('div', null, h('strong', null, hhmm(x.time)), ' ', x.name || ''),
        h('div', {class: 'muted small'}, Array.isArray(x.items) && x.items.length ? x.items.join('＋') : x.service || ''))))])),
    h('p', {class: 'muted small'}, '客人選了時段、還沒在 isoPOS 完成預約。完成後會自動確認；連結過期、isoPOS 也沒有這筆預約時，系統會自動放掉。')];
}

async function shop() {
  const [{board}, onb] = await Promise.all([api('/board'), api('/onboarding').catch(() => null)]);
  const nm = nextMonthKey(), ready = board.filter(d => ['setup', 'pending', 'active', 'paused'].includes(d.status) && d.id);
  const msg = h('p', {class: 'small'});
  show(
    card('開放月份',
      h('p', {class: 'muted small'}, `設計師在 isoPOS 排好 ${monthLabel(nm)} 的班之後，自己在設定頁按「開放」，或由你在這裡開。開放後系統會在一小時內載入班表，客人就約得到。`),
      ...ready.map(d => h('div', {class: 'item'}, h('div', null, nameOf(d)),
        h('span', {class: 'tag' + (d.next_month === 'closed' ? ' warn' : '')}, d.next_month === 'open' ? `${monthLabel(nm)} 已開放` : d.next_month === 'approved' ? '已開放・載入中' : '還沒開放'))),
      msg,
      h('div', {class: 'actions'}, h('button', {class: 'btn primary', onclick: () => confirmMonthAll(nm)}, `${monthLabel(nm)} 全部設計師一次開放`))));
}
const MONTH = {open: '已開放', approved: '已開放・載入中', closed: '還沒開放'};
function monthsCard(d, months) {
  return card('開放月份',
    ...months.map(m => h('div', {class: 'item'}, h('div', null, h('strong', null, monthLabel(m.month))),
      h('div', {class: 'row'}, h('span', {class: 'tag' + (m.status === 'closed' ? ' warn' : '')}, MONTH[m.status] || m.status),
        m.can_approve ? h('button', {class: 'btn', onclick: () => confirmMonth(d, m, 'approve')}, '開放') : null,
        m.can_revoke ? h('button', {class: 'btn', onclick: () => confirmMonth(d, m, 'revoke')}, '取消開放') : null))),
    h('p', {class: 'muted small'}, '請先確認 isoPOS 的班表（休假、上下班）已經排好再開放。'));
}
function confirmMonth(d, m, action) {
  const label = monthLabel(m.month), close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(action === 'approve' ? `開放 ${nameOf(d)} 的 ${label}？` : `取消 ${nameOf(d)} 的 ${label}？`,
      h('p', null, action === 'approve' ? `請先確認 ${label} 的班表已經在 isoPOS 排好。開放後一小時內載入，客人就約得到。` : `班表還沒載入，取消後 ${label} 回到還沒開放。`),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => { e.target.disabled = true;
          try { await api('/months/' + action, {method: 'POST', body: JSON.stringify({month: m.month, designer: d.id})}); close(); reload(); }
          catch (err) { close(); if (err?.code === 409) { await reload(); main.prepend(h('div', {class: 'demo'}, '狀態剛剛有變動，已重新整理。')); } else oops(err); } }}, action === 'approve' ? '開放' : '取消開放'))));
  document.body.append(box);
}
function confirmMonthAll(month) {
  const label = monthLabel(month), close = () => box.remove();
  const box = h('div', {class: 'overlay', onclick: e => { if (e.target === box) close(); }},
    card(`所有設計師的 ${label} 一次開放？`, h('p', null, `請先確認大家 ${label} 的班表都已經在 isoPOS 排好。已經開放的人不受影響。`),
      h('div', {class: 'actions'}, h('button', {class: 'btn', onclick: close}, '取消'),
        h('button', {class: 'btn primary', onclick: async e => { e.target.disabled = true;
          try { const r = await api('/months/approve', {method: 'POST', body: JSON.stringify({month, designer: 'all'})}); close(); await reload(); main.prepend(h('div', {class: 'demo'}, `已開放 ${r?.opened?.length ?? 0} 位設計師的 ${label}。`)); }
          catch (err) { close(); oops(err); } }}, '全部開放'))));
  document.body.append(box);
}

const SCREENS = {home, designers, person, guests, shop};
// V163: a failed action keeps the page and shows a note on top (a failed screen load still uses fail()).
function oops(err) {
  if (err?.code === 401) return login();
  const note = h('div', {class: 'demo warn-note'}, err?.code === 403 ? '這個 LINE 帳號沒有後台權限。' : '剛剛的動作沒有完成，請稍後再試一次。如果一直不行，截圖給 Claude。', ' ',
    h('button', {class: 'btn', onclick: () => note.remove()}, '知道了'));
  main.prepend(note); window.scrollTo({top: 0, behavior: 'smooth'});
}
function fail(err) {
  if (err?.code === 401) return login();
  show(card('暫時讀不到', h('p', null, err?.code === 403 ? '這個 LINE 帳號沒有後台權限。' : '系統暫時讀不到資料，稍後再試。'),
    h('button', {class: 'btn', onclick: () => go(current)}, '重新整理')));
}
async function go(name) {
  current = name;
  for (const b of tabs.querySelectorAll('button')) b.classList.toggle('on', b.dataset.tab === (name === 'person' ? 'designers' : name));
  window.scrollTo(0, 0);
  try { await SCREENS[name](); } catch (err) { fail(err); }
}
tabs.addEventListener('click', e => { const t = e.target.closest('button')?.dataset.tab; if (t) go(t); });

// ---------- login ----------
// JUN should never have to sign in by hand: a stored session is reused, an expired one is renewed with a fresh
// LINE token, and only if LINE itself needs it does the page hand over to LINE once (guarded against loops).
let liffReady = false;
const here = () => location.href.split('#')[0];
function relogin() {
  const last = Number(once.get('finus-admin-relogin') || 0);
  if (Date.now() - last < 120000) return show(card('需要重新登入', h('p', null, '自動登入沒有成功，請關掉這頁再從 LINE 打開一次。')));
  once.set('finus-admin-relogin', String(Date.now()));
  try { if (liff.isLoggedIn()) liff.logout(); } catch {}
  liff.login({redirectUri: here()});
}
async function login() {
  if (DEMO) { tabs.hidden = false; return go('home'); }
  if (!CFG.LIFF_ID) return show(card('還沒設定 LINE 登入', h('p', null, '後台要先建立 LINE Login 頻道和 LIFF，Claude 會一步一步帶你做。'),
    h('p', {class: 'muted small'}, '想先看畫面：網址後面加 ?demo=1')));
  if (!window.liff) return fail({});
  try {
    if (!liffReady) { await liff.init({liffId: CFG.LIFF_ID}); liffReady = true; }
    if (!liff.isLoggedIn()) return liff.login({redirectUri: here()});
    token = store.get('finus-admin-token');
    if (!token) {
      // Both LINE credentials: the backend checks the ID token first and the access token as a fallback.
      const idToken = liff.getIDToken(), accessToken = liff.getAccessToken();
      if (!idToken && !accessToken) return relogin();
      const r = await api('/session', {method: 'POST', body: JSON.stringify({idToken, accessToken})});
      token = r.token; store.set('finus-admin-token', token);
    }
    once.set('finus-admin-relogin', null);
    tabs.hidden = false;
    go(current);
  } catch (err) {
    // An expired LINE token: get a new one from LINE (automatic inside the LINE app).
    if (err?.code === 401) return relogin();
    fail(err);
  }
}

// ---------- demo data (fake; only with ?demo=1) ----------
function demo(path, init) {
  path = path.split('?')[0];
  const iso = (d, h) => { const t = new Date(); t.setUTCDate(t.getUTCDate() + d); t.setUTCHours(h, 0, 0, 0); return t.toISOString(); };
  const day = d => iso(d, 0).slice(0, 10);
  const jun = cache.demoJun ||= {id: 'jun', name: 'JUN', store: 'FINUS 1 店', status: 'active', line_connected: true,
    settings: {template: 'shop-standard', template_values: {cutSlots: ['12:30', '13:30', '14:30', '15:30', '16:30', '17:30', '18:00', '18:30', '19:00', '19:30'],
      permColorSlots: ['12:00', '13:00', '14:00', '15:00', '16:00', '17:00', '18:00'], sameDayCutoffMinutes: 30}, personal_rules: {weekendEarlyCut: {starts: ['12:30', '13:30', '14:30', '15:30'], releaseWeekday: 3}}}};
  if (path === '/designer-status') { jun.status = JSON.parse(init.body).status; return Promise.resolve({ok: true}); }
  if (jun.confirm_notify === undefined) { jun.confirm_notify = false; jun.notify_month = {sent: 0, skipped: 0}; }
  jun.offpeak ||= {season: false, mon_thu: false, all_days: false, days_before: 2, cut_hours: ['13:00', '14:00', '15:00', '16:00', '17:00', '18:00'], perm_halves: ['12:30', '13:30', '14:30', '15:30', '16:30', '17:30']};
  if (path.startsWith('/appearance')) { if (init?.method === 'POST') { jun.look = JSON.parse(init.body); return Promise.resolve({ok: true}); } return Promise.resolve(jun.look || {theme: 'greige', texts: {}, name: '峻'}); }
  if (path === '/offpeak/hours') { const b = JSON.parse(init.body); jun.offpeak.cut_hours = b.cutHours; jun.offpeak.perm_halves = b.permHalves; return Promise.resolve({ok: true}); }
  jun.peak ||= {on: false, windowFrom: '2027-01-01', windowTo: '2027-02-06', peakDays: [['2027-01-15', '2027-01-17'], ['2027-01-22', '2027-02-06']], cutFrom: '17:30', closedFrom: '2027-01-15', closedTo: '2027-02-06', closedTimes: ['14:30']};
  if (path === '/peak') { jun.peak.on = JSON.parse(init.body).on; return Promise.resolve({ok: true}); }
  if (path === '/offpeak') { const b = JSON.parse(init.body); jun.offpeak[b.switch] = b.on; return Promise.resolve({ok: true}); }
  if (path === '/onboarding') return Promise.resolve({stores: [{id: 'finus-1', label: '民生店', branchId: 1}, {id: 'finus-2', label: '安東店', branchId: 2}], designers: (window.demoOnb ||= [{designer: 'dmi', name: 'Mino', status: 'pending', store: '安東店', email: 'mino@example.com', profile: true, line_bound: true, line_name: 'Mino 的店', line_id: '@123abc', webhook_state: {mode: null, previous_host: 'gpt-pilot.example.co'}, webhook: true, tester: true, test_reply: true, schedule: true}])});
  if (path === '/designers/webhook') { const b = JSON.parse(init.body); const o = window.demoOnb.find(x => x.designer === b.designer); o.webhook_state = {...(o.webhook_state || {}), mode: b.mode, previous_host: 'gpt-pilot.example.co'}; return Promise.resolve({ok: true, mode: b.mode, verified: true, statusCode: 200, useWebhook: true}); }
  if (path === '/designers/invite' || path === '/designers/reinvite') return Promise.resolve({ok: true, inviteUrl: location.origin + '/finus-admin/designer.html?invite=demo'});
  if (path === '/designers/decide') { const b = JSON.parse(init.body); const o = window.demoOnb.find(x => x.designer === b.designer); if (o) o.status = {approve: 'active', send_back: 'setup', void: 'left', disable: 'left'}[b.action]; window.demoOnb = window.demoOnb.filter(x => x.status !== 'left'); return Promise.resolve({ok: true}); }
  if (path === '/confirm-notify') { jun.confirm_notify = JSON.parse(init.body).on; return Promise.resolve({ok: true}); }
  if (path === '/board') { const ago = m => new Date(Date.now() - m * 60000).toISOString(); return Promise.resolve({board: [
    {id: 'jun', name: 'JUN', store_id: 'finus-1', status: jun.status, waiting: (cache.demoWaiting || [1, 2]).length, held: 3, oldest_wait: ago(180), last_checked: ago(3), open_days: 22, next_month: 'closed', line_connected: true},
    {id: 'dvj', name: 'VJ', store_id: 'finus-1', status: 'active', waiting: 0, held: 0, last_checked: ago(4), open_days: 21, next_month: 'approved', line_connected: true},
    {id: 'dcu', name: 'Curly', store_id: 'finus-1', status: 'paused', waiting: 0, held: 0, last_checked: ago(5), open_days: 18, next_month: 'closed', line_connected: true},
    {id: 'dri', name: 'Rico', store_id: 'finus-2', status: 'active', waiting: 1, held: 0, oldest_wait: ago(40), last_checked: ago(140), open_days: 20, next_month: 'closed', line_connected: true},
    {id: 'dmi', name: 'Mino', store_id: 'finus-2', status: 'pending', waiting: null, held: null, last_checked: ago(6), open_days: 19, next_month: 'closed', line_connected: true}]}); }
  if (path === '/refresh-now') return Promise.resolve({ok: true, refreshed: 4});
  cache.demoVj ||= {id: 'dvj', name: 'VJ', store: '民生店', status: 'active', line_connected: true, confirm_notify: true, designer_can_toggle: false, notify_month: {sent: 3, skipped: 0},
    settings: {template: 'custom', template_values: {cutSlots: ['12:30', '13:30', '14:30'], permColorSlots: ['12:00', '13:00'], sameDayCutoffMinutes: 30, cutMinutes: 60, permMinutes: 120}}};
  if (path === '/overview') return Promise.resolve({designers: [jun, cache.demoVj], status: {now: new Date().toISOString(), snapshot_newest: iso(0, 3), snapshot_expires: iso(1, 9),
    past_daily_due: true, refreshed_today: true, stale_working_days: 0, open_cut_days: 22, months: [day(0).slice(0, 7)], held_slots: 3, waiting_for_jun: 2,
    line_events_24h: 41, links_24h: 6, designer_status: jun.status, alert_sent_today: false,
    jobs: {'jun-retention-cleanup': {status: 'succeeded', at: iso(0, -5)}, 'jun-snapshot-alert': {status: 'succeeded', at: iso(0, 5)}}}});
  if (path === '/holds') return Promise.resolve({holds: [{day: day(2), time: '13:30:00', service: '洗剪', items: ['洗剪', '護髮'], name: '林小美', link: 'active'}, {day: day(2), time: '18:00:00', service: '燙染', items: ['染髮', '漂髮'], name: '陳大文', link: 'expired'}, {day: day(5), time: '15:30:00', service: '洗剪', items: null, name: '客人', link: 'none'}]});
  cache.demoWaiting ||= [{ref: 'demoRef000000000000001', name: '林小美', since: iso(0, -2)}, {ref: 'demoRef000000000000002', name: '陳大文', since: iso(-1, 0)}];
  if (path === '/waiting') return Promise.resolve({waiting: cache.demoWaiting});
  const mon = off => { const t = new Date(); t.setUTCDate(1); t.setUTCMonth(t.getUTCMonth() + off); return t.toISOString().slice(0, 7); };
  cache.demoMonths ||= [{month: mon(0), status: 'open'}, {month: mon(1), status: 'closed', can_approve: true}, {month: mon(2), status: 'closed'}];
  if (path === '/months') return Promise.resolve({months: cache.demoMonths});
  if (path === '/months/approve' || path === '/months/revoke') {
    const {month} = JSON.parse(init.body), m = cache.demoMonths.find(x => x.month === month), ap = path.endsWith('approve');
    Object.assign(m, ap ? {status: 'approved', can_approve: false, can_revoke: true} : {status: 'closed', can_approve: true, can_revoke: false});
    return Promise.resolve({ok: true});
  }
  if (path === '/waiting/resolve-all') { const refs = new Set(JSON.parse(init.body).refs); const n = cache.demoWaiting.filter(w => refs.has(w.ref)).length; cache.demoWaiting = cache.demoWaiting.filter(w => !refs.has(w.ref)); return Promise.resolve({ok: true, resolved: n, changed: 0}); }
  if (path === '/waiting/resolve') { const ref = JSON.parse(init.body).ref; cache.demoWaiting = cache.demoWaiting.filter(w => w.ref !== ref); return Promise.resolve({ok: true}); }
  return Promise.reject(Object.assign(Error('not_found'), {code: 404}));
}

login();
})();
