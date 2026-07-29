window.TabFlowTodo = (function() {
  let _msg, _t, _esc, _state, _onNavigate, _updateBadge;
  let db = null;

  function saveSettings() { _msg({ action: 'setSettings', settings: _state.settings }); }

  // Call the AI chat endpoint directly from the page context. The newtab page has
  // <all_urls> host permission, so cross-origin fetch works without going through the
  // background service worker (which can be suspended mid-request in MV3, causing
  // "The message port closed before a response was received").
  async function aiGenerateText({ baseUrl, apiKey, model, systemPrompt, userContent }) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 60000);
    try {
      const r = await fetch(`${String(baseUrl).replace(/\/+$/, '')}/chat/completions`, {
        method: 'POST',
        signal: controller.signal,
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${apiKey}` },
        body: JSON.stringify({
          model,
          messages: [{ role: 'system', content: systemPrompt }, { role: 'user', content: userContent }],
          temperature: 0.7
        })
      });
      if (!r.ok) {
        let detail = '';
        try {
          const body = await r.text();
          try { const j = JSON.parse(body); detail = j.error?.message || j.message || body.slice(0, 300); }
          catch (e) { detail = body.slice(0, 300); }
        } catch (e) {}
        return { success: false, error: `HTTP ${r.status}${detail ? ' - ' + detail : ''}` };
      }
      const data = await r.json();
      return { success: true, text: data.choices?.[0]?.message?.content || '' };
    } catch (err) {
      return { success: false, error: err.name === 'AbortError' ? '请求超时（60秒）' : (err.message || String(err)) };
    } finally {
      clearTimeout(timer);
    }
  }


  const todoState = {
    todos: [],
    filter: { status:'pending', type:'all', time:'all', priority:'all', color:'all', search:'', customStart:null, customEnd:null },
    sort: { field:'createdAt', asc:false },
    viewMode: 'list',
    pageMode: 'todos',
    selectedIds: new Set(),
    batchMode: false
  };

  const DEFAULT_TYPES = ['工作','生活','学习','其他'];
  let customTypes = [];
  function getAllTypes() {
    const merged = [...DEFAULT_TYPES];
    customTypes.forEach(t => { if (!merged.includes(t)) merged.push(t); });
    todoState.todos.forEach(t => { if (t.type && !merged.includes(t.type)) merged.push(t.type); });
    return merged;
  }
  async function loadCustomTypes() {
    try {
      const res = await _msg({ action:'getCustomTypes' });
      customTypes = (res && res.types) || [];
    } catch(e) { customTypes = []; }
  }
  async function saveCustomTypes() {
    await _msg({ action:'saveCustomTypes', types: customTypes });
  }
  function addCustomType(type) {
    if (!type || DEFAULT_TYPES.includes(type) || customTypes.includes(type)) return;
    customTypes.push(type);
    saveCustomTypes();
  }

  const PRIORITIES = ['high','mid','low'];
  const PRIORITY_MAP = { high:3, mid:2, low:1 };
  const PRIORITY_COLORS = { high:'#ef4444', mid:'#f59e0b', low:'#10b981' };
  const TYPE_CLASSES = { '工作':'work', '生活':'life', '学习':'study', '其他':'other' };

  const REPEAT_OPTIONS = [
    { value:'none', label_zh:'不重复', label_en:'No Repeat' },
    { value:'daily', label_zh:'每天', label_en:'Daily' },
    { value:'weekly', label_zh:'每周', label_en:'Weekly' },
    { value:'biweekly', label_zh:'每两周', label_en:'Biweekly' },
    { value:'monthly', label_zh:'每月', label_en:'Monthly' },
    { value:'yearly', label_zh:'每年', label_en:'Yearly' }
  ];

  const collapsedParents = new Set();

  function nextSeq() {
    let max = 0;
    todoState.todos.forEach(t => { if (t.seq && t.seq > max) max = t.seq; });
    return max + 1;
  }

  function getChildren(parentId) {
    return todoState.todos.filter(t => t.parentId === parentId);
  }

  // A "reminder parent": a completed top-level task that still has pending subtasks.
  // Reminder parents always sink below real pending todos in every view (list / kanban / home widget).
  function isReminderParent(t) {
    return !t.parentId && t.done && todoState.todos.some(s => s.parentId === t.id && !s.done);
  }

  // Shared header for the subtask reminder section (used by list & kanban views).
  function createReminderSectionHeader(count) {
    const zh = _state.settings.lang === 'zh';
    const header = document.createElement('div');
    header.className = 'td-reminder-section-title';
    const icon = document.createElement('span'); icon.className = 'td-reminder-section-icon'; icon.textContent = '⚠';
    const label = document.createElement('span'); label.textContent = zh ? '子项待处理提醒' : 'Subtask Reminders';
    const badge = document.createElement('span'); badge.className = 'td-reminder-section-count'; badge.textContent = count;
    header.appendChild(icon); header.appendChild(label); header.appendChild(badge);
    return header;
  }

  function getRepeatLabel(val) {
    const zh = _state.settings.lang === 'zh';
    const opt = REPEAT_OPTIONS.find(o => o.value === val);
    return opt ? (zh ? opt.label_zh : opt.label_en) : '';
  }

  function createNextRepeat(todo) {
    if (!todo.repeat || todo.repeat === 'none') return;
    const due = todo.dueDate ? new Date(todo.dueDate) : new Date();
    if (!todo.dueDate) due.setHours(0,0,0,0);
    switch (todo.repeat) {
      case 'daily': due.setDate(due.getDate() + 1); break;
      case 'weekly': due.setDate(due.getDate() + 7); break;
      case 'biweekly': due.setDate(due.getDate() + 14); break;
      case 'monthly': due.setMonth(due.getMonth() + 1); break;
      case 'yearly': due.setFullYear(due.getFullYear() + 1); break;
    }
    const remindOffset = todo.remindAt && todo.dueDate ? todo.dueDate - todo.remindAt : null;
    const next = makeTodo({
      title: todo.title, desc: todo.desc, type: todo.type,
      priority: todo.priority, color: todo.color,
      dueDate: due.getTime(), repeat: todo.repeat,
      parentId: todo.parentId, tags: [...(todo.tags||[])],
      remindAt: remindOffset ? due.getTime() - remindOffset : null
    });
    todoState.todos.unshift(next);
    if (next.remindAt) _msg({ action:'setTodoReminder', todoId: next.id, remindAt: next.remindAt });
  }

  const COLOR_PRESETS = [
    { name:'默认', value:'' },
    { name:'极光紫', value:'linear-gradient(135deg,#8b5cf6,#6366f1)' },
    { name:'海洋蓝', value:'linear-gradient(135deg,#06b6d4,#3b82f6)' },
    { name:'翡翠绿', value:'linear-gradient(135deg,#10b981,#34d399)' },
    { name:'夕阳橙', value:'linear-gradient(135deg,#f59e0b,#fb923c)' },
    { name:'玫瑰红', value:'linear-gradient(135deg,#f43f5e,#ec4899)' },
    { name:'星空蓝', value:'linear-gradient(135deg,#6366f1,#a78bfa)' },
    { name:'薄荷青', value:'linear-gradient(135deg,#34d399,#06b6d4)' },
    { name:'琥珀金', value:'linear-gradient(135deg,#f59e0b,#fbbf24)' }
  ];

  function genId() { return Date.now().toString(36) + Math.random().toString(36).slice(2,8); }

  function extractColor(colorVal) {
    if (!colorVal) return '';
    const match = colorVal.match(/#([0-9a-fA-F]{6})/);
    return match ? '#' + match[1] : colorVal;
  }

  function makeTodo(overrides) {
    const now = Date.now();
    return Object.assign({
      id: genId(), seq: nextSeq(), title:'', desc:'', type:'其他', priority:'low', color:'',
      status:'pending', dueDate:null, remindAt:null, repeat:'none', parentId:null,
      tags:[], subtasks:[], attachments:[],
      done:false, pinned:false, createdAt:now, updatedAt:now, completedAt:null
    }, overrides);
  }

  /* ---- IndexedDB ---- */
  function initDB() {
    return new Promise((resolve) => {
      try {
        const req = indexedDB.open('TabFlowDB', 1);
        req.onupgradeneeded = e => { e.target.result.createObjectStore('attachments'); };
        req.onsuccess = e => { db = e.target.result; resolve(); };
        req.onerror = () => resolve();
      } catch(e) { resolve(); }
    });
  }
  function saveAttachment(key, blob) {
    if (!db) return Promise.resolve();
    return new Promise(r => { const tx = db.transaction('attachments','readwrite'); tx.objectStore('attachments').put(blob, key); tx.oncomplete = () => r(); tx.onerror = () => r(); });
  }
  function getAttachment(key) {
    if (!db) return Promise.resolve(null);
    return new Promise(r => { const tx = db.transaction('attachments','readonly'); const req = tx.objectStore('attachments').get(key); req.onsuccess = () => r(req.result || null); req.onerror = () => r(null); });
  }
  function deleteAttachment(key) {
    if (!db) return Promise.resolve();
    return new Promise(r => { const tx = db.transaction('attachments','readwrite'); tx.objectStore('attachments').delete(key); tx.oncomplete = () => r(); tx.onerror = () => r(); });
  }

  function isImageAtt(att) { return att.mime && att.mime.startsWith('image/'); }

  const _objUrls = new Set();
  async function loadImageUrl(dataKey) {
    const buf = await getAttachment(dataKey);
    if (!buf) return null;
    const url = URL.createObjectURL(new Blob([buf]));
    _objUrls.add(url);
    return url;
  }
  function revokeImageUrls() {
    _objUrls.forEach(u => URL.revokeObjectURL(u));
    _objUrls.clear();
  }

  function showImageLightbox(imageAtts, startIdx) {
    const zh = _state.settings.lang === 'zh';
    document.querySelectorAll('.td-lightbox-overlay').forEach(e => e.remove());
    let cur = startIdx || 0;
    const overlay = document.createElement('div'); overlay.className = 'td-lightbox-overlay';
    overlay.innerHTML = `<button class="td-lb-close">&times;</button>
      <button class="td-lb-prev">‹</button>
      <div class="td-lb-img-wrap"><img class="td-lb-img" /></div>
      <button class="td-lb-next">›</button>
      <div class="td-lb-counter">${cur+1} / ${imageAtts.length}</div>`;
    const img = overlay.querySelector('.td-lb-img');
    const counter = overlay.querySelector('.td-lb-counter');
    async function show(i) {
      cur = (i + imageAtts.length) % imageAtts.length;
      counter.textContent = (cur+1) + ' / ' + imageAtts.length;
      img.style.opacity = '0';
      const url = await loadImageUrl(imageAtts[cur].dataKey);
      if (url) { img.src = url; img.onload = () => { img.style.opacity = '1'; }; }
    }
    show(cur);
    overlay.querySelector('.td-lb-close').addEventListener('click', () => overlay.remove());
    overlay.querySelector('.td-lb-prev').addEventListener('click', e => { e.stopPropagation(); show(cur-1); });
    overlay.querySelector('.td-lb-next').addEventListener('click', e => { e.stopPropagation(); show(cur+1); });
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    overlay.addEventListener('keydown', e => { if (e.key==='Escape') overlay.remove(); if (e.key==='ArrowLeft') show(cur-1); if (e.key==='ArrowRight') show(cur+1); });
    document.body.appendChild(overlay);
    overlay.tabIndex = -1; overlay.focus();
  }

  /* ---- Data ---- */
  async function loadTodos() {
    const res = await _msg({ action: 'getTodos' });
    todoState.todos = (res && res.todos) || [];
    let needsSave = false;
    let maxSeq = 0;
    todoState.todos.forEach(t => { if (t.seq && t.seq > maxSeq) maxSeq = t.seq; });
    todoState.todos.forEach(t => {
      if (!t.seq) { t.seq = ++maxSeq; needsSave = true; }
      if (t.repeat === undefined) { t.repeat = 'none'; needsSave = true; }
      if (t.parentId === undefined) { t.parentId = null; needsSave = true; }
    });
    // Repair: backfill missing repeat instances for completed repeating todos
    const repaired = repairMissingRepeats();
    if (repaired) needsSave = true;
    if (needsSave) await saveTodos();
    if (_updateBadge) _updateBadge();
    // Surface any due reminders once data is loaded (loop may have started before load)
    checkInPageReminders();
  }

  function repairMissingRepeats() {
    const now = Date.now();
    const todos = todoState.todos;
    let repaired = false;
    const completedRepeats = todos.filter(t => t.done && t.repeat && t.repeat !== 'none');
    for (const todo of completedRepeats) {
      const hasPending = todos.some(t => !t.done && t.repeat === todo.repeat && t.title === todo.title);
      if (hasPending) continue;
      const base = todo.dueDate ? new Date(todo.dueDate) : new Date(todo.completedAt || todo.updatedAt || now);
      const today = new Date(); today.setHours(0,0,0,0);
      let limit = 200;
      while (base.getTime() < today.getTime() && --limit > 0) {
        switch (todo.repeat) {
          case 'daily': base.setDate(base.getDate() + 1); break;
          case 'weekly': base.setDate(base.getDate() + 7); break;
          case 'biweekly': base.setDate(base.getDate() + 14); break;
          case 'monthly': base.setMonth(base.getMonth() + 1); break;
          case 'yearly': base.setFullYear(base.getFullYear() + 1); break;
        }
      }
      const next = makeTodo({
        title: todo.title, desc: todo.desc, type: todo.type,
        priority: todo.priority, color: todo.color,
        dueDate: base.getTime(), repeat: todo.repeat,
        parentId: todo.parentId, tags: [...(todo.tags||[])],
      });
      todos.unshift(next);
      repaired = true;
    }
    return repaired;
  }

  async function saveTodos() {
    await _msg({ action: 'saveTodos', todos: todoState.todos });
    if (_updateBadge) _updateBadge();
    // 登录且开启自动同步时，修改后防抖触发云端同步
    if (window.TabFlowAccount) window.TabFlowAccount.scheduleAutoSync();
  }

  async function migrateLegacy() {
    try {
      const raw = localStorage.getItem('tf_todos');
      if (!raw) return;
      const old = JSON.parse(raw);
      if (!Array.isArray(old) || !old.length) return;
      const res = await _msg({ action: 'getTodos' });
      if (res && res.todos && res.todos.length) return;
      const migrated = old.map(o => makeTodo({
        id: o.id, title: o.text || '', done: !!o.done,
        status: o.done ? 'completed' : 'pending',
        createdAt: o.createdAt || Date.now(),
        updatedAt: o.createdAt || Date.now(),
        completedAt: o.completedAt || null
      }));
      todoState.todos = migrated;
      await saveTodos();
      localStorage.removeItem('tf_todos');
    } catch(e) {}
  }

  /* ---- Helpers ---- */
  function getPendingCount() { return todoState.todos.filter(t => !t.done).length; }

  function formatDue(dueDate) {
    if (!dueDate) return null;
    const now = Date.now(), due = new Date(dueDate).getTime(), diff = due - now;
    const lang = _state.settings.lang;
    if (diff < 0) {
      const h = Math.abs(diff) / 3600000;
      if (h < 1) return { text: lang==='zh' ? '已逾期' : 'Overdue', cls: 'overdue' };
      if (h < 24) return { text: lang==='zh' ? `已逾期${Math.floor(h)}小时` : `${Math.floor(h)}h overdue`, cls: 'overdue' };
      return { text: lang==='zh' ? `已逾期${Math.floor(h/24)}天` : `${Math.floor(h/24)}d overdue`, cls: 'overdue' };
    }
    const h = diff / 3600000;
    if (h < 1) return { text: lang==='zh' ? `还剩${Math.floor(diff/60000)}分钟` : `${Math.floor(diff/60000)}m left`, cls: 'urgent' };
    if (h < 24) return { text: lang==='zh' ? `还剩${Math.floor(h)}小时` : `${Math.floor(h)}h left`, cls: 'urgent' };
    if (h < 72) return { text: lang==='zh' ? `还剩${Math.floor(h/24)}天` : `${Math.floor(h/24)}d left`, cls: '' };
    return { text: new Date(dueDate).toLocaleDateString(), cls: '' };
  }

  function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + 'B';
    if (bytes < 1048576) return (bytes/1024).toFixed(1) + 'KB';
    return (bytes/1048576).toFixed(1) + 'MB';
  }

  function pad(n) { return n < 10 ? '0' + n : '' + n; }

  function formatTime(ts) {
    const d = new Date(ts);
    return `${pad(d.getMonth()+1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
  }

  /* ---- Filters & Sorting ---- */
  function getFilteredTodos() {
    let list = [...todoState.todos];
    const f = todoState.filter;
    if (f.status === 'pending') {
      list = list.filter(t => !t.done);
      // Also include completed parents that have pending subtasks (so their subtasks show in context)
      const pendingSubParentIds = new Set(list.filter(t => t.parentId).map(t => t.parentId));
      const completedParents = todoState.todos.filter(t => t.done && pendingSubParentIds.has(t.id));
      list = [...list, ...completedParents];
    } else if (f.status === 'completed') list = list.filter(t => t.done);
    else if (f.status === 'overdue') list = list.filter(t => !t.done && t.dueDate && new Date(t.dueDate).getTime() < Date.now());

    if (f.type !== 'all') list = list.filter(t => t.type === f.type);

    if (f.time === 'today') {
      const s = new Date(); s.setHours(0,0,0,0); const e = s.getTime() + 86400000;
      list = list.filter(t => (t.dueDate && new Date(t.dueDate).getTime() >= s.getTime() && new Date(t.dueDate).getTime() < e) || (!t.dueDate && t.createdAt >= s.getTime()));
    } else if (f.time === 'week') {
      const s = new Date(); s.setHours(0,0,0,0); s.setDate(s.getDate() - s.getDay()); const e = s.getTime() + 604800000;
      list = list.filter(t => { const d = t.dueDate ? new Date(t.dueDate).getTime() : t.createdAt; return d >= s.getTime() && d < e; });
    } else if (f.time === 'month') {
      const s = new Date(); s.setHours(0,0,0,0); s.setDate(1); const e = new Date(s.getFullYear(), s.getMonth()+1, 1).getTime();
      list = list.filter(t => { const d = t.dueDate ? new Date(t.dueDate).getTime() : t.createdAt; return d >= s.getTime() && d < e; });
    } else if (f.time === 'lastWeek') {
      const s = new Date(); s.setHours(0,0,0,0); s.setDate(s.getDate() - s.getDay() - 7); const e = s.getTime() + 604800000;
      list = list.filter(t => { const d = t.dueDate ? new Date(t.dueDate).getTime() : t.createdAt; return d >= s.getTime() && d < e; });
    } else if (f.time === 'custom') {
      if (f.customStart && f.customEnd) {
        const s = f.customStart, e = f.customEnd + 86400000;
        list = list.filter(t => { const d = t.dueDate ? new Date(t.dueDate).getTime() : t.createdAt; return d >= s && d < e; });
      }
    }

    if (f.priority !== 'all') list = list.filter(t => t.priority === f.priority);

    if (f.color && f.color !== 'all') {
      if (f.color === 'none') list = list.filter(t => !t.color);
      else list = list.filter(t => t.color === f.color);
    }

    if (f.search) {
      const q = f.search.toLowerCase();
      list = list.filter(t => (t.title||'').toLowerCase().includes(q) || (t.desc||'').toLowerCase().includes(q));
    }
    return list;
  }

  function getSortedTodos(todos) {
    const s = todoState.sort;
    const sorted = [...todos].sort((a, b) => {
      if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
      let va, vb;
      if (s.field === 'priority') { va = PRIORITY_MAP[a.priority]||0; vb = PRIORITY_MAP[b.priority]||0; }
      else if (s.field === 'dueDate') { va = a.dueDate ? new Date(a.dueDate).getTime() : Infinity; vb = b.dueDate ? new Date(b.dueDate).getTime() : Infinity; }
      else { va = a.createdAt || 0; vb = b.createdAt || 0; }
      return s.asc ? va - vb : vb - va;
    });
    return sorted;
  }

  /* ---- Stats ---- */
  function getStats() {
    const todos = todoState.todos;
    const now = Date.now();
    const todayStart = new Date(); todayStart.setHours(0,0,0,0);
    const todayEnd = todayStart.getTime() + 86400000;
    return {
      total: todos.length,
      pending: todos.filter(t => !t.done).length,
      completed: todos.filter(t => t.done).length,
      dueToday: todos.filter(t => !t.done && t.dueDate && new Date(t.dueDate).getTime() >= todayStart.getTime() && new Date(t.dueDate).getTime() < todayEnd).length,
      overdue: todos.filter(t => !t.done && t.dueDate && new Date(t.dueDate).getTime() < now).length
    };
  }

  /* ---- Drill-through popup ---- */
  function showDrillDown(title, items, container) {
    const zh = _state.settings.lang === 'zh';
    document.querySelectorAll('.td-drill-overlay').forEach(e => e.remove());
    const overlay = document.createElement('div'); overlay.className = 'td-drill-overlay';
    const popup = document.createElement('div'); popup.className = 'td-drill-popup';
    popup.innerHTML = `<div class="td-drill-header">
      <span class="td-drill-title">${title}</span>
      <span class="td-drill-count">${items.length} ${zh?'条':'items'}</span>
      <button class="td-drill-close">&times;</button>
    </div>`;
    const body = document.createElement('div'); body.className = 'td-drill-body';
    if (!items.length) {
      body.innerHTML = `<div class="td-drill-empty">${zh?'暂无数据':'No items'}</div>`;
    } else {
      items.forEach(todo => {
        const row = document.createElement('div'); row.className = 'td-drill-item';
        const pColor = PRIORITY_COLORS[todo.priority] || '#64748b';
        row.innerHTML = `<span class="td-drill-dot" style="background:${pColor};box-shadow:0 0 6px ${pColor}60"></span>
          <span class="td-drill-item-title">${todo.done?'<s>':''}${todo.title}${todo.done?'</s>':''}</span>
          <span class="td-drill-item-type">${todo.type||''}</span>
          <span class="td-drill-item-status" style="color:${todo.done?'#10b981':pColor}">${todo.done?(zh?'已完成':'Done'):(zh?'待办':'Pending')}</span>`;
        row.addEventListener('click', () => { overlay.remove(); showTodoModal(todo, container); });
        body.appendChild(row);
      });
    }
    popup.appendChild(body);
    overlay.appendChild(popup);
    overlay.addEventListener('click', e => { if (e.target === overlay) overlay.remove(); });
    popup.querySelector('.td-drill-close').addEventListener('click', () => overlay.remove());
    document.body.appendChild(overlay);
  }

  /* ---- Week range helpers (shared by preview card + week report) ---- */
  function getWeekRange(offset) {
    const now = new Date();
    const day = now.getDay();
    const monday = new Date(now); monday.setDate(now.getDate() - (day === 0 ? 6 : day - 1) + offset * 7); monday.setHours(0,0,0,0);
    const sunday = new Date(monday); sunday.setDate(monday.getDate() + 6); sunday.setHours(23,59,59,999);
    return { monday, sunday };
  }
  function getWeekCompletedTodos(offset) {
    const { monday, sunday } = getWeekRange(offset);
    return todoState.todos.filter(t => t.done && t.completedAt && t.completedAt >= monday.getTime() && t.completedAt <= sunday.getTime());
  }

  /* ---- Render: Week Preview Card (todos list page) ---- */
  function renderWeekPreviewCard(parent, container) {
    const zh = _state.settings.lang === 'zh';
    const weekTodos = getWeekCompletedTodos(0).sort((a, b) => b.completedAt - a.completedAt);
    const top = weekTodos.slice(0, 5);
    const card = document.createElement('div'); card.className = 'td-week-preview';
    card.innerHTML = `
      <div class="td-week-preview-head">
        <span class="td-week-preview-title">${zh?'本周预览':'This Week'}</span>
        <span class="td-week-preview-count">${zh?'已完成':'Done'} <b>${weekTodos.length}</b></span>
        <button class="td-week-preview-more" id="tdWeekPreviewMore">${zh?'查看周报':'View Report'} →</button>
      </div>
      ${top.length ? `<div class="td-week-preview-list">${top.map(t => `<span class="td-week-preview-item"><span class="td-week-preview-item-type">${_esc(t.type||'')}</span>${_esc(t.title)}</span>`).join('')}</div>` : `<div class="td-week-preview-empty">${zh?'本周还没有完成的待办':'No completed todos this week yet'}</div>`}
    `;
    card.querySelector('#tdWeekPreviewMore').addEventListener('click', () => { todoState.pageMode = 'weekreport'; renderTodoPage(container); });
    parent.appendChild(card);
  }

  /* ---- Render: Week Report (full-screen page) ---- */
  function renderWeekReport(page, container) {
    const zh = _state.settings.lang === 'zh';
    const dayNames = zh ? ['周一','周二','周三','周四','周五','周六','周日'] : ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
    const tmpl = _state.settings.weekReportTemplate || '';
    const skills = _state.settings.weekReportSkills || [];
    const ai = _state.settings.weekReportAI || {};
    const aiReady = !!(ai.enabled && ai.baseUrl && ai.apiKey);
    let activeSkillId = _state.settings.weekReportActiveSkillId;
    if (!skills.find(sk => sk.id === activeSkillId)) activeSkillId = skills[0]?.id;
    let offset = 0;
    let showExcluded = false;

    function isRepeatTodo(t) { return !!(t.repeat && t.repeat !== 'none'); }
    // A todo goes into the report unless it's manually ignored, or it's a
    // recurring todo while "exclude recurring" is on.
    function isIncluded(t) {
      if (t.reportIgnored) return false;
      if (_state.settings.weekReportExcludeRepeat && isRepeatTodo(t)) return false;
      return true;
    }
    function getWeekTodos(off) {
      const { monday: m, sunday: s } = getWeekRange(off);
      return todoState.todos.filter(t => t.done && t.completedAt && t.completedAt >= m.getTime() && t.completedAt <= s.getTime());
    }

    function buildRawReportText(off) {
      const { monday: m, sunday: s } = getWeekRange(off);
      const wt = getWeekTodos(off).filter(isIncluded);
      const bd = [[],[],[],[],[],[],[]];
      wt.forEach(t => { const dd = new Date(t.completedAt); const idx = (dd.getDay()+6)%7; bd[idx].push(t); });
      let txt = `# ${zh?'本周工作周报':'Weekly Report'}\n${zh?'时间范围':'Period'}: ${m.toLocaleDateString(zh?'zh-CN':'en-US')} - ${s.toLocaleDateString(zh?'zh-CN':'en-US')}\n${zh?'完成':'Done'}: ${wt.length}\n\n`;
      bd.forEach((items, i) => { if (!items.length) return; txt += `## ${dayNames[i]}\n`; items.forEach(t => { txt += `- [${t.type||'其他'}] ${t.title}${t.desc?' — '+t.desc.slice(0,80)+(t.desc.length>80?'...':''):''}\n`; }); txt += '\n'; });
      const tmplVal = page.querySelector('#tdWrTmplInput').value;
      if (tmplVal) txt = tmplVal.replace(/\{week\}/g, txt);
      return txt;
    }

    const activeSkillName = skills.find(sk => sk.id === activeSkillId)?.name || '';
    // Append instead of replacing page content, so the page header (mode toggle) is kept
    page.insertAdjacentHTML('beforeend', `
      <div class="td-weekreport">
        <div class="td-wr-header">
          <h2 class="td-wr-title">${zh?'周报':'Weekly Report'}</h2>
          <div class="td-wr-controls">
            <button class="td-wr-prev" id="tdWrPrev">←</button>
            <span class="td-wr-period" id="tdWrPeriod"></span>
            <button class="td-wr-next" id="tdWrNext">→</button>
          </div>
          <div class="td-wr-actions">
            <button class="td-wr-btn" id="tdWrCopy">${zh?'复制':'Copy'}</button>
            <button class="td-wr-btn td-wr-export">${zh?'导出':'Export'}</button>
            ${skills.length ? `
            <div class="td-wr-dd" id="tdWrSkillDD" title="${zh?'AI 生成风格':'AI skill'}">
              <button class="td-wr-btn td-wr-dd-btn" id="tdWrSkillBtn">
                <span class="td-wr-dd-label" id="tdWrSkillLabel">${_esc(activeSkillName)}</span>
                <svg class="td-wr-dd-arrow" viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M2.5 4.5L6 8l3.5-3.5"/></svg>
              </button>
              <div class="td-wr-dd-menu" id="tdWrSkillMenu"></div>
            </div>` : ''}
            <button class="td-wr-btn td-wr-ai-btn" id="tdWrAiGen" ${aiReady?'':'disabled'}>${zh?'AI 生成':'AI Generate'}</button>
          </div>
        </div>
        ${!aiReady ? `<div class="td-wr-ai-disabled-hint">${zh?'请先在设置中配置 AI 服务后再使用 AI 生成周报':'Configure an AI service in Settings to enable AI generation'}</div>` : ''}
        <div class="td-wr-columns">
        <div class="td-wr-left">
        <div class="td-wr-stats">
          <span class="td-wr-stat">${zh?'计入周报':'In report'}: <b id="tdWrDoneCount">0</b></span>
          <span class="td-wr-stat">${zh?'已排除':'Excluded'}: <b id="tdWrExcludedCount">0</b></span>
          <span class="td-wr-stat">${zh?'待办':'Pending'}: <b id="tdWrPendingCount">0</b></span>
        </div>
        <div class="td-wr-filters">
          <label class="td-wr-filter-chip" title="${zh?'勾选后，重复类待办（每天/每周等）不会写进周报':'Recurring todos will be dropped from the report'}">
            <input type="checkbox" id="tdWrExcludeRepeat" ${_state.settings.weekReportExcludeRepeat?'checked':''}/>
            <span>${zh?'重复待办不计入周报':'Exclude recurring todos'}</span>
          </label>
          <label class="td-wr-filter-chip" title="${zh?'查看被忽略/排除的待办':'Show ignored / excluded todos'}">
            <input type="checkbox" id="tdWrShowExcluded"/>
            <span>${zh?'显示已排除':'Show excluded'}</span>
          </label>
          <span class="td-wr-filter-info">${zh?'悬停条目可点「忽略」将其移出周报':'Hover an item and click "Ignore" to drop it from the report'}</span>
        </div>
        <div class="td-wr-body" id="tdWrBody"></div>
        <div class="td-wr-ai-hint" id="tdWrAiHint" style="display:none"></div>
        <div class="td-wr-template" id="tdWrTemplate">
          <label class="td-wr-tmpl-label">${zh?'周报模板':'Report Template'} <span class="td-paste-hint">({week} = ${zh?'周报内容':'report content'})</span></label>
          <textarea class="td-wr-tmpl-input" id="tdWrTmplInput" placeholder="${zh?'输入模板，{week}会被替换为周报内容...':'Enter template, {week} = report content...'}">${_esc(tmpl)}</textarea>
          <button class="td-wr-btn" id="tdWrSaveTmpl">${zh?'保存模板':'Save Template'}</button>
        </div>
        </div>
        <div class="td-wr-right">
          <div class="td-wr-preview-head">
            <label class="td-wr-tmpl-label">${zh?'AI 生成的周报':'AI Generated Report'}</label>
            <div class="td-wr-preview-tabs" id="tdWrPreviewTabs" style="display:none">
              <button class="td-wr-ptab active" id="tdWrTabPreview" data-mode="preview">${zh?'预览':'Preview'}</button>
              <button class="td-wr-ptab" id="tdWrTabEdit" data-mode="edit">${zh?'编辑':'Edit'}</button>
            </div>
          </div>
          <div class="td-wr-ai-empty" id="tdWrAiEmpty">
            <svg viewBox="0 0 48 48" width="40" height="40" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="8" y="6" width="32" height="38" rx="4"/><path d="M16 16h16M16 24h16M16 32h10"/></svg>
            <p>${zh?'点击右上角「AI 生成」，生成结果会显示在这里':'Click "AI Generate" and the report will appear here'}</p>
          </div>
          <div class="td-wr-preview" id="tdWrPreview" style="display:none">
            <div class="td-wr-report-preview td-md-preview" id="tdWrReportPreview"></div>
            <textarea class="td-wr-report-edit" id="tdWrReportEdit" style="display:none" placeholder="${zh?'AI 生成的周报内容，可直接编辑，切换到预览查看效果...':'AI generated report, edit here and switch to preview...'}"></textarea>
            <div class="td-wr-preview-actions">
              <button class="td-wr-btn" id="tdWrAiCopy">${zh?'复制':'Copy'}</button>
              <button class="td-wr-btn" id="tdWrAiExport">${zh?'导出':'Export'}</button>
            </div>
          </div>
        </div>
        </div>
      </div>`);

    function renderWeekBody() {
      const { monday: m, sunday: s } = getWeekRange(offset);
      page.querySelector('#tdWrPeriod').textContent = `${m.toLocaleDateString(zh?'zh-CN':'en-US',{month:'numeric',day:'numeric'})} - ${s.toLocaleDateString(zh?'zh-CN':'en-US',{month:'numeric',day:'numeric'})}`;
      const all = getWeekTodos(offset);
      const bd = [[],[],[],[],[],[],[]];
      all.forEach(t => { const dd = new Date(t.completedAt); const idx = (dd.getDay()+6)%7; bd[idx].push(t); });
      const html = bd.map((items, i) => {
        const visible = items.filter(t => isIncluded(t) || showExcluded);
        if (!visible.length) return '';
        const incCount = items.filter(isIncluded).length;
        return `<div class="td-wr-day"><div class="td-wr-day-head">${dayNames[i]} <span class="td-wr-day-count">(${incCount})</span></div>${visible.map(t => {
          const inc = isIncluded(t);
          const reason = t.reportIgnored ? (zh?'已忽略':'Ignored') : (!inc ? (zh?'重复排除':'Recurring') : '');
          return `<div class="td-wr-item${inc?'':' td-wr-item-excluded'}">
            <span class="td-wr-item-type">${_esc(t.type||'')}</span>
            <span class="td-wr-item-title">${_esc(t.title)}</span>
            ${t.desc?`<span class="td-wr-item-desc">${_esc(t.desc.slice(0,100))}${t.desc.length>100?'...':''}</span>`:''}
            ${isRepeatTodo(t)?`<span class="td-wr-item-tag">⟳ ${getRepeatLabel(t.repeat)}</span>`:''}
            ${reason?`<span class="td-wr-item-tag td-wr-item-reason">${reason}</span>`:''}
            <button class="td-wr-item-ignore" data-id="${t.id}" title="${t.reportIgnored?(zh?'恢复到周报':'Restore to report'):(zh?'忽略，不写进周报':'Ignore from report')}">${t.reportIgnored?(zh?'恢复':'Restore'):(zh?'忽略':'Ignore')}</button>
          </div>`;
        }).join('')}</div>`;
      }).join('');
      page.querySelector('#tdWrBody').innerHTML = html || `<div class="td-wr-empty">${zh?'本周没有可写进周报的已完成待办':'No completed todos for this week'}</div>`;
      const included = all.filter(isIncluded);
      page.querySelector('#tdWrDoneCount').textContent = included.length;
      page.querySelector('#tdWrExcludedCount').textContent = all.length - included.length;
      page.querySelector('#tdWrPendingCount').textContent = todoState.todos.filter(t=>!t.done).length;
      page.querySelectorAll('.td-wr-item-ignore').forEach(btn => {
        btn.onclick = async () => {
          const todo = todoState.todos.find(x => x.id === btn.dataset.id);
          if (!todo) return;
          todo.reportIgnored = !todo.reportIgnored;
          todo.updatedAt = Date.now();
          await saveTodos();
          renderWeekBody();
        };
      });
    }
    renderWeekBody();

    page.querySelector('#tdWrPrev').onclick = () => { offset--; renderWeekBody(); };
    page.querySelector('#tdWrNext').onclick = () => { offset++; renderWeekBody(); };
    page.querySelector('#tdWrExcludeRepeat').onchange = e => { _state.settings.weekReportExcludeRepeat = e.target.checked; saveSettings(); renderWeekBody(); };
    page.querySelector('#tdWrShowExcluded').onchange = e => { showExcluded = e.target.checked; renderWeekBody(); };

    page.querySelector('#tdWrCopy').onclick = () => {
      const txt = buildRawReportText(offset);
      navigator.clipboard.writeText(txt).then(() => { const b = page.querySelector('#tdWrCopy'); b.textContent = zh?'✓ 已复制':'✓ Copied'; setTimeout(() => b.textContent = zh?'复制':'Copy', 1500); });
    };

    page.querySelector('.td-wr-export').onclick = () => {
      const { monday: m } = getWeekRange(offset);
      const txt = buildRawReportText(offset);
      const blob = new Blob([txt], { type: 'text/markdown' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `week-report-${m.toISOString().slice(0,10)}.md`;
      a.click();
    };

    const tmplToggle = page.querySelector('#tdWrSaveTmpl');
    const tmplInput = page.querySelector('#tdWrTmplInput');
    const previewArea = page.querySelector('#tdWrPreview');
    tmplToggle.onclick = async () => {
      _state.settings.weekReportTemplate = tmplInput.value;
      saveSettings();
      tmplToggle.textContent = zh?'✓ 已保存':'✓ Saved';
      setTimeout(() => tmplToggle.textContent = zh?'保存模板':'Save Template', 1500);
    };

    // Custom skill dropdown (themed, replaces native <select>)
    const skillDD = page.querySelector('#tdWrSkillDD');
    if (skillDD) {
      const menu = skillDD.querySelector('#tdWrSkillMenu');
      const label = skillDD.querySelector('#tdWrSkillLabel');
      const renderSkillMenu = () => {
        menu.innerHTML = skills.map(sk => `<button class="td-wr-dd-item${sk.id===activeSkillId?' active':''}" data-id="${sk.id}"><span class="td-wr-dd-item-name">${_esc(sk.name)}</span>${sk.id===activeSkillId?'<span class="td-wr-dd-check">✓</span>':''}</button>`).join('');
        menu.querySelectorAll('.td-wr-dd-item').forEach(it => {
          it.onclick = e => {
            e.stopPropagation();
            activeSkillId = it.dataset.id;
            _state.settings.weekReportActiveSkillId = activeSkillId;
            saveSettings();
            label.textContent = skills.find(sk => sk.id === activeSkillId)?.name || '';
            skillDD.classList.remove('open');
            renderSkillMenu();
          };
        });
      };
      renderSkillMenu();
      skillDD.querySelector('#tdWrSkillBtn').onclick = e => { e.stopPropagation(); skillDD.classList.toggle('open'); };
      document.addEventListener('click', function onDocClick(e) {
        if (!skillDD.isConnected) { document.removeEventListener('click', onDocClick); return; }
        if (!skillDD.contains(e.target)) skillDD.classList.remove('open');
      });
    }

    const aiHint = page.querySelector('#tdWrAiHint');
    const aiBtn = page.querySelector('#tdWrAiGen');
    const aiEmpty = page.querySelector('#tdWrAiEmpty');
    const previewTabs = page.querySelector('#tdWrPreviewTabs');
    const reportPreview = page.querySelector('#tdWrReportPreview');
    const reportEdit = page.querySelector('#tdWrReportEdit');
    const tabPreview = page.querySelector('#tdWrTabPreview');
    const tabEdit = page.querySelector('#tdWrTabEdit');
    const getReportText = () => reportEdit.value;
    const syncPreview = () => { reportPreview.innerHTML = _renderMarkdown(reportEdit.value); renderMermaidBlocks(reportPreview); };
    const setPreviewMode = (mode) => {
      const edit = mode === 'edit';
      tabEdit.classList.toggle('active', edit);
      tabPreview.classList.toggle('active', !edit);
      reportEdit.style.display = edit ? 'block' : 'none';
      reportPreview.style.display = edit ? 'none' : 'block';
      if (!edit) syncPreview();
    };
    tabPreview.onclick = () => setPreviewMode('preview');
    tabEdit.onclick = () => setPreviewMode('edit');
    reportEdit.addEventListener('input', () => { if (reportPreview.style.display !== 'none') syncPreview(); });
    aiBtn.onclick = async () => {
      const curAi = _state.settings.weekReportAI || {};
      const curSkills = _state.settings.weekReportSkills || [];
      const skill = curSkills.find(sk => sk.id === activeSkillId) || curSkills[0];
      if (!skill) return;
      aiHint.style.display = 'none';
      const prevLabel = aiBtn.textContent;
      aiBtn.disabled = true; aiBtn.textContent = zh?'生成中...':'Generating...';
      const res = await aiGenerateText({ baseUrl: curAi.baseUrl, apiKey: curAi.apiKey, model: curAi.model, systemPrompt: skill.prompt, userContent: buildRawReportText(offset) });
      aiBtn.disabled = false; aiBtn.textContent = prevLabel;
      if (res && res.success) {
        aiEmpty.style.display = 'none';
        previewTabs.style.display = '';
        previewArea.style.display = 'block';
        reportEdit.value = res.text || '';
        setPreviewMode('preview');
      } else {
        aiHint.style.display = 'block';
        aiHint.textContent = (zh?'生成失败：':'Failed: ') + (res?.error || (zh?'未知错误':'unknown error'));
      }
    };
    page.querySelector('#tdWrAiCopy').onclick = () => {
      const b = page.querySelector('#tdWrAiCopy');
      navigator.clipboard.writeText(getReportText()).then(() => { b.textContent = zh?'✓ 已复制':'✓ Copied'; setTimeout(() => b.textContent = zh?'复制':'Copy', 1500); });
    };
    page.querySelector('#tdWrAiExport').onclick = () => {
      const { monday: m } = getWeekRange(offset);
      const blob = new Blob([getReportText()], { type: 'text/markdown' });
      const a = document.createElement('a'); a.href = URL.createObjectURL(blob);
      a.download = `week-report-ai-${m.toISOString().slice(0,10)}.md`;
      a.click();
    };
  }

  function renderAnalytics(parent) {
    const zh = _state.settings.lang === 'zh';
    const todos = todoState.todos;
    const total = todos.length;
    if (!total) {
      const empty = document.createElement('div'); empty.className = 'td-analytics-empty';
      empty.innerHTML = `<svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:.2"><path d="M10 60L25 35L40 45L55 20L70 30"/><circle cx="25" cy="35" r="3"/><circle cx="40" cy="45" r="3"/><circle cx="55" cy="20" r="3"/><circle cx="70" cy="30" r="3"/></svg>
      <p>${zh?'添加待办后查看统计分析':'Add todos to see analytics'}</p>`;
      parent.appendChild(empty);
      return;
    }

    const panel = document.createElement('div'); panel.className = 'td-analytics';
    const now = Date.now();
    const container = parent.closest('.td-page-container') || parent;

    // Data calculations
    const done = todos.filter(t => t.done).length;
    const pending = total - done;
    const pct = Math.round(done / total * 100);
    const circumference = 2 * Math.PI * 52;
    const offset = circumference - (pct / 100) * circumference;

    const prioCounts = { high:0, mid:0, low:0 };
    todos.forEach(t => { if (!t.done) prioCounts[t.priority] = (prioCounts[t.priority]||0) + 1; });

    const typeCounts = {};
    todos.forEach(t => { typeCounts[t.type] = (typeCounts[t.type]||0) + 1; });
    const typeEntries = Object.entries(typeCounts).sort((a,b) => b[1] - a[1]);
    const typeColors = { '工作':'#3b82f6', '生活':'#10b981', '学习':'#f59e0b', '其他':'#94a3b8' };
    const donutR = 44, donutC = 2 * Math.PI * donutR;
    let donutSVG = '', accumulated = 0;
    typeEntries.forEach(([type, count]) => {
      const frac = count/total, dashLen = frac*donutC, dashOff = -accumulated*donutC;
      const c = typeColors[type]||'#64748b';
      donutSVG += `<circle class="td-drill-click" data-drill="type:${type}" cx="50" cy="50" r="${donutR}" fill="none" stroke="${c}" stroke-width="12"
        stroke-dasharray="${dashLen} ${donutC-dashLen}" stroke-dashoffset="${dashOff}"
        transform="rotate(-90 50 50)" style="transition:all .6s;cursor:pointer;filter:drop-shadow(0 0 4px ${c}40)"/>`;
      accumulated += frac;
    });

    const days = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date(now - i*86400000); d.setHours(0,0,0,0);
      const s = d.getTime(), e = s + 86400000;
      days.push({ label:(d.getMonth()+1)+'/'+d.getDate(), created:todos.filter(t=>t.createdAt>=s&&t.createdAt<e).length, completed:todos.filter(t=>t.completedAt&&t.completedAt>=s&&t.completedAt<e).length, dayName:['日','一','二','三','四','五','六'][d.getDay()], start:s, end:e });
    }
    const maxDay = Math.max(...days.map(d=>Math.max(d.created,d.completed)),1);

    let streak = 0;
    for (let i=0;i<60;i++) { const d=new Date(now-i*86400000);d.setHours(0,0,0,0);const s=d.getTime(),e=s+86400000;if(todos.some(t=>(t.completedAt&&t.completedAt>=s&&t.completedAt<e)||(t.createdAt>=s&&t.createdAt<e)))streak++;else break;}

    const overdueList = todos.filter(t => !t.done && t.dueDate && new Date(t.dueDate).getTime() < now);
    const completedTodos = todos.filter(t => t.done && t.completedAt && t.createdAt);
    let avgTime = 0;
    if (completedTodos.length) avgTime = completedTodos.reduce((s,t) => s+(t.completedAt-t.createdAt),0)/completedTodos.length;
    function fmtDur(ms) { const h=ms/3600000; return h<1?Math.round(ms/60000)+(zh?'分':'m'):h<24?Math.round(h)+(zh?'时':'h'):Math.round(h/24)+(zh?'天':'d'); }

    const withDue = completedTodos.filter(t => t.dueDate);
    const onTime = withDue.filter(t => t.completedAt <= new Date(t.dueDate).getTime()).length;
    const focusPct = withDue.length ? Math.round(onTime/withDue.length*100) : 0;

    const last7 = todos.filter(t => t.done && t.completedAt && t.completedAt >= now-7*86400000);
    const prodScore = last7.reduce((s,t) => s+(PRIORITY_MAP[t.priority]||1),0);
    const prev7 = todos.filter(t => t.done && t.completedAt && t.completedAt >= now-14*86400000 && t.completedAt < now-7*86400000);
    const scoreDelta = prodScore - prev7.reduce((s,t) => s+(PRIORITY_MAP[t.priority]||1),0);

    const hourBuckets = new Array(24).fill(0);
    completedTodos.forEach(t => { hourBuckets[new Date(t.completedAt).getHours()]++; });
    const maxHour = Math.max(...hourBuckets,1);
    const peakHour = hourBuckets.indexOf(Math.max(...hourBuckets));

    const dowBuckets = new Array(7).fill(0);
    completedTodos.forEach(t => { dowBuckets[new Date(t.completedAt).getDay()]++; });
    const maxDow = Math.max(...dowBuckets,1);
    const dowNames = zh?['周日','周一','周二','周三','周四','周五','周六']:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
    const bestDay = dowNames[dowBuckets.indexOf(Math.max(...dowBuckets))];

    const weeks = [];
    for (let w=3;w>=0;w--) { const ws=new Date(now-(w*7+6)*86400000);ws.setHours(0,0,0,0);const we=ws.getTime()+7*86400000;weeks.push({label:`W${4-w}`,created:todos.filter(t=>t.createdAt>=ws.getTime()&&t.createdAt<we).length,completed:todos.filter(t=>t.completedAt&&t.completedAt>=ws.getTime()&&t.completedAt<we).length,start:ws.getTime(),end:we});}
    const maxWeek = Math.max(...weeks.map(w=>Math.max(w.created,w.completed)),1);

    const speedWeeks = [];
    for (let w=3;w>=0;w--) { const ws=now-(w*7+6)*86400000,we=ws+7*86400000;const wt=completedTodos.filter(t=>t.completedAt>=ws&&t.completedAt<we);speedWeeks.push({label:`W${4-w}`,avg:wt.length?wt.reduce((s,t)=>s+(t.completedAt-t.createdAt),0)/wt.length:0});}
    const maxSpeed = Math.max(...speedWeeks.map(w=>w.avg),1);
    const speedTrend = speedWeeks[3].avg&&speedWeeks[0].avg?(speedWeeks[3].avg<speedWeeks[0].avg?'faster':'slower'):'stable';

    const allTypes = getAllTypes();
    const tpMatrix = {};
    allTypes.forEach(type => { tpMatrix[type]={high:0,mid:0,low:0}; });
    todos.filter(t=>!t.done).forEach(t => { if(tpMatrix[t.type]) tpMatrix[t.type][t.priority]++; });

    const recurring = todos.filter(t => t.repeat && t.repeat !== 'none').length;
    const parents = todos.filter(t => !t.parentId), children = todos.filter(t => t.parentId);

    const months = [];
    for (let m=5;m>=0;m--) { const d=new Date(now);d.setMonth(d.getMonth()-m);d.setDate(1);d.setHours(0,0,0,0);const ms=d.getTime(),me=new Date(d.getFullYear(),d.getMonth()+1,1).getTime();months.push({label:(d.getMonth()+1)+(zh?'月':''),created:todos.filter(t=>t.createdAt>=ms&&t.createdAt<me).length,completed:todos.filter(t=>t.completedAt&&t.completedAt>=ms&&t.completedAt<me).length,start:ms,end:me});}
    const maxMonth = Math.max(...months.map(m=>Math.max(m.created,m.completed)),1);

    // Heatmap: last 12 weeks
    const heatWeeks = [];
    for (let w=11;w>=0;w--) {
      const weekDays = [];
      for (let d=6;d>=0;d--) {
        const dt = new Date(now-(w*7+d)*86400000); dt.setHours(0,0,0,0);
        const s=dt.getTime(), e=s+86400000;
        const cnt = todos.filter(t=>(t.completedAt&&t.completedAt>=s&&t.completedAt<e)||(t.createdAt>=s&&t.createdAt<e)).length;
        weekDays.push({date:dt,count:cnt,start:s,end:e});
      }
      heatWeeks.push(weekDays);
    }
    const heatMax = Math.max(...heatWeeks.flat().map(d=>d.count),1);

    const tagCounts = {};
    todos.forEach(t => { (t.tags||[]).forEach(tag => { tagCounts[tag]=(tagCounts[tag]||0)+1; }); });
    const tagEntries = Object.entries(tagCounts).sort((a,b)=>b[1]-a[1]).slice(0,12);
    const tagMax = tagEntries.length ? tagEntries[0][1] : 1;

    panel.innerHTML = `
      <div class="td-ana-hero td-ana-full">
        <div class="td-ana-hero-ring">
          <svg viewBox="0 0 120 120" class="td-ana-ring">
            <defs>
              <linearGradient id="ringGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stop-color="var(--accent)"/>
                <stop offset="100%" stop-color="#8b5cf6"/>
              </linearGradient>
            </defs>
            <circle cx="60" cy="60" r="52" fill="none" stroke="rgba(255,255,255,.05)" stroke-width="8"/>
            <circle cx="60" cy="60" r="52" fill="none" stroke="url(#ringGrad)" stroke-width="8"
              stroke-dasharray="${circumference}" stroke-dashoffset="${offset}"
              stroke-linecap="round" transform="rotate(-90 60 60)" class="td-ring-animated"/>
          </svg>
          <div class="td-ana-ring-center">
            <span class="td-ana-ring-pct">${pct}<small>%</small></span>
            <span class="td-ana-ring-sub">${done}/${total}</span>
          </div>
        </div>
        <div class="td-ana-hero-cards">
          <div class="td-ana-glow-card td-glow-blue td-drill-click" data-drill="streak">
            <span class="td-glow-val">${streak}</span><span class="td-glow-label">${zh?'连续天':'Streak'}</span>
          </div>
          <div class="td-ana-glow-card td-glow-green td-drill-click" data-drill="ontime">
            <span class="td-glow-val">${focusPct}<small>%</small></span><span class="td-glow-label">${zh?'准时率':'On Time'}</span>
          </div>
          <div class="td-ana-glow-card td-glow-amber td-drill-click" data-drill="overdue">
            <span class="td-glow-val">${overdueList.length}</span><span class="td-glow-label">${zh?'逾期':'Overdue'}</span>
          </div>
          <div class="td-ana-glow-card td-glow-purple">
            <span class="td-glow-val">${avgTime?fmtDur(avgTime):'-'}</span><span class="td-glow-label">${zh?'平均耗时':'Avg Time'}</span>
          </div>
          <div class="td-ana-glow-card td-glow-cyan td-drill-click" data-drill="score">
            <span class="td-glow-val">${prodScore}</span>
            <span class="td-glow-delta ${scoreDelta>0?'up':scoreDelta<0?'down':''}">${scoreDelta>0?'+':''}${scoreDelta||'='}</span>
            <span class="td-glow-label">${zh?'生产力':'Score'}</span>
          </div>
        </div>
      </div>

      <div class="td-ana-section td-ana-span2 td-ana-card-accent" style="--card-accent:#3b82f6">
        <div class="td-ana-title"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="6" width="3" height="8" rx="1"/><rect x="7" y="3" width="3" height="11" rx="1"/><rect x="12" y="1" width="3" height="13" rx="1"/></svg> ${zh?'近7天':'7 Days'}</div>
        <div class="td-ana-chart">
          ${days.map((d,i) => `<div class="td-ana-chart-col td-drill-click" data-drill="day:${i}">
              <div class="td-ana-chart-nums"><span>${d.created+d.completed||''}</span></div>
              <div class="td-ana-chart-bars">
                <div class="td-ana-chart-bar created" style="height:${Math.max(Math.round(d.created/maxDay*48),2)}px"></div>
                <div class="td-ana-chart-bar completed" style="height:${Math.max(Math.round(d.completed/maxDay*48),2)}px"></div>
              </div>
              <span class="td-ana-chart-label">${zh?d.dayName:d.label}</span>
            </div>`).join('')}
        </div>
        <div class="td-ana-legend">
          <span class="td-ana-legend-item"><span class="td-ana-dot created"></span>${zh?'新建':'New'}</span>
          <span class="td-ana-legend-item"><span class="td-ana-dot completed"></span>${zh?'完成':'Done'}</span>
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#ef4444">
        <div class="td-ana-title"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 2L14 13H2z"/></svg> ${zh?'优先级':'Priority'}</div>
        <div class="td-ana-bars">
          ${PRIORITIES.map(p => {
            const c=prioCounts[p]||0, w=Math.round(c/(pending||1)*100);
            const labels={high:zh?'高':'H',mid:zh?'中':'M',low:zh?'低':'L'};
            return `<div class="td-ana-bar-row td-drill-click" data-drill="priority:${p}"><span class="td-ana-bar-label" style="color:${PRIORITY_COLORS[p]}">${labels[p]}</span><div class="td-ana-bar-track"><div class="td-ana-bar-fill" style="width:${w}%;background:linear-gradient(90deg,${PRIORITY_COLORS[p]},${PRIORITY_COLORS[p]}80);box-shadow:0 0 12px ${PRIORITY_COLORS[p]}30"></div></div><span class="td-ana-bar-val">${c}</span></div>`;
          }).join('')}
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#8b5cf6">
        <div class="td-ana-title"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="6"/><path d="M8 2a6 6 0 010 12"/></svg> ${zh?'类型':'Types'}</div>
        <div class="td-ana-donut-wrap">
          <svg viewBox="0 0 100 100" class="td-ana-donut">
            <circle cx="50" cy="50" r="${donutR}" fill="none" stroke="rgba(255,255,255,.03)" stroke-width="12"/>
            ${donutSVG}
          </svg>
          <div class="td-ana-donut-legend">
            ${typeEntries.map(([type, count]) => {
              const color = typeColors[type]||'#64748b';
              return `<div class="td-ana-legend-row td-drill-click" data-drill="type:${type}"><span class="td-ana-legend-dot" style="background:${color};box-shadow:0 0 8px ${color}60"></span><span class="td-ana-legend-text">${type}</span><span class="td-ana-legend-num">${count}</span><span class="td-ana-legend-pct">${Math.round(count/total*100)}%</span></div>`;
            }).join('')}
          </div>
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#06b6d4">
        <div class="td-ana-title">${zh?'时段':'Hour'}</div>
        <div class="td-ana-hours">
          ${[0,3,6,9,12,15,18,21].map(h => {
            const sum3 = hourBuckets[h]+(hourBuckets[h+1]||0)+(hourBuckets[h+2]||0);
            const barH = Math.max(Math.round(sum3/maxHour*40),2);
            const isPeak = h<=peakHour && peakHour<h+3;
            return `<div class="td-ana-hour-col"><div class="td-ana-hour-bar${isPeak?' peak':''}" style="height:${barH}px"></div><span class="td-ana-hour-label">${h}</span></div>`;
          }).join('')}
        </div>
        <div class="td-ana-hour-hint">${zh?'峰: '+peakHour+':00':'Peak: '+peakHour+':00'}</div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#10b981">
        <div class="td-ana-title">${zh?'星期':'Day'}</div>
        <div class="td-ana-dow">
          ${dowBuckets.map((count,i) => `<div class="td-ana-dow-col"><div class="td-ana-dow-bar${count===Math.max(...dowBuckets)?' peak':''}" style="height:${Math.max(Math.round(count/maxDow*40),2)}px"></div><span class="td-ana-dow-label">${dowNames[i]}</span></div>`).join('')}
        </div>
        <div class="td-ana-hour-hint">${zh?'佳: '+bestDay:'Best: '+bestDay}</div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#3b82f6">
        <div class="td-ana-title">${zh?'周趋势':'Weekly'}</div>
        <div class="td-ana-weekly">
          ${weeks.map((w,i) => `<div class="td-ana-week-col td-drill-click" data-drill="week:${i}">
            <div class="td-ana-chart-nums"><span>${w.created+w.completed||''}</span></div>
            <div class="td-ana-week-bars"><div class="td-ana-chart-bar created" style="height:${Math.max(Math.round(w.created/maxWeek*40),2)}px"></div><div class="td-ana-chart-bar completed" style="height:${Math.max(Math.round(w.completed/maxWeek*40),2)}px"></div></div>
            <span class="td-ana-chart-label">${w.label}</span>
          </div>`).join('')}
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#f43f5e">
        <div class="td-ana-title">${zh?'速度':'Speed'}</div>
        <div class="td-ana-speed">
          ${speedWeeks.map(w => `<div class="td-ana-speed-col"><div class="td-ana-speed-bar" style="height:${w.avg?Math.max(Math.round((1-w.avg/maxSpeed)*36+4),4):4}px"></div><span class="td-ana-chart-label">${w.label}</span></div>`).join('')}
        </div>
        <div class="td-ana-hour-hint">${zh?(speedTrend==='faster'?'加速':speedTrend==='slower'?'减慢':'稳定'):(speedTrend==='faster'?'Faster':speedTrend==='slower'?'Slower':'Stable')}</div>
      </div>

      <div class="td-ana-section td-ana-span2 td-ana-card-accent" style="--card-accent:#8b5cf6">
        <div class="td-ana-title"><svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1" y="3" width="14" height="11" rx="2"/><path d="M1 7h14"/></svg> ${zh?'热力图 (12周)':'Heatmap (12w)'}</div>
        <div class="td-ana-heatmap">
          ${heatWeeks.map(week => `<div class="td-ana-heat-col">${week.map(d => {
            const intensity = d.count/heatMax;
            const bg = intensity===0?'rgba(255,255,255,.03)':`rgba(139,92,246,${0.15+intensity*0.7})`;
            return `<div class="td-ana-heat-cell td-drill-click" data-drill="heatday:${d.start}" style="background:${bg}" title="${(d.date.getMonth()+1)+'/'+(d.date.getDate())+': '+d.count}"></div>`;
          }).join('')}</div>`).join('')}
        </div>
        <div class="td-ana-heat-legend">
          <span>${zh?'少':'Less'}</span>
          <div class="td-ana-heat-cell" style="background:rgba(255,255,255,.03)"></div>
          <div class="td-ana-heat-cell" style="background:rgba(139,92,246,.25)"></div>
          <div class="td-ana-heat-cell" style="background:rgba(139,92,246,.5)"></div>
          <div class="td-ana-heat-cell" style="background:rgba(139,92,246,.85)"></div>
          <span>${zh?'多':'More'}</span>
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#f59e0b">
        <div class="td-ana-title">${zh?'类型×优先级':'Type×Pri'}</div>
        <div class="td-ana-matrix">
          <div class="td-ana-matrix-header">
            <span></span><span style="color:${PRIORITY_COLORS.high}">${zh?'高':'H'}</span><span style="color:${PRIORITY_COLORS.mid}">${zh?'中':'M'}</span><span style="color:${PRIORITY_COLORS.low}">${zh?'低':'L'}</span>
          </div>
          ${allTypes.slice(0,4).map(type => `<div class="td-ana-matrix-row">
            <span class="td-ana-matrix-type">${type}</span>
            ${PRIORITIES.map(p => { const v=tpMatrix[type]?.[p]||0; return `<span class="td-ana-matrix-cell td-drill-click" data-drill="tp:${type}:${p}" style="opacity:${v?1:0.15};${v?`background:${PRIORITY_COLORS[p]}20;color:${PRIORITY_COLORS[p]}`:''}">${v}</span>`; }).join('')}
          </div>`).join('')}
        </div>
      </div>

      <div class="td-ana-section td-ana-card-accent" style="--card-accent:#10b981">
        <div class="td-ana-title">${zh?'构成':'Composition'}</div>
        <div class="td-ana-composition">
          <div class="td-ana-comp-row td-drill-click" data-drill="recurring">
            <span class="td-ana-comp-icon" style="color:#8b5cf6">⟳</span>
            <span class="td-ana-comp-label">${zh?'重复':'Repeat'}</span>
            <span class="td-ana-comp-val">${recurring}</span>
            <div class="td-ana-comp-bar"><div style="width:${Math.round(recurring/total*100)}%;background:linear-gradient(90deg,#8b5cf6,#a78bfa)"></div></div>
          </div>
          <div class="td-ana-comp-row td-drill-click" data-drill="onetime">
            <span class="td-ana-comp-icon" style="color:#06b6d4">◆</span>
            <span class="td-ana-comp-label">${zh?'一次':'Once'}</span>
            <span class="td-ana-comp-val">${total-recurring}</span>
            <div class="td-ana-comp-bar"><div style="width:${Math.round((total-recurring)/total*100)}%;background:linear-gradient(90deg,#06b6d4,#67e8f9)"></div></div>
          </div>
          <div class="td-ana-comp-row td-drill-click" data-drill="parents">
            <span class="td-ana-comp-icon" style="color:#3b82f6">▣</span>
            <span class="td-ana-comp-label">${zh?'父':'Parent'}</span>
            <span class="td-ana-comp-val">${parents.length}</span>
            <div class="td-ana-comp-bar"><div style="width:${parents.length?Math.round(parents.filter(t=>t.done).length/parents.length*100):0}%;background:linear-gradient(90deg,#3b82f6,#60a5fa)"></div></div>
          </div>
          <div class="td-ana-comp-row td-drill-click" data-drill="children">
            <span class="td-ana-comp-icon" style="color:#10b981">▪</span>
            <span class="td-ana-comp-label">${zh?'子':'Child'}</span>
            <span class="td-ana-comp-val">${children.length}</span>
            <div class="td-ana-comp-bar"><div style="width:${children.length?Math.round(children.filter(t=>t.done).length/children.length*100):0}%;background:linear-gradient(90deg,#10b981,#34d399)"></div></div>
          </div>
        </div>
      </div>

      <div class="td-ana-section td-ana-span2 td-ana-card-accent" style="--card-accent:#06b6d4">
        <div class="td-ana-title">${zh?'月度 (近6月)':'Monthly (6m)'}</div>
        <div class="td-ana-monthly">
          ${months.map((m,i) => `<div class="td-ana-month-col td-drill-click" data-drill="month:${i}">
            <div class="td-ana-chart-nums"><span>${m.created+m.completed||''}</span></div>
            <div class="td-ana-month-bars"><div class="td-ana-chart-bar created" style="height:${Math.max(Math.round(m.created/maxMonth*40),2)}px"></div><div class="td-ana-chart-bar completed" style="height:${Math.max(Math.round(m.completed/maxMonth*40),2)}px"></div></div>
            <span class="td-ana-chart-label">${m.label}</span>
          </div>`).join('')}
        </div>
      </div>

      ${overdueList.length ? `<div class="td-ana-section td-ana-card-accent td-drill-click" data-drill="overdue" style="--card-accent:#ef4444">
        <div class="td-ana-title">${zh?'逾期':'Overdue'}</div>
        <div class="td-ana-overdue">
          <div class="td-ana-overdue-row"><span class="td-ana-overdue-dot urgent"></span><span class="td-ana-overdue-label">${zh?'<24h':'< 24h'}</span><span class="td-ana-overdue-val">${overdueList.filter(t=>(now-new Date(t.dueDate).getTime())<86400000).length}</span></div>
          <div class="td-ana-overdue-row"><span class="td-ana-overdue-dot severe"></span><span class="td-ana-overdue-label">${zh?'>1天':'> 1d'}</span><span class="td-ana-overdue-val">${overdueList.filter(t=>(now-new Date(t.dueDate).getTime())>=86400000).length}</span></div>
        </div>
      </div>` : ''}

      ${tagEntries.length ? `<div class="td-ana-section td-ana-card-accent" style="--card-accent:#f59e0b">
        <div class="td-ana-title">${zh?'标签':'Tags'}</div>
        <div class="td-ana-tags">
          ${tagEntries.map(([tag, count]) => `<span class="td-ana-tag td-drill-click" data-drill="tag:${tag}" style="opacity:${0.5+0.5*(count/tagMax)}">#${tag} <b>${count}</b></span>`).join('')}
        </div>
      </div>` : ''}`;

    // Drill-through click handlers
    panel.addEventListener('click', e => {
      const el = e.target.closest('.td-drill-click');
      if (!el) return;
      const drill = el.dataset.drill;
      if (!drill) return;
      let items = [], title = '';
      if (drill.startsWith('priority:')) { const p=drill.split(':')[1]; items=todos.filter(t=>!t.done&&t.priority===p); title=(zh?'优先级: ':'Priority: ')+p; }
      else if (drill.startsWith('type:')) { const t=drill.split(':')[1]; items=todos.filter(x=>x.type===t); title=(zh?'类型: ':'Type: ')+t; }
      else if (drill.startsWith('tag:')) { const t=drill.split(':')[1]; items=todos.filter(x=>(x.tags||[]).includes(t)); title=(zh?'标签: #':'Tag: #')+t; }
      else if (drill.startsWith('day:')) { const d=days[parseInt(drill.split(':')[1])]; items=todos.filter(t=>(t.createdAt>=d.start&&t.createdAt<d.end)||(t.completedAt&&t.completedAt>=d.start&&t.completedAt<d.end)); title=d.label; }
      else if (drill.startsWith('week:')) { const w=weeks[parseInt(drill.split(':')[1])]; items=todos.filter(t=>(t.createdAt>=w.start&&t.createdAt<w.end)||(t.completedAt&&t.completedAt>=w.start&&t.completedAt<w.end)); title=w.label; }
      else if (drill.startsWith('month:')) { const m=months[parseInt(drill.split(':')[1])]; items=todos.filter(t=>(t.createdAt>=m.start&&t.createdAt<m.end)||(t.completedAt&&t.completedAt>=m.start&&t.completedAt<m.end)); title=m.label; }
      else if (drill.startsWith('tp:')) { const [,type,p]=drill.split(':'); items=todos.filter(t=>!t.done&&t.type===type&&t.priority===p); title=type+' × '+p; }
      else if (drill.startsWith('heatday:')) { const s=parseInt(drill.split(':')[1]),e=s+86400000; items=todos.filter(t=>(t.createdAt>=s&&t.createdAt<e)||(t.completedAt&&t.completedAt>=s&&t.completedAt<e)); const dt=new Date(s); title=(dt.getMonth()+1)+'/'+dt.getDate(); }
      else if (drill==='overdue') { items=overdueList; title=zh?'逾期任务':'Overdue'; }
      else if (drill==='ontime') { items=withDue.filter(t=>t.completedAt<=new Date(t.dueDate).getTime()); title=zh?'准时完成':'On Time'; }
      else if (drill==='score') { items=last7; title=zh?'近7天完成':'Last 7d Done'; }
      else if (drill==='recurring') { items=todos.filter(t=>t.repeat&&t.repeat!=='none'); title=zh?'重复任务':'Recurring'; }
      else if (drill==='onetime') { items=todos.filter(t=>!t.repeat||t.repeat==='none'); title=zh?'一次性任务':'One-time'; }
      else if (drill==='parents') { items=parents; title=zh?'父任务':'Parents'; }
      else if (drill==='children') { items=children; title=zh?'子任务':'Children'; }
      else if (drill==='streak') { items=completedTodos.slice(-10); title=zh?'近期完成':'Recent Done'; }
      if (items.length || drill) showDrillDown(title, items, container);
    });

    parent.appendChild(panel);
  }

  /* ---- Render: Stats Bar (compact inline) ---- */
  function renderStatsBar(parent) {
    const s = getStats();
    const zh = _state.settings.lang === 'zh';
    const bar = document.createElement('div'); bar.className = 'td-stats-bar';
    const items = [
      { n: s.total, l: zh?'全部':'All', c:'total', filter:'all' },
      { n: s.pending, l: zh?'待办':'Todo', c:'pending', filter:'pending' },
      { n: s.completed, l: zh?'已完成':'Done', c:'completed', filter:'completed' },
      { n: s.dueToday, l: zh?'今日':'Today', c:'due-today', filter:'today' },
      { n: s.overdue, l: zh?'逾期':'Late', c:'overdue', filter:'overdue' }
    ];
    items.forEach((it, i) => {
      const chip = document.createElement('button');
      chip.className = 'td-stat-chip td-stat-' + it.c;
      chip.innerHTML = `<span class="td-stat-label">${it.l}</span><span class="td-stat-num">${it.n}</span>`;
      chip.addEventListener('click', () => {
        if (it.filter === 'today') { todoState.filter.time = 'today'; todoState.filter.status = 'all'; }
        else if (it.filter === 'all') { todoState.filter.status = 'all'; todoState.filter.time = 'all'; }
        else { todoState.filter.status = it.filter; todoState.filter.time = 'all'; }
        renderTodoPage(parent.closest('.td-page-container') || parent.parentElement);
      });
      bar.appendChild(chip);
    });
    parent.appendChild(bar);
  }

  /* ---- Render: Toolbar ---- */
  function renderToolbar(parent, container) {
    const zh = _state.settings.lang === 'zh';
    const toolbar = document.createElement('div'); toolbar.className = 'td-toolbar';

    // Filter buttons
    const filterGroup = document.createElement('div'); filterGroup.className = 'td-filter-group';
    const typeOpts = [{v:'all',l:zh?'全部':'All'}].concat(getAllTypes().map(t => ({v:t, l:t})));
    const filters = [
      { key:'status', label:zh?'状态':'Status', opts:[{v:'all',l:zh?'全部':'All'},{v:'pending',l:zh?'待办':'Pending'},{v:'completed',l:zh?'已完成':'Done'},{v:'overdue',l:zh?'逾期':'Overdue'}]},
      { key:'type', label:zh?'类型':'Type', opts: typeOpts },
      { key:'time', label:zh?'时间':'Time', opts:[{v:'all',l:zh?'全部':'All'},{v:'today',l:zh?'今天':'Today'},{v:'week',l:zh?'本周':'This Week'},{v:'lastWeek',l:zh?'上周':'Last Week'},{v:'month',l:zh?'本月':'This Month'}]},
      { key:'priority', label:zh?'优先级':'Priority', opts:[{v:'all',l:zh?'全部':'All'},{v:'high',l:zh?'高':'High'},{v:'mid',l:zh?'中':'Mid'},{v:'low',l:zh?'低':'Low'}]}
    ];
    filters.forEach(f => {
      const btn = document.createElement('div'); btn.className = 'td-filter-wrap';
      const trigger = document.createElement('button');
      trigger.className = 'td-filter-btn' + (todoState.filter[f.key] !== 'all' ? ' active' : '');
      const cur = f.opts.find(o => o.v === todoState.filter[f.key]);
      trigger.textContent = f.label + (todoState.filter[f.key] !== 'all' ? ': ' + (cur ? cur.l : '') : '');
      const dropdown = document.createElement('div'); dropdown.className = 'td-filter-dropdown';
      f.opts.forEach(o => {
        const item = document.createElement('button');
        item.className = 'td-filter-opt' + (todoState.filter[f.key] === o.v ? ' active' : '');
        item.textContent = o.l;
        item.addEventListener('click', (e) => {
          e.stopPropagation();
          todoState.filter[f.key] = o.v;
          dropdown.classList.remove('open');
          renderTodoPage(container);
        });
        dropdown.appendChild(item);
      });
      trigger.addEventListener('click', (e) => {
        e.stopPropagation();
        document.querySelectorAll('.td-filter-dropdown.open').forEach(d => { if (d !== dropdown) d.classList.remove('open'); });
        dropdown.classList.toggle('open');
      });
      btn.appendChild(trigger);
      btn.appendChild(dropdown);
      filterGroup.appendChild(btn);
    });
    toolbar.appendChild(filterGroup);

    // Color filter bar
    const usedColors = new Set();
    todoState.todos.forEach(t => { if (t.color) usedColors.add(t.color); });
    if (usedColors.size > 0) {
      const colorFilter = document.createElement('div'); colorFilter.className = 'td-color-filter';
      const allColorBtn = document.createElement('button');
      allColorBtn.className = 'td-color-filter-btn' + (todoState.filter.color === 'all' ? ' active' : '');
      allColorBtn.textContent = zh ? '全色' : 'All';
      allColorBtn.addEventListener('click', () => { todoState.filter.color = 'all'; renderTodoPage(container); });
      colorFilter.appendChild(allColorBtn);
      COLOR_PRESETS.filter(p => p.value && usedColors.has(p.value)).forEach(preset => {
        const btn = document.createElement('button');
        btn.className = 'td-color-filter-dot' + (todoState.filter.color === preset.value ? ' active' : '');
        btn.style.background = preset.value;
        btn.title = preset.name;
        btn.addEventListener('click', () => { todoState.filter.color = preset.value; renderTodoPage(container); });
        colorFilter.appendChild(btn);
      });
      usedColors.forEach(c => {
        if (!COLOR_PRESETS.find(p => p.value === c)) {
          const btn = document.createElement('button');
          btn.className = 'td-color-filter-dot' + (todoState.filter.color === c ? ' active' : '');
          btn.style.background = c;
          btn.addEventListener('click', () => { todoState.filter.color = c; renderTodoPage(container); });
          colorFilter.appendChild(btn);
        }
      });
      toolbar.appendChild(colorFilter);
    }

    // Search
    const search = document.createElement('input');
    search.className = 'td-search';
    search.type = 'text';
    search.placeholder = zh ? '搜索待办...' : 'Search todos...';
    search.value = todoState.filter.search;
    let searchTimer;
    search.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(() => { todoState.filter.search = search.value; renderTodoPage(container); }, 200);
    });
    toolbar.appendChild(search);

    // Sort
    const sortWrap = document.createElement('div'); sortWrap.className = 'td-sort-wrap';
    const sortBtn = document.createElement('button'); sortBtn.className = 'td-sort-btn';
    const sortLabels = { createdAt: zh?'创建时间':'Created', dueDate: zh?'到期时间':'Due Date', priority: zh?'优先级':'Priority' };
    sortBtn.textContent = (zh?'排序: ':'Sort: ') + sortLabels[todoState.sort.field] + (todoState.sort.asc ? ' ↑' : ' ↓');
    const sortDropdown = document.createElement('div'); sortDropdown.className = 'td-filter-dropdown';
    ['createdAt','dueDate','priority'].forEach(field => {
      const item = document.createElement('button');
      item.className = 'td-filter-opt' + (todoState.sort.field === field ? ' active' : '');
      item.textContent = sortLabels[field];
      item.addEventListener('click', (e) => {
        e.stopPropagation();
        if (todoState.sort.field === field) todoState.sort.asc = !todoState.sort.asc;
        else { todoState.sort.field = field; todoState.sort.asc = false; }
        sortDropdown.classList.remove('open');
        renderTodoPage(container);
      });
      sortDropdown.appendChild(item);
    });
    sortBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      document.querySelectorAll('.td-filter-dropdown.open').forEach(d => { if(d!==sortDropdown) d.classList.remove('open'); });
      sortDropdown.classList.toggle('open');
    });
    sortWrap.appendChild(sortBtn);
    sortWrap.appendChild(sortDropdown);
    toolbar.appendChild(sortWrap);

    // View toggle
    const viewToggle = document.createElement('div'); viewToggle.className = 'td-view-toggle';
    [{ m:'list', l:zh?'列表':'List', icon:'≡' },{ m:'kanban', l:zh?'看板':'Kanban', icon:'❑' }].forEach(v => {
      const btn2 = document.createElement('button');
      btn2.className = 'td-view-btn' + (todoState.viewMode === v.m ? ' active' : '');
      btn2.innerHTML = `<span>${v.icon}</span> ${v.l}`;
      btn2.addEventListener('click', () => { todoState.viewMode = v.m; renderTodoPage(container); });
      viewToggle.appendChild(btn2);
    });
    toolbar.appendChild(viewToggle);

    parent.appendChild(toolbar);

    // Close dropdowns on outside click
    setTimeout(() => {
      const handler = (e) => {
        if (!e.target.closest('.td-filter-wrap') && !e.target.closest('.td-sort-wrap')) {
          document.querySelectorAll('.td-filter-dropdown.open').forEach(d => d.classList.remove('open'));
        }
      };
      document.addEventListener('click', handler, { once: false });
      parent._dropdownHandler = handler;
    });
  }

  /* ---- Render: Actions Bar ---- */
  function renderActionsBar(parent, container) {
    const zh = _state.settings.lang === 'zh';
    const bar = document.createElement('div'); bar.className = 'td-actions-bar';

    const addBtn = document.createElement('button'); addBtn.className = 'td-add-btn';
    addBtn.innerHTML = `<span>+</span> ${zh?'新建待办':'New Todo'}`;
    addBtn.addEventListener('click', () => showTodoModal(null, container));
    bar.appendChild(addBtn);

    if (todoState.selectedIds.size > 0) {
      const batchBar = document.createElement('div'); batchBar.className = 'td-batch-bar';
      batchBar.innerHTML = `<span class="td-batch-count">${zh?'已选 ':'Selected: '}${todoState.selectedIds.size}</span>`;
      const batchComplete = document.createElement('button'); batchComplete.className = 'td-batch-btn td-batch-complete';
      batchComplete.textContent = zh ? '批量完成' : 'Complete All';
      batchComplete.addEventListener('click', async () => {
        todoState.selectedIds.forEach(id => {
          const todo = todoState.todos.find(t => t.id === id);
          if (todo) { todo.done = true; todo.status = 'completed'; todo.completedAt = Date.now(); todo.updatedAt = Date.now(); createNextRepeat(todo); }
        });
        todoState.selectedIds.clear();
        await saveTodos(); renderTodoPage(container);
      });
      const batchDelete = document.createElement('button'); batchDelete.className = 'td-batch-btn td-batch-delete';
      batchDelete.textContent = zh ? '批量删除' : 'Delete All';
      batchDelete.addEventListener('click', async () => {
        const ids = new Set(todoState.selectedIds);
        for (const todo of todoState.todos) {
          if (ids.has(todo.id) && todo.attachments) {
            for (const att of todo.attachments) await deleteAttachment(att.dataKey);
          }
        }
        if (window.TabFlowAccount) window.TabFlowAccount.recordTombstones([...ids]);
        todoState.todos = todoState.todos.filter(t => !ids.has(t.id));
        todoState.selectedIds.clear();
        await saveTodos(); renderTodoPage(container);
      });
      batchBar.appendChild(batchComplete);
      batchBar.appendChild(batchDelete);
      const cancelBatch = document.createElement('button'); cancelBatch.className = 'td-batch-btn';
      cancelBatch.textContent = zh ? '取消' : 'Cancel';
      cancelBatch.addEventListener('click', () => { todoState.selectedIds.clear(); renderTodoPage(container); });
      batchBar.appendChild(cancelBatch);
      bar.appendChild(batchBar);
    }

    const rightActions = document.createElement('div'); rightActions.className = 'td-right-actions';
    const exportBtn = document.createElement('button'); exportBtn.className = 'td-action-bar-btn';
    exportBtn.textContent = zh ? '导出' : 'Export';
    exportBtn.addEventListener('click', exportData);
    const importBtn = document.createElement('button'); importBtn.className = 'td-action-bar-btn';
    importBtn.textContent = zh ? '导入' : 'Import';
    importBtn.addEventListener('click', () => importData());
    rightActions.appendChild(exportBtn);
    rightActions.appendChild(importBtn);
    bar.appendChild(rightActions);

    parent.appendChild(bar);
  }

  /* ---- Render: Todo Item ---- */
  function renderTodoItem(todo, idx, container, compact) {
    const zh = _state.settings.lang === 'zh';
    const card = document.createElement('div');
    card.className = 'td-card' + (todo.done ? ' td-done' : '') + (todo.pinned ? ' td-pinned' : '') +
      (todoState.selectedIds.has(todo.id) ? ' td-selected' : '') +
      (todo.dueDate && !todo.done && new Date(todo.dueDate).getTime() < Date.now() ? ' td-overdue' : '');
    card.style.animationDelay = `${idx * 0.05}s`;
    card.draggable = true;
    card.dataset.todoId = todo.id;

    // Drag events with visual feedback
    card.addEventListener('dragstart', e => {
      e.dataTransfer.setData('text/plain', todo.id);
      e.dataTransfer.effectAllowed = 'move';
      requestAnimationFrame(() => card.classList.add('dragging'));
    });
    card.addEventListener('dragend', () => {
      card.classList.remove('dragging');
      document.querySelectorAll('.td-card.drag-above,.td-card.drag-below').forEach(c => c.classList.remove('drag-above','drag-below'));
    });

    const priorityBar = document.createElement('div');
    priorityBar.className = 'td-priority-bar td-priority-' + todo.priority;

    // Drag handle
    const dragHandle = document.createElement('div'); dragHandle.className = 'td-drag-handle';
    dragHandle.innerHTML = '<svg viewBox="0 0 8 14" width="8" height="14"><circle cx="2" cy="2" r="1" fill="currentColor"/><circle cx="6" cy="2" r="1" fill="currentColor"/><circle cx="2" cy="7" r="1" fill="currentColor"/><circle cx="6" cy="7" r="1" fill="currentColor"/><circle cx="2" cy="12" r="1" fill="currentColor"/><circle cx="6" cy="12" r="1" fill="currentColor"/></svg>';

    const check = document.createElement('label'); check.className = 'todo-check';
    const cb = document.createElement('input'); cb.type = 'checkbox'; cb.checked = todo.done;
    const mark = document.createElement('span'); mark.className = 'todo-check-mark';
    check.appendChild(cb); check.appendChild(mark);
    cb.addEventListener('change', async () => {
      todo.done = cb.checked;
      todo.status = todo.done ? 'completed' : 'pending';
      todo.completedAt = todo.done ? Date.now() : null;
      todo.updatedAt = Date.now();
      if (todo.done) {
        card.classList.add('completing');
        createNextRepeat(todo);
      }
      await saveTodos();
      setTimeout(() => renderTodoPage(container), todo.done ? 400 : 0);
    });

    // Select checkbox for batch
    const selectCb = document.createElement('input');
    selectCb.type = 'checkbox'; selectCb.className = 'td-select-cb';
    selectCb.checked = todoState.selectedIds.has(todo.id);
    selectCb.addEventListener('change', () => {
      if (selectCb.checked) todoState.selectedIds.add(todo.id);
      else todoState.selectedIds.delete(todo.id);
      renderTodoPage(container);
    });

    const body = document.createElement('div'); body.className = 'td-card-body';
    const titleRow = document.createElement('div'); titleRow.className = 'td-card-title-row';

    const seqBadge = document.createElement('span'); seqBadge.className = 'td-seq-badge';
    seqBadge.textContent = '#' + (todo.seq || '?');
    titleRow.appendChild(seqBadge);

    const title = document.createElement('span'); title.className = 'td-card-title';
    title.textContent = todo.title;
    titleRow.appendChild(title);

    if (todo.repeat && todo.repeat !== 'none') {
      const repeatBadge = document.createElement('span'); repeatBadge.className = 'td-repeat-badge';
      repeatBadge.innerHTML = `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M1 4.5a4.5 4.5 0 018.7-1.5M11 7.5a4.5 4.5 0 01-8.7 1.5"/><path d="M9 1v3h3M3 8v3H0" stroke-width="1.2"/></svg> ${getRepeatLabel(todo.repeat)}`;
      titleRow.appendChild(repeatBadge);
    }

    if (todo.type) {
      const badge = document.createElement('span');
      badge.className = 'td-type-badge td-type-' + (TYPE_CLASSES[todo.type] || 'other');
      badge.textContent = todo.type;
      titleRow.appendChild(badge);
    }
    body.appendChild(titleRow);

    if (todo.desc) {
      const desc = document.createElement('div'); desc.className = 'td-card-desc';
      desc.textContent = todo.desc.length > 120 ? todo.desc.slice(0,120) + '...' : todo.desc;
      body.appendChild(desc);
    }

    const imgAtts = (todo.attachments||[]).filter(a => isImageAtt(a));
    if (imgAtts.length) {
      const strip = document.createElement('div'); strip.className = 'td-img-strip';
      imgAtts.slice(0, 4).forEach((att, idx) => {
        const thumb = document.createElement('div'); thumb.className = 'td-img-thumb';
        loadImageUrl(att.dataKey).then(url => { if (url) thumb.style.backgroundImage = `url(${url})`; });
        thumb.addEventListener('click', e => { e.stopPropagation(); showImageLightbox(imgAtts, idx); });
        strip.appendChild(thumb);
      });
      if (imgAtts.length > 4) {
        const more = document.createElement('span'); more.className = 'td-img-more';
        more.textContent = '+' + (imgAtts.length - 4);
        strip.appendChild(more);
      }
      body.appendChild(strip);
    }

    const meta = document.createElement('div'); meta.className = 'td-card-meta';
    if (todo.color) {
      const colorDot = document.createElement('span'); colorDot.className = 'td-card-color-dot';
      colorDot.style.background = todo.color;
      const preset = COLOR_PRESETS.find(p => p.value === todo.color);
      if (preset) colorDot.title = preset.name;
      meta.appendChild(colorDot);
    }
    if (todo.dueDate) {
      const due = formatDue(todo.dueDate);
      if (due) {
        const dueEl = document.createElement('span'); dueEl.className = 'td-due ' + due.cls;
        dueEl.innerHTML = `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="6" cy="6" r="4.5"/><path d="M6 4v2.5l1.5 1"/></svg> ${due.text}`;
        meta.appendChild(dueEl);
      }
    }
    if (todo.subtasks && todo.subtasks.length) {
      const stDone = todo.subtasks.filter(s => s.done).length;
      const stEl = document.createElement('span'); stEl.className = 'td-subtask-progress';
      stEl.innerHTML = `<svg viewBox="0 0 12 12" width="10" height="10" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="1.5" y="1.5" width="9" height="9" rx="2"/><path d="M4 6l1.5 1.5 3-3"/></svg> ${stDone}/${todo.subtasks.length}`;
      meta.appendChild(stEl);
      const stBar = document.createElement('div'); stBar.className = 'td-subtask-bar';
      const stFill = document.createElement('div'); stFill.className = 'td-subtask-bar-fill';
      stFill.style.width = Math.round(stDone/todo.subtasks.length*100) + '%';
      stBar.appendChild(stFill);
      meta.appendChild(stBar);
    }
    if (todo.tags && todo.tags.length) {
      todo.tags.slice(0,3).forEach(tag => {
        const tagEl = document.createElement('span'); tagEl.className = 'td-card-tag';
        tagEl.textContent = '#' + tag;
        meta.appendChild(tagEl);
      });
    }
    {
      const timeEl = document.createElement('span'); timeEl.className = 'td-card-time';
      timeEl.textContent = formatTime(todo.createdAt);
      meta.appendChild(timeEl);
    }
    if (todo.done && todo.completedAt) {
      const doneEl = document.createElement('span'); doneEl.className = 'td-card-time td-card-completed';
      doneEl.innerHTML = `✓ ${formatTime(todo.completedAt)}`;
      meta.appendChild(doneEl);
    }
    // If parent, show child completion info
    if (!todo.parentId) {
      const children = todoState.todos.filter(t => t.parentId === todo.id);
      if (children.length) {
        const done = children.filter(c => c.done).length;
        const childEl = document.createElement('span'); childEl.className = 'td-card-time td-card-children';
        childEl.textContent = `${zh?'子项':'Children'} ${done}/${children.length}`;
        if (done === children.length) childEl.classList.add('td-all-done');
        meta.appendChild(childEl);
      }
    }
    body.appendChild(meta);

    const actions = document.createElement('div'); actions.className = 'td-actions';
    const actionDefs = [
      { icon:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11.5 1.5l3 3-9 9H2.5v-3l9-9z"/></svg>', tip:zh?'编辑':'Edit', fn: () => showTodoModal(todo, container) },
      { icon:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M8 3v10M3 8h10"/></svg>', tip:zh?'添加子事项':'Add Child', fn: () => showTodoModal(null, container, todo.id) },
      { icon: todo.pinned ? '<svg viewBox="0 0 16 16" width="14" height="14" fill="currentColor" stroke="none"><circle cx="8" cy="8" r="4"/></svg>' : '<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><circle cx="8" cy="8" r="4"/></svg>', tip:zh?'置顶':'Pin', fn: async () => { todo.pinned = !todo.pinned; todo.updatedAt = Date.now(); await saveTodos(); renderTodoPage(container); }},
      { icon:'<svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 4h10M6 4V3h4v1M5 4v9.5a1 1 0 001 1h4a1 1 0 001-1V4"/></svg>', tip:zh?'删除':'Delete', cls:'delete', fn: async () => {
        const idsToDelete = new Set([todo.id]);
        const collectChildren = (pid) => {
          todoState.todos.filter(t => t.parentId === pid).forEach(c => { idsToDelete.add(c.id); collectChildren(c.id); });
        };
        collectChildren(todo.id);
        for (const t of todoState.todos) {
          if (idsToDelete.has(t.id)) {
            if (t.attachments) { for (const att of t.attachments) await deleteAttachment(att.dataKey); }
            if (t.remindAt) _msg({ action:'clearTodoReminder', todoId: t.id });
          }
        }
        if (window.TabFlowAccount) window.TabFlowAccount.recordTombstones([...idsToDelete]);
        todoState.todos = todoState.todos.filter(t => !idsToDelete.has(t.id));
        await saveTodos(); renderTodoPage(container);
      }}
    ];
    actionDefs.forEach(a => {
      const btn = document.createElement('button');
      btn.className = 'td-action-btn' + (a.cls ? ' td-action-' + a.cls : '');
      btn.title = a.tip; btn.innerHTML = a.icon;
      btn.addEventListener('click', e => { e.stopPropagation(); a.fn(); });
      actions.appendChild(btn);
    });

    card.appendChild(priorityBar);
    if (todo.color) {
      const solidColor = extractColor(todo.color);
      card.style.borderLeftColor = solidColor;
      card.style.borderLeftWidth = '4px';
      card.style.boxShadow = `inset 4px 0 16px ${solidColor}30, 0 0 0 1px ${solidColor}18`;
      card.style.background = `linear-gradient(90deg, ${solidColor}08 0%, transparent 40%)`;
    }
    card.appendChild(dragHandle);
    card.appendChild(selectCb);
    card.appendChild(check);
    card.appendChild(body);
    card.appendChild(actions);

    card.addEventListener('click', e => {
      if (e.target.closest('.td-action-btn') || e.target.closest('.todo-check') || e.target.closest('.td-select-cb') || e.target.closest('.td-drag-handle')) return;
      showTodoModal(todo, container);
    });

    return card;
  }

  /* ---- Render: List View (hierarchical tree) ---- */
  function buildTree(todos) {
    const idSet = new Set(todos.map(t => t.id));
    const roots = [];
    const childrenMap = {};
    todos.forEach(t => {
      if (t.parentId && idSet.has(t.parentId)) {
        if (!childrenMap[t.parentId]) childrenMap[t.parentId] = [];
        childrenMap[t.parentId].push(t);
      } else {
        roots.push(t);
      }
    });
    return { roots, childrenMap };
  }

  function renderListView(parent, todos, container) {
    const list = document.createElement('div'); list.className = 'td-list';

    list.addEventListener('dragover', e => {
      e.preventDefault(); e.dataTransfer.dropEffect = 'move';
      const target = e.target.closest('.td-card');
      list.querySelectorAll('.td-card.drag-above,.td-card.drag-below').forEach(c => c.classList.remove('drag-above','drag-below'));
      if (target && !target.classList.contains('dragging')) {
        const rect = target.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        target.classList.add(e.clientY < mid ? 'drag-above' : 'drag-below');
      }
    });
    list.addEventListener('dragleave', e => {
      if (!list.contains(e.relatedTarget)) {
        list.querySelectorAll('.td-card.drag-above,.td-card.drag-below').forEach(c => c.classList.remove('drag-above','drag-below'));
      }
    });
    list.addEventListener('drop', async e => {
      e.preventDefault();
      list.querySelectorAll('.td-card.drag-above,.td-card.drag-below').forEach(c => c.classList.remove('drag-above','drag-below'));
      const dragId = e.dataTransfer.getData('text/plain');
      const targetCard = e.target.closest('.td-card');
      if (!targetCard || targetCard.dataset.todoId === dragId) return;
      const targetId = targetCard.dataset.todoId;
      const dragIdx = todoState.todos.findIndex(t => t.id === dragId);
      const targetIdx = todoState.todos.findIndex(t => t.id === targetId);
      if (dragIdx < 0 || targetIdx < 0) return;
      const [item] = todoState.todos.splice(dragIdx, 1);
      const newTargetIdx = todoState.todos.findIndex(t => t.id === targetId);
      todoState.todos.splice(newTargetIdx, 0, item);
      await saveTodos(); renderTodoPage(container);
    });

    // Reminder parents (completed but with pending subtasks) sink to the bottom,
    // keeping the same "reminders below todos" rule as the kanban view and home widget.
    let normalTodos = todos, reminderTodos = [];
    if (todoState.filter.status === 'pending') {
      reminderTodos = todos.filter(t => isReminderParent(t));
      normalTodos = todos.filter(t => !isReminderParent(t));
    }

    const renderTreeRows = (sourceTodos, targetList) => {
      const { roots, childrenMap } = buildTree(sourceTodos);
      const allFlat = [];

      function collectFlat(todo, depth) {
        allFlat.push({ todo, depth });
        const children = childrenMap[todo.id] || [];
        if (children.length && !collapsedParents.has(todo.id)) {
          children.forEach(child => collectFlat(child, depth + 1));
        }
      }
      roots.forEach(todo => collectFlat(todo, 0));

      allFlat.forEach(({ todo, depth }, i) => {
      const children = childrenMap[todo.id] || [];
      const hasChildren = children.length > 0;
      const isCollapsed = collapsedParents.has(todo.id);

      const wrapper = document.createElement('div');
      wrapper.className = 'td-tree-row' + (depth > 0 ? ' td-tree-subtask' : '');
      if (depth > 0) {
        wrapper.style.paddingLeft = (depth * 28) + 'px';
        const arrow = document.createElement('span');
        arrow.className = 'td-tree-sub-arrow';
        arrow.textContent = '↳';
        wrapper.appendChild(arrow);
      }

      if (hasChildren) {
        const toggle = document.createElement('button');
        toggle.className = 'td-tree-toggle' + (isCollapsed ? '' : ' expanded');
        toggle.innerHTML = '<svg viewBox="0 0 10 10" width="10" height="10"><path d="M3 2l4 3-4 3z" fill="currentColor"/></svg>';
        toggle.addEventListener('click', e => {
          e.stopPropagation();
          if (collapsedParents.has(todo.id)) collapsedParents.delete(todo.id);
          else collapsedParents.add(todo.id);
          renderTodoPage(container);
        });
        wrapper.appendChild(toggle);

        const childCount = document.createElement('span');
        childCount.className = 'td-tree-count';
        childCount.textContent = children.length;
        wrapper.appendChild(childCount);
      } else if (depth > 0) {
        const spacer = document.createElement('span');
        spacer.className = 'td-tree-spacer';
        wrapper.appendChild(spacer);
      }

      const card = renderTodoItem(todo, i, container, false);
      wrapper.appendChild(card);

      // If parent is done but has pending subtasks, show warning
      if (todo.done && depth === 0) {
        const pendingSubs = todoState.todos.filter(s => s.parentId === todo.id && !s.done);
        if (pendingSubs.length > 0) {
          const warn = document.createElement('div');
          warn.className = 'td-subtask-warn-inline';
          const zh = _state.settings.lang === 'zh';
          warn.innerHTML = `⚠ ${zh ? `已完成但有 ${pendingSubs.length} 个子项未完成` : `${pendingSubs.length} subtasks incomplete`}`;
          warn.style.paddingLeft = (depth * 24 + 28) + 'px';
          wrapper.appendChild(warn);
        }
      }

        targetList.appendChild(wrapper);
      });
    };

    renderTreeRows(normalTodos, list);

    // Reminder parents render below all real pending todos (same position as kanban's reminder strip)
    if (reminderTodos.length) {
      list.appendChild(createReminderSectionHeader(reminderTodos.length));
      renderTreeRows(reminderTodos, list);
    }

    parent.appendChild(list);
  }

  /* ---- Render: Kanban View ---- */
  function renderKanbanView(parent, todos, container) {
    const zh = _state.settings.lang === 'zh';
    // Same rule as list view: reminder parents leave the status columns
    // and show in a shared reminder strip below the board.
    let colSource = todos, reminders = [];
    if (todoState.filter.status === 'pending') {
      reminders = todos.filter(t => isReminderParent(t));
      colSource = todos.filter(t => !isReminderParent(t));
    }
    const kanban = document.createElement('div'); kanban.className = 'td-kanban';
    const columns = [
      { status: 'pending', label: zh?'待办':'To Do', filter: t => !t.done && t.status !== 'in_progress' },
      { status: 'in_progress', label: zh?'进行中':'In Progress', filter: t => !t.done && t.status === 'in_progress' },
      { status: 'completed', label: zh?'已完成':'Done', filter: t => t.done }
    ];
    columns.forEach(col => {
      const column = document.createElement('div');
      column.className = 'td-kanban-column';
      column.dataset.status = col.status;
      const header = document.createElement('div'); header.className = 'td-kanban-header';
      const colTodos = colSource.filter(col.filter);
      header.innerHTML = `<span>${col.label}</span><span class="td-kanban-count">${colTodos.length}</span>`;
      column.appendChild(header);

      const body = document.createElement('div'); body.className = 'td-kanban-body';
      colTodos.forEach((todo, i) => body.appendChild(renderTodoItem(todo, i, container, true)));
      column.appendChild(body);

      // Drag & drop
      column.addEventListener('dragover', e => { e.preventDefault(); column.classList.add('drag-over'); });
      column.addEventListener('dragleave', () => column.classList.remove('drag-over'));
      column.addEventListener('drop', async e => {
        e.preventDefault(); column.classList.remove('drag-over');
        const dragId = e.dataTransfer.getData('text/plain');
        const todo = todoState.todos.find(t => t.id === dragId);
        if (!todo) return;
        todo.status = col.status;
        todo.done = col.status === 'completed';
        todo.completedAt = todo.done ? Date.now() : null;
        todo.updatedAt = Date.now();
        if (todo.done) createNextRepeat(todo);
        await saveTodos(); renderTodoPage(container);
      });

      kanban.appendChild(column);
    });
    parent.appendChild(kanban);

    // Subtask reminders stay visible below the board (same as list view)
    if (reminders.length) renderReminderStrip(parent, reminders, container);
  }

  /* ---- Render: shared subtask reminder strip (below list / kanban) ---- */
  function renderReminderStrip(parent, reminders, container) {
    const zh = _state.settings.lang === 'zh';
    const strip = document.createElement('div'); strip.className = 'td-reminder-strip';
    strip.appendChild(createReminderSectionHeader(reminders.length));
    const items = document.createElement('div'); items.className = 'td-reminder-strip-items';
    reminders.forEach(t => {
      const pendingCount = todoState.todos.filter(s => s.parentId === t.id && !s.done).length;
      const chip = document.createElement('button');
      chip.className = 'td-reminder-chip';
      chip.type = 'button';
      const name = document.createElement('span'); name.className = 'td-reminder-chip-name'; name.textContent = t.title;
      const cnt = document.createElement('span'); cnt.className = 'td-reminder-chip-count';
      cnt.textContent = zh ? `${pendingCount} 项未完成` : `${pendingCount} left`;
      chip.appendChild(name); chip.appendChild(cnt);
      chip.addEventListener('click', () => showTodoModal(t, container));
      items.appendChild(chip);
    });
    strip.appendChild(items);
    parent.appendChild(strip);
  }

  /* ---- Render: Empty State ---- */
  function renderEmptyState(parent) {
    const zh = _state.settings.lang === 'zh';
    const empty = document.createElement('div'); empty.className = 'td-empty';
    empty.innerHTML = `
      <svg viewBox="0 0 80 80" width="80" height="80" fill="none" stroke="currentColor" stroke-width="1.5" style="opacity:.3;margin-bottom:16px">
        <rect x="16" y="16" width="48" height="48" rx="8"/>
        <path d="M32 40l6 6 12-12"/>
      </svg>
      <div class="td-empty-title">${zh?'暂无待办事项':'No todos yet'}</div>
      <div class="td-empty-desc">${zh?'点击上方「新建待办」开始添加':'Click "New Todo" above to get started'}</div>`;
    parent.appendChild(empty);
  }

  /* ---- Render: Drafts Section ---- */
  async function renderDraftsSection(page, pageContainer) {
    const res = await _msg({ action: 'getDrafts' });
    const drafts = res?.drafts || [];
    if (!drafts.length) return;

    const zh = _state.settings.lang === 'zh';
    const section = document.createElement('div');
    section.className = 'td-drafts-section';
    section.innerHTML = `
      <div class="td-drafts-header" id="tdDraftsToggle">
        <svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 4h12v3H4zM5 7v7a1 1 0 001 1h8a1 1 0 001-1V7M8 10h4"/></svg>
        <span>${zh ? '草稿箱' : 'Drafts'}</span>
        <span class="td-drafts-count">${drafts.length}</span>
        <svg class="td-drafts-arrow" viewBox="0 0 20 20" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2"><path d="M6 8l4 4 4-4"/></svg>
      </div>
      <div class="td-drafts-list" id="tdDraftsList"></div>
    `;

    const list = section.querySelector('#tdDraftsList');
    const toggle = section.querySelector('#tdDraftsToggle');
    toggle.onclick = () => section.classList.toggle('expanded');

    drafts.forEach(d => {
      const card = document.createElement('div');
      card.className = 'td-draft-card';
      const ago = formatTimeAgo(d.savedAt, zh);
      card.innerHTML = `
        <div class="td-draft-card-body">
          <div class="td-draft-card-title">${_esc(d.title || (zh ? '无标题' : 'Untitled'))}</div>
          ${d.desc ? `<div class="td-draft-card-desc">${_esc(d.desc.slice(0, 60))}${d.desc.length > 60 ? '...' : ''}</div>` : ''}
          <div class="td-draft-card-meta">
            <span class="td-draft-card-type">${_esc(d.type || '其他')}</span>
            <span class="td-draft-card-time">${ago}</span>
          </div>
        </div>
        <div class="td-draft-card-actions">
          <button class="td-draft-card-btn td-draft-resume">${zh ? '继续编辑' : 'Resume'}</button>
          <button class="td-draft-card-btn td-draft-remove">${zh ? '删除' : 'Delete'}</button>
        </div>
      `;
      card.querySelector('.td-draft-resume').onclick = async () => {
        await _msg({ action: 'deleteDraft', draftId: d.id });
        showTodoModal(null, pageContainer, null, d);
      };
      card.querySelector('.td-draft-remove').onclick = async () => {
        await _msg({ action: 'deleteDraft', draftId: d.id });
        renderTodoPage(pageContainer);
      };
      list.appendChild(card);
    });

    page.appendChild(section);
  }

  function formatTimeAgo(ts, zh) {
    const diff = Date.now() - ts;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return zh ? '刚刚' : 'Just now';
    if (mins < 60) return zh ? `${mins}分钟前` : `${mins}m ago`;
    const hours = Math.floor(mins / 60);
    if (hours < 24) return zh ? `${hours}小时前` : `${hours}h ago`;
    const days = Math.floor(hours / 24);
    return zh ? `${days}天前` : `${days}d ago`;
  }

  /* ---- Render: Main Todo Page ---- */
  async function renderTodoPage(container) {
    if (container._dropdownHandler) {
      document.removeEventListener('click', container._dropdownHandler);
    }
    container.innerHTML = '';
    const page = document.createElement('div'); page.className = 'td-page';
    const zh = _state.settings.lang === 'zh';

    // Page header with title + page mode toggle
    const header = document.createElement('div'); header.className = 'td-page-header';
    header.innerHTML = `
      <div class="td-page-title-area">
        <div class="td-page-icon">
          <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="4" y="4" width="16" height="16" rx="3"/><path d="M9 12l2 2 4-4"/></svg>
        </div>
        <div>
          <h2 class="td-page-title">${zh?'待办事项':'Todos'}</h2>
          <p class="td-page-subtitle">${zh?'管理你的任务和计划':'Manage your tasks and plans'}</p>
        </div>
      </div>
      <div class="td-page-header-right">
        <div class="td-page-mode-toggle">
          <button class="td-mode-btn${todoState.pageMode==='todos'?' active':''}" data-mode="todos">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="12" height="12" rx="2"/><path d="M5 8h6M5 5h6M5 11h4"/></svg>
            ${zh?'待办':'Todos'}
          </button>
          <button class="td-mode-btn${todoState.pageMode==='weekreport'?' active':''}" data-mode="weekreport">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="3" width="12" height="11" rx="2"/><path d="M2 6h12M5 1v3M11 1v3"/></svg>
            ${zh?'周报':'Week'}
          </button>
          <button class="td-mode-btn${todoState.pageMode==='analytics'?' active':''}" data-mode="analytics">
            <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M3 13V8M7 13V5M11 13V3M15 13V7"/></svg>
            ${zh?'统计':'Analytics'}
          </button>
        </div>
      </div>`;
    header.querySelectorAll('.td-mode-btn').forEach(btn => {
      btn.addEventListener('click', () => { todoState.pageMode = btn.dataset.mode; renderTodoPage(container); });
    });
    page.appendChild(header);

    if (todoState.pageMode === 'analytics') {
      renderAnalytics(page);
    } else if (todoState.pageMode === 'weekreport') {
      renderWeekReport(page, container);
    } else {
      // Todos view: filters + toolbar + full-width list/kanban
      // Date + type filter row
      const filterRow = document.createElement('div'); filterRow.className = 'td-page-filter-row';
      filterRow.innerHTML = `
        <div class="td-date-filter">
          <button class="td-date-btn${todoState.filter.time==='all'?' active':''}" data-time="all">${zh?'全部':'All'}</button>
          <button class="td-date-btn${todoState.filter.time==='today'?' active':''}" data-time="today">${zh?'今天':'Today'}</button>
          <button class="td-date-btn${todoState.filter.time==='week'?' active':''}" data-time="week">${zh?'本周':'Week'}</button>
          <button class="td-date-btn${todoState.filter.time==='lastWeek'?' active':''}" data-time="lastWeek">${zh?'上周':'Last Week'}</button>
          <button class="td-date-btn${todoState.filter.time==='month'?' active':''}" data-time="month">${zh?'本月':'Month'}</button>
          <button class="td-date-btn${todoState.filter.time==='custom'?' active':''}" data-time="custom">${zh?'自定义':'Custom'}</button>
        </div>
        ${todoState.filter.time==='custom'?`<div class="td-custom-range">
          <input type="date" class="td-range-input" id="tdRangeStart" value="${todoState.filter.customStart?new Date(todoState.filter.customStart).toISOString().slice(0,10):''}" />
          <span class="td-range-sep">—</span>
          <input type="date" class="td-range-input" id="tdRangeEnd" value="${todoState.filter.customEnd?new Date(todoState.filter.customEnd).toISOString().slice(0,10):''}" />
        </div>`:''}
        <div class="td-type-filter">
          <button class="td-type-tab${todoState.filter.type==='all'?' active':''}" data-type="all">${zh?'全部':'All'}</button>
          ${getAllTypes().map(t => `<button class="td-type-tab td-type-${TYPE_CLASSES[t]||'other'}${todoState.filter.type===t?' active':''}" data-type="${t}">${t}</button>`).join('')}
        </div>`;
      filterRow.querySelectorAll('.td-date-btn').forEach(btn => {
        btn.addEventListener('click', () => { todoState.filter.time = btn.dataset.time; renderTodoPage(container); });
      });
      const rangeStart = filterRow.querySelector('#tdRangeStart');
      const rangeEnd = filterRow.querySelector('#tdRangeEnd');
      if (rangeStart && rangeEnd) {
        const applyRange = () => {
          if (rangeStart.value && rangeEnd.value) {
            todoState.filter.customStart = new Date(rangeStart.value).getTime();
            todoState.filter.customEnd = new Date(rangeEnd.value).getTime();
            renderTodoPage(container);
          }
        };
        rangeStart.addEventListener('change', applyRange);
        rangeEnd.addEventListener('change', applyRange);
      }
      filterRow.querySelectorAll('.td-type-tab').forEach(btn => {
        btn.addEventListener('click', () => { todoState.filter.type = btn.dataset.type; renderTodoPage(container); });
      });
      page.appendChild(filterRow);

      renderStatsBar(page);
      renderWeekPreviewCard(page, container);
      renderToolbar(page, container);
      renderActionsBar(page, container);
      await renderDraftsSection(page, container);

      const filtered = getFilteredTodos();
      const sorted = getSortedTodos(filtered);

      if (!sorted.length) {
        renderEmptyState(page);
      } else if (todoState.viewMode === 'kanban') {
        renderKanbanView(page, sorted, container);
      } else {
        renderListView(page, sorted, container);
      }
    }

    container.appendChild(page);
  }

  /* ---- Render: Home Widget ---- */
  function renderHomeWidget(container) {
    const zh = _state.settings.lang === 'zh';
    // Get top-level pending todos (no parentId), plus completed parents that have pending subtasks
    const topLevelPending = todoState.todos.filter(t => !t.parentId && !t.done);
    const completedWithPendingSubs = todoState.todos.filter(t => !t.parentId && t.done && todoState.todos.some(s => s.parentId === t.id && !s.done));
    const displayList = [...topLevelPending, ...completedWithPendingSubs]
      .sort((a,b) => {
        // Pending first, then completed-with-subs
        if (a.done !== b.done) return a.done ? 1 : -1;
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return (PRIORITY_MAP[b.priority]||0) - (PRIORITY_MAP[a.priority]||0);
      })
      .slice(0, 6); // Limit parents to 6 so subtasks fit
    const pendingCount = todoState.todos.filter(t => !t.done).length;
    const doneCount = todoState.todos.filter(t => t.done).length;

    container.innerHTML = `
      <div class="todo-col-card">
        <div class="todo-col-header">
          <div class="todo-col-title-row">
            <svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="3" y="3" width="14" height="14" rx="3"/><path d="M7 10l2 2 4-4"/></svg>
            <span class="todo-col-title">${_t().todoTitle}</span>
          </div>
          <div class="todo-col-counts">
            <span class="todo-col-pending">${pendingCount}</span>
            <span class="todo-col-done">${doneCount} ✓</span>
          </div>
        </div>
        <div class="todo-col-input-row">
          <input class="todo-col-input" id="todoColInput" placeholder="${zh?'快速添加待办…':'Quick add…'}"/>
          <button class="todo-col-add-btn" id="todoColAddBtn">+</button>
        </div>
        <div class="todo-col-list" id="homeWidgetTodoList"></div>
        <div class="todo-col-footer">
          <button class="td-widget-viewall" id="todoViewAll">${zh?'查看全部 →':'View all →'}</button>
        </div>
      </div>`;

    const listEl = container.querySelector('#homeWidgetTodoList');
    if (!displayList.length) {
      listEl.innerHTML = `<div class="todo-empty">${_t().todoEmpty}</div>`;
    } else {
      let animIdx = 0;
      displayList.forEach((todo) => {
        // Render parent item
        const item = document.createElement('div');
        item.className = 'todo-col-item' + (todo.done ? ' done' : '');
        item.style.animationDelay = `${animIdx * 0.04}s`;
        animIdx++;
        const pCls = todo.priority === 'high' ? 'p-high' : todo.priority === 'mid' ? 'p-mid' : 'p-low';
        const due = todo.dueDate ? formatDue(todo.dueDate) : null;
        const colorStyle = todo.color ? ` style="border-left:3px solid ${extractColor(todo.color)}"` : '';
        item.innerHTML = `
          <label class="todo-check"><input type="checkbox" ${todo.done?'checked':''}/><span class="todo-check-mark"></span></label>
          <div class="todo-col-body">
            <span class="todo-col-text"><span class="td-seq-badge">#${todo.seq||'?'}</span> ${_esc(todo.title)}${todo.repeat && todo.repeat !== 'none' ? ' <span class="td-repeat-badge" style="font-size:8px">↻</span>' : ''}</span>
            <div class="todo-col-meta">
              <span class="todo-col-prio ${pCls}"></span>
              <span class="td-type-badge td-type-${TYPE_CLASSES[todo.type]||'other'}" data-todo-id="${todo.id}" style="font-size:9px;padding:0 5px">${todo.type||''}</span>
              ${due ? `<span class="td-due ${due.cls}" style="font-size:9px">${due.text}</span>` : ''}
            </div>
          </div>
          <button class="todo-col-edit" title="${zh?'编辑':'Edit'}">
            <svg viewBox="0 0 16 16" width="12" height="12" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M11.5 2.5l2 2L5 13H3v-2z"/></svg>
          </button>`;
        if (todo.color) item.style.borderLeft = `3px solid ${extractColor(todo.color)}`;
        const cb = item.querySelector('input[type="checkbox"]');
        cb.addEventListener('change', async (e) => {
          e.stopPropagation();
          todo.done = cb.checked;
          todo.status = todo.done ? 'completed' : 'pending';
          todo.completedAt = todo.done ? Date.now() : null;
          todo.updatedAt = Date.now();
          if (todo.done) createNextRepeat(todo);
          await saveTodos();
          renderHomeWidget(container);
        });
        item.querySelector('.todo-col-edit').addEventListener('click', (e) => {
          e.stopPropagation();
          showTodoModal(todo, null);
        });
        item.querySelector('.todo-col-body').addEventListener('click', () => {
          showTodoModal(todo, null);
        });
        listEl.appendChild(item);

        // Render subtasks indented under parent
        const subtasks = todoState.todos.filter(s => s.parentId === todo.id && !s.done);
        subtasks.forEach((sub) => {
          const subItem = document.createElement('div');
          subItem.className = 'todo-col-item todo-col-subtask' + (sub.done ? ' done' : '');
          subItem.style.animationDelay = `${animIdx * 0.04}s`;
          animIdx++;
          const subPCls = sub.priority === 'high' ? 'p-high' : sub.priority === 'mid' ? 'p-mid' : 'p-low';
          const subDue = sub.dueDate ? formatDue(sub.dueDate) : null;
          subItem.innerHTML = `
            <span class="todo-col-sub-arrow">↳</span>
            <label class="todo-check"><input type="checkbox" ${sub.done?'checked':''}/><span class="todo-check-mark"></span></label>
            <div class="todo-col-body">
              <span class="todo-col-text" style="font-size:12px">${_esc(sub.title)}</span>
              ${subDue ? `<span class="td-due ${subDue.cls}" style="font-size:9px;margin-left:4px">${subDue.text}</span>` : ''}
            </div>`;
          const subCb = subItem.querySelector('input[type="checkbox"]');
          subCb.addEventListener('change', async (e) => {
            e.stopPropagation();
            sub.done = subCb.checked;
            sub.status = sub.done ? 'completed' : 'pending';
            sub.completedAt = sub.done ? Date.now() : null;
            sub.updatedAt = Date.now();
            await saveTodos();
            renderHomeWidget(container);
          });
          subItem.addEventListener('click', (e) => {
            if (e.target.tagName !== 'INPUT') showTodoModal(sub, null, todo.id);
          });
          listEl.appendChild(subItem);
        });

        // If parent is done but has pending subtasks, show a warning indicator
        if (todo.done && subtasks.length > 0) {
          const warn = document.createElement('div');
          warn.className = 'todo-col-subtask-warn';
          warn.innerHTML = `⚠ ${zh ? `已完成但有 ${subtasks.length} 个子项未完成` : `${subtasks.length} subtasks incomplete`}`;
          listEl.appendChild(warn);
        }
      });
    }

    const input = container.querySelector('#todoColInput');
    const addBtn = container.querySelector('#todoColAddBtn');
    const doAdd = async () => {
      const val = input.value.trim();
      if (!val) {
        showTodoModal(null, null);
        return;
      }
      const newTodo = {
        id: Date.now().toString(36) + Math.random().toString(36).slice(2,6),
        title: val, desc: '', type: zh?'其他':'other', priority: 'mid',
        status: 'pending', dueDate: null, remindAt: null, tags: [],
        subtasks: [], attachments: [], done: false, pinned: false,
        createdAt: Date.now(), updatedAt: Date.now(), completedAt: null
      };
      todoState.todos.unshift(newTodo);
      await saveTodos();
      input.value = '';
      renderHomeWidget(container);
    };
    addBtn.addEventListener('click', doAdd);
    input.addEventListener('keydown', e => { if (e.key === 'Enter') doAdd(); });

    container.querySelector('#todoViewAll').addEventListener('click', () => {
      if (_onNavigate) _onNavigate('todo');
    });
  }

  /* ---- Mini Markdown Renderer (for description preview) ---- */
  function _mdInline(s) {
    // inline code first (protect its content)
    s = s.replace(/`([^`]+)`/g, '<code>$1</code>');
    // images ![alt](url)
    s = s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (m, alt, url) =>
      /^(https?:|data:image\/)/i.test(url) ? `<img src="${url}" alt="${alt}" />` : m);
    // links [text](url)
    s = s.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (m, txt, url) =>
      /^(https?:|mailto:)/i.test(url) ? `<a href="${url}" target="_blank" rel="noopener">${txt}</a>` : m);
    // bold **text** / __text__
    s = s.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');
    s = s.replace(/__([^_]+)__/g, '<strong>$1</strong>');
    // italic *text* / _text_
    s = s.replace(/(^|[^*])\*([^*]+)\*/g, '$1<em>$2</em>');
    s = s.replace(/(^|[^_])_([^_]+)_/g, '$1<em>$2</em>');
    // strikethrough ~~text~~
    s = s.replace(/~~([^~]+)~~/g, '<del>$1</del>');
    return s;
  }
  function _renderMarkdown(src) {
    if (!src || !src.trim()) return '<p class="td-md-empty">' + ((_state && _state.settings.lang === 'zh') ? '暂无描述，点击"编辑"输入' : 'No description yet') + '</p>';
    const esc = str => str.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const lines = esc(src).split('\n');
    let html = '', inCode = false, codeBuf = [], listType = null, listBuf = [];
    const flushList = () => {
      if (listBuf.length) {
        html += `<${listType}>` + listBuf.map(li => `<li>${_mdInline(li)}</li>`).join('') + `</${listType}>`;
        listBuf = []; listType = null;
      }
    };
    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (/^```/.test(line.trim())) {
        if (inCode) { html += '<pre><code>' + codeBuf.join('\n') + '</code></pre>'; codeBuf = []; inCode = false; }
        else { flushList(); inCode = true; }
        continue;
      }
      if (inCode) { codeBuf.push(line); continue; }
      const trimmed = line.trim();
      if (!trimmed) { flushList(); continue; }
      let m = trimmed.match(/^(#{1,4})\s+(.*)$/);
      if (m) { flushList(); const lv = m[1].length + 1; html += `<h${lv}>${_mdInline(m[2])}</h${lv}>`; continue; }
      if (/^(-{3,}|\*{3,}|_{3,})$/.test(trimmed)) { flushList(); html += '<hr />'; continue; }
      m = trimmed.match(/^&gt;\s?(.*)$/);
      if (m) { flushList(); html += `<blockquote>${_mdInline(m[1])}</blockquote>`; continue; }
      m = trimmed.match(/^[-*+]\s+(.*)$/);
      if (m) { if (listType !== 'ul') { flushList(); listType = 'ul'; } listBuf.push(m[1]); continue; }
      m = trimmed.match(/^\d+\.\s+(.*)$/);
      if (m) { if (listType !== 'ol') { flushList(); listType = 'ol'; } listBuf.push(m[1]); continue; }
      flushList();
      html += `<p>${_mdInline(trimmed)}</p>`;
    }
    if (inCode) html += '<pre><code>' + codeBuf.join('\n') + '</code></pre>';
    flushList();
    return html;
  }

  // ---- Mermaid rendering ----
  function renderMermaidBlocks(container) {
    if (!container) return;
    const codeBlocks = container.querySelectorAll('pre code');
    codeBlocks.forEach((block, i) => {
      const text = block.textContent;
      if (/^\s*(graph|flowchart|sequenceDiagram|classDiagram|stateDiagram|erDiagram|gantt|pie|journey|gitGraph)\b/m.test(text)) {
        const wrap = document.createElement('div');
        wrap.className = 'td-mermaid';
        wrap.id = 'td-mermaid-' + i;
        wrap.textContent = text;
        block.parentElement.replaceWith(wrap);
        if (window.mermaid) {
          try { window.mermaid.run({ nodes: [wrap] }); } catch(e) { wrap.innerHTML = '<pre>' + text + '</pre>'; }
        } else {
          // Load mermaid from CDN if not loaded
          if (!document.getElementById('mermaid-cdn')) {
            const s = document.createElement('script');
            s.id = 'mermaid-cdn';
            s.src = 'https://cdn.jsdelivr.net/npm/mermaid@10/dist/mermaid.min.js';
            s.onload = () => {
              window.mermaid.initialize({ startOnLoad: false, theme: 'dark' });
              try { window.mermaid.run({ nodes: [wrap] }); } catch(e) { wrap.innerHTML = '<pre>' + text + '</pre>'; }
            };
            document.head.appendChild(s);
          }
        }
      }
    });
  }

  /* ---- Modal: Add/Edit Todo ---- */
  function showTodoModal(todo, pageContainer, defaultParentId, draftData, defaultDueDate) {
    const isEdit = !!todo;
    const zh = _state.settings.lang === 'zh';
    const overlay = document.createElement('div');
    overlay.className = 'td-modal-overlay';

    const data = isEdit ? { ...todo, tags:[...(todo.tags||[])], subtasks:(todo.subtasks||[]).map(s=>({...s})), attachments:[...(todo.attachments||[])] }
      : draftData ? { ...draftData, tags:[...(draftData.tags||[])], subtasks:(draftData.subtasks||[]).map(s=>({...s})), attachments:[] }
      : { title:'', desc:'', type:'其他', priority:'low', color:'', dueDate:defaultDueDate||null, remindAt:null, repeat:'none', parentId: defaultParentId || null, tags:[], subtasks:[], attachments:[] };

    overlay.innerHTML = `
    <div class="td-modal-panel">
      <div class="td-modal-header">
        <h3>${isEdit ? (zh?'编辑待办':'Edit Todo') : (zh?'新建待办':'New Todo')}${isEdit && todo.seq ? ' <span class="td-modal-seq">#'+todo.seq+'</span>' : ''}</h3>
        ${todo && todo.createdAt ? (() => { const cd=new Date(todo.createdAt); const wkd=zh?['日','一','二','三','四','五','六'][cd.getDay()]:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'][cd.getDay()]; return `<span class="td-modal-created">${zh?'创建':'Created'}: ${cd.toLocaleDateString(zh?'zh-CN':'en-US',{year:'numeric',month:'2-digit',day:'2-digit'})} ${cd.toLocaleTimeString(zh?'zh-CN':'en-US',{hour:'2-digit',minute:'2-digit'})} ${wkd}</span>`; })() : ''}
        <button class="td-modal-close">&times;</button>
      </div>
      <div class="td-modal-body">
        <div class="td-form-layout">
          <div class="td-form-main">
            <div class="td-form-group">
              <label class="td-form-label">${zh?'标题 *':'Title *'}</label>
              <input class="td-form-input td-title-input" id="tdTitle" type="text" value="${_esc(data.title)}" placeholder="${zh?'输入待办标题...':'Enter todo title...'}" />
            </div>
            <div class="td-form-row">
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'类型':'Type'}</label>
                <div class="td-type-selector" id="tdTypeSelector"></div>
              </div>
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'优先级':'Priority'}</label>
                <div class="td-priority-selector" id="tdPrioritySelector"></div>
              </div>
            </div>
            <div class="td-form-row">
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'重复':'Repeat'}</label>
                <div class="td-repeat-selector" id="tdRepeatSelector"></div>
              </div>
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'父事项':'Parent'}</label>
                <select class="td-form-select" id="tdParentSelector">
                  <option value="">${zh?'无 (顶级事项)':'None (top level)'}</option>
                </select>
              </div>
            </div>
            <div class="td-form-group">
              <label class="td-form-label">${zh?'显示颜色':'Color'}</label>
              <div class="td-color-selector" id="tdColorSelector"></div>
            </div>
            <div class="td-form-row">
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'到期时间':'Due Date'}</label>
                <div class="td-time-picker" id="tdDuePicker">
                  <div class="td-time-display" id="tdDueDisplay">
                    <span class="td-time-icon">📅</span>
                    <span class="td-time-text">${data.dueDate ? new Date(data.dueDate).toLocaleString(zh?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : (zh?'未设置':'Not set')}</span>
                    ${data.dueDate ? '<button class="td-time-clear" data-target="due">&times;</button>' : ''}
                  </div>
                  <div class="td-time-presets" id="tdDuePresets">
                    <button class="td-preset-btn" data-offset="0">${zh?'今天':'Today'}</button>
                    <button class="td-preset-btn" data-offset="1">${zh?'明天':'Tomorrow'}</button>
                    <button class="td-preset-btn" data-offset="2">${zh?'后天':'Day after'}</button>
                    <button class="td-preset-btn" data-offset="7">${zh?'下周':'Next week'}</button>
                  </div>
                </div>
              </div>
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'提醒时间':'Remind At'} <span class="td-remind-icon">🔔</span></label>
                <div class="td-time-picker" id="tdRemindPicker">
                  <div class="td-time-display" id="tdRemindDisplay">
                    <span class="td-time-icon">⏰</span>
                    <span class="td-time-text">${data.remindAt ? new Date(data.remindAt).toLocaleString(zh?'zh-CN':'en-US',{month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'}) : (zh?'未设置':'Not set')}</span>
                    ${data.remindAt ? '<button class="td-time-clear" data-target="remind">&times;</button>' : ''}
                  </div>
                  <div class="td-time-presets" id="tdRemindPresets">
                    <button class="td-preset-btn td-preset-now" data-minutes="0">⚡ ${zh?'现在':'Now'}</button>
                    <button class="td-preset-btn" data-minutes="5">${zh?'5分钟后':'5 min'}</button>
                    <button class="td-preset-btn" data-minutes="15">${zh?'15分钟后':'15 min'}</button>
                    <button class="td-preset-btn" data-minutes="30">${zh?'30分钟后':'30 min'}</button>
                    <button class="td-preset-btn" data-minutes="60">${zh?'1小时后':'1 hour'}</button>
                    <button class="td-preset-btn" data-minutes="180">${zh?'3小时后':'3 hours'}</button>
                  </div>
                </div>
              </div>
            </div>
            <div class="td-form-row">
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'标签':'Tags'}</label>
                <div class="td-tag-area" id="tdTagArea"></div>
              </div>
              <div class="td-form-group td-form-half">
                <label class="td-form-label">${zh?'子任务':'Subtasks'}</label>
                <div class="td-subtask-area" id="tdSubtaskArea"></div>
              </div>
            </div>
          </div>
          <div class="td-form-side">
            <div class="td-form-group td-side-attach" id="tdSideAttach" style="display:none">
              <label class="td-form-label">${zh?'图片和附件':'Images & Attachments'} <span class="td-paste-hint">${zh?'(支持 Ctrl+V 粘贴)':'(Ctrl+V to paste)'}</span></label>
              <div class="td-attach-area" id="tdAttachArea"></div>
            </div>
            <div class="td-form-group td-side-desc">
              <div class="td-side-desc-head">
                <label class="td-form-label">${zh?'描述':'Description'} <span class="td-paste-hint">${zh?'(支持 Markdown / Mermaid)':'(Markdown / Mermaid)'}</span></label>
                <div class="td-desc-toolbar">
                  <div class="td-md-toggle">
                    <button type="button" class="td-md-tab ${(_state.settings.todoDescMode||'edit')==='edit'?'active':''}" data-mode="edit">${zh?'编辑':'Edit'}</button>
                    <button type="button" class="td-md-tab ${_state.settings.todoDescMode==='preview'?'active':''}" data-mode="preview">${zh?'预览':'Preview'}</button>
                  </div>
                  <button type="button" class="td-desc-fullscreen-btn" id="tdDescFullscreen" title="${zh?'全屏预览':'Fullscreen'}">⛶</button>
                </div>
              </div>
              <textarea class="td-form-textarea td-desc-input" id="tdDesc" rows="6" placeholder="${zh?'添加详细描述，支持 Markdown 和 Mermaid...':'Add description, Markdown & Mermaid supported...'}">${_esc(data.desc)}</textarea>
              <div class="td-md-preview" id="tdMdPreview"></div>
            </div>
          </div>
        </div>
      </div>
      <div class="td-modal-footer">
        <button class="td-btn-cancel">${zh?'取消':'Cancel'}</button>
        <button class="td-btn-save">${zh?'保存':'Save'}</button>
      </div>
    </div>`;

    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('open'));

    // Type selector with custom type support
    const typeSelector = overlay.querySelector('#tdTypeSelector');
    function renderTypeButtons() {
      typeSelector.innerHTML = '';
      getAllTypes().forEach(type => {
        const btn = document.createElement('button');
        btn.className = 'td-type-opt' + (data.type === type ? ' active' : '') + ' td-type-' + (TYPE_CLASSES[type]||'other');
        btn.textContent = type;
        btn.addEventListener('click', () => {
          typeSelector.querySelectorAll('.td-type-opt').forEach(b => b.classList.remove('active'));
          btn.classList.add('active'); data.type = type;
        });
        typeSelector.appendChild(btn);
      });
      const addTypeBtn = document.createElement('button');
      addTypeBtn.className = 'td-type-opt td-type-add';
      addTypeBtn.textContent = '+';
      addTypeBtn.title = zh ? '自定义类型' : 'Custom type';
      addTypeBtn.addEventListener('click', () => {
        addTypeBtn.style.display = 'none';
        const inp = document.createElement('input');
        inp.className = 'td-type-custom-input';
        inp.placeholder = zh ? '输入新类型...' : 'New type...';
        inp.maxLength = 8;
        typeSelector.appendChild(inp);
        inp.focus();
        const confirm = () => {
          const val = inp.value.trim();
          if (val) {
            addCustomType(val);
            data.type = val;
            renderTypeButtons();
          } else {
            inp.remove();
            addTypeBtn.style.display = '';
          }
        };
        inp.addEventListener('keydown', e => { if (e.key === 'Enter') confirm(); if (e.key === 'Escape') { inp.remove(); addTypeBtn.style.display = ''; } });
        inp.addEventListener('blur', confirm);
      });
      typeSelector.appendChild(addTypeBtn);
    }
    renderTypeButtons();

    // Priority selector
    const prioSelector = overlay.querySelector('#tdPrioritySelector');
    PRIORITIES.forEach(p => {
      const btn = document.createElement('button');
      const labels = { high: zh?'高':'High', mid: zh?'中':'Mid', low: zh?'低':'Low' };
      btn.className = 'td-prio-opt' + (data.priority === p ? ' active' : '');
      btn.style.setProperty('--prio-color', PRIORITY_COLORS[p]);
      btn.textContent = labels[p];
      btn.addEventListener('click', () => {
        prioSelector.querySelectorAll('.td-prio-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active'); data.priority = p;
      });
      prioSelector.appendChild(btn);
    });

    // Repeat selector
    const repeatSelector = overlay.querySelector('#tdRepeatSelector');
    REPEAT_OPTIONS.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'td-repeat-opt' + ((data.repeat||'none') === opt.value ? ' active' : '');
      btn.textContent = zh ? opt.label_zh : opt.label_en;
      btn.addEventListener('click', () => {
        repeatSelector.querySelectorAll('.td-repeat-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active'); data.repeat = opt.value;
      });
      repeatSelector.appendChild(btn);
    });

    // Parent selector
    const parentSelect = overlay.querySelector('#tdParentSelector');
    const currentId = isEdit ? todo.id : null;
    function isDescendant(checkId, ancestorId) {
      let cur = checkId;
      const visited = new Set();
      while (cur) {
        if (visited.has(cur)) return false;
        visited.add(cur);
        if (cur === ancestorId) return true;
        const t = todoState.todos.find(x => x.id === cur);
        cur = t ? t.parentId : null;
      }
      return false;
    }
    todoState.todos.forEach(t => {
      if (t.id === currentId) return;
      if (currentId && isDescendant(t.id, currentId)) return;
      const opt = document.createElement('option');
      opt.value = t.id;
      opt.textContent = `#${t.seq||'?'} ${t.title}`;
      if (data.parentId === t.id) opt.selected = true;
      parentSelect.appendChild(opt);
    });

    // Color selector
    const colorSelector = overlay.querySelector('#tdColorSelector');
    COLOR_PRESETS.forEach(preset => {
      const dot = document.createElement('button');
      dot.className = 'td-color-dot' + ((data.color||'') === preset.value ? ' active' : '');
      if (preset.value) {
        dot.style.background = preset.value;
      } else {
        dot.style.background = 'rgba(255,255,255,.08)';
        dot.innerHTML = '∅';
      }
      dot.title = preset.name;
      dot.addEventListener('click', () => {
        colorSelector.querySelectorAll('.td-color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        data.color = preset.value;
      });
      colorSelector.appendChild(dot);
    });

    // Time pickers
    function flashDisplay(display) {
      display.classList.remove('td-time-flash');
      void display.offsetWidth;
      display.classList.add('td-time-flash');
      display.addEventListener('animationend', () => display.classList.remove('td-time-flash'), { once: true });
    }
    function rippleBtn(btn, e) {
      const rect = btn.getBoundingClientRect();
      btn.style.setProperty('--ripple-x', ((e.clientX - rect.left) / rect.width * 100) + '%');
      btn.style.setProperty('--ripple-y', ((e.clientY - rect.top) / rect.height * 100) + '%');
      btn.classList.remove('td-ripple');
      void btn.offsetWidth;
      btn.classList.add('td-ripple');
      btn.addEventListener('animationend', () => btn.classList.remove('td-ripple'), { once: true });
    }
    function updateTimeDisplay(target) {
      const isDue = target === 'due';
      const val = isDue ? data.dueDate : data.remindAt;
      const display = overlay.querySelector(isDue ? '#tdDueDisplay' : '#tdRemindDisplay');
      const icon = isDue ? '📅' : '⏰';
      if (val) {
        const d = new Date(val);
        const text = d.toLocaleString(zh?'zh-CN':'en-US', {month:'short',day:'numeric',hour:'2-digit',minute:'2-digit'});
        display.innerHTML = `<span class="td-time-icon">${icon}</span><span class="td-time-text td-time-set">${text}</span><button class="td-time-clear" data-target="${target}">&times;</button>`;
        display.querySelector('.td-time-clear').addEventListener('click', e => {
          e.stopPropagation();
          if (isDue) { data.dueDate = null; } else { data.remindAt = null; }
          updateTimeDisplay(target);
          closeTimePopup();
        });
        flashDisplay(display);
      } else {
        display.innerHTML = `<span class="td-time-icon">${icon}</span><span class="td-time-text">${zh?'未设置':'Not set'}</span>`;
      }
    }

    // ---- Scroll picker builder ----
    function buildScrollPicker(containerId, initialTs, onChange) {
      const container = overlay.querySelector('#' + containerId);
      if (!container) return;
      const d = initialTs ? new Date(initialTs) : new Date();
      const ITEM_H = 40;
      const monthNames = zh ? ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
        : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];

      const state = { year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };

      function makeCol(items, selected, className, onSelect) {
        const col = document.createElement('div');
        col.className = 'td-scroll-col ' + (className || '');
        const highlight = document.createElement('div');
        highlight.className = 'td-scroll-highlight';
        col.appendChild(highlight);
        const maskTop = document.createElement('div');
        maskTop.className = 'td-scroll-mask-top';
        col.appendChild(maskTop);
        const maskBottom = document.createElement('div');
        maskBottom.className = 'td-scroll-mask-bottom';
        col.appendChild(maskBottom);
        const list = document.createElement('div');
        list.className = 'td-scroll-list';
        items.forEach((item, i) => {
          const el = document.createElement('div');
          el.className = 'td-scroll-item' + (item.value === selected ? ' active' : '');
          el.textContent = item.label;
          el.dataset.value = item.value;
          el.dataset.index = i;
          el.addEventListener('click', () => {
            onSelect(item.value, i);
            scrollToIndex(list, i);
            list.querySelectorAll('.td-scroll-item').forEach(s => s.classList.remove('active'));
            el.classList.add('active');
          });
          list.appendChild(el);
        });
        col.appendChild(list);

        const selIdx = items.findIndex(it => it.value === selected);
        requestAnimationFrame(() => scrollToIndex(list, selIdx >= 0 ? selIdx : 0));

        let startY = 0, startT = 0, curTranslate = 0;
        col.addEventListener('wheel', e => {
          e.preventDefault();
          const activeEl = list.querySelector('.active');
          let idx = activeEl ? +activeEl.dataset.index : 0;
          idx += (e.deltaY > 0 ? 1 : -1);
          idx = Math.max(0, Math.min(items.length - 1, idx));
          onSelect(items[idx].value, idx);
          scrollToIndex(list, idx);
          list.querySelectorAll('.td-scroll-item').forEach(s => s.classList.remove('active'));
          list.children[idx].classList.add('active');
        }, { passive: false });

        col.addEventListener('touchstart', e => {
          startY = e.touches[0].clientY;
          startT = parseFloat(list.style.transform.replace(/[^0-9\-\.]/g,'')) || 0;
          list.style.transition = 'none';
        }, { passive: true });
        col.addEventListener('touchmove', e => {
          const dy = e.touches[0].clientY - startY;
          curTranslate = startT + dy;
          list.style.transform = `translateY(${curTranslate}px)`;
        }, { passive: true });
        col.addEventListener('touchend', () => {
          list.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)';
          const idx = Math.round(-curTranslate / ITEM_H);
          const clamped = Math.max(0, Math.min(items.length - 1, idx));
          scrollToIndex(list, clamped);
          onSelect(items[clamped].value, clamped);
          list.querySelectorAll('.td-scroll-item').forEach(s => s.classList.remove('active'));
          list.children[clamped].classList.add('active');
        });

        return col;
      }

      function scrollToIndex(list, idx) {
        list.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)';
        list.style.transform = `translateY(${-idx * ITEM_H}px)`;
      }

      function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }

      function fireChange() {
        const maxDay = getDaysInMonth(state.year, state.month);
        if (state.day > maxDay) state.day = maxDay;
        const ts = new Date(state.year, state.month, state.day, state.hour, state.minute).getTime();
        onChange(ts);
      }

      function rebuildDays() {
        const maxDay = getDaysInMonth(state.year, state.month);
        if (state.day > maxDay) state.day = maxDay;
        const dayItems = [];
        for (let i = 1; i <= maxDay; i++) dayItems.push({ label: String(i).padStart(2,'0'), value: i });
        const oldDayCol = container.querySelector('.td-scroll-day');
        if (oldDayCol) {
          const newDayCol = makeCol(dayItems, state.day, 'td-scroll-col-narrow td-scroll-day', (v) => { state.day = v; fireChange(); });
          oldDayCol.replaceWith(newDayCol);
        }
      }

      const years = [];
      const curYear = new Date().getFullYear();
      for (let y = curYear - 1; y <= curYear + 3; y++) years.push({ label: String(y), value: y });
      const months = monthNames.map((n, i) => ({ label: n, value: i }));
      const maxDay = getDaysInMonth(state.year, state.month);
      const days = [];
      for (let i = 1; i <= maxDay; i++) days.push({ label: String(i).padStart(2,'0'), value: i });
      const hours = [];
      for (let i = 0; i < 24; i++) hours.push({ label: String(i).padStart(2,'0'), value: i });
      const minutes = [];
      for (let i = 0; i < 60; i += 5) minutes.push({ label: String(i).padStart(2,'0'), value: i });

      container.innerHTML = '';
      container.appendChild(makeCol(years, state.year, 'td-scroll-col-wide', (v) => { state.year = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(months, state.month, 'td-scroll-col-wide', (v) => { state.month = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(days, state.day, 'td-scroll-col-narrow td-scroll-day', (v) => { state.day = v; fireChange(); }));

      const sep = document.createElement('span');
      sep.className = 'td-scroll-sep';
      sep.textContent = ':';
      const sep2 = sep.cloneNode(true);

      container.appendChild(makeCol(hours, state.hour, 'td-scroll-col-narrow', (v) => { state.hour = v; fireChange(); }));
      container.appendChild(sep2);
      container.appendChild(makeCol(minutes, state.minute, 'td-scroll-col-narrow', (v) => { state.minute = v; fireChange(); }));
    }

    // Time picker popup: floating scroll-picker dialog anchored to a time display
    let timePopupEl = null, timePopupTarget = null, timePopupDocHandler = null;
    function closeTimePopup() {
      if (timePopupEl) { timePopupEl.remove(); timePopupEl = null; timePopupTarget = null; }
      if (timePopupDocHandler) { document.removeEventListener('mousedown', timePopupDocHandler); timePopupDocHandler = null; }
    }
    function openTimePopup(displayEl, target) {
      if (timePopupEl && timePopupTarget === target) { closeTimePopup(); return; }
      closeTimePopup();
      timePopupTarget = target;
      const isDue = target === 'due';
      timePopupEl = document.createElement('div');
      timePopupEl.className = 'td-time-popup';
      timePopupEl.innerHTML = `
        <div class="td-time-popup-head">
          <span class="td-time-popup-title">${isDue ? (zh?'设置到期时间':'Set Due Date') : (zh?'设置提醒时间':'Set Reminder')}</span>
          <button type="button" class="td-time-popup-done">${zh?'完成':'Done'}</button>
        </div>
        <div class="td-scroll-picker td-time-popup-scroll" id="tdTimePopupScroll"></div>`;
      overlay.appendChild(timePopupEl);
      buildScrollPicker('tdTimePopupScroll', isDue ? data.dueDate : data.remindAt, (ts) => {
        if (isDue) data.dueDate = ts; else data.remindAt = ts;
        updateTimeDisplay(target);
      });
      // Anchor below the display (flip above if near viewport bottom)
      const r = displayEl.getBoundingClientRect();
      const pw = timePopupEl.offsetWidth, ph = timePopupEl.offsetHeight;
      let left = r.left;
      let top = r.bottom + 8;
      if (left + pw > window.innerWidth - 12) left = Math.max(12, window.innerWidth - pw - 12);
      if (top + ph > window.innerHeight - 12) top = Math.max(12, r.top - ph - 8);
      timePopupEl.style.left = left + 'px';
      timePopupEl.style.top = top + 'px';
      timePopupEl.querySelector('.td-time-popup-done').addEventListener('click', closeTimePopup);
      timePopupDocHandler = (e) => {
        if (timePopupEl && !timePopupEl.contains(e.target) && !e.target.closest('.td-time-display')) closeTimePopup();
      };
      document.addEventListener('mousedown', timePopupDocHandler);
    }
    overlay.querySelector('#tdDueDisplay').addEventListener('click', () => openTimePopup(overlay.querySelector('#tdDueDisplay'), 'due'));
    overlay.querySelector('#tdRemindDisplay').addEventListener('click', () => openTimePopup(overlay.querySelector('#tdRemindDisplay'), 'remind'));

    // Markdown edit/preview toggle for description
    const descTextarea = overlay.querySelector('#tdDesc');
    const mdPreview = overlay.querySelector('#tdMdPreview');
    const sideAttach = overlay.querySelector('#tdSideAttach');

    // Show attachment section if there are images/attachments
    if (data.attachments && data.attachments.length) sideAttach.style.display = '';

    // Auto-show/hide attachment section based on content
    function updateAttachVisibility() {
      const hasContent = (data.attachments && data.attachments.length);
      sideAttach.style.display = hasContent ? '' : 'none';
    }

    // Apply default mode from settings
    const defaultMode = _state.settings.todoDescMode || 'edit';
    if (defaultMode === 'preview' && data.desc) {
      mdPreview.innerHTML = _renderMarkdown(data.desc);
      mdPreview.classList.add('show');
      descTextarea.style.display = 'none';
      overlay.querySelector('.td-md-tab[data-mode="preview"]').classList.add('active');
      overlay.querySelector('.td-md-tab[data-mode="edit"]').classList.remove('active');
      // Render mermaid blocks
      renderMermaidBlocks(mdPreview);
    }

    // Apply saved height
    if (_state.settings.todoDescHeight) {
      const h = _state.settings.todoDescHeight;
      descTextarea.style.height = h + 'px';
      mdPreview.style.height = h + 'px';
    }

    overlay.querySelectorAll('.td-md-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        overlay.querySelectorAll('.td-md-tab').forEach(t => t.classList.remove('active'));
        tab.classList.add('active');
        if (tab.dataset.mode === 'preview') {
          mdPreview.innerHTML = _renderMarkdown(descTextarea.value);
          mdPreview.classList.add('show');
          descTextarea.style.display = 'none';
          renderMermaidBlocks(mdPreview);
          // Save preference
          _state.settings.todoDescMode = 'preview';
        } else {
          mdPreview.classList.remove('show');
          descTextarea.style.display = '';
          descTextarea.focus();
          _state.settings.todoDescMode = 'edit';
        }
      });
    });

    // Fullscreen — shows current mode (edit or preview)
    overlay.querySelector('#tdDescFullscreen')?.addEventListener('click', () => {
      const isPreviewMode = overlay.querySelector('.td-md-tab[data-mode="preview"]')?.classList.contains('active');
      const fsOverlay = document.createElement('div');
      fsOverlay.className = 'td-desc-fs-overlay';
      fsOverlay.innerHTML = `
        <div class="td-desc-fs-panel">
          <div class="td-desc-fs-header">
            <button class="td-desc-fs-back" id="tdFsBack">${zh?'← 返回':'← Back'}</button>
            <div class="td-md-toggle" id="tdFsToggle">
              <button type="button" class="td-md-tab ${!isPreviewMode?'active':''}" data-mode="edit">${zh?'编辑':'Edit'}</button>
              <button type="button" class="td-md-tab ${isPreviewMode?'active':''}" data-mode="preview">${zh?'预览':'Preview'}</button>
            </div>
            <button class="td-desc-fs-close">&times;</button>
          </div>
          <div class="td-desc-fs-body">
            <textarea class="td-desc-fs-textarea" id="tdFsTextarea" style="${isPreviewMode?'display:none':''}">${_esc(descTextarea.value)}</textarea>
            <div class="td-desc-fs-content" id="tdFsContent" style="${!isPreviewMode?'display:none':''}"></div>
          </div>
        </div>`;
      document.body.appendChild(fsOverlay);
      requestAnimationFrame(() => fsOverlay.classList.add('show'));

      const fsTextarea = fsOverlay.querySelector('#tdFsTextarea');
      const fsContent = fsOverlay.querySelector('#tdFsContent');

      function renderPreview() {
        fsContent.innerHTML = _renderMarkdown(fsTextarea.value);
        renderMermaidBlocks(fsContent);
      }
      if (isPreviewMode) renderPreview();

      // Toggle edit/preview in fullscreen
      fsOverlay.querySelectorAll('.td-md-tab').forEach(tab => {
        tab.addEventListener('click', () => {
          fsOverlay.querySelectorAll('.td-md-tab').forEach(t => t.classList.remove('active'));
          tab.classList.add('active');
          if (tab.dataset.mode === 'preview') {
            renderPreview();
            fsTextarea.style.display = 'none';
            fsContent.style.display = '';
          } else {
            fsTextarea.style.display = '';
            fsContent.style.display = 'none';
            fsTextarea.focus();
          }
        });
      });

      // Sync textarea changes back to original
      fsTextarea.addEventListener('input', () => { descTextarea.value = fsTextarea.value; });

      function closeFs() {
        // Sync back
        descTextarea.value = fsTextarea.value;
        fsOverlay.classList.remove('show');
        setTimeout(() => fsOverlay.remove(), 250);
        document.removeEventListener('keydown', onEsc);
      }
      function onEsc(e) { if (e.key === 'Escape') closeFs(); }
      fsOverlay.querySelector('#tdFsBack').onclick = closeFs;
      fsOverlay.querySelector('.td-desc-fs-close').onclick = closeFs;
      fsOverlay.addEventListener('click', e => { if (e.target === fsOverlay) closeFs(); });
      document.addEventListener('keydown', onEsc);
    });

    // Due date presets
    overlay.querySelectorAll('#tdDuePresets .td-preset-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        rippleBtn(btn, e);
        const d = new Date();
        d.setDate(d.getDate() + parseInt(btn.dataset.offset));
        data.dueDate = d.getTime();
        closeTimePopup();
        updateTimeDisplay('due');
      });
    });

    // Remind presets
    overlay.querySelectorAll('#tdRemindPresets .td-preset-btn').forEach(btn => {
      btn.addEventListener('click', e => {
        e.preventDefault();
        rippleBtn(btn, e);
        const d = new Date();
        d.setMinutes(d.getMinutes() + parseInt(btn.dataset.minutes));
        data.remindAt = d.getTime();
        closeTimePopup();
        updateTimeDisplay('remind');
      });
    });

    // Init clear buttons
    overlay.querySelectorAll('.td-time-clear').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const target = btn.dataset.target;
        if (target === 'due') { data.dueDate = null; }
        else { data.remindAt = null; }
        closeTimePopup();
        updateTimeDisplay(target);
      });
    });

    // Tags
    const tagArea = overlay.querySelector('#tdTagArea');
    function renderTags() {
      tagArea.innerHTML = '';
      data.tags.forEach((tag, i) => {
        const chip = document.createElement('span'); chip.className = 'td-tag-chip';
        chip.innerHTML = `${_esc(tag)} <button class="td-tag-remove">&times;</button>`;
        chip.querySelector('.td-tag-remove').addEventListener('click', () => { data.tags.splice(i, 1); renderTags(); });
        tagArea.appendChild(chip);
      });
      const addWrap = document.createElement('div'); addWrap.className = 'td-tag-add-wrap';
      const tagInput = document.createElement('input'); tagInput.className = 'td-tag-input';
      tagInput.placeholder = zh ? '添加标签...' : 'Add tag...';
      tagInput.addEventListener('keydown', e => {
        if (e.key === 'Enter' && tagInput.value.trim()) {
          e.preventDefault(); data.tags.push(tagInput.value.trim()); renderTags();
        }
      });
      addWrap.appendChild(tagInput);
      tagArea.appendChild(addWrap);
    }
    renderTags();

    // Subtasks
    const subtaskArea = overlay.querySelector('#tdSubtaskArea');
    function renderSubtasks() {
      subtaskArea.innerHTML = '';
      data.subtasks.forEach((st, i) => {
        const row = document.createElement('div'); row.className = 'td-subtask-row';
        row.innerHTML = `
          <label class="todo-check"><input type="checkbox" ${st.done?'checked':''}/><span class="todo-check-mark"></span></label>
          <input class="td-subtask-input" value="${_esc(st.text)}" />
          <button class="td-subtask-remove">&times;</button>`;
        row.querySelector('input[type="checkbox"]').addEventListener('change', e => { st.done = e.target.checked; });
        row.querySelector('.td-subtask-input').addEventListener('input', e => { st.text = e.target.value; });
        row.querySelector('.td-subtask-remove').addEventListener('click', () => { data.subtasks.splice(i, 1); renderSubtasks(); });
        subtaskArea.appendChild(row);
      });
      const addBtn = document.createElement('button'); addBtn.className = 'td-subtask-add';
      addBtn.textContent = zh ? '+ 添加子任务' : '+ Add subtask';
      addBtn.addEventListener('click', () => { data.subtasks.push({ id: genId(), text: '', done: false }); renderSubtasks(); });
      subtaskArea.appendChild(addBtn);
    }
    renderSubtasks();

    // Attachments & Images
    const attachArea = overlay.querySelector('#tdAttachArea');
    async function processFiles(files) {
      for (const file of files) {
        const dataKey = 'att_' + genId();
        const reader = new FileReader();
        await new Promise(resolve => {
          reader.onload = async () => {
            await saveAttachment(dataKey, reader.result);
            data.attachments.push({ name: file.name, size: file.size, dataKey, mime: file.type || '' });
            updateAttachVisibility();
            renderAttachments();
            resolve();
          };
          reader.readAsArrayBuffer(file);
        });
      }
      renderAttachments();
    }
    function renderAttachments() {
      attachArea.innerHTML = '';
      const images = data.attachments.filter(a => isImageAtt(a));
      const files = data.attachments.filter(a => !isImageAtt(a));

      if (images.length) {
        const grid = document.createElement('div'); grid.className = 'td-img-grid';
        images.forEach((att, i) => {
          const cell = document.createElement('div'); cell.className = 'td-img-cell';
          loadImageUrl(att.dataKey).then(url => { if (url) cell.style.backgroundImage = `url(${url})`; });
          const rm = document.createElement('button'); rm.className = 'td-img-remove'; rm.innerHTML = '&times;';
          rm.addEventListener('click', async e => {
            e.stopPropagation();
            await deleteAttachment(att.dataKey);
            data.attachments.splice(data.attachments.indexOf(att), 1);
            renderAttachments();
          });
          cell.appendChild(rm);
          cell.addEventListener('click', () => showImageLightbox(images, i));
          grid.appendChild(cell);
        });
        attachArea.appendChild(grid);
      }

      files.forEach((att) => {
        const row = document.createElement('div'); row.className = 'td-attach-row';
        row.innerHTML = `<span class="td-attach-name">${_esc(att.name)}</span><span class="td-attach-size">${formatFileSize(att.size)}</span><button class="td-attach-remove">&times;</button>`;
        row.querySelector('.td-attach-remove').addEventListener('click', async () => {
          await deleteAttachment(att.dataKey);
          data.attachments.splice(data.attachments.indexOf(att), 1);
          renderAttachments();
        });
        attachArea.appendChild(row);
      });

      const btnRow = document.createElement('div'); btnRow.className = 'td-attach-btns';

      const imgZone = document.createElement('div'); imgZone.className = 'td-attach-zone td-attach-img-zone';
      imgZone.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><rect x="2" y="2" width="16" height="16" rx="3"/><circle cx="7" cy="8" r="2"/><path d="M2 14l4-4 3 3 4-5 5 6"/></svg> <span>${zh?'添加图片':'Add Images'}</span>`;
      const imgInput = document.createElement('input'); imgInput.type = 'file'; imgInput.multiple = true; imgInput.accept = 'image/*'; imgInput.style.display = 'none';
      imgInput.addEventListener('change', () => processFiles(imgInput.files));
      imgZone.addEventListener('click', () => imgInput.click());
      imgZone.appendChild(imgInput);

      const fileZone = document.createElement('div'); fileZone.className = 'td-attach-zone td-attach-file-zone';
      fileZone.innerHTML = `<svg viewBox="0 0 20 20" width="16" height="16" fill="none" stroke="currentColor" stroke-width="1.5"><path d="M4 2h8l4 4v12a2 2 0 01-2 2H4a2 2 0 01-2-2V4a2 2 0 012-2z"/><path d="M12 2v4h4"/></svg> <span>${zh?'添加文件':'Add Files'}</span>`;
      const fileInput = document.createElement('input'); fileInput.type = 'file'; fileInput.multiple = true; fileInput.style.display = 'none';
      fileInput.addEventListener('change', () => processFiles(fileInput.files));
      fileZone.addEventListener('click', () => fileInput.click());
      fileZone.appendChild(fileInput);

      btnRow.appendChild(imgZone);
      btnRow.appendChild(fileZone);
      attachArea.appendChild(btnRow);

      attachArea.addEventListener('dragover', e => { e.preventDefault(); attachArea.classList.add('drag-over'); });
      attachArea.addEventListener('dragleave', () => attachArea.classList.remove('drag-over'));
      attachArea.addEventListener('drop', e => { e.preventDefault(); attachArea.classList.remove('drag-over'); processFiles(e.dataTransfer.files); });
    }
    renderAttachments();

    // Paste image support (Ctrl+V / Cmd+V)
    const pasteHandler = async (e) => {
      const items = (e.clipboardData || e.originalEvent.clipboardData)?.items;
      if (!items) return;
      const imageFiles = [];
      for (const item of items) {
        if (item.type && item.type.startsWith('image/')) {
          const file = item.getAsFile();
          if (file) {
            const ext = file.type.split('/')[1] || 'png';
            const renamed = new File([file], `pasted-${Date.now()}.${ext}`, { type: file.type });
            imageFiles.push(renamed);
          }
        }
      }
      if (imageFiles.length) {
        e.preventDefault();
        await processFiles(imageFiles);
      }
    };
    overlay.addEventListener('paste', pasteHandler);

    // Close
    function closeModal() {
      overlay.classList.remove('open');
      overlay.classList.add('closing');
      overlay.removeEventListener('paste', pasteHandler);
      revokeImageUrls();
      setTimeout(() => overlay.remove(), 400);
    }
    // 供全局 ESC 调用：跳过草稿提示，直接关闭
    overlay._forceClose = closeModal;
    function tryClose() {
      if (isEdit) { closeModal(); return; }
      // 已有草稿提示层时，ESC/关闭视为"不保存"直接退出，避免层层叠加
      const existing = overlay.querySelector('.td-draft-prompt');
      if (existing) { closeModal(); return; }
      const title = overlay.querySelector('#tdTitle')?.value?.trim() || '';
      const desc = overlay.querySelector('#tdDesc')?.value?.trim() || '';
      const hasContent = title || desc || data.tags.length || data.subtasks.length;
      if (!hasContent) { closeModal(); return; }
      const prompt = document.createElement('div');
      prompt.className = 'td-draft-prompt';
      prompt.innerHTML = `
        <div class="td-draft-prompt-card">
          <div class="td-draft-prompt-text">内容未保存，是否保存至草稿箱？</div>
          <div class="td-draft-prompt-actions">
            <button class="td-draft-btn td-draft-save">保存草稿</button>
            <button class="td-draft-btn td-draft-discard">不保存</button>
            <button class="td-draft-btn td-draft-continue">继续编辑</button>
          </div>
        </div>
      `;
      overlay.querySelector('.td-modal-panel').appendChild(prompt);
      prompt.querySelector('.td-draft-save').onclick = async () => {
        const draft = {
          id: 'draft_' + Date.now() + '_' + Math.random().toString(36).slice(2,6),
          title, desc,
          type: data.type, priority: data.priority, color: data.color,
          dueDate: data.dueDate, remindAt: data.remindAt, repeat: data.repeat,
          parentId: data.parentId, tags: [...data.tags],
          subtasks: data.subtasks.map(s => ({...s})),
          savedAt: Date.now()
        };
        await _msg({ action: 'saveDraft', draft });
        closeModal();
        if (pageContainer) renderTodoPage(pageContainer);
      };
      prompt.querySelector('.td-draft-discard').onclick = () => closeModal();
      prompt.querySelector('.td-draft-continue').onclick = () => prompt.remove();
    }
    overlay.querySelector('.td-modal-close').addEventListener('click', tryClose);
    overlay.querySelector('.td-btn-cancel').addEventListener('click', tryClose);
    overlay.addEventListener('click', e => { if (e.target === overlay) tryClose(); });

    // Save
    overlay.querySelector('.td-btn-save').addEventListener('click', async () => {
      const title = overlay.querySelector('#tdTitle').value.trim();
      if (!title) { overlay.querySelector('#tdTitle').classList.add('td-error'); return; }

      const desc = overlay.querySelector('#tdDesc').value.trim();
      const dueDate = data.dueDate || null;
      const remindAt = data.remindAt || null;
      const parentId = parentSelect.value || null;
      data.subtasks = data.subtasks.filter(s => s.text.trim());

      const now = Date.now();
      if (isEdit) {
        Object.assign(todo, { title, desc, type: data.type, priority: data.priority, color: data.color,
          dueDate, remindAt, repeat: data.repeat || 'none', parentId,
          tags: data.tags, subtasks: data.subtasks, attachments: data.attachments, updatedAt: now });
      } else {
        const newTodo = makeTodo({ title, desc, type: data.type, priority: data.priority, color: data.color,
          dueDate, remindAt, repeat: data.repeat || 'none', parentId,
          tags: data.tags, subtasks: data.subtasks, attachments: data.attachments });
        todoState.todos.unshift(newTodo);
        if (remindAt) _msg({ action:'setTodoReminder', todoId: newTodo.id, remindAt });
      }

      if (isEdit && remindAt) { _sessionRemindedIds.delete(todo.id); _msg({ action:'setTodoReminder', todoId: todo.id, remindAt }); }
      else if (isEdit && !remindAt && todo.remindAt) _msg({ action:'clearTodoReminder', todoId: todo.id });

      await saveTodos();
      closeModal();
      if (pageContainer) renderTodoPage(pageContainer);
      const homeWrap = document.getElementById('homeTodoWrap');
      if (homeWrap) renderHomeWidget(homeWrap);
    });

    // Focus title
    setTimeout(() => overlay.querySelector('#tdTitle').focus(), 100);
  }

  /* ---- Import/Export ---- */
  function exportData() {
    const exportObj = { version: '2.3', todos: todoState.todos, customTypes: customTypes, exportedAt: Date.now() };
    const blob = new Blob([JSON.stringify(exportObj, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `tabflow-todos-${new Date().toISOString().slice(0,10)}.json`;
    a.click(); URL.revokeObjectURL(url);
  }

  function importData() {
    const input = document.createElement('input');
    input.type = 'file'; input.accept = '.json';
    input.addEventListener('change', async () => {
      const file = input.files[0]; if (!file) return;
      const text = await file.text();
      try {
        const obj = JSON.parse(text);
        const todos = obj.todos || obj;
        if (!Array.isArray(todos)) throw new Error('Invalid format');
        todos.forEach(t => {
          if (!t.id) t.id = genId();
          if (!t.title && t.text) t.title = t.text;
          if (t.status === undefined) t.status = t.done ? 'completed' : 'pending';
          if (t.createdAt === undefined) t.createdAt = Date.now();
          if (t.updatedAt === undefined) t.updatedAt = t.createdAt;
        });
        todoState.todos = todos;
        if (obj.customTypes && Array.isArray(obj.customTypes)) {
          obj.customTypes.forEach(t => addCustomType(t));
        }
        await saveTodos();
        if (_state.view === 'todo') {
          const container = document.getElementById('content');
          if (container) {
            container.innerHTML = '';
            const c = document.createElement('div'); c.className = 'td-page-container'; container.appendChild(c);
            renderTodoPage(c);
          }
        }
      } catch(e) {
        alert(_state.settings.lang === 'zh' ? '导入失败: 无效的JSON格式' : 'Import failed: Invalid JSON format');
      }
    });
    input.click();
  }

  /* ---- In-page reminder toast (fallback when system notifications are blocked by OS) ---- */
  let _inPageReminderTimer = null;
  let _reminderToastEl = null;
  const _sessionRemindedIds = new Set();

  function startInPageReminderLoop() {
    if (_inPageReminderTimer) clearInterval(_inPageReminderTimer);
    _inPageReminderTimer = setInterval(checkInPageReminders, 30000);
    setTimeout(checkInPageReminders, 2000);
  }

  // Surface todos whose remindAt has passed but were not yet shown in this page session.
  function checkInPageReminders() {
    if (!todoState.todos.length) return;
    const now = Date.now();
    const due = todoState.todos.filter(t => !t.done && t.remindAt && t.remindAt <= now && !_sessionRemindedIds.has(t.id));
    if (!due.length) return;
    due.forEach(t => _sessionRemindedIds.add(t.id));
    showReminderToast(due);
  }

  function refreshOpenViews() {
    if (_state.view === 'todo') {
      const c = document.querySelector('.td-page-container');
      if (c) renderTodoPage(c);
    }
    const homeWrap = document.getElementById('homeTodoWrap');
    if (homeWrap) renderHomeWidget(homeWrap);
  }

  function showReminderToast(items) {
    const zh = _state.settings.lang === 'zh';
    if (_reminderToastEl) { _reminderToastEl.remove(); _reminderToastEl = null; }
    const toast = document.createElement('div'); toast.className = 'td-reminder-toast';
    _reminderToastEl = toast;

    const head = document.createElement('div'); head.className = 'td-reminder-toast-head';
    const title = document.createElement('span'); title.className = 'td-reminder-toast-title';
    title.textContent = `⏰ ${zh ? '待办提醒' : 'Todo Reminder'} (${items.length})`;
    const closeBtn = document.createElement('button'); closeBtn.className = 'td-reminder-toast-close'; closeBtn.innerHTML = '&times;';
    closeBtn.addEventListener('click', () => { toast.remove(); if (_reminderToastEl === toast) _reminderToastEl = null; });
    head.appendChild(title); head.appendChild(closeBtn);
    toast.appendChild(head);

    const listEl = document.createElement('div'); listEl.className = 'td-reminder-toast-list';
    items.slice(0, 4).forEach(t => {
      const row = document.createElement('div'); row.className = 'td-reminder-toast-item';
      const info = document.createElement('div'); info.className = 'td-reminder-toast-info';
      const name = document.createElement('div'); name.className = 'td-reminder-toast-name'; name.textContent = t.title;
      name.title = zh ? '点击查看详情' : 'Click to view details';
      name.addEventListener('click', () => {
        if (_onNavigate) _onNavigate('todo');
        setTimeout(() => {
          const c = document.querySelector('.td-page-container');
          showTodoModal(t, c || null);
        }, 150);
      });
      info.appendChild(name);
      if (t.dueDate) {
        const dueEl = document.createElement('div'); dueEl.className = 'td-reminder-toast-due';
        dueEl.textContent = (zh ? '截止 ' : 'Due ') + formatTime(t.dueDate);
        info.appendChild(dueEl);
      }
      const actions = document.createElement('div'); actions.className = 'td-reminder-toast-actions';
      const doneBtn = document.createElement('button'); doneBtn.className = 'td-reminder-toast-btn td-reminder-toast-done';
      doneBtn.textContent = zh ? '完成' : 'Done';
      doneBtn.addEventListener('click', async () => {
        t.done = true; t.status = 'completed'; t.completedAt = Date.now(); t.updatedAt = Date.now();
        _msg({ action: 'clearTodoReminder', todoId: t.id });
        createNextRepeat(t);
        await saveTodos();
        row.remove();
        if (!listEl.querySelector('.td-reminder-toast-item')) { toast.remove(); if (_reminderToastEl === toast) _reminderToastEl = null; }
        refreshOpenViews();
      });
      const laterBtn = document.createElement('button'); laterBtn.className = 'td-reminder-toast-btn td-reminder-toast-later';
      laterBtn.textContent = zh ? '10分钟后' : '10 min';
      laterBtn.addEventListener('click', async () => {
        t.remindAt = Date.now() + 10 * 60000; t.updatedAt = Date.now();
        _msg({ action: 'setTodoReminder', todoId: t.id, remindAt: t.remindAt });
        _sessionRemindedIds.delete(t.id);
        await saveTodos();
        row.remove();
        if (!listEl.querySelector('.td-reminder-toast-item')) { toast.remove(); if (_reminderToastEl === toast) _reminderToastEl = null; }
      });
      actions.appendChild(doneBtn); actions.appendChild(laterBtn);
      row.appendChild(info); row.appendChild(actions);
      listEl.appendChild(row);
    });
    if (items.length > 4) {
      const more = document.createElement('div'); more.className = 'td-reminder-toast-more';
      more.textContent = zh ? `…共 ${items.length} 项待处理` : `…${items.length} items in total`;
      listEl.appendChild(more);
    }
    toast.appendChild(listEl);
    document.body.appendChild(toast);
  }

  /* ---- Auto Backup ---- */
  let _autoBackupTimer = null;
  function scheduleAutoBackup() {
    if (_autoBackupTimer) clearInterval(_autoBackupTimer);
    _autoBackupTimer = setInterval(() => {
      if (!todoState.todos.length) return;
      const exportObj = { version: '2.3', todos: todoState.todos, customTypes: customTypes, exportedAt: Date.now(), autoBackup: true };
      _msg({ action: 'saveAutoBackup', data: JSON.stringify(exportObj) });
    }, 5 * 60 * 1000);
  }

  /* ---- Public API ---- */
  // Export all IndexedDB attachments as base64 for backup
  async function exportAttachments() {
    if (!db) return {};
    return new Promise(resolve => {
      const result = {};
      const tx = db.transaction('attachments', 'readonly');
      const store = tx.objectStore('attachments');
      const req = store.openCursor();
      req.onsuccess = e => {
        const cursor = e.target.result;
        if (cursor) {
          const key = cursor.key;
          const value = cursor.value;
          // Convert ArrayBuffer/Blob to base64
          if (value instanceof ArrayBuffer) {
            const bytes = new Uint8Array(value);
            let binary = '';
            for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
            result[key] = { data: btoa(binary), type: 'base64' };
          } else if (value instanceof Blob) {
            const reader = new FileReader();
            reader.onload = () => {
              const bytes = new Uint8Array(reader.result);
              let binary = '';
              for (let i = 0; i < bytes.length; i++) binary += String.fromCharCode(bytes[i]);
              result[key] = { data: btoa(binary), type: 'base64' };
              cursor.continue();
            };
            reader.readAsArrayBuffer(value);
            return;
          } else {
            result[key] = { data: value, type: 'raw' };
          }
          cursor.continue();
        }
      };
      tx.oncomplete = () => resolve(result);
      tx.onerror = () => resolve(result);
    });
  }

  // Import IndexedDB attachments from base64 backup data
  async function importAttachments(attachData) {
    if (!db || !attachData || typeof attachData !== 'object') return;
    for (const [key, val] of Object.entries(attachData)) {
      try {
        if (val?.type === 'base64' && val.data) {
          const binary = atob(val.data);
          const bytes = new Uint8Array(binary.length);
          for (let i = 0; i < binary.length; i++) bytes[i] = binary.charCodeAt(i);
          await saveAttachment(key, bytes.buffer);
        }
      } catch(e) { console.error('[TabFlow] Failed to restore attachment:', key, e); }
    }
  }

  /* ---- Render: Week Report AI Settings (mounted inside the Settings modal) ---- */
  function renderWeekReportSettings() {
    const enabledCb = document.getElementById('weekReportAIEnabled');
    if (!enabledCb) return;
    const providerGroup = document.getElementById('weekReportAIProviderGroup');
    const baseUrlInput = document.getElementById('weekReportAIBaseUrl');
    const apiKeyInput = document.getElementById('weekReportAIApiKey');
    const modelInput = document.getElementById('weekReportAIModel');
    const templateInput = document.getElementById('weekReportTemplateInput');
    const skillList = document.getElementById('weekReportSkillList');
    const skillAddBtn = document.getElementById('weekReportSkillAddBtn');

    const ai = _state.settings.weekReportAI || (_state.settings.weekReportAI = { enabled:false, provider:'openai', baseUrl:'', apiKey:'', model:'' });
    enabledCb.checked = !!ai.enabled;
    providerGroup.querySelectorAll('.stg-btn').forEach(b => b.classList.toggle('active', b.dataset.val === (ai.provider || 'openai')));
    baseUrlInput.value = ai.baseUrl || '';
    apiKeyInput.value = ai.apiKey || '';
    modelInput.value = ai.model || '';
    templateInput.value = _state.settings.weekReportTemplate || '';

    enabledCb.onchange = () => { ai.enabled = enabledCb.checked; saveSettings(); };
    providerGroup.querySelectorAll('.stg-btn').forEach(b => {
      b.onclick = () => {
        ai.provider = b.dataset.val;
        providerGroup.querySelectorAll('.stg-btn').forEach(x => x.classList.toggle('active', x === b));
        saveSettings();
      };
    });
    baseUrlInput.onchange = () => { ai.baseUrl = baseUrlInput.value.trim(); saveSettings(); };
    apiKeyInput.onchange = () => { ai.apiKey = apiKeyInput.value.trim(); saveSettings(); };
    modelInput.onchange = () => { ai.model = modelInput.value.trim(); saveSettings(); };
    templateInput.onchange = () => { _state.settings.weekReportTemplate = templateInput.value; saveSettings(); };

    function renderSkillList() {
      const skills = _state.settings.weekReportSkills || [];
      const activeId = _state.settings.weekReportActiveSkillId;
      skillList.innerHTML = skills.length ? skills.map(sk => `
        <div class="settings-skill-item">
          <div class="settings-skill-item-head">
            <label class="settings-skill-radio"><input type="radio" name="weekReportActiveSkill" ${sk.id===activeId?'checked':''} data-id="${sk.id}"/> ${_esc(sk.name)}</label>
            <button class="settings-mini-btn settings-skill-del" data-id="${sk.id}">删除</button>
          </div>
          <input type="text" class="settings-text-input settings-skill-name" data-id="${sk.id}" value="${_esc(sk.name)}" placeholder="Skill 名称" />
          <textarea class="settings-textarea settings-skill-prompt" data-id="${sk.id}" placeholder="AI 指令 / system prompt">${_esc(sk.prompt)}</textarea>
        </div>
      `).join('') : `<div class="settings-skill-empty">还没有 Skill，点击上方"新增 Skill"</div>`;

      skillList.querySelectorAll('input[type=radio]').forEach(r => {
        r.onchange = () => { _state.settings.weekReportActiveSkillId = r.dataset.id; saveSettings(); };
      });
      skillList.querySelectorAll('.settings-skill-del').forEach(btn => {
        btn.onclick = () => {
          _state.settings.weekReportSkills = (_state.settings.weekReportSkills || []).filter(sk => sk.id !== btn.dataset.id);
          if (_state.settings.weekReportActiveSkillId === btn.dataset.id) {
            _state.settings.weekReportActiveSkillId = _state.settings.weekReportSkills[0]?.id;
          }
          saveSettings();
          renderSkillList();
        };
      });
      skillList.querySelectorAll('.settings-skill-name').forEach(inp => {
        inp.onchange = () => {
          const sk = (_state.settings.weekReportSkills || []).find(s => s.id === inp.dataset.id);
          if (sk) { sk.name = inp.value; saveSettings(); renderSkillList(); }
        };
      });
      skillList.querySelectorAll('.settings-skill-prompt').forEach(ta => {
        ta.onchange = () => {
          const sk = (_state.settings.weekReportSkills || []).find(s => s.id === ta.dataset.id);
          if (sk) { sk.prompt = ta.value; saveSettings(); }
        };
      });
    }
    renderSkillList();

    skillAddBtn.onclick = () => {
      const skills = _state.settings.weekReportSkills || (_state.settings.weekReportSkills = []);
      const id = 'skill-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
      skills.push({ id, name: '新 Skill', prompt: '' });
      if (!_state.settings.weekReportActiveSkillId) _state.settings.weekReportActiveSkillId = id;
      saveSettings();
      renderSkillList();
    };

    // AI connectivity test: fires a tiny chat request and surfaces the error verbatim on failure.
    const testBtn = document.getElementById('weekReportAITestBtn');
    const testResult = document.getElementById('weekReportAITestResult');
    if (testBtn && testResult) {
      testBtn.onclick = async () => {
        const cur = _state.settings.weekReportAI || {};
        testResult.style.display = 'block';
        testResult.className = 'settings-ai-test-result';
        if (!cur.baseUrl || !cur.apiKey || !cur.model) {
          testResult.classList.add('err');
          testResult.textContent = '✗ 请先填写 Base URL、API Key 和模型';
          return;
        }
        testBtn.disabled = true;
        testBtn.textContent = '测试中...';
        testResult.textContent = '正在连接 ' + cur.baseUrl + ' ...';
        const res = await aiGenerateText({ baseUrl: cur.baseUrl, apiKey: cur.apiKey, model: cur.model, systemPrompt: '你是连接测试助手，收到任何消息只回复"OK"。', userContent: 'ping' });
        testBtn.disabled = false;
        testBtn.textContent = '测试连接';
        testResult.className = 'settings-ai-test-result';
        if (res && res.success) {
          testResult.classList.add('ok');
          testResult.textContent = `✓ 连接成功，模型 ${cur.model} 响应正常${res.text ? `（回复：${String(res.text).trim().slice(0, 50)}）` : ''}`;
        } else {
          testResult.classList.add('err');
          let errMsg = res?.error || '未知错误（后台未返回响应，请重新加载扩展后重试）';
          if (/Failed to fetch/i.test(errMsg)) {
            errMsg += '（无法连接，请检查 Base URL 是否正确、网络是否可达，地址应以 /v1 结尾且不含 /chat/completions）';
          }
          testResult.textContent = '✗ 测试失败：' + errMsg;
        }
      };
    }
  }

  return {
    async init(msg, t, esc, state, onNavigate) {
      _msg = msg; _t = t; _esc = esc; _state = state; _onNavigate = onNavigate;
      await initDB();
      await migrateLegacy();
      await loadCustomTypes();
      scheduleAutoBackup();
      startInPageReminderLoop();
    },
    setUpdateBadge(fn) { _updateBadge = fn; },
    loadTodos,
    saveTodos,
    getPendingCount,
    renderTodoPage,
    renderHomeWidget,
    renderWeekReportSettings,
    showTodoModal,
    async markTodoDone(todoId, done) {
      const todo = todoState.todos.find(t => t.id === todoId);
      if (!todo) return;
      todo.done = done;
      todo.status = done ? 'completed' : 'pending';
      todo.completedAt = done ? Date.now() : null;
      todo.updatedAt = Date.now();
      if (done) createNextRepeat(todo);
      await saveTodos();
      if (_updateBadge) _updateBadge();
    },
    exportData,
    importData,
    exportAttachments,
    importAttachments,
    get todos() { return todoState.todos; }
  };
})();
