/* TabFlow 账号与云端同步模块（待办 + 日历日程） */
window.TabFlowAccount = (function() {
  'use strict';

  const API_BASE = 'http://111.229.212.84/api';
  const ACCOUNT_KEY = 'tf_account';
  const TOMBSTONE_KEY = 'tf_todo_tombstones';
  const LAST_SYNC_KEY = 'tf_todo_last_sync';
  const SERVER_TIME_KEY = 'tf_todo_server_time';
  const SYNC_MODE_KEY = 'tf_sync_mode';
  const CAL_EVENTS_KEY = 'tf_cal_local_events';
  const CAL_TOMBSTONE_KEY = 'tf_cal_tombstones';
  const CAL_LAST_SYNC_KEY = 'tf_cal_last_sync';
  const CAL_SERVER_TIME_KEY = 'tf_cal_server_time';

  /* ---- storage helpers ---- */
  function storeGet(keys) {
    return new Promise(r => chrome.storage.local.get(keys, r));
  }
  function storeSet(obj) {
    return new Promise(r => chrome.storage.local.set(obj, r));
  }

  async function getAccount() {
    const res = await storeGet([ACCOUNT_KEY]);
    return res[ACCOUNT_KEY] || null;
  }

  /* ---- API ---- */
  async function request(path, options = {}, token = null) {
    let auth = token;
    if (!auth) {
      const acc = await getAccount();
      auth = acc && acc.token;
    }
    const headers = { 'Content-Type': 'application/json' };
    if (auth) headers.Authorization = 'Bearer ' + auth;
    let res;
    try {
      res = await fetch(API_BASE + path, Object.assign({}, options, { headers }));
    } catch (e) {
      throw new Error('网络连接失败，请检查网络');
    }
    const body = await res.json().catch(() => null);
    if (!res.ok || !body || body.code !== 200) {
      if (res.status === 401) await storeSet({ [ACCOUNT_KEY]: null });
      throw new Error((body && body.message) || ('请求失败 (' + res.status + ')'));
    }
    return body.data;
  }

  async function login(username, password) {
    const data = await request('/auth/login', { method: 'POST', body: JSON.stringify({ username, password }) });
    const account = { token: data.token, userId: data.userId, username: data.username, nickname: data.nickname, role: data.role };
    await storeSet({ [ACCOUNT_KEY]: account });
    return account;
  }

  async function register(username, password, activationCode, email, nickname) {
    const data = await request('/auth/register', { method: 'POST', body: JSON.stringify({
      username, password,
      activationCode: (activationCode || '').trim().toUpperCase(),
      email: email || undefined,
      nickname: nickname || undefined
    }) });
    const account = { token: data.token, userId: data.userId, username: data.username, nickname: data.nickname, role: data.role };
    await storeSet({ [ACCOUNT_KEY]: account });
    return account;
  }

  /* ---- 管理员：激活码 ---- */
  async function issueCode(email) {
    return request('/admin/activation-codes', { method: 'POST', body: JSON.stringify({ email }) });
  }

  async function listCodes() {
    return request('/admin/activation-codes');
  }

  async function logout() {
    await storeSet({ [ACCOUNT_KEY]: null });
  }

  /* ---- 同步模式：manual 手动 / auto 修改后自动同步 ---- */
  async function getSyncMode() {
    const res = await storeGet([SYNC_MODE_KEY]);
    return res[SYNC_MODE_KEY] || 'auto';
  }

  async function setSyncMode(mode) {
    await storeSet({ [SYNC_MODE_KEY]: mode === 'manual' ? 'manual' : 'auto' });
  }

  /* ---- 墓碑（删除记录），供同步时通知服务端删除 ---- */
  async function recordTombstones(ids) {
    if (!ids || !ids.length) return;
    const res = await storeGet([TOMBSTONE_KEY]);
    const list = res[TOMBSTONE_KEY] || [];
    const now = Date.now();
    ids.forEach(id => list.push({ id, deletedAt: now }));
    await storeSet({ [TOMBSTONE_KEY]: list });
  }

  /* 日历日程删除墓碑 */
  async function recordCalTombstones(ids) {
    if (!ids || !ids.length) return;
    const res = await storeGet([CAL_TOMBSTONE_KEY]);
    const list = res[CAL_TOMBSTONE_KEY] || [];
    const now = Date.now();
    ids.forEach(id => list.push({ id, deletedAt: now }));
    await storeSet({ [CAL_TOMBSTONE_KEY]: list });
  }

  /* ---- 待办同步 ---- */
  const PRIORITY_MAP = { low: 0, mid: 1, high: 2 };
  const PRIORITY_REV = ['low', 'mid', 'high'];

  function fmtLocal(ms) {
    const d = new Date(ms);
    const p = n => String(n).padStart(2, '0');
    return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate()) +
      'T' + p(d.getHours()) + ':' + p(d.getMinutes()) + ':' + p(d.getSeconds());
  }

  function toServer(t) {
    return {
      clientId: t.id,
      title: t.title || '(无标题)',
      completed: !!t.done,
      priority: PRIORITY_MAP[t.priority] || 0,
      category: t.type || null,
      note: t.desc || null,
      dueDate: t.dueDate ? fmtLocal(t.dueDate) : null,
      tags: (t.tags && t.tags.length) ? JSON.stringify(t.tags) : null,
      subtasks: (t.subtasks && t.subtasks.length) ? JSON.stringify(t.subtasks) : null,
      updatedAt: fmtLocal(t.updatedAt || t.createdAt || Date.now()),
      deleted: false
    };
  }

  /* 解析服务端 JSON 数组字段，非法/空值返回 null */
  function parseArr(raw) {
    if (!raw) return null;
    try {
      const v = JSON.parse(raw);
      return (Array.isArray(v) && v.length) ? v : null;
    } catch (e) { return null; }
  }

  function msg(payload) {
    return new Promise(r => chrome.runtime.sendMessage(payload, r));
  }

  /**
   * 增量双向同步（待办 + 日历日程）：
   * 只上传上次同步后有改动的数据 + 删除墓碑，携带上次服务端时间，
   * 服务端只返回这之后的变更；首次同步自动退化为全量双向。
   * 回写时保留本地扩展字段（子任务/附件/标签等），仅更新同步字段。
   */
  async function syncNow() {
    const account = await getAccount();
    if (!account) throw new Error('请先登录');
    const todoCount = await syncTodos();
    const eventCount = await syncCalendar();
    return { todos: todoCount, events: eventCount };
  }

  async function syncTodos() {
    const res = await msg({ action: 'getTodos' });
    const todos = (res && res.todos) || [];
    const store = await storeGet([TOMBSTONE_KEY, LAST_SYNC_KEY, SERVER_TIME_KEY]);
    const tomb = store[TOMBSTONE_KEY] || [];
    const lastSyncAt = store[LAST_SYNC_KEY] || null;
    const serverTime = store[SERVER_TIME_KEY] || null;
    const incremental = !!(serverTime && lastSyncAt);

    // 增量：只上传上次同步后有改动的待办；首次全量上传
    const changed = incremental
      ? todos.filter(t => (t.updatedAt || t.createdAt || 0) > lastSyncAt)
      : todos;

    const changes = changed.map(toServer).concat(tomb.map(t => ({
      clientId: t.id, title: '(deleted)', completed: false,
      updatedAt: fmtLocal(t.deletedAt), deleted: true
    })));

    const result = await request('/todos/sync', {
      method: 'POST',
      body: JSON.stringify({ lastSyncTime: incremental ? serverTime : null, changes })
    });

    // 合并回本地：全量时服务端为准；增量时以本地为底应用服务端变更
    const localMap = new Map(todos.map(t => [t.id, t]));
    const merged = [];
    if (result.fullSync) {
      // 全量：服务端为准，未返回的本地待办视为已在服务端删除，不保留
      (result.todos || []).forEach(s => {
        if (s.deleted) { localMap.delete(s.clientId); return; }
        mergeServerTodo(s, localMap, merged);
      });
    } else {
      (result.todos || []).forEach(s => {
        if (s.deleted) { localMap.delete(s.clientId); return; }
        const local = localMap.get(s.clientId);
        // 同步期间本地又有更新时保留本地版本
        const sTime = s.updatedAt ? new Date(s.updatedAt).getTime() : 0;
        if (local && (local.updatedAt || 0) > sTime) return;
        mergeServerTodo(s, localMap, merged);
      });
      // 增量：服务端未返回的就是未变更的本地待办，原样保留
      localMap.forEach(t => merged.push(t));
    }

    // 补充 seq
    let maxSeq = 0;
    merged.forEach(t => { if (t.seq > maxSeq) maxSeq = t.seq; });
    merged.forEach(t => { if (!t.seq) t.seq = ++maxSeq; });
    merged.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

    await msg({ action: 'saveTodos', todos: merged });
    await storeSet({
      [TOMBSTONE_KEY]: [],
      [LAST_SYNC_KEY]: Date.now(),
      [SERVER_TIME_KEY]: result.serverTime || null
    });
    return merged.length;
  }

  /* ---- 日历日程同步（协议与待办一致，走 /calendar/sync） ---- */
  function toServerCal(ev) {
    return {
      clientId: ev.id,
      title: ev.title || '(无标题)',
      description: ev.description || null,
      startTs: ev.start != null ? ev.start : null,
      endTs: ev.end != null ? ev.end : null,
      allDay: !!ev.allDay,
      color: ev.color || null,
      opacity: ev.opacity != null ? ev.opacity : null,
      repeatRule: ev.repeat ? JSON.stringify(ev.repeat) : null,
      remindBefore: ev.remindBefore != null ? ev.remindBefore : null,
      updatedAt: fmtLocal(ev.updatedAt || ev.createdAt || Date.now()),
      deleted: false
    };
  }

  /* 解析服务端 JSON 对象字段，非法/空值返回 null */
  function parseObj(raw) {
    if (!raw) return null;
    try {
      const v = JSON.parse(raw);
      return (v && typeof v === 'object') ? v : null;
    } catch (e) { return null; }
  }

  async function syncCalendar() {
    const store = await storeGet([CAL_EVENTS_KEY, CAL_TOMBSTONE_KEY, CAL_LAST_SYNC_KEY, CAL_SERVER_TIME_KEY]);
    const events = store[CAL_EVENTS_KEY] || [];
    const tomb = store[CAL_TOMBSTONE_KEY] || [];
    const lastSyncAt = store[CAL_LAST_SYNC_KEY] || null;
    const serverTime = store[CAL_SERVER_TIME_KEY] || null;
    const incremental = !!(serverTime && lastSyncAt);

    const changed = incremental
      ? events.filter(e => (e.updatedAt || e.createdAt || 0) > lastSyncAt)
      : events;

    const changes = changed.map(toServerCal).concat(tomb.map(t => ({
      clientId: t.id, title: '(deleted)',
      updatedAt: fmtLocal(t.deletedAt), deleted: true
    })));

    const result = await request('/calendar/sync', {
      method: 'POST',
      body: JSON.stringify({ lastSyncTime: incremental ? serverTime : null, changes })
    });

    const localMap = new Map(events.map(e => [e.id, e]));
    const merged = [];
    if (result.fullSync) {
      // 全量：服务端为准，未返回的本地日程视为已在服务端删除
      (result.events || []).forEach(s => {
        if (s.deleted) { localMap.delete(s.clientId); return; }
        mergeServerCal(s, localMap, merged);
      });
    } else {
      (result.events || []).forEach(s => {
        if (s.deleted) { localMap.delete(s.clientId); return; }
        const local = localMap.get(s.clientId);
        // 同步期间本地又有更新时保留本地版本
        const sTime = s.updatedAt ? new Date(s.updatedAt).getTime() : 0;
        if (local && (local.updatedAt || 0) > sTime) return;
        mergeServerCal(s, localMap, merged);
      });
      // 增量：服务端未返回的就是未变更的本地日程，原样保留
      localMap.forEach(e => merged.push(e));
    }

    merged.sort((a, b) => (a.start || 0) - (b.start || 0));
    await storeSet({
      [CAL_EVENTS_KEY]: merged,
      [CAL_TOMBSTONE_KEY]: [],
      [CAL_LAST_SYNC_KEY]: Date.now(),
      [CAL_SERVER_TIME_KEY]: result.serverTime || null
    });
    return merged.length;
  }

  /* 把服务端日程合并进 merged，命中本地时保留 nextRemindAt 等本地字段 */
  function mergeServerCal(s, localMap, merged) {
    const local = localMap.get(s.clientId);
    const repeat = parseObj(s.repeatRule) || { type: 'none', interval: 1, unit: 'day', until: null };
    if (local) {
      local.title = s.title;
      local.description = s.description || '';
      local.start = s.startTs != null ? s.startTs : local.start;
      local.end = s.endTs != null ? s.endTs : local.end;
      local.allDay = !!s.allDay;
      local.color = s.color || local.color;
      local.opacity = s.opacity != null ? s.opacity : local.opacity;
      local.repeat = repeat;
      local.remindBefore = s.remindBefore != null ? s.remindBefore : null;
      local.updatedAt = s.updatedAt ? new Date(s.updatedAt).getTime() : local.updatedAt;
      merged.push(local);
      localMap.delete(s.clientId);
    } else {
      // 服务端有、本地没有（其他设备创建的）
      const now = Date.now();
      merged.push({
        id: s.clientId, title: s.title, description: s.description || '',
        start: s.startTs, end: s.endTs, allDay: !!s.allDay,
        color: s.color || '#3b82f6', opacity: s.opacity != null ? s.opacity : 70,
        repeat, remindBefore: s.remindBefore != null ? s.remindBefore : null,
        nextRemindAt: null,
        createdAt: s.createdAt ? new Date(s.createdAt).getTime() : now,
        updatedAt: s.updatedAt ? new Date(s.updatedAt).getTime() : now
      });
    }
  }

  /* 把服务端待办合并进 merged，命中本地时保留扩展字段 */
  function mergeServerTodo(s, localMap, merged) {
    const local = localMap.get(s.clientId);
    if (local) {
      local.title = s.title;
      local.done = !!s.completed;
      local.status = s.completed ? 'completed' : (local.status === 'completed' ? 'pending' : local.status);
      local.desc = s.note || local.desc || '';
      local.type = s.category || local.type;
      local.priority = PRIORITY_REV[s.priority] || 'low';
      local.dueDate = s.dueDate ? new Date(s.dueDate).getTime() : local.dueDate;
      // 标签/子任务已走云端，服务端有值时以服务端为准，否则保留本地
      local.tags = parseArr(s.tags) || local.tags || [];
      local.subtasks = parseArr(s.subtasks) || local.subtasks || [];
      local.updatedAt = s.updatedAt ? new Date(s.updatedAt).getTime() : local.updatedAt;
      merged.push(local);
      localMap.delete(s.clientId);
    } else {
      // 服务端有、本地没有（其他设备创建的）
      const now = Date.now();
      merged.push({
        id: s.clientId, seq: 0, title: s.title, desc: s.note || '', type: s.category || '其他',
        priority: PRIORITY_REV[s.priority] || 'low', color: '',
        status: s.completed ? 'completed' : 'pending',
        dueDate: s.dueDate ? new Date(s.dueDate).getTime() : null,
        remindAt: null, repeat: 'none', parentId: null,
        tags: parseArr(s.tags) || [], subtasks: parseArr(s.subtasks) || [], attachments: [],
        done: !!s.completed, pinned: false,
        createdAt: s.createdAt ? new Date(s.createdAt).getTime() : now,
        updatedAt: s.updatedAt ? new Date(s.updatedAt).getTime() : now,
        completedAt: s.completed ? now : null
      });
    }
  }

  /* ---- 自动同步：登录且模式为自动时，修改后防抖触发 ---- */
  let autoTimer = null;

  function scheduleAutoSync(delay) {
    clearTimeout(autoTimer);
    autoTimer = setTimeout(async () => {
      try {
        const account = await getAccount();
        if (!account) return;
        if ((await getSyncMode()) !== 'auto') return;
        await syncNow();
        // 同步完成后刷新待办/日历数据与面板信息
        if (window.TabFlowTodo && window.TabFlowTodo.loadTodos) window.TabFlowTodo.loadTodos();
        if (window.TabFlowCalendar && window.TabFlowCalendar.reloadFromSync) window.TabFlowCalendar.reloadFromSync();
        refreshPanel();
      } catch (e) { /* 自动同步失败静默处理，下次修改或手动同步时重试 */ }
    }, delay || 1500);
  }

  /* ---- 设置面板 UI ---- */
  function $(id) { return document.getElementById(id); }

  async function refreshPanel() {
    const account = await getAccount();
    const loginForm = $('acLoginForm');
    const userPanel = $('acUserPanel');
    if (!loginForm || !userPanel) return;
    if (account) {
      loginForm.style.display = 'none';
      userPanel.style.display = '';
      $('acUserName').textContent = (account.nickname || account.username) + ' (@' + account.username + ')' + (account.role === 'ADMIN' ? ' · 管理员' : '');
      const last = (await storeGet([LAST_SYNC_KEY]))[LAST_SYNC_KEY];
      $('acLastSync').textContent = last ? '上次同步：' + new Date(last).toLocaleString() : '还没同步过';
      // 同步模式按钮高亮
      const curMode = await getSyncMode();
      document.querySelectorAll('#acSyncModeGroup .stg-btn').forEach(b =>
        b.classList.toggle('active', b.dataset.val === curMode));
      const adminPanel = $('acAdminPanel');
      if (adminPanel) {
        adminPanel.style.display = account.role === 'ADMIN' ? '' : 'none';
        if (account.role === 'ADMIN') refreshCodeList();
      }
    } else {
      loginForm.style.display = '';
      userPanel.style.display = 'none';
    }
  }

  async function refreshCodeList() {
    const box = $('acCodeList');
    if (!box) return;
    try {
      const codes = await listCodes();
      box.innerHTML = (codes || []).slice(0, 10).map(c =>
        '<div class="settings-row"><span style="font-family:monospace;letter-spacing:2px;font-size:.8rem">' + c.code +
        '</span><span style="font-size:.72rem;color:var(--sub)">' + c.email + ' · ' + (c.used ? '已使用' : '未使用') + '</span></div>'
      ).join('');
    } catch (e) { /* 非关键，忽略 */ }
  }

  function setMsg(id, text, ok) {
    const el = $(id);
    if (!el) return;
    el.textContent = text || '';
    el.style.color = ok ? 'var(--accent)' : '#f43f5e';
  }

  function bindPanel() {
    const loginBtn = $('acLoginBtn');
    if (!loginBtn) return;

    let mode = 'login';
    const modeBtns = document.querySelectorAll('#acModeGroup .stg-btn');
    modeBtns.forEach(btn => btn.addEventListener('click', () => {
      mode = btn.dataset.val;
      modeBtns.forEach(b => b.classList.toggle('active', b === btn));
      const isReg = mode === 'register';
      $('acCodeRow').style.display = isReg ? '' : 'none';
      $('acEmailRow').style.display = isReg ? '' : 'none';
      $('acNicknameRow').style.display = isReg ? '' : 'none';
      loginBtn.textContent = isReg ? '注册并登录' : '登录';
      setMsg('acFormMsg', '');
    }));

    loginBtn.addEventListener('click', async () => {
      const username = $('acUsername').value.trim();
      const password = $('acPassword').value;
      if (!username || !password) { setMsg('acFormMsg', '请填写用户名和密码'); return; }
      if (mode === 'register' && password.length < 6) { setMsg('acFormMsg', '密码至少 6 个字符'); return; }
      if (mode === 'register' && !$('acCode').value.trim()) { setMsg('acFormMsg', '请填写激活码（由管理员发放到邮箱）'); return; }
      loginBtn.disabled = true;
      setMsg('acFormMsg', '请稍候…', true);
      try {
        if (mode === 'login') await login(username, password);
        else await register(username, password, $('acCode').value, $('acEmail').value.trim(), $('acNickname').value.trim());
        setMsg('acFormMsg', '');
        $('acPassword').value = '';
        // 登录后自动同步一次
        syncNow().then(refreshPanel).catch(() => {});
        await refreshPanel();
      } catch (e) {
        setMsg('acFormMsg', e.message || '操作失败');
      } finally {
        loginBtn.disabled = false;
      }
    });

    $('acSyncBtn').addEventListener('click', async () => {
      const btn = $('acSyncBtn');
      btn.disabled = true;
      setMsg('acSyncMsg', '同步中…', true);
      try {
        const count = await syncNow();
        setMsg('acSyncMsg', '同步成功，云端待办 ' + count.todos + ' 条 · 日程 ' + count.events + ' 条', true);
        await refreshPanel();
        // 通知待办/日历模块重新加载数据（再次打开页面即为最新）
        if (window.TabFlowTodo && window.TabFlowTodo.loadTodos) window.TabFlowTodo.loadTodos();
        if (window.TabFlowCalendar && window.TabFlowCalendar.reloadFromSync) window.TabFlowCalendar.reloadFromSync();
      } catch (e) {
        setMsg('acSyncMsg', e.message || '同步失败');
      } finally {
        btn.disabled = false;
      }
    });

    $('acLogoutBtn').addEventListener('click', async () => {
      await logout();
      setMsg('acSyncMsg', '');
      await refreshPanel();
    });

    // 同步模式切换（仅登录后面板可见）
    document.querySelectorAll('#acSyncModeGroup .stg-btn').forEach(btn =>
      btn.addEventListener('click', async () => {
        await setSyncMode(btn.dataset.val);
        document.querySelectorAll('#acSyncModeGroup .stg-btn').forEach(b =>
          b.classList.toggle('active', b === btn));
      }));

    const issueBtn = $('acIssueBtn');
    if (issueBtn) issueBtn.addEventListener('click', async () => {
      const email = $('acIssueEmail').value.trim();
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg('acIssueMsg', '请输入正确的邮箱地址'); return; }
      issueBtn.disabled = true;
      setMsg('acIssueMsg', '发放中…', true);
      try {
        const result = await issueCode(email);
        setMsg('acIssueMsg', result.mailSent
          ? '激活码 ' + result.code + ' 已发送到 ' + result.email
          : '邮件发送失败，请手动把激活码 ' + result.code + ' 发给对方', true);
        $('acIssueEmail').value = '';
        refreshCodeList();
      } catch (e) {
        setMsg('acIssueMsg', e.message || '发放失败');
      } finally {
        issueBtn.disabled = false;
      }
    });

    refreshPanel();
  }

  document.addEventListener('DOMContentLoaded', bindPanel);

  // 打开新标签页及回到前台时自动拉取云端变更（登录且自动模式时生效），
  // 让手机端的待办状态改动能及时同步到插件
  document.addEventListener('DOMContentLoaded', () => scheduleAutoSync(800));
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') scheduleAutoSync(800);
  });

  return { login, register, logout, syncNow, getAccount, recordTombstones, recordCalTombstones, issueCode, listCodes,
    getSyncMode, setSyncMode, scheduleAutoSync };
})();
