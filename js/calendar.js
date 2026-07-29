window.TabFlowCalendar = (function() {
  'use strict';
  let _msg, _t, _esc, _state, _onNavigate;
  let _activeDayPopup = null;

  const calState = {
    view: 'month',
    currentDate: new Date(),
    selectedDate: null,
    subscriptions: [],
    icalEvents: {},
    icalOverrides: {},
    localEvents: [],
    localEventsExpanded: [],
    animDir: 'none'
  };

  const COLORS = ['#6366f1','#38bdf8','#f43f5e','#10b981','#f59e0b','#ec4899','#8b5cf6','#06b6d4','#a78bfa','#7dd3fc','#fb7185','#6ee7b7','#fcd34d','#f9a8d4','#c4b5fd','#67e8f9'];
  const PRIORITY_COLORS = { high:'#ef4444', mid:'#f59e0b', low:'var(--accent)' };

  function ct() { return _t(); }
  function zh() { return (_state.settings.lang || 'zh') === 'zh'; }

  function fmt2(n) { return String(n).padStart(2, '0'); }
  function dateKey(d) {
    return d.getFullYear() + '-' + fmt2(d.getMonth() + 1) + '-' + fmt2(d.getDate());
  }
  function sameDay(a, b) { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }
  function isToday(d) { return sameDay(d, new Date()); }
  function isWeekend(d) { const w = d.getDay(); return w === 0 || w === 6; }

  function getDaysInMonthGrid(year, month, startDay) {
    const first = new Date(year, month, 1);
    const lastDate = new Date(year, month + 1, 0).getDate();
    let dayOfWeek = first.getDay() - startDay;
    if (dayOfWeek < 0) dayOfWeek += 7;
    const days = [];
    const prevMonth = new Date(year, month, 0);
    const prevDays = prevMonth.getDate();
    for (let i = dayOfWeek - 1; i >= 0; i--) {
      days.push({ date: new Date(year, month - 1, prevDays - i), other: true });
    }
    for (let i = 1; i <= lastDate; i++) {
      days.push({ date: new Date(year, month, i), other: false });
    }
    const remaining = 42 - days.length;
    for (let i = 1; i <= remaining; i++) {
      days.push({ date: new Date(year, month + 1, i), other: true });
    }
    return days;
  }

  function getWeekDays(date, startDay) {
    const d = new Date(date);
    let diff = d.getDay() - startDay;
    if (diff < 0) diff += 7;
    d.setDate(d.getDate() - diff);
    d.setHours(0, 0, 0, 0);
    const days = [];
    for (let i = 0; i < 7; i++) {
      days.push(new Date(d));
      d.setDate(d.getDate() + 1);
    }
    return days;
  }

  function getMonthName(m) {
    const zhNames = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    const enNames = ['January','February','March','April','May','June','July','August','September','October','November','December'];
    return zh() ? zhNames[m] : enNames[m];
  }

  function getShortMonthName(m) {
    const zhNames = ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月'];
    const enNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
    return zh() ? zhNames[m] : enNames[m];
  }

  function getDayNames(short) {
    if (zh()) return short ? ['日','一','二','三','四','五','六'] : ['周日','周一','周二','周三','周四','周五','周六'];
    return short ? ['S','M','T','W','T','F','S'] : ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  }

  function getTodosForDate(dateStr) {
    if (!window.TabFlowTodo || !window.TabFlowTodo.todos) return [];
    return window.TabFlowTodo.todos.filter(todo => {
      if (todo.dueDate && dateKey(new Date(todo.dueDate)) === dateStr) return true;
      if (todo.done && todo.completedAt && dateKey(new Date(todo.completedAt)) === dateStr) return true;
      if (!todo.dueDate && todo.createdAt && dateKey(new Date(todo.createdAt)) === dateStr) return true;
      return false;
    });
  }

  function getTodosForRange(start, end) {
    if (!window.TabFlowTodo || !window.TabFlowTodo.todos) return [];
    const s = start.getTime(), e = end.getTime();
    return window.TabFlowTodo.todos.filter(todo => {
      if (todo.dueDate && todo.dueDate >= s && todo.dueDate < e) return true;
      if (todo.done && todo.completedAt && todo.completedAt >= s && todo.completedAt < e) return true;
      if (!todo.dueDate && todo.createdAt && todo.createdAt >= s && todo.createdAt < e) return true;
      return false;
    });
  }

  function getIcalEventsForDate(dateStr) {
    const dayStart = new Date(dateStr + 'T00:00:00').getTime();
    const dayEnd = dayStart + 86400000;
    const events = [];
    for (const subId in calState.icalEvents) {
      const sub = calState.subscriptions.find(s => s.id === subId);
      if (!sub || !sub.enabled) continue;
      const list = calState.icalEvents[subId] || [];
      list.forEach(ev => {
        const evEnd = ev.end || (ev.start + 1);
        if (ev.start < dayEnd && evEnd > dayStart) {
          const override = getIcalOverride(subId, ev.uid, ev.start);
          if (override && override.hidden) return;
          const subOpacity = sub.opacity != null ? sub.opacity : 70;
          const merged = override ? { ...ev, ...override, color: sub.color, opacity: subOpacity, subName: sub.name, subId } : { ...ev, color: sub.color, opacity: subOpacity, subName: sub.name, subId };
          events.push(merged);
        }
      });
    }
    return events;
  }

  function getIcalEventsForRange(start, end) {
    const events = [];
    const s = start.getTime(), e = end.getTime();
    for (const subId in calState.icalEvents) {
      const sub = calState.subscriptions.find(ss => ss.id === subId);
      if (!sub || !sub.enabled) continue;
      (calState.icalEvents[subId] || []).forEach(ev => {
        const evEnd = ev.end || (ev.start + 1);
        if (ev.start < e && evEnd > s) events.push({ ...ev, color: sub.color, opacity: sub.opacity != null ? sub.opacity : 70, subName: sub.name, subId });
      });
    }
    return events;
  }

  function getLocalEventsForDate(dateStr) {
    const dayStart = new Date(dateStr + 'T00:00:00').getTime();
    const dayEnd = dayStart + 86400000;
    return calState.localEventsExpanded.filter(ev => {
      const evEnd = ev.end || (ev.start + 1);
      return ev.start < dayEnd && evEnd > dayStart;
    });
  }

  function getLocalEventsForRange(start, end) {
    const s = start.getTime(), e = end.getTime();
    return calState.localEventsExpanded.filter(ev => {
      const evEnd = ev.end || (ev.start + 1);
      return ev.start < e && evEnd > s;
    });
  }

  // ---- iCal Parser ----
  function parseICS(text) {
    if (!text) return [];
    text = text.replace(/\r\n[ \t]/g, '').replace(/\r/g, '\n');
    const blocks = text.split('BEGIN:VEVENT');
    const events = [];
    for (let i = 1; i < blocks.length; i++) {
      const block = blocks[i].split('END:VEVENT')[0];
      const ev = {};
      const lines = block.split('\n');
      for (const line of lines) {
        const colonIdx = line.indexOf(':');
        if (colonIdx < 1) continue;
        const key = line.substring(0, colonIdx).split(';')[0].toUpperCase();
        const val = line.substring(colonIdx + 1).trim();
        switch (key) {
          case 'SUMMARY': ev.title = val; break;
          case 'DESCRIPTION': ev.description = val.replace(/\\n/g, '\n').replace(/\\,/g, ','); break;
          case 'LOCATION': ev.location = val; break;
          case 'UID': ev.uid = val; break;
          case 'DTSTART': ev.start = parseICSDate(val); ev.allDay = val.length === 8; break;
          case 'DTEND': ev.end = parseICSDate(val); break;
          case 'RRULE': ev.rrule = val; break;
        }
      }
      if (ev.title && ev.start) {
        if (!ev.end) ev.end = ev.start + 3600000;
        if (!ev.uid) ev.uid = 'gen_' + i + '_' + ev.start;
        events.push(ev);
      }
    }
    return events;
  }

  function parseICSDate(val) {
    val = val.replace(/[^0-9TZ]/g, '');
    if (val.length === 8) {
      return new Date(+val.slice(0,4), +val.slice(4,6)-1, +val.slice(6,8)).getTime();
    }
    if (val.endsWith('Z')) {
      return new Date(Date.UTC(+val.slice(0,4), +val.slice(4,6)-1, +val.slice(6,8),
        +val.slice(9,11), +val.slice(11,13), +val.slice(13,15)||0)).getTime();
    }
    return new Date(+val.slice(0,4), +val.slice(4,6)-1, +val.slice(6,8),
      +val.slice(9,11), +val.slice(11,13), +val.slice(13,15)||0).getTime();
  }

  function expandRecurrence(events, rangeStart, rangeEnd) {
    const expanded = [];
    const rs = rangeStart.getTime(), re = rangeEnd.getTime();
    events.forEach(ev => {
      if (!ev.rrule) {
        if (ev.start >= rs && ev.start < re) expanded.push(ev);
        return;
      }
      const parts = {};
      ev.rrule.split(';').forEach(p => { const [k,v] = p.split('='); parts[k] = v; });
      const freq = parts.FREQ;
      const count = parts.COUNT ? +parts.COUNT : 365;
      const until = parts.UNTIL ? parseICSDate(parts.UNTIL) : re;
      const dur = (ev.end || ev.start + 3600000) - ev.start;
      const d = new Date(ev.start);
      for (let n = 0; n < count; n++) {
        const t = d.getTime();
        if (t > Math.min(until, re)) break;
        if (t >= rs) {
          expanded.push({ ...ev, start: t, end: t + dur, rrule: undefined });
        }
        switch (freq) {
          case 'DAILY': d.setDate(d.getDate() + 1); break;
          case 'WEEKLY': d.setDate(d.getDate() + 7); break;
          case 'MONTHLY': d.setMonth(d.getMonth() + 1); break;
          case 'YEARLY': d.setFullYear(d.getFullYear() + 1); break;
          default: n = count;
        }
      }
    });
    return expanded;
  }

  // ---- Local Event Recurrence ----
  function expandLocalRecurrence(ev, rangeStart, rangeEnd) {
    const expanded = [];
    const rs = rangeStart.getTime(), re = rangeEnd.getTime();
    const repeat = ev.repeat || { type: 'none' };
    const dur = (ev.end || ev.start + 3600000) - ev.start;
    if (!repeat.type || repeat.type === 'none') {
      if (ev.start >= rs && ev.start < re) expanded.push({ ...ev, localId: ev.id });
      return expanded;
    }
    let unit, interval;
    switch (repeat.type) {
      case 'daily': unit = 'day'; interval = 1; break;
      case 'weekly': unit = 'week'; interval = 1; break;
      case 'monthly': unit = 'month'; interval = 1; break;
      case 'yearly': unit = 'year'; interval = 1; break;
      case 'custom': unit = repeat.unit || 'day'; interval = repeat.interval || 1; break;
      default: unit = 'day'; interval = 1;
    }
    const cap = Math.min(repeat.until || re, re);
    const d = new Date(ev.start);
    const MAX_OCCURRENCES = 500;
    for (let n = 0; n < MAX_OCCURRENCES; n++) {
      const t = d.getTime();
      if (t > cap) break;
      if (t >= rs) expanded.push({ ...ev, start: t, end: t + dur, localId: ev.id });
      switch (unit) {
        case 'day': d.setDate(d.getDate() + interval); break;
        case 'week': d.setDate(d.getDate() + interval * 7); break;
        case 'month': d.setMonth(d.getMonth() + interval); break;
        case 'year': d.setFullYear(d.getFullYear() + interval); break;
        default: n = MAX_OCCURRENCES;
      }
    }
    return expanded;
  }

  function rebuildLocalEventsExpanded() {
    const now = new Date();
    const rangeStart = new Date(now.getFullYear() - 1, 0, 1);
    const rangeEnd = new Date(now.getFullYear() + 2, 11, 31);
    const expanded = [];
    calState.localEvents.forEach(ev => {
      expanded.push(...expandLocalRecurrence(ev, rangeStart, rangeEnd));
    });
    calState.localEventsExpanded = expanded;
  }

  function getNextOccurrence(ev) {
    const now = Date.now();
    const rangeStart = new Date();
    const rangeEnd = new Date(rangeStart.getFullYear() + 2, 11, 31);
    const occurrences = expandLocalRecurrence(ev, rangeStart, rangeEnd).sort((a, b) => a.start - b.start);
    return occurrences.find(o => o.start > now) || null;
  }

  // ---- Storage ----
  async function loadSubscriptions() {
    try {
      const res = await _msg({ action: 'getCalSubscriptions' });
      calState.subscriptions = res?.data || [];
      const cache = await _msg({ action: 'getCalEventsCache' });
      if (cache?.data) calState.icalEvents = cache.data;
    } catch(e) {}
  }

  async function loadLocalEvents() {
    try {
      const res = await _msg({ action: 'getCalLocalEvents' });
      calState.localEvents = res?.data || [];
      rebuildLocalEventsExpanded();
    } catch(e) {}
  }

  async function loadIcalOverrides() {
    try {
      const res = await _msg({ action: 'getCalIcalOverrides' });
      calState.icalOverrides = res?.data || {};
    } catch(e) {}
  }

  function overrideKey(subId, uid, startTs) { return `${subId}:${uid}:${startTs}`; }
  function getIcalOverride(subId, uid, startTs) { return calState.icalOverrides[overrideKey(subId, uid, startTs)] || null; }
  function setIcalOverride(subId, uid, startTs, data) { calState.icalOverrides[overrideKey(subId, uid, startTs)] = data; }
  function removeIcalOverride(subId, uid, startTs) { delete calState.icalOverrides[overrideKey(subId, uid, startTs)]; }

  async function saveSubscriptions() {
    await _msg({ action: 'saveCalSubscriptions', data: calState.subscriptions });
  }

  async function saveEventsCache() {
    await _msg({ action: 'saveCalEventsCache', data: calState.icalEvents });
  }

  async function saveLocalEvents() {
    await _msg({ action: 'saveCalLocalEvents', data: calState.localEvents });
  }

  /* 日程变更后触发云端自动同步（已登录且自动模式时生效） */
  function notifyCloudChanged() {
    if (window.TabFlowAccount && window.TabFlowAccount.scheduleAutoSync) window.TabFlowAccount.scheduleAutoSync();
  }

  /* 记录日程删除墓碑，供同步时通知服务端删除 */
  async function recordCalTombstone(id) {
    if (window.TabFlowAccount && window.TabFlowAccount.recordCalTombstones) {
      await window.TabFlowAccount.recordCalTombstones([id]);
    }
  }

  async function saveIcalOverrides() {
    await _msg({ action: 'saveCalIcalOverrides', data: calState.icalOverrides });
  }

  async function syncLocalEventReminder(ev) {
    if (ev.remindBefore != null) {
      const next = getNextOccurrence(ev) || (ev.start > Date.now() ? { start: ev.start } : null);
      if (next) {
        ev.nextRemindAt = next.start - ev.remindBefore * 60000;
        await _msg({ action: 'setCalEventReminder', eventId: ev.id, remindAt: ev.nextRemindAt });
        return;
      }
    }
    ev.nextRemindAt = null;
    await _msg({ action: 'clearCalEventReminder', eventId: ev.id });
  }

  async function fetchAndParseSubscription(sub) {
    try {
      const res = await _msg({ action: 'fetchIcal', url: sub.url });
      if (!res?.success) { sub._lastError = res?.error || 'fetch failed'; return false; }
      const raw = parseICS(res.data);
      if (!raw.length) { sub._lastError = zh()?'未找到任何事件':'No events found in file'; return false; }
      const now = new Date();
      const rangeStart = new Date(now.getFullYear() - 1, 0, 1);
      const rangeEnd = new Date(now.getFullYear() + 1, 11, 31);
      calState.icalEvents[sub.id] = expandRecurrence(raw, rangeStart, rangeEnd);
      sub.lastFetched = Date.now();
      return true;
    } catch(e) { return false; }
  }

  async function refreshSubscriptions() {
    for (const sub of calState.subscriptions) {
      if (sub.enabled) await fetchAndParseSubscription(sub);
    }
    await saveSubscriptions();
    await saveEventsCache();
  }

  async function autoRefreshIfNeeded() {
    const hour = 3600000;
    let changed = false;
    for (const sub of calState.subscriptions) {
      if (sub.enabled && (!sub.lastFetched || Date.now() - sub.lastFetched > hour)) {
        await fetchAndParseSubscription(sub);
        changed = true;
      }
    }
    if (changed) { await saveSubscriptions(); await saveEventsCache(); }
  }

  // ---- View Transition Helper ----
  function switchView(container, newView, buildFn, direction) {
    const viewContainer = container.querySelector('.cal-view-container');
    if (!viewContainer) { buildFn(container); return; }
    const old = viewContainer.querySelector('.cal-view-content');
    if (old) {
      old.classList.add('cal-view-outgoing');
      old.style.animation = direction === 'zoom-in' ? 'calZoomOutRev .3s cubic-bezier(.22,1,.36,1) forwards'
        : direction === 'zoom-out' ? 'calZoomInRev .3s cubic-bezier(.22,1,.36,1) forwards'
        : direction === 'left' ? 'calSlideOutLeft .3s cubic-bezier(.22,1,.36,1) forwards'
        : 'calSlideOutRight .3s cubic-bezier(.22,1,.36,1) forwards';
      setTimeout(() => old.remove(), 300);
    }
    const fresh = document.createElement('div');
    fresh.className = 'cal-view-content';
    fresh.style.animation = direction === 'zoom-in' ? 'calZoomIn .35s cubic-bezier(.22,1,.36,1) forwards'
      : direction === 'zoom-out' ? 'calZoomOut .35s cubic-bezier(.22,1,.36,1) forwards'
      : direction === 'left' ? 'calSlideLeft .35s cubic-bezier(.22,1,.36,1) forwards'
      : 'calSlideRight .35s cubic-bezier(.22,1,.36,1) forwards';
    viewContainer.appendChild(fresh);
    buildFn(fresh);
    calState.view = newView;
    updateViewSwitcher(container);
  }

  function updateViewSwitcher(container) {
    container.querySelectorAll('.cal-vs-btn').forEach(b => {
      b.classList.toggle('active', b.dataset.view === calState.view);
    });
  }

  // ---- Render Calendar Page ----
  function renderCalendarPage(container) {
    if (_activeDayPopup) renderDayDetail(_activeDayPopup.panel, _activeDayPopup.dk, null);
    if (!container) return;
    container.className = 'cal-page';
    container.innerHTML = '';

    const header = document.createElement('div');
    header.className = 'cal-header';
    container.appendChild(header);

    const viewContainer = document.createElement('div');
    viewContainer.className = 'cal-view-container';
    container.appendChild(viewContainer);

    const detail = document.createElement('div');
    detail.className = 'cal-detail-panel';
    detail.id = 'calDetailPanel';
    container.appendChild(detail);

    const subPanel = document.createElement('div');
    subPanel.className = 'cal-sub-panel';
    subPanel.id = 'calSubPanel';
    container.appendChild(subPanel);

    buildHeader(container, header);
    const content = document.createElement('div');
    content.className = 'cal-view-content';
    viewContainer.appendChild(content);

    switch (calState.view) {
      case 'month': buildMonthView(content, container); break;
      case 'week': buildWeekView(content, container); break;
      case 'day': buildDayView(content, container); break;
      case 'year': buildYearView(content, container); break;
    }

    renderSubscriptionPanel(subPanel);
  }

  function buildHeader(page, header) {
    const cur = calState.currentDate;
    let titleText;
    switch (calState.view) {
      case 'month': titleText = zh() ? `${cur.getFullYear()}年${getMonthName(cur.getMonth())}` : `${getMonthName(cur.getMonth())} ${cur.getFullYear()}`; break;
      case 'week': {
        const days = getWeekDays(cur, 0);
        const s = days[0], e = days[6];
        titleText = zh() ? `${s.getMonth()+1}月${s.getDate()}日 - ${e.getMonth()+1}月${e.getDate()}日` : `${getShortMonthName(s.getMonth())} ${s.getDate()} - ${getShortMonthName(e.getMonth())} ${e.getDate()}`;
        break;
      }
      case 'day': titleText = zh() ? `${cur.getFullYear()}年${cur.getMonth()+1}月${cur.getDate()}日` : `${getMonthName(cur.getMonth())} ${cur.getDate()}, ${cur.getFullYear()}`; break;
      case 'year': titleText = `${cur.getFullYear()}`; break;
    }

    header.innerHTML = `
      <div class="cal-header-left">
        <button class="cal-nav-btn cal-prev">‹</button>
        <h2 class="cal-title">${_esc(titleText)}</h2>
        <button class="cal-nav-btn cal-next">›</button>
        <button class="cal-today-btn">${zh() ? '今天' : 'Today'}</button>
      </div>
      <div class="cal-header-right">
        <div class="cal-view-switcher">
          <button class="cal-vs-btn ${calState.view==='year'?'active':''}" data-view="year">${zh()?'年':'Year'}</button>
          <button class="cal-vs-btn ${calState.view==='month'?'active':''}" data-view="month">${zh()?'月':'Month'}</button>
          <button class="cal-vs-btn ${calState.view==='week'?'active':''}" data-view="week">${zh()?'周':'Week'}</button>
          <button class="cal-vs-btn ${calState.view==='day'?'active':''}" data-view="day">${zh()?'日':'Day'}</button>
        </div>
      </div>`;

    header.querySelector('.cal-prev').addEventListener('click', () => navigate(page, -1));
    header.querySelector('.cal-next').addEventListener('click', () => navigate(page, 1));
    header.querySelector('.cal-today-btn').addEventListener('click', () => {
      calState.currentDate = new Date();
      calState.selectedDate = dateKey(new Date());
      renderCalendarPage(page);
    });
    header.querySelectorAll('.cal-vs-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const target = btn.dataset.view;
        if (target === calState.view) return;
        const order = ['year','month','week','day'];
        const dir = order.indexOf(target) > order.indexOf(calState.view) ? 'zoom-in' : 'zoom-out';
        calState.view = target;
        renderCalendarPage(page);
      });
    });
  }

  function navigate(page, delta) {
    const d = calState.currentDate;
    switch (calState.view) {
      case 'month': d.setMonth(d.getMonth() + delta); break;
      case 'week': d.setDate(d.getDate() + delta * 7); break;
      case 'day': d.setDate(d.getDate() + delta); break;
      case 'year': d.setFullYear(d.getFullYear() + delta); break;
    }
    calState.currentDate = new Date(d);
    renderCalendarPage(page);
  }

  // ---- Month View ----
  function evColorWithOpacity(ev) {
    const opacity = ev.opacity != null ? ev.opacity : 100;
    if (opacity >= 100) return ev.color;
    if (opacity <= 0) return 'transparent';
    const hex = Math.round(opacity * 2.55).toString(16).padStart(2, '0');
    return ev.color + hex;
  }

  function isMultiDayAllDay(ev) {
    if (!ev.allDay) return false;
    const evEnd = ev.end || (ev.start + 1);
    return dateKey(new Date(ev.start)) !== dateKey(new Date(evEnd - 1));
  }

  function buildMonthView(content, page) {
    const year = calState.currentDate.getFullYear();
    const month = calState.currentDate.getMonth();
    const days = getDaysInMonthGrid(year, month, 0);
    const dayNames = getDayNames(true);

    // ---- Collect multi-day all-day events (icals + locals) spanning this grid ----
    const gridStart = days[0].date;
    const gridLast = days[days.length - 1].date;
    const gridStartTs = new Date(gridStart.getFullYear(), gridStart.getMonth(), gridStart.getDate()).getTime();
    const gridEndTs = new Date(gridLast.getFullYear(), gridLast.getMonth(), gridLast.getDate() + 1).getTime();

    const excludedIcalUids = new Set();
    const excludedLocalIds = new Set();
    const multiDayBars = [];
    const seenIcal = new Set();
    getIcalEventsForRange(new Date(gridStartTs), new Date(gridEndTs)).forEach(ev => {
      if (!isMultiDayAllDay(ev) || seenIcal.has(ev.uid)) return;
      seenIcal.add(ev.uid);
      excludedIcalUids.add(ev.uid);
      multiDayBars.push({ title: ev.title, color: ev.color, opacity: ev.opacity, start: ev.start, end: ev.end });
    });
    const seenLocal = new Set();
    getLocalEventsForRange(new Date(gridStartTs), new Date(gridEndTs)).forEach(ev => {
      const key = ev.localId || ev.id;
      if (!isMultiDayAllDay(ev) || seenLocal.has(key)) return;
      seenLocal.add(key);
      excludedLocalIds.add(key);
      multiDayBars.push({ title: ev.title, color: ev.color, opacity: ev.opacity, start: ev.start, end: ev.end, localId: key });
    });

    // ---- Place bars into week rows + lanes (greedy interval packing) ----
    function dayIndexFor(ts) {
      const dk = dateKey(new Date(ts));
      return days.findIndex(d => dateKey(d.date) === dk);
    }
    const rowLanes = {};
    const rowMaxLanes = {};
    const barPlacements = [];
    multiDayBars.forEach(bar => {
      let startIdx = dayIndexFor(bar.start);
      const endInclusiveTs = (bar.end || bar.start + 1) - 1;
      let endIdx = dayIndexFor(endInclusiveTs);
      if (startIdx === -1) startIdx = 0;
      if (endIdx === -1) endIdx = days.length - 1;
      if (startIdx > endIdx) return;
      let curIdx = startIdx;
      while (curIdx <= endIdx) {
        const rowIdx = Math.floor(curIdx / 7);
        const rowStart = rowIdx * 7;
        const segEndIdx = Math.min(endIdx, rowStart + 6);
        const colStart = curIdx - rowStart;
        const colEnd = segEndIdx - rowStart;
        rowLanes[rowIdx] = rowLanes[rowIdx] || [];
        let lane = 0;
        while (rowLanes[rowIdx].some(p => p.lane === lane && !(colEnd < p.colStart || colStart > p.colEnd))) lane++;
        rowLanes[rowIdx].push({ colStart, colEnd, lane });
        rowMaxLanes[rowIdx] = Math.max(rowMaxLanes[rowIdx] || 0, lane + 1);
        barPlacements.push({ bar, rowIdx, colStart, colEnd, lane });
        curIdx = segEndIdx + 1;
      }
    });

    let html = '<div class="cal-weekday-row">';
    dayNames.forEach((name, i) => {
      html += `<div class="cal-weekday ${i===0||i===6?'cal-weekend':''}">${name}</div>`;
    });
    html += '</div><div class="cal-month-grid">';

    days.forEach((item, idx) => {
      const dk = dateKey(item.date);
      const todos = getTodosForDate(dk);
      const icals = getIcalEventsForDate(dk).filter(e => !excludedIcalUids.has(e.uid));
      const locals = getLocalEventsForDate(dk).filter(e => !excludedLocalIds.has(e.localId || e.id));
      const isTod = isToday(item.date);
      const isWe = isWeekend(item.date);
      const isSel = calState.selectedDate === dk;
      let cls = 'cal-day';
      if (item.other) cls += ' cal-day-other';
      if (isTod) cls += ' cal-day-today';
      if (isWe) cls += ' cal-day-weekend';
      if (isSel) cls += ' cal-day-selected';

      const rowIdx = Math.floor(idx / 7);
      const colIdx = idx % 7;
      const laneCount = rowMaxLanes[rowIdx] || 0;
      const eventsTopMargin = laneCount ? 4 + laneCount * 18 : 4;
      const gridPos = `grid-row:${rowIdx+1};grid-column:${colIdx+1};`;

      html += `<div class="${cls}" data-date="${dk}" style="animation-delay:${(idx%7)*0.02}s;${gridPos}">`;
      html += `<span class="cal-day-num">${item.date.getDate()}</span>`;

      if (icals.length || locals.length || todos.length) {
        html += `<div class="cal-day-events" style="margin-top:${eventsTopMargin}px">`;
        let used = 0;
        icals.slice(0, 3).forEach(ev => {
          html += `<div class="cal-event-chip cal-ical-chip" data-uid="${ev.uid||''}" data-sub-id="${ev.subId||''}" style="background:${evColorWithOpacity(ev)}">${_esc(ev.title)}</div>`;
          used++;
        });
        locals.slice(0, Math.max(0, 3 - used)).forEach(ev => {
          html += `<div class="cal-event-chip cal-local-chip" data-local-id="${ev.localId || ev.id}" style="background:${evColorWithOpacity(ev)}">${_esc(ev.title)}</div>`;
          used++;
        });
        todos.slice(0, Math.max(0, 3 - used)).forEach(todo => {
          const color = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
          html += `<div class="cal-event-chip cal-todo-chip" style="border-left:3px solid ${color};opacity:${todo.done?0.4:1}">${_esc(todo.title)}</div>`;
        });
        const total = icals.length + locals.length + todos.length;
        if (total > 3) html += `<div class="cal-event-more">+${total - 3}</div>`;
        html += '</div>';
      }

      if (todos.length || icals.length || locals.length) {
        html += '<div class="cal-day-dots">';
        const allItems = [...icals.map(e => e.color), ...locals.map(e => e.color), ...todos.map(t => PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low)];
        allItems.slice(0, 4).forEach(c => { html += `<span class="cal-dot" style="background:${c}"></span>`; });
        html += '</div>';
      }

      html += '</div>';
    });

    barPlacements.forEach(({ bar, rowIdx, colStart, colEnd, lane }) => {
      const localAttr = bar.localId ? ` data-local-id="${bar.localId}"` : '';
      html += `<div class="cal-month-event-bar${bar.localId ? ' cal-month-bar-local' : ''}"${localAttr}
        style="grid-row:${rowIdx+1};grid-column:${colStart+1}/${colEnd+2};margin-top:${34+lane*18}px;background:${evColorWithOpacity(bar)}"
        >${_esc(bar.title)}</div>`;
    });

    html += '</div>';
    content.innerHTML = html;

    content.querySelectorAll('.cal-day').forEach(cell => {
      cell.addEventListener('click', () => {
        const dk = cell.dataset.date;
        calState.selectedDate = dk;
        content.querySelectorAll('.cal-day').forEach(c => c.classList.remove('cal-day-selected'));
        cell.classList.add('cal-day-selected');
        renderDayDetail(page.querySelector('#calDetailPanel'), dk, page);
      });
      cell.addEventListener('dblclick', (e) => {
        const dk = cell.dataset.date;
        showDateMenu(e.clientX, e.clientY, dk, null, page);
      });
    });

    content.querySelectorAll('.cal-local-chip, .cal-month-bar-local').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const ev = calState.localEvents.find(le => le.id === chip.dataset.localId);
        if (ev) showEventModal(ev, page);
      });
      chip.addEventListener('dblclick', (e) => e.stopPropagation());
    });

    content.querySelectorAll('.cal-ical-chip').forEach(chip => {
      chip.addEventListener('click', (e) => {
        e.stopPropagation();
        const dk = chip.closest('.cal-day')?.dataset.date;
        if (!dk) return;
        const evs = getIcalEventsForDate(dk);
        const ev = evs.find(ie => ie.uid === chip.dataset.uid);
        if (ev) showIcalEditModal(ev, page);
      });
      chip.addEventListener('dblclick', (e) => e.stopPropagation());
    });

    if (calState.selectedDate) {
      renderDayDetail(page.querySelector('#calDetailPanel'), calState.selectedDate, page);
    }
  }

  // ---- Day Events Popup (used by home widget: click a day, see its agenda without navigating away) ----
  function showDayEventsPopup(dk, homeContainer) {
    document.querySelector('.cal-day-popup-overlay')?.remove();
    const d = new Date(dk + 'T00:00:00');
    const dayName = getDayNames(false)[d.getDay()];
    const overlay = document.createElement('div');
    overlay.className = 'cal-day-popup-overlay';
    overlay.innerHTML = `
      <div class="cal-day-popup">
        <button class="cal-day-popup-close">&times;</button>
        <div class="cal-detail-panel cal-day-popup-panel" id="calDayPopupPanel"></div>
      </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('open'));

    function close() {
      overlay.classList.remove('open');
      document.removeEventListener('keydown', onKey);
      setTimeout(() => overlay.remove(), 250);
      _activeDayPopup = null;
      if (homeContainer) renderHomeWidget(homeContainer);
    }
    function onKey(e) { if (e.key === 'Escape') close(); }
    overlay.addEventListener('click', e => { if (e.target === overlay) close(); });
    overlay.querySelector('.cal-day-popup-close').addEventListener('click', close);
    document.addEventListener('keydown', onKey);

    const panel = overlay.querySelector('#calDayPopupPanel');
    _activeDayPopup = { panel, dk };
    renderDayDetail(panel, dk, null);
  }

  // ---- Day Detail Panel (below month grid) ----
  function renderDayDetail(panel, dk, page) {
    if (!panel) return;
    const d = new Date(dk + 'T00:00:00');
    const dayName = getDayNames(false)[d.getDay()];
    const todos = getTodosForDate(dk);
    const icals = getIcalEventsForDate(dk);
    const locals = getLocalEventsForDate(dk);

    let html = `<div class="cal-detail-header">
      <h3 class="cal-detail-title">${zh() ? `${d.getMonth()+1}月${d.getDate()}日 ${dayName}` : `${dayName}, ${getShortMonthName(d.getMonth())} ${d.getDate()}`}</h3>
      <button class="cal-detail-add" title="${zh()?'新建':'Add'}">+</button>
    </div>`;

    if (!icals.length && !locals.length && !todos.length) {
      html += `<div class="cal-detail-empty">${zh()?'暂无事件':'No events'}</div>`;
    }

    icals.forEach(ev => {
      const timeStr = ev.allDay ? (zh()?'全天':'All day') : new Date(ev.start).toLocaleTimeString(zh()?'zh-CN':'en-US', {hour:'2-digit',minute:'2-digit'});
      html += `<div class="cal-detail-item cal-detail-ical" data-uid="${ev.uid||''}" data-sub-id="${ev.subId||''}" data-start="${ev.start}">
        <span class="cal-detail-dot" style="background:${evColorWithOpacity(ev)}"></span>
        <span class="cal-detail-time">${timeStr}</span>
        <span class="cal-detail-text cal-detail-ical-text">${_esc(ev.title)}</span>
        ${ev.location ? `<span class="cal-detail-loc">📍 ${_esc(ev.location)}</span>` : ''}
      </div>`;
    });

    locals.forEach(ev => {
      const timeStr = ev.allDay ? (zh()?'全天':'All day') : new Date(ev.start).toLocaleTimeString(zh()?'zh-CN':'en-US', {hour:'2-digit',minute:'2-digit'});
      html += `<div class="cal-detail-item cal-detail-local" data-local-id="${ev.localId || ev.id}">
        <span class="cal-detail-dot" style="background:${ev.color}"></span>
        <span class="cal-detail-time">${timeStr}</span>
        <span class="cal-detail-text cal-detail-local-text">${_esc(ev.title)}</span>
        <button class="cal-detail-local-delete" title="${zh()?'删除':'Delete'}">&times;</button>
      </div>`;
    });

    todos.forEach(todo => {
      const color = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
      const timeStr = new Date(todo.dueDate).toLocaleTimeString(zh()?'zh-CN':'en-US', {hour:'2-digit',minute:'2-digit'});
      html += `<div class="cal-detail-item cal-detail-todo ${todo.done?'cal-detail-done':''}" data-id="${todo.id}">
        <input type="checkbox" class="cal-todo-cb" ${todo.done?'checked':''} />
        <span class="cal-detail-dot" style="background:${color}"></span>
        <span class="cal-detail-time">${timeStr}</span>
        <span class="cal-detail-text">${_esc(todo.title)}</span>
      </div>`;
    });

    panel.innerHTML = html;
    panel.style.display = 'block';
    panel.style.animation = 'calDetailIn .3s cubic-bezier(.22,1,.36,1)';

    panel.querySelector('.cal-detail-add')?.addEventListener('click', (e) => {
      showDateMenu(e.clientX, e.clientY, dk, null, page);
    });

    panel.querySelectorAll('.cal-todo-cb').forEach(cb => {
      cb.addEventListener('change', async () => {
        const id = cb.closest('.cal-detail-item').dataset.id;
        if (window.TabFlowTodo && window.TabFlowTodo.markTodoDone) {
          await window.TabFlowTodo.markTodoDone(id, cb.checked);
          renderDayDetail(panel, dk, page);
          renderCalendarPage(page);
        }
      });
    });

    panel.querySelectorAll('.cal-detail-todo .cal-detail-text').forEach(txt => {
      txt.addEventListener('click', () => {
        const id = txt.closest('.cal-detail-item')?.dataset.id;
        if (id && window.TabFlowTodo) {
          const todo = window.TabFlowTodo.todos.find(t => t.id === id);
          if (todo && window.TabFlowTodo.showTodoModal) {
            window.TabFlowTodo.showTodoModal(todo, page);
          }
        }
      });
    });

    panel.querySelectorAll('.cal-detail-local-text').forEach(txt => {
      txt.addEventListener('click', () => {
        const id = txt.closest('.cal-detail-item')?.dataset.localId;
        const ev = calState.localEvents.find(le => le.id === id);
        if (ev) showEventModal(ev, page);
      });
    });

    panel.querySelectorAll('.cal-detail-ical-text').forEach(txt => {
      txt.addEventListener('click', () => {
        const item = txt.closest('.cal-detail-item');
        const uid = item?.dataset.uid;
        const subId = item?.dataset.subId;
        const startTs = +item?.dataset.start;
        if (!uid || !subId) return;
        const evs = getIcalEventsForDate(dk);
        const ev = evs.find(ie => ie.uid === uid && ie.start === startTs);
        if (ev) showIcalEditModal(ev, page);
      });
    });

    panel.querySelectorAll('.cal-detail-local-delete').forEach(btn => {
      btn.addEventListener('click', async (e) => {
        e.stopPropagation();
        const id = btn.closest('.cal-detail-item')?.dataset.localId;
        calState.localEvents = calState.localEvents.filter(le => le.id !== id);
        rebuildLocalEventsExpanded();
        await saveLocalEvents();
        await recordCalTombstone(id);
        await _msg({ action: 'clearCalEventReminder', eventId: id });
        renderDayDetail(panel, dk, page);
        renderCalendarPage(page);
        showToast(zh()?'日程已删除':'Event deleted', 'success');
        notifyCloudChanged();
      });
    });
  }

  // ---- Week View ----
  function buildWeekView(content, page) {
    const days = getWeekDays(calState.currentDate, 0);
    const dayNames = getDayNames(false);

    let html = '<div class="cal-week-header">';
    html += '<div class="cal-week-gutter"></div>';
    days.forEach(d => {
      const isTod = isToday(d);
      html += `<div class="cal-week-day-header ${isTod?'cal-today':''}">
        <span class="cal-week-day-name">${dayNames[d.getDay()]}</span>
        <span class="cal-week-day-num ${isTod?'cal-today-num':''}">${d.getDate()}</span>
      </div>`;
    });
    html += '</div>';

    html += '<div class="cal-week-body">';
    for (let h = 0; h < 24; h++) {
      html += `<div class="cal-hour-row">
        <div class="cal-hour-label">${fmt2(h)}:00</div>`;
      days.forEach(d => {
        html += `<div class="cal-hour-cell" data-date="${dateKey(d)}" data-hour="${h}"></div>`;
      });
      html += '</div>';
    }
    html += '</div>';
    content.innerHTML = html;

    const body = content.querySelector('.cal-week-body');
    days.forEach((d, colIdx) => {
      const dk = dateKey(d);
      const todos = getTodosForDate(dk);
      const icals = getIcalEventsForDate(dk);
      const locals = getLocalEventsForDate(dk);
      const allEvents = [
        ...icals.map(e => ({ title: e.title, start: e.start, end: e.end, color: e.color, type: 'ical' })),
        ...locals.map(e => ({ title: e.title, start: e.start, end: e.end, color: e.color, type: 'local', localId: e.localId || e.id })),
        ...todos.map(t => ({ title: t.title, start: t.dueDate, end: t.dueDate + 3600000, color: PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low, type: 'todo', done: t.done, id: t.id }))
      ];

      allEvents.forEach(ev => {
        const startD = new Date(ev.start);
        const endD = new Date(ev.end);
        const startHour = startD.getHours() + startD.getMinutes() / 60;
        const endHour = endD.getHours() + endD.getMinutes() / 60;
        const dur = Math.max(endHour - startHour, 0.5);
        const top = startHour * 48;
        const height = dur * 48;

        const block = document.createElement('div');
        block.className = 'cal-time-event' + (ev.done ? ' cal-event-done' : '') + (ev.type === 'local' ? ' cal-time-event-local' : '');
        block.style.cssText = `top:${top}px;height:${height}px;left:calc(${colIdx} * (100% / 7) + 48px + 2px);width:calc(100% / 7 - 6px);background:${ev.color}20;border-left:3px solid ${ev.color};`;
        block.innerHTML = `<span class="cal-ev-time">${fmt2(startD.getHours())}:${fmt2(startD.getMinutes())}</span><span class="cal-ev-title">${_esc(ev.title)}</span>`;
        if (ev.type === 'local') {
          block.addEventListener('click', (e) => {
            e.stopPropagation();
            const raw = calState.localEvents.find(le => le.id === ev.localId);
            if (raw) showEventModal(raw, page);
          });
        }
        body.appendChild(block);
      });

      if (isToday(d)) {
        const now = new Date();
        const nowPos = (now.getHours() + now.getMinutes() / 60) * 48;
        const line = document.createElement('div');
        line.className = 'cal-now-line';
        line.style.top = nowPos + 'px';
        line.style.left = 'calc(' + colIdx + ' * (100% / 7) + 48px)';
        line.style.width = 'calc(100% / 7)';
        body.appendChild(line);
      }
    });

    content.querySelectorAll('.cal-hour-cell').forEach(cell => {
      cell.addEventListener('dblclick', (e) => {
        const dk = cell.dataset.date;
        const hour = cell.dataset.hour;
        showDateMenu(e.clientX, e.clientY, dk, hour, page);
      });
    });
  }

  // ---- Day View ----
  function buildDayView(content, page) {
    const d = calState.currentDate;
    const dk = dateKey(d);
    const todos = getTodosForDate(dk);
    const icals = getIcalEventsForDate(dk);
    const locals = getLocalEventsForDate(dk);
    const dayNames = getDayNames(false);

    let html = '<div class="cal-day-layout">';

    html += '<div class="cal-day-mini">';
    html += buildMiniMonth(d.getFullYear(), d.getMonth(), dk);
    html += '</div>';

    html += '<div class="cal-day-main">';
    html += `<div class="cal-day-title">${dayNames[d.getDay()]} ${zh() ? `${d.getMonth()+1}月${d.getDate()}日` : `${getShortMonthName(d.getMonth())} ${d.getDate()}`}</div>`;

    const allDay = [...icals.filter(e => e.allDay), ...locals.filter(e => e.allDay),
      ...todos.filter(t => { const td = new Date(t.dueDate); return td.getHours() === 0 && td.getMinutes() === 0; })];
    if (allDay.length) {
      html += '<div class="cal-allday">';
      allDay.forEach(ev => {
        const color = ev.color || PRIORITY_COLORS[ev.priority] || PRIORITY_COLORS.low;
        html += `<div class="cal-allday-chip" style="background:${color}20;border-left:3px solid ${color}">${_esc(ev.title)}</div>`;
      });
      html += '</div>';
    }

    html += '<div class="cal-day-timeline">';
    for (let h = 0; h < 24; h++) {
      html += `<div class="cal-hour-row">
        <div class="cal-hour-label">${fmt2(h)}:00</div>
        <div class="cal-hour-cell cal-day-cell" data-date="${dk}" data-hour="${h}"></div>
      </div>`;
    }
    html += '</div></div></div>';
    content.innerHTML = html;

    const timeline = content.querySelector('.cal-day-timeline');
    const allEvents = [
      ...icals.filter(e => !e.allDay).map(e => ({ title: e.title, start: e.start, end: e.end, color: e.color, type: 'ical' })),
      ...locals.filter(e => !e.allDay).map(e => ({ title: e.title, start: e.start, end: e.end, color: e.color, type: 'local', localId: e.localId || e.id })),
      ...todos.filter(t => { const td = new Date(t.dueDate); return td.getHours() !== 0 || td.getMinutes() !== 0; })
        .map(t => ({ title: t.title, start: t.dueDate, end: t.dueDate + 3600000, color: PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low, type: 'todo', done: t.done, id: t.id }))
    ];

    allEvents.forEach(ev => {
      const startD = new Date(ev.start);
      const startHour = startD.getHours() + startD.getMinutes() / 60;
      const endD = new Date(ev.end);
      const endHour = endD.getHours() + endD.getMinutes() / 60;
      const dur = Math.max(endHour - startHour, 0.5);
      const block = document.createElement('div');
      block.className = 'cal-time-event cal-day-event' + (ev.done ? ' cal-event-done' : '') + (ev.type === 'local' ? ' cal-time-event-local' : '');
      block.style.cssText = `top:${startHour*48}px;height:${dur*48}px;background:${ev.color}20;border-left:3px solid ${ev.color}`;
      block.innerHTML = `<span class="cal-ev-time">${fmt2(startD.getHours())}:${fmt2(startD.getMinutes())} - ${fmt2(endD.getHours())}:${fmt2(endD.getMinutes())}</span><span class="cal-ev-title">${_esc(ev.title)}</span>`;
      if (ev.type === 'local') {
        block.addEventListener('click', (e) => {
          e.stopPropagation();
          const raw = calState.localEvents.find(le => le.id === ev.localId);
          if (raw) showEventModal(raw, page);
        });
      }
      timeline.appendChild(block);
    });

    if (isToday(d)) {
      const now = new Date();
      const nowPos = (now.getHours() + now.getMinutes() / 60) * 48;
      const line = document.createElement('div');
      line.className = 'cal-now-line cal-day-now';
      line.style.top = nowPos + 'px';
      timeline.appendChild(line);
    }

    content.querySelectorAll('.cal-day-mini .cal-mini-day').forEach(cell => {
      cell.addEventListener('click', () => {
        calState.currentDate = new Date(cell.dataset.date + 'T00:00:00');
        renderCalendarPage(page);
      });
    });

    content.querySelectorAll('.cal-day-cell').forEach(cell => {
      cell.addEventListener('dblclick', (e) => {
        const hour = cell.dataset.hour;
        showDateMenu(e.clientX, e.clientY, dk, hour, page);
      });
    });
  }

  function buildMiniMonth(year, month, selectedDk) {
    const days = getDaysInMonthGrid(year, month, 0);
    const dayNames = getDayNames(true);
    let html = `<div class="cal-mini-header">${zh() ? `${year}年${getMonthName(month)}` : `${getShortMonthName(month)} ${year}`}</div>`;
    html += '<div class="cal-mini-weekdays">';
    dayNames.forEach(n => { html += `<span>${n}</span>`; });
    html += '</div><div class="cal-mini-grid">';
    days.forEach(item => {
      const dk = dateKey(item.date);
      let cls = 'cal-mini-day';
      if (item.other) cls += ' cal-mini-other';
      if (isToday(item.date)) cls += ' cal-mini-today';
      if (dk === selectedDk) cls += ' cal-mini-selected';
      html += `<span class="${cls}" data-date="${dk}">${item.date.getDate()}</span>`;
    });
    html += '</div>';
    return html;
  }

  // ---- Year View ----
  function buildYearView(content, page) {
    const year = calState.currentDate.getFullYear();
    let html = '<div class="cal-year-grid">';
    for (let m = 0; m < 12; m++) {
      html += `<div class="cal-year-month" data-month="${m}">`;
      html += `<div class="cal-year-month-title">${getMonthName(m)}</div>`;
      const days = getDaysInMonthGrid(year, m, 0);
      const dayNames = getDayNames(true);
      html += '<div class="cal-year-weekdays">';
      dayNames.forEach(n => { html += `<span>${n}</span>`; });
      html += '</div><div class="cal-year-days">';
      days.forEach(item => {
        let cls = 'cal-year-day';
        if (item.other) cls += ' cal-year-other';
        if (isToday(item.date)) cls += ' cal-year-today';
        if (isWeekend(item.date)) cls += ' cal-year-weekend';
        const dk = dateKey(item.date);
        const hasTodos = getTodosForDate(dk).length > 0;
        const hasIcal = getIcalEventsForDate(dk).length > 0;
        const hasLocal = getLocalEventsForDate(dk).length > 0;
        if (hasTodos || hasIcal || hasLocal) cls += ' cal-year-has-event';
        html += `<span class="${cls}">${item.date.getDate()}</span>`;
      });
      html += '</div></div>';
    }
    html += '</div>';
    content.innerHTML = html;

    content.querySelectorAll('.cal-year-month').forEach(el => {
      el.addEventListener('click', () => {
        calState.currentDate.setMonth(+el.dataset.month);
        calState.view = 'month';
        renderCalendarPage(page);
      });
    });
  }

  // ---- Double-click Date Menu ----
  function showDateMenu(x, y, dk, hour, page) {
    document.querySelector('.cal-ctx-menu')?.remove();
    const menu = document.createElement('div');
    menu.className = 'cal-ctx-menu';
    menu.innerHTML = `
      <button class="cal-ctx-menu-item" data-action="todo">📋 ${zh()?'新增待办':'New Todo'}</button>
      <button class="cal-ctx-menu-item" data-action="event">📅 ${zh()?'新增日程':'New Event'}</button>
    `;
    document.body.appendChild(menu);
    const rect = menu.getBoundingClientRect();
    const vw = window.innerWidth, vh = window.innerHeight;
    let left = x, top = y;
    if (left + rect.width > vw - 10) left = vw - rect.width - 10;
    if (top + rect.height > vh - 10) top = vh - rect.height - 10;
    menu.style.left = Math.max(10, left) + 'px';
    menu.style.top = Math.max(10, top) + 'px';
    requestAnimationFrame(() => menu.classList.add('open'));

    const ts = hour != null ? new Date(dk + 'T' + fmt2(hour) + ':00:00').getTime() : new Date(dk + 'T12:00:00').getTime();

    function close() {
      menu.classList.remove('open');
      setTimeout(() => menu.remove(), 200);
      document.removeEventListener('click', onOutside, true);
      document.removeEventListener('keydown', onKey, true);
    }
    function onOutside(e) { if (!menu.contains(e.target)) close(); }
    function onKey(e) { if (e.key === 'Escape') close(); }
    setTimeout(() => {
      document.addEventListener('click', onOutside, true);
      document.addEventListener('keydown', onKey, true);
    }, 0);

    menu.querySelector('[data-action="todo"]').addEventListener('click', () => {
      close();
      if (window.TabFlowTodo && window.TabFlowTodo.showTodoModal) {
        window.TabFlowTodo.showTodoModal(null, page, null, null, ts);
      }
    });
    menu.querySelector('[data-action="event"]').addEventListener('click', () => {
      close();
      showEventModal(null, page, ts);
    });
  }

  // ---- Event Create/Edit Modal ----
  function showEventModal(event, page, defaultStartTs) {
    const isEdit = !!event;
    const zhLang = zh();
    const now = Date.now();
    const start = isEdit ? event.start : (defaultStartTs || now);
    const end = isEdit ? event.end : (start + 3600000);
    const repeat = isEdit ? { type:'none', interval:1, unit:'day', until:null, ...event.repeat } : { type:'none', interval:1, unit:'day', until:null };

    const data = {
      title: isEdit ? event.title : '',
      description: isEdit ? (event.description || '') : '',
      start, end,
      allDay: isEdit ? !!event.allDay : false,
      color: isEdit ? (event.color || COLORS[0]) : COLORS[0],
      repeat,
      remindBefore: isEdit ? (event.remindBefore ?? null) : null
    };

    const overlay = document.createElement('div');
    overlay.className = 'td-modal-overlay';
    overlay.innerHTML = `
    <div class="td-modal-panel cal-ev-modal-panel">
      <div class="td-modal-header">
        <h3>${isEdit ? (zhLang?'编辑日程':'Edit Event') : (zhLang?'新增日程':'New Event')}</h3>
        <button class="td-modal-close">&times;</button>
      </div>
      <div class="td-modal-body">
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'标题 *':'Title *'}</label>
          <input class="cal-sub-input" id="calEvTitle" type="text" value="${_esc(data.title)}" placeholder="${zhLang?'输入日程标题...':'Enter event title...'}" />
        </div>
        <label class="cal-ev-allday-toggle">
          <input type="checkbox" id="calEvAllDay" ${data.allDay?'checked':''} />
          <span>${zhLang?'全天':'All day'}</span>
        </label>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'开始时间':'Start'}</label>
          <div class="td-scroll-picker" id="calEvStartScroll"></div>
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'结束时间':'End'}</label>
          <div class="td-scroll-picker" id="calEvEndScroll"></div>
        </div>
        <div class="cal-ev-form-row">
          <div class="cal-ev-form-group cal-ev-half">
            <label class="cal-ev-label">${zhLang?'重复':'Repeat'}</label>
            <div class="td-repeat-selector" id="calEvRepeatType"></div>
          </div>
          <div class="cal-ev-form-group cal-ev-half">
            <label class="cal-ev-label">${zhLang?'提醒':'Reminder'}</label>
            <div class="td-repeat-selector" id="calEvRemind"></div>
          </div>
        </div>
        <div class="cal-ev-repeat-custom" id="calEvRepeatCustom" style="display:none">
          <span>${zhLang?'每':'Every'}</span>
          <input class="cal-sub-input cal-ev-interval" id="calEvInterval" type="number" min="1" value="${repeat.interval||1}" />
          <select class="cal-sub-input" id="calEvUnit">
            <option value="day">${zhLang?'天':'day(s)'}</option>
            <option value="week">${zhLang?'周':'week(s)'}</option>
            <option value="month">${zhLang?'月':'month(s)'}</option>
            <option value="year">${zhLang?'年':'year(s)'}</option>
          </select>
          <span>${zhLang?'重复，直到':'repeat, until'}</span>
          <input class="cal-sub-input cal-ev-until" id="calEvUntil" type="date" value="${repeat.until ? dateKey(new Date(repeat.until)) : ''}" />
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'颜色':'Color'}</label>
          <div class="cal-sub-colors" id="calEvColors"></div>
          <div class="cal-ev-opacity-row">
            <label class="cal-ev-label" style="margin-bottom:0">${zhLang?'透明度':'Opacity'}</label>
            <input type="range" class="cal-ev-opacity" id="calEvOpacity" min="0" max="100" value="${isEdit && event.opacity != null ? event.opacity : 100}" />
            <span class="cal-ev-opacity-val" id="calEvOpacityVal">${isEdit && event.opacity ? event.opacity : 100}%</span>
            <span class="cal-ev-opacity-preview" id="calEvOpacityPreview" style="background:${data.color}"></span>
          </div>
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'备注':'Notes'}</label>
          <textarea class="cal-sub-input" id="calEvDesc" rows="3" placeholder="${zhLang?'添加备注...':'Add notes...'}">${_esc(data.description)}</textarea>
        </div>
      </div>
      <div class="td-modal-footer">
        ${isEdit ? `<button class="cal-ev-btn-delete" id="calEvDelete">${zhLang?'删除':'Delete'}</button>` : ''}
        <button class="td-btn-cancel">${zhLang?'取消':'Cancel'}</button>
        <button class="td-btn-save">${zhLang?'保存':'Save'}</button>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('open'));

    function closeModal() {
      overlay.classList.remove('open');
      overlay.classList.add('closing');
      setTimeout(() => overlay.remove(), 400);
    }
    overlay.querySelector('.td-modal-close').addEventListener('click', closeModal);
    overlay.querySelector('.td-btn-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });
    overlay.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

    // Color picker
    const colorsEl = overlay.querySelector('#calEvColors');
    COLORS.forEach(c => {
      const dot = document.createElement('span');
      dot.className = 'cal-sub-color-dot' + (c === data.color ? ' active' : '');
      dot.style.background = c;
      dot.dataset.color = c;
      dot.addEventListener('click', () => {
        colorsEl.querySelectorAll('.cal-sub-color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        data.color = c;
        if (opacityPreview) opacityPreview.style.background = evColorWithOpacity(data);
      });
      colorsEl.appendChild(dot);
    });

    const opacitySlider = overlay.querySelector('#calEvOpacity');
    const opacityVal = overlay.querySelector('#calEvOpacityVal');
    const opacityPreview = overlay.querySelector('#calEvOpacityPreview');
    data.opacity = isEdit && event.opacity ? event.opacity : 100;
    function updateOpacityPreview() {
      data.opacity = +opacitySlider.value;
      opacityVal.textContent = data.opacity + '%';
      opacityPreview.style.background = evColorWithOpacity(data);
    }
    opacitySlider.addEventListener('input', updateOpacityPreview);
    updateOpacityPreview();

    // Repeat type + custom fields
    const REPEAT_TYPE_OPTIONS = [
      { value:'none', label_zh:'不重复', label_en:'None' },
      { value:'daily', label_zh:'每天', label_en:'Daily' },
      { value:'weekly', label_zh:'每周', label_en:'Weekly' },
      { value:'monthly', label_zh:'每月', label_en:'Monthly' },
      { value:'yearly', label_zh:'每年', label_en:'Yearly' },
      { value:'custom', label_zh:'自定义', label_en:'Custom' },
    ];
    const repeatSelector = overlay.querySelector('#calEvRepeatType');
    const customRow = overlay.querySelector('#calEvRepeatCustom');
    let selectedRepeatType = repeat.type || 'none';
    if (selectedRepeatType === 'custom') customRow.style.display = 'flex';
    REPEAT_TYPE_OPTIONS.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'td-repeat-opt' + (selectedRepeatType === opt.value ? ' active' : '');
      btn.textContent = zhLang ? opt.label_zh : opt.label_en;
      btn.addEventListener('click', () => {
        repeatSelector.querySelectorAll('.td-repeat-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedRepeatType = opt.value;
        customRow.style.display = opt.value === 'custom' ? 'flex' : 'none';
      });
      repeatSelector.appendChild(btn);
    });
    if (repeat.type === 'custom') overlay.querySelector('#calEvUnit').value = repeat.unit || 'day';

    // Reminder
    const REMIND_OPTIONS = [
      { value:'', label_zh:'不提醒', label_en:'None' },
      { value:'5', label_zh:'提前5分钟', label_en:'5 min before' },
      { value:'15', label_zh:'提前15分钟', label_en:'15 min before' },
      { value:'30', label_zh:'提前30分钟', label_en:'30 min before' },
      { value:'60', label_zh:'提前1小时', label_en:'1 hour before' },
      { value:'1440', label_zh:'提前1天', label_en:'1 day before' },
    ];
    const remindSelector = overlay.querySelector('#calEvRemind');
    let selectedRemind = data.remindBefore != null ? String(data.remindBefore) : '';
    REMIND_OPTIONS.forEach(opt => {
      const btn = document.createElement('button');
      btn.className = 'td-repeat-opt' + (selectedRemind === opt.value ? ' active' : '');
      btn.textContent = zhLang ? opt.label_zh : opt.label_en;
      btn.addEventListener('click', () => {
        remindSelector.querySelectorAll('.td-repeat-opt').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedRemind = opt.value;
      });
      remindSelector.appendChild(btn);
    });

    // All-day toggle
    const allDayCb = overlay.querySelector('#calEvAllDay');
    function applyAllDayMode() {
      overlay.querySelectorAll('.td-scroll-picker').forEach(p => p.classList.toggle('cal-ev-hide-time', allDayCb.checked));
    }
    allDayCb.addEventListener('change', () => { data.allDay = allDayCb.checked; applyAllDayMode(); });
    applyAllDayMode();

    // ---- Local scroll picker (self-contained copy, mirrors js/todo.js buildScrollPicker) ----
    function buildScrollPicker(containerId, initialTs, onChange) {
      const container = overlay.querySelector('#' + containerId);
      if (!container) return;
      const d = initialTs ? new Date(initialTs) : new Date();
      const ITEM_H = 40;
      const monthNames = zhLang ? ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
        : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const st = { year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };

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
        const maxDay = getDaysInMonth(st.year, st.month);
        if (st.day > maxDay) st.day = maxDay;
        onChange(new Date(st.year, st.month, st.day, st.hour, st.minute).getTime());
      }
      function rebuildDays() {
        const maxDay = getDaysInMonth(st.year, st.month);
        if (st.day > maxDay) st.day = maxDay;
        const dayItems = [];
        for (let i = 1; i <= maxDay; i++) dayItems.push({ label: String(i).padStart(2,'0'), value: i });
        const oldDayCol = container.querySelector('.td-scroll-day');
        if (oldDayCol) {
          const newDayCol = makeCol(dayItems, st.day, 'td-scroll-col-narrow td-scroll-day', (v) => { st.day = v; fireChange(); });
          oldDayCol.replaceWith(newDayCol);
        }
      }

      const years = [];
      const curYear = new Date().getFullYear();
      for (let y = curYear - 1; y <= curYear + 3; y++) years.push({ label: String(y), value: y });
      const months = monthNames.map((n, i) => ({ label: n, value: i }));
      const maxDay = getDaysInMonth(st.year, st.month);
      const days = [];
      for (let i = 1; i <= maxDay; i++) days.push({ label: String(i).padStart(2,'0'), value: i });
      const hours = [];
      for (let i = 0; i < 24; i++) hours.push({ label: String(i).padStart(2,'0'), value: i });
      const minutes = [];
      for (let i = 0; i < 60; i += 5) minutes.push({ label: String(i).padStart(2,'0'), value: i });

      container.innerHTML = '';
      container.appendChild(makeCol(years, st.year, 'td-scroll-col-wide', (v) => { st.year = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(months, st.month, 'td-scroll-col-wide', (v) => { st.month = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(days, st.day, 'td-scroll-col-narrow td-scroll-day', (v) => { st.day = v; fireChange(); }));
      const sep = document.createElement('span');
      sep.className = 'td-scroll-sep';
      sep.textContent = ':';
      container.appendChild(makeCol(hours, st.hour, 'td-scroll-col-narrow', (v) => { st.hour = v; fireChange(); }));
      container.appendChild(sep);
      container.appendChild(makeCol(minutes, st.minute, 'td-scroll-col-narrow', (v) => { st.minute = v; fireChange(); }));
    }

    buildScrollPicker('calEvStartScroll', data.start, (ts) => { data.start = ts; });
    buildScrollPicker('calEvEndScroll', data.end, (ts) => { data.end = ts; });
    applyAllDayMode();

    // Delete
    overlay.querySelector('#calEvDelete')?.addEventListener('click', async () => {
      calState.localEvents = calState.localEvents.filter(e => e.id !== event.id);
      rebuildLocalEventsExpanded();
      await saveLocalEvents();
      await recordCalTombstone(event.id);
      await _msg({ action: 'clearCalEventReminder', eventId: event.id });
      closeModal();
      renderCalendarPage(page);
      showToast(zhLang?'日程已删除':'Event deleted', 'success');
      notifyCloudChanged();
    });

    // Save
    overlay.querySelector('.td-btn-save').addEventListener('click', async () => {
      const title = overlay.querySelector('#calEvTitle').value.trim();
      if (!title) { overlay.querySelector('#calEvTitle').classList.add('td-error'); return; }

      let startTs = data.start, endTs = data.end;
      if (allDayCb.checked) {
        const sd = new Date(startTs); sd.setHours(0,0,0,0); startTs = sd.getTime();
        const ed = new Date(endTs || startTs); ed.setHours(23,59,59,999); endTs = ed.getTime();
      }
      if (endTs < startTs) endTs = startTs + 3600000;

      const repeatType = selectedRepeatType;
      const newRepeat = repeatType === 'custom'
        ? {
            type: 'custom',
            interval: Math.max(1, +overlay.querySelector('#calEvInterval').value || 1),
            unit: overlay.querySelector('#calEvUnit').value,
            until: overlay.querySelector('#calEvUntil').value ? new Date(overlay.querySelector('#calEvUntil').value + 'T23:59:59').getTime() : null
          }
        : { type: repeatType, interval: 1, unit: 'day', until: null };

      const remindVal = selectedRemind;
      const remindBefore = remindVal === '' ? null : +remindVal;
      const description = overlay.querySelector('#calEvDesc').value.trim();
      const nowTs = Date.now();

      let saved;
      if (isEdit) {
        const idx = calState.localEvents.findIndex(e => e.id === event.id);
        if (idx === -1) { closeModal(); return; }
        saved = calState.localEvents[idx];
        Object.assign(saved, { title, description, start: startTs, end: endTs, allDay: allDayCb.checked, color: data.color, opacity: data.opacity, repeat: newRepeat, remindBefore, updatedAt: nowTs });
      } else {
        saved = { id: 'ev_' + nowTs.toString(36) + Math.random().toString(36).slice(2,6), title, description,
          start: startTs, end: endTs, allDay: allDayCb.checked, color: data.color, opacity: data.opacity, repeat: newRepeat, remindBefore,
          nextRemindAt: null, createdAt: nowTs, updatedAt: nowTs };
        calState.localEvents.push(saved);
      }

      rebuildLocalEventsExpanded();
      await saveLocalEvents();
      await syncLocalEventReminder(saved);
      await saveLocalEvents();

      closeModal();
      renderCalendarPage(page);
      showToast(isEdit ? (zhLang?'日程已更新':'Event updated') : (zhLang?'日程已创建':'Event created'), 'success');
      notifyCloudChanged();
    });
  }

  // ---- iCal Event Override Modal ----
  function showIcalEditModal(ev, page) {
    const zhLang = zh();
    const override = getIcalOverride(ev.subId, ev.uid, ev.start) || {};
    const data = {
      title: override.title || ev.title,
      description: override.description || ev.description || '',
      start: override.start || ev.start,
      end: override.end || ev.end,
      allDay: override.allDay != null ? override.allDay : ev.allDay,
    };

    const overlay = document.createElement('div');
    overlay.className = 'td-modal-overlay';
    overlay.innerHTML = `
    <div class="td-modal-panel cal-ev-modal-panel">
      <div class="td-modal-header">
        <h3>${zhLang?'编辑订阅事件':'Edit Subscription Event'}</h3>
        <button class="td-modal-close">&times;</button>
      </div>
      <div class="td-modal-body">
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'来源':'Source'}</label>
          <div style="font-size:12px;color:var(--text-muted);padding:4px 0">${_esc(ev.subName || '')} · ${_esc(ev.uid || '')}</div>
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'标题':'Title'}</label>
          <input class="cal-sub-input" id="icalEditTitle" type="text" value="${_esc(data.title)}" />
        </div>
        <label class="cal-ev-allday-toggle">
          <input type="checkbox" id="icalEditAllDay" ${data.allDay?'checked':''} />
          <span>${zhLang?'全天':'All day'}</span>
        </label>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'开始时间':'Start'}</label>
          <div class="td-scroll-picker" id="icalEditStartScroll"></div>
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'结束时间':'End'}</label>
          <div class="td-scroll-picker" id="icalEditEndScroll"></div>
        </div>
        <div class="cal-ev-form-group">
          <label class="cal-ev-label">${zhLang?'备注':'Notes'}</label>
          <textarea class="cal-sub-input" id="icalEditDesc" rows="2">${_esc(data.description)}</textarea>
        </div>
      </div>
      <div class="td-modal-footer">
        <button class="cal-ev-btn-delete" id="icalEditHide">${zhLang?'隐藏此事件':'Hide this event'}</button>
        ${override.title || override.start ? `<button class="cal-ev-btn-delete" id="icalEditReset" style="border-color:var(--accent);color:var(--accent)">${zhLang?'恢复原始':'Reset'}</button>` : ''}
        <button class="td-btn-cancel">${zhLang?'取消':'Cancel'}</button>
        <button class="td-btn-save">${zhLang?'保存修改':'Save'}</button>
      </div>
    </div>`;
    document.body.appendChild(overlay);
    requestAnimationFrame(() => overlay.classList.add('open'));

    function closeModal() {
      overlay.classList.remove('open');
      overlay.classList.add('closing');
      setTimeout(() => overlay.remove(), 400);
    }
    overlay.querySelector('.td-modal-close').addEventListener('click', closeModal);
    overlay.querySelector('.td-btn-cancel').addEventListener('click', closeModal);
    overlay.addEventListener('click', e => { if (e.target === overlay) closeModal(); });

    const allDayCb = overlay.querySelector('#icalEditAllDay');
    function applyAllDayMode() {
      overlay.querySelectorAll('.td-scroll-picker').forEach(p => p.classList.toggle('cal-ev-hide-time', allDayCb.checked));
    }
    allDayCb.addEventListener('change', () => { data.allDay = allDayCb.checked; applyAllDayMode(); });

    function buildScrollPicker(containerId, initialTs, onChange) {
      const container = overlay.querySelector('#' + containerId);
      if (!container) return;
      const d = initialTs ? new Date(initialTs) : new Date();
      const ITEM_H = 40;
      const monthNames = zhLang ? ['1月','2月','3月','4月','5月','6月','7月','8月','9月','10月','11月','12月']
        : ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
      const st = { year: d.getFullYear(), month: d.getMonth(), day: d.getDate(), hour: d.getHours(), minute: d.getMinutes() };
      function makeCol(items, selected, className, onSelect) {
        const col = document.createElement('div');
        col.className = 'td-scroll-col ' + (className || '');
        const highlight = document.createElement('div');
        highlight.className = 'td-scroll-highlight';
        col.appendChild(highlight);
        col.appendChild(Object.assign(document.createElement('div'), { className: 'td-scroll-mask-top' }));
        col.appendChild(Object.assign(document.createElement('div'), { className: 'td-scroll-mask-bottom' }));
        const list = document.createElement('div');
        list.className = 'td-scroll-list';
        items.forEach((item, i) => {
          const el = document.createElement('div');
          el.className = 'td-scroll-item' + (item.value === selected ? ' active' : '');
          el.textContent = item.label;
          el.dataset.value = item.value;
          el.dataset.index = i;
          el.addEventListener('click', () => { onSelect(item.value, i); scrollTo(list, i); list.querySelectorAll('.td-scroll-item').forEach(s => s.classList.remove('active')); el.classList.add('active'); });
          list.appendChild(el);
        });
        col.appendChild(list);
        const selIdx = items.findIndex(it => it.value === selected);
        requestAnimationFrame(() => scrollTo(list, selIdx >= 0 ? selIdx : 0));
        col.addEventListener('wheel', e => { e.preventDefault(); const ae = list.querySelector('.active'); let idx = ae ? +ae.dataset.index : 0; idx += e.deltaY > 0 ? 1 : -1; idx = Math.max(0, Math.min(items.length - 1, idx)); onSelect(items[idx].value, idx); scrollTo(list, idx); list.querySelectorAll('.td-scroll-item').forEach(s => s.classList.remove('active')); list.children[idx].classList.add('active'); }, { passive: false });
        return col;
      }
      function scrollTo(list, idx) { list.style.transition = 'transform .3s cubic-bezier(.22,1,.36,1)'; list.style.transform = `translateY(${-idx * ITEM_H}px)`; }
      function getDaysInMonth(y, m) { return new Date(y, m + 1, 0).getDate(); }
      function fireChange() { const maxDay = getDaysInMonth(st.year, st.month); if (st.day > maxDay) st.day = maxDay; onChange(new Date(st.year, st.month, st.day, st.hour, st.minute).getTime()); }
      function rebuildDays() { const maxDay = getDaysInMonth(st.year, st.month); if (st.day > maxDay) st.day = maxDay; const dayItems = []; for (let i = 1; i <= maxDay; i++) dayItems.push({ label: String(i).padStart(2,'0'), value: i }); const oldCol = container.querySelector('.td-scroll-day'); if (oldCol) oldCol.replaceWith(makeCol(dayItems, st.day, 'td-scroll-col-narrow td-scroll-day', v => { st.day = v; fireChange(); })); }
      const years = []; const curYear = new Date().getFullYear(); for (let y = curYear - 1; y <= curYear + 3; y++) years.push({ label: String(y), value: y });
      const months = monthNames.map((n, i) => ({ label: n, value: i }));
      const maxDay = getDaysInMonth(st.year, st.month); const days = []; for (let i = 1; i <= maxDay; i++) days.push({ label: String(i).padStart(2,'0'), value: i });
      const hours = []; for (let i = 0; i < 24; i++) hours.push({ label: String(i).padStart(2,'0'), value: i });
      const minutes = []; for (let i = 0; i < 60; i += 5) minutes.push({ label: String(i).padStart(2,'0'), value: i });
      container.innerHTML = '';
      container.appendChild(makeCol(years, st.year, 'td-scroll-col-wide', v => { st.year = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(months, st.month, 'td-scroll-col-wide', v => { st.month = v; rebuildDays(); fireChange(); }));
      container.appendChild(makeCol(days, st.day, 'td-scroll-col-narrow td-scroll-day', v => { st.day = v; fireChange(); }));
      const sep = document.createElement('span'); sep.className = 'td-scroll-sep'; sep.textContent = ':';
      container.appendChild(makeCol(hours, st.hour, 'td-scroll-col-narrow', v => { st.hour = v; fireChange(); }));
      container.appendChild(sep);
      container.appendChild(makeCol(minutes, st.minute, 'td-scroll-col-narrow', v => { st.minute = v; fireChange(); }));
    }
    buildScrollPicker('icalEditStartScroll', data.start, ts => { data.start = ts; });
    buildScrollPicker('icalEditEndScroll', data.end, ts => { data.end = ts; });
    applyAllDayMode();

    overlay.querySelector('#icalEditHide')?.addEventListener('click', async () => {
      setIcalOverride(ev.subId, ev.uid, ev.start, { hidden: true });
      await saveIcalOverrides();
      closeModal();
      if (page) renderCalendarPage(page);
      showToast(zhLang?'事件已隐藏':'Event hidden', 'success');
    });

    overlay.querySelector('#icalEditReset')?.addEventListener('click', async () => {
      removeIcalOverride(ev.subId, ev.uid, ev.start);
      await saveIcalOverrides();
      closeModal();
      if (page) renderCalendarPage(page);
      showToast(zhLang?'已恢复原始':'Reset to original', 'success');
    });

    overlay.querySelector('.td-btn-save').addEventListener('click', async () => {
      const title = overlay.querySelector('#icalEditTitle').value.trim();
      if (!title) { overlay.querySelector('#icalEditTitle').classList.add('td-error'); return; }
      let startTs = data.start, endTs = data.end;
      if (allDayCb.checked) {
        const sd = new Date(startTs); sd.setHours(0,0,0,0); startTs = sd.getTime();
        const ed = new Date(endTs || startTs); ed.setHours(23,59,59,999); endTs = ed.getTime();
      }
      if (endTs < startTs) endTs = startTs + 3600000;
      const desc = overlay.querySelector('#icalEditDesc').value.trim();
      const overrideData = {};
      if (title !== ev.title) overrideData.title = title;
      if (startTs !== ev.start) overrideData.start = startTs;
      if (endTs !== ev.end) overrideData.end = endTs;
      if (data.allDay !== ev.allDay) overrideData.allDay = data.allDay;
      if (desc !== (ev.description || '')) overrideData.description = desc;
      if (Object.keys(overrideData).length) {
        setIcalOverride(ev.subId, ev.uid, ev.start, overrideData);
        await saveIcalOverrides();
      }
      closeModal();
      if (page) renderCalendarPage(page);
      showToast(zhLang?'已保存修改':'Changes saved', 'success');
    });
  }

  function showToast(msg, type, duration) {
    const existing = document.querySelector('.cal-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'cal-toast cal-toast-' + type;
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, duration || 3000);
  }

  // ---- Subscription Panel ----
  function renderSubscriptionPanel(panel) {
    if (!panel) return;
    let editingSubId = null;
    let html = `<div class="cal-sub-header">
      <h3>${zh()?'日历订阅':'Subscriptions'}</h3>
      <button class="cal-sub-add-btn" id="calSubAddBtn">+ ${zh()?'添加':'Add'}</button>
    </div>`;

    html += '<div class="cal-sub-form" id="calSubForm" style="display:none">';
    html += `<input type="url" class="cal-sub-input" id="calSubUrl" placeholder="${zh()?'输入 .ics 日历链接':'Enter .ics calendar URL'}" />`;
    html += `<input type="text" class="cal-sub-input" id="calSubName" placeholder="${zh()?'日历名称':'Calendar name'}" />`;
    html += '<div class="cal-sub-colors" id="calSubColors">';
    COLORS.forEach((c, i) => { html += `<span class="cal-sub-color-dot ${i===0?'active':''}" data-color="${c}" style="background:${c}"></span>`; });
    html += '</div>';
    html += `<div class="cal-ev-opacity-row">
      <label class="cal-ev-label" style="margin-bottom:0">${zh()?'透明度':'Opacity'}</label>
      <input type="range" class="cal-ev-opacity" id="calSubOpacity" min="0" max="100" value="70" />
      <span class="cal-ev-opacity-val" id="calSubOpacityVal">70%</span>
      <span class="cal-ev-opacity-preview" id="calSubOpacityPreview" style="background:${COLORS[0]}b3"></span>
    </div>`;
    html += `<div class="cal-sub-actions"><button class="cal-sub-save" id="calSubSave">${zh()?'订阅':'Subscribe'}</button><button class="cal-sub-cancel" id="calSubCancel">${zh()?'取消':'Cancel'}</button></div>`;
    html += '</div>';

    html += '<div class="cal-sub-list" id="calSubList">';
    calState.subscriptions.forEach(sub => {
      html += `<div class="cal-sub-item" data-id="${sub.id}">
        <span class="cal-sub-dot" style="background:${sub.color}"></span>
        <span class="cal-sub-name">${_esc(sub.name)}</span>
        <span class="cal-sub-sync">${sub.lastFetched ? new Date(sub.lastFetched).toLocaleTimeString(zh()?'zh-CN':'en-US',{hour:'2-digit',minute:'2-digit'}) : '--'}</span>
        <label class="cal-sub-toggle"><input type="checkbox" ${sub.enabled?'checked':''} class="cal-sub-enabled" /><span class="cal-sub-slider"></span></label>
        <button class="cal-sub-edit" title="${zh()?'编辑':'Edit'}">✎</button>
        <button class="cal-sub-refresh" title="${zh()?'刷新':'Refresh'}">↻</button>
        <button class="cal-sub-delete" title="${zh()?'删除':'Delete'}">×</button>
      </div>`;
    });
    html += '</div>';

    if (calState.subscriptions.length) {
      html += `<button class="cal-sub-refresh-all" id="calRefreshAll">${zh()?'刷新全部':'Refresh All'}</button>`;
    }

    panel.innerHTML = html;

    const form = panel.querySelector('#calSubForm');
    const urlInput = panel.querySelector('#calSubUrl');
    const nameInput = panel.querySelector('#calSubName');
    const saveBtn = panel.querySelector('#calSubSave');
    const subOpacitySlider = panel.querySelector('#calSubOpacity');
    const subOpacityVal = panel.querySelector('#calSubOpacityVal');
    const subOpacityPreview = panel.querySelector('#calSubOpacityPreview');
    let subCurColor = COLORS[0];
    function updateSubOpacityPreview() {
      subOpacityVal.textContent = subOpacitySlider.value + '%';
      const op = +subOpacitySlider.value;
      const hex = op >= 100 ? '' : Math.round(op * 2.55).toString(16).padStart(2, '0');
      subOpacityPreview.style.background = subCurColor + hex;
    }
    subOpacitySlider.addEventListener('input', updateSubOpacityPreview);

    function resetForm() {
      editingSubId = null;
      urlInput.value = '';
      nameInput.value = '';
      panel.querySelectorAll('.cal-sub-color-dot').forEach((d, i) => d.classList.toggle('active', i === 0));
      subOpacitySlider.value = 70; subOpacityVal.textContent = '70%';
      subCurColor = COLORS[0]; updateSubOpacityPreview();
      saveBtn.textContent = zh()?'订阅':'Subscribe';
    }

    panel.querySelector('#calSubAddBtn').addEventListener('click', () => {
      if (form.style.display === 'none') { resetForm(); form.style.display = 'block'; }
      else { form.style.display = 'none'; }
    });
    panel.querySelector('#calSubCancel')?.addEventListener('click', () => { form.style.display = 'none'; resetForm(); });

    panel.querySelectorAll('.cal-sub-color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        panel.querySelectorAll('.cal-sub-color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
        subCurColor = dot.dataset.color; updateSubOpacityPreview();
      });
    });

    panel.querySelectorAll('.cal-sub-edit, .cal-sub-name, .cal-sub-dot').forEach(el => {
      el.addEventListener('click', () => {
        const id = el.closest('.cal-sub-item').dataset.id;
        const sub = calState.subscriptions.find(s => s.id === id);
        if (!sub) return;
        editingSubId = id;
        urlInput.value = sub.url;
        nameInput.value = sub.name;
        panel.querySelectorAll('.cal-sub-color-dot').forEach(d => d.classList.toggle('active', d.dataset.color === sub.color));
        subOpacitySlider.value = sub.opacity != null ? sub.opacity : 70;
        subCurColor = sub.color; updateSubOpacityPreview();
        saveBtn.textContent = zh()?'保存':'Save';
        form.style.display = 'block';
        form.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
      });
    });

    saveBtn?.addEventListener('click', async () => {
      const url = urlInput.value.trim();
      const name = nameInput.value.trim() || url.split('/').pop() || 'Calendar';
      const color = panel.querySelector('.cal-sub-color-dot.active')?.dataset.color || COLORS[0];
      if (!url) { showToast(zh()?'请输入日历链接':'Please enter a calendar URL', 'error'); return; }

      if (editingSubId) {
        const sub = calState.subscriptions.find(s => s.id === editingSubId);
        if (!sub) return;
        const urlChanged = sub.url !== url;
        sub.name = name;
        sub.color = color;
        sub.opacity = +subOpacitySlider.value;
        sub.url = url;
        if (urlChanged) {
          const origText = saveBtn.textContent;
          saveBtn.textContent = zh()?'保存中...':'Saving...';
          saveBtn.disabled = true;
          saveBtn.style.opacity = '.6';
          const slowHintTimer = setTimeout(() => {
            saveBtn.textContent = zh()?'仍在加载，可能较慢…':'Still loading, may be slow…';
          }, 6000);
          const ok = await fetchAndParseSubscription(sub);
          clearTimeout(slowHintTimer);
          saveBtn.disabled = false;
          saveBtn.style.opacity = '1';
          saveBtn.textContent = origText;
          if (!ok) {
            const errDetail = sub._lastError ? ` (${sub._lastError})` : '';
            showToast(zh()?`更新失败，请检查链接是否正确${errDetail}`:`Update failed. Check the URL.${errDetail}`, 'error', 7000);
            return;
          }
        }
        await saveSubscriptions();
        await saveEventsCache();
        showToast(zh()?'已保存':'Saved', 'success');
        form.style.display = 'none';
        resetForm();
        renderSubscriptionPanel(panel);
        const page = panel.closest('.cal-page');
        if (page) renderCalendarPage(page);
        return;
      }

      const origText = saveBtn.textContent;
      saveBtn.textContent = zh()?'订阅中...':'Subscribing...';
      saveBtn.disabled = true;
      saveBtn.style.opacity = '.6';
      const slowHintTimer = setTimeout(() => {
        saveBtn.textContent = zh()?'仍在加载，可能较慢…':'Still loading, may be slow…';
      }, 6000);
      const sub = { id: Date.now().toString(36), name, url, color, opacity: +subOpacitySlider.value, enabled: true, lastFetched: null };
      calState.subscriptions.push(sub);
      const ok = await fetchAndParseSubscription(sub);
      clearTimeout(slowHintTimer);
      if (ok) {
        const evCount = (calState.icalEvents[sub.id] || []).length;
        showToast(zh()?`订阅成功！已加载 ${evCount} 个事件`:`Subscribed! ${evCount} events loaded`, 'success');
        await saveSubscriptions();
        await saveEventsCache();
        form.style.display = 'none';
        resetForm();
        renderSubscriptionPanel(panel);
        const page = panel.closest('.cal-page');
        if (page) renderCalendarPage(page);
      } else {
        calState.subscriptions = calState.subscriptions.filter(s => s.id !== sub.id);
        const errDetail = sub._lastError ? ` (${sub._lastError})` : '';
        const hint = zh() ? '（GitHub Pages 在国内访问可能较慢或被拦截，可稍后重试或更换网络）' : '（GitHub Pages access may be slow/blocked; try again later or switch network）';
        showToast((zh()?`订阅失败，请检查链接是否正确${errDetail}`:`Subscription failed. Check the URL.${errDetail}`) + hint, 'error', 7000);
        saveBtn.textContent = origText;
        saveBtn.disabled = false;
        saveBtn.style.opacity = '1';
      }
    });

    panel.querySelectorAll('.cal-sub-enabled').forEach(cb => {
      cb.addEventListener('change', async () => {
        const id = cb.closest('.cal-sub-item').dataset.id;
        const sub = calState.subscriptions.find(s => s.id === id);
        if (sub) { sub.enabled = cb.checked; await saveSubscriptions(); }
        const page = panel.closest('.cal-page');
        if (page) renderCalendarPage(page);
      });
    });

    panel.querySelectorAll('.cal-sub-refresh').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.closest('.cal-sub-item').dataset.id;
        const sub = calState.subscriptions.find(s => s.id === id);
        if (sub) {
          btn.style.animation = 'wspin .8s linear infinite';
          const ok = await fetchAndParseSubscription(sub);
          if (ok) {
            const evCount = (calState.icalEvents[sub.id] || []).length;
            showToast(zh()?`已刷新「${sub.name}」${evCount} 个事件`:`Refreshed "${sub.name}" (${evCount} events)`, 'success');
          } else {
            showToast(zh()?`刷新「${sub.name}」失败`:`Failed to refresh "${sub.name}"`, 'error');
          }
          await saveSubscriptions();
          await saveEventsCache();
          renderSubscriptionPanel(panel);
          const page = panel.closest('.cal-page');
          if (page) renderCalendarPage(page);
        }
      });
    });

    panel.querySelectorAll('.cal-sub-delete').forEach(btn => {
      btn.addEventListener('click', async () => {
        const id = btn.closest('.cal-sub-item').dataset.id;
        calState.subscriptions = calState.subscriptions.filter(s => s.id !== id);
        delete calState.icalEvents[id];
        await saveSubscriptions();
        await saveEventsCache();
        renderSubscriptionPanel(panel);
        const page = panel.closest('.cal-page');
        if (page) renderCalendarPage(page);
      });
    });

    panel.querySelector('#calRefreshAll')?.addEventListener('click', async () => {
      await refreshSubscriptions();
      renderSubscriptionPanel(panel);
      const page = panel.closest('.cal-page');
      if (page) renderCalendarPage(page);
    });
  }

  // ---- Home Widget (Mini Calendar) ----
  function renderHomeWidget(container) {
    const now = new Date();
    const year = now.getFullYear(), month = now.getMonth();
    const todayDk = dateKey(now);
    const days = getDaysInMonthGrid(year, month, 0);
    const dayNames = getDayNames(true);

    let html = '<div class="cal-home-card">';
    const subCount = calState.subscriptions.filter(s => s.enabled).length;
    html += `<div class="cal-home-header">
      <span class="cal-home-title">${zh() ? `${year}年${getMonthName(month)}` : `${getMonthName(month)} ${year}`}${subCount ? `<span class="cal-home-sub-badge">${subCount} ${zh()?'个订阅':'subs'}</span>` : ''}</span>
      <button class="cal-home-more">${zh()?'查看全部':'View all'} →</button>
    </div>`;

    html += '<div class="cal-home-body">';

    html += '<div class="cal-home-left">';
    html += '<div class="cal-home-weekdays">';
    dayNames.forEach((n, i) => { html += `<span class="${i===0||i===6?'cal-home-we':''}">${n}</span>`; });
    html += '</div>';
    html += '<div class="cal-home-grid">';
    days.forEach(item => {
      const dk = dateKey(item.date);
      const todos = getTodosForDate(dk);
      const icals = getIcalEventsForDate(dk);
      const locals = getLocalEventsForDate(dk);
      let cls = 'cal-home-day';
      if (item.other) cls += ' cal-home-other';
      if (isToday(item.date)) cls += ' cal-home-today';
      if (isWeekend(item.date)) cls += ' cal-home-we-day';
      html += `<div class="${cls}" data-date="${dk}">`;
      html += `<span class="cal-home-day-num">${item.date.getDate()}</span>`;
      if (icals.length || locals.length || todos.length) {
        html += '<div class="cal-home-day-chips">';
        let used = 0;
        icals.slice(0, 2).forEach(ev => {
          html += `<div class="cal-home-chip" style="background:${evColorWithOpacity(ev)}">${_esc(ev.title)}</div>`;
          used++;
        });
        locals.slice(0, Math.max(0, 2 - used)).forEach(ev => {
          html += `<div class="cal-home-chip" style="background:${evColorWithOpacity(ev)}">${_esc(ev.title)}</div>`;
          used++;
        });
        todos.slice(0, Math.max(0, 2 - used)).forEach(todo => {
          const color = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
          html += `<div class="cal-home-chip cal-home-chip-todo" style="border-left:2px solid ${color};opacity:${todo.done?0.4:1}">${_esc(todo.title)}</div>`;
        });
        const total = icals.length + locals.length + todos.length;
        if (total > 2) html += `<div class="cal-home-chip-more">+${total - 2}</div>`;
        html += '</div>';
      }
      html += '</div>';
    });
    html += '</div>';
    html += '</div>';

    html += '<div class="cal-home-right">';
    const agendaDays = (_state.settings.calAgendaDays != null) ? +_state.settings.calAgendaDays : 3;
    const upcoming = [];
    for (let d = 0; d < agendaDays; d++) {
      const day = new Date(now);
      day.setDate(day.getDate() + d);
      const dk = dateKey(day);
      const todos = getTodosForDate(dk).filter(t => !t.done);
      const icals = getIcalEventsForDate(dk);
      const locals = getLocalEventsForDate(dk);
      const items = [
        ...icals.map(e => ({ title: e.title, time: e.start, color: e.color, type: 'ical', allDay: e.allDay })),
        ...locals.map(e => ({ title: e.title, time: e.start, color: e.color, type: 'local', allDay: e.allDay })),
        ...todos.map(t => ({ title: t.title, time: t.dueDate, color: PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low, type: 'todo' }))
      ];
      if (items.length) upcoming.push({ date: day, offset: d, items });
    }

    if (upcoming.length) {
      upcoming.forEach(g => {
        const label = g.offset === 0 ? (zh()?'今天':'Today') :
          g.offset === 1 ? (zh()?'明天':'Tomorrow') :
          g.date.toLocaleDateString(zh()?'zh-CN':'en-US', {weekday:'short', month:'numeric', day:'numeric'});
        html += `<div class="cal-home-day-group">`;
        html += `<div class="cal-home-day-label">${label}</div>`;
        g.items.slice(0, 8).forEach(a => {
          const timeStr = a.allDay ? (zh()?'全天':'All day') :
            new Date(a.time).toLocaleTimeString(zh()?'zh-CN':'en-US', {hour:'2-digit',minute:'2-digit'});
          html += `<div class="cal-home-agenda-item"><span class="cal-home-agenda-dot" style="background:${a.color}"></span><span class="cal-home-agenda-time">${timeStr}</span><span class="cal-home-agenda-text">${_esc(a.title)}</span></div>`;
        });
        html += `</div>`;
      });
    } else {
      html += `<div class="cal-home-empty">
        <div style="font-size:28px;margin-bottom:8px">📅</div>
        <div>${zh()?'未来 14 天没有日程':'No events in next 14 days'}</div>
        <div style="margin-top:6px;font-size:11px;color:var(--text-muted)">${zh()?'在日历页面订阅 .ics 日历':'Subscribe .ics calendars in calendar page'}</div>
      </div>`;
    }
    html += '</div>';

    html += '</div>';
    html += '</div>';
    container.innerHTML = html;

    container.querySelector('.cal-home-more')?.addEventListener('click', () => {
      if (_onNavigate) _onNavigate('calendar');
    });
    container.querySelectorAll('.cal-home-day').forEach(cell => {
      cell.addEventListener('click', () => {
        showDayEventsPopup(cell.dataset.date, container);
      });
    });
  }

  // ---- Public API ----
  return {
    async init(msg, t, esc, state, onNavigate) {
      _msg = msg; _t = t; _esc = esc; _state = state; _onNavigate = onNavigate;
      await loadSubscriptions();
      await loadLocalEvents();
      await loadIcalOverrides();
      autoRefreshIfNeeded();
    },
    renderHomeWidget,
    renderCalendarPage,
    getTodosForDate,
    getEventsForDate: getIcalEventsForDate,
    getLocalEventsForDate,
    refreshSubscriptions,
    /* 云端同步回写后重载本地日程：刷新内存、重建提醒、重绘当前日历页 */
    async reloadFromSync() {
      await loadLocalEvents();
      for (const ev of calState.localEvents) {
        try { await syncLocalEventReminder(ev); } catch (e) {}
      }
      await saveLocalEvents();
      const page = document.querySelector('.cal-page');
      if (page) renderCalendarPage(page);
    },
    get subscriptions() { return calState.subscriptions; }
  };
})();
