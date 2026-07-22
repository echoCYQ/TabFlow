window.TabFlowCalendar = (function() {
  'use strict';
  let _msg, _t, _esc, _state, _onNavigate;

  const calState = {
    view: 'month',
    currentDate: new Date(),
    selectedDate: null,
    subscriptions: [],
    icalEvents: {},
    animDir: 'none'
  };

  const COLORS = ['#8b5cf6','#06b6d4','#f43f5e','#10b981','#f59e0b','#3b82f6','#ec4899','#64748b'];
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
      if (!todo.dueDate) return false;
      const d = new Date(todo.dueDate);
      return dateKey(d) === dateStr;
    });
  }

  function getTodosForRange(start, end) {
    if (!window.TabFlowTodo || !window.TabFlowTodo.todos) return [];
    const s = start.getTime(), e = end.getTime();
    return window.TabFlowTodo.todos.filter(todo => {
      if (!todo.dueDate) return false;
      return todo.dueDate >= s && todo.dueDate < e;
    });
  }

  function getIcalEventsForDate(dateStr) {
    const events = [];
    for (const subId in calState.icalEvents) {
      const sub = calState.subscriptions.find(s => s.id === subId);
      if (!sub || !sub.enabled) continue;
      const list = calState.icalEvents[subId] || [];
      list.forEach(ev => {
        const evDate = dateKey(new Date(ev.start));
        if (evDate === dateStr) events.push({ ...ev, color: sub.color, subName: sub.name });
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
        if (ev.start >= s && ev.start < e) events.push({ ...ev, color: sub.color, subName: sub.name });
      });
    }
    return events;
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

  // ---- Storage ----
  async function loadSubscriptions() {
    try {
      const res = await _msg({ action: 'getCalSubscriptions' });
      calState.subscriptions = res?.data || [];
      const cache = await _msg({ action: 'getCalEventsCache' });
      if (cache?.data) calState.icalEvents = cache.data;
    } catch(e) {}
  }

  async function saveSubscriptions() {
    await _msg({ action: 'saveCalSubscriptions', data: calState.subscriptions });
  }

  async function saveEventsCache() {
    await _msg({ action: 'saveCalEventsCache', data: calState.icalEvents });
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
  function buildMonthView(content, page) {
    const year = calState.currentDate.getFullYear();
    const month = calState.currentDate.getMonth();
    const days = getDaysInMonthGrid(year, month, 0);
    const dayNames = getDayNames(true);

    let html = '<div class="cal-weekday-row">';
    dayNames.forEach((name, i) => {
      html += `<div class="cal-weekday ${i===0||i===6?'cal-weekend':''}">${name}</div>`;
    });
    html += '</div><div class="cal-month-grid">';

    days.forEach((item, idx) => {
      const dk = dateKey(item.date);
      const todos = getTodosForDate(dk);
      const icals = getIcalEventsForDate(dk);
      const isTod = isToday(item.date);
      const isWe = isWeekend(item.date);
      const isSel = calState.selectedDate === dk;
      let cls = 'cal-day';
      if (item.other) cls += ' cal-day-other';
      if (isTod) cls += ' cal-day-today';
      if (isWe) cls += ' cal-day-weekend';
      if (isSel) cls += ' cal-day-selected';

      html += `<div class="${cls}" data-date="${dk}" style="animation-delay:${(idx%7)*0.02}s">`;
      html += `<span class="cal-day-num">${item.date.getDate()}</span>`;

      if (icals.length || todos.length) {
        html += '<div class="cal-day-events">';
        icals.slice(0, 2).forEach(ev => {
          html += `<div class="cal-event-chip" style="background:${ev.color}">${_esc(ev.title)}</div>`;
        });
        todos.slice(0, 3 - Math.min(icals.length, 2)).forEach(todo => {
          const color = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
          html += `<div class="cal-event-chip cal-todo-chip" style="border-left:3px solid ${color};opacity:${todo.done?0.4:1}">${_esc(todo.title)}</div>`;
        });
        const total = icals.length + todos.length;
        if (total > 3) html += `<div class="cal-event-more">+${total - 3}</div>`;
        html += '</div>';
      }

      if (todos.length || icals.length) {
        html += '<div class="cal-day-dots">';
        const allItems = [...icals.map(e => e.color), ...todos.map(t => PRIORITY_COLORS[t.priority] || PRIORITY_COLORS.low)];
        allItems.slice(0, 4).forEach(c => { html += `<span class="cal-dot" style="background:${c}"></span>`; });
        html += '</div>';
      }

      html += '</div>';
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
      cell.addEventListener('dblclick', () => {
        const dk = cell.dataset.date;
        calState.currentDate = new Date(dk + 'T00:00:00');
        calState.view = 'day';
        renderCalendarPage(page);
      });
    });

    if (calState.selectedDate) {
      renderDayDetail(page.querySelector('#calDetailPanel'), calState.selectedDate, page);
    }
  }

  // ---- Day Detail Panel (below month grid) ----
  function renderDayDetail(panel, dk, page) {
    if (!panel) return;
    const d = new Date(dk + 'T00:00:00');
    const dayName = getDayNames(false)[d.getDay()];
    const todos = getTodosForDate(dk);
    const icals = getIcalEventsForDate(dk);

    let html = `<div class="cal-detail-header">
      <h3 class="cal-detail-title">${zh() ? `${d.getMonth()+1}月${d.getDate()}日 ${dayName}` : `${dayName}, ${getShortMonthName(d.getMonth())} ${d.getDate()}`}</h3>
      <button class="cal-detail-add" title="${zh()?'新建待办':'Add todo'}">+</button>
    </div>`;

    if (!icals.length && !todos.length) {
      html += `<div class="cal-detail-empty">${zh()?'暂无事件':'No events'}</div>`;
    }

    icals.forEach(ev => {
      const timeStr = ev.allDay ? (zh()?'全天':'All day') : new Date(ev.start).toLocaleTimeString(zh()?'zh-CN':'en-US', {hour:'2-digit',minute:'2-digit'});
      html += `<div class="cal-detail-item cal-detail-ical">
        <span class="cal-detail-dot" style="background:${ev.color}"></span>
        <span class="cal-detail-time">${timeStr}</span>
        <span class="cal-detail-text">${_esc(ev.title)}</span>
        ${ev.location ? `<span class="cal-detail-loc">📍 ${_esc(ev.location)}</span>` : ''}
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

    panel.querySelector('.cal-detail-add')?.addEventListener('click', () => {
      if (window.TabFlowTodo && window.TabFlowTodo.showTodoModal) {
        window.TabFlowTodo.showTodoModal(null, page, null, null, new Date(dk + 'T12:00:00').getTime());
      }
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

    panel.querySelectorAll('.cal-detail-text').forEach(txt => {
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
      const allEvents = [
        ...icals.map(e => ({ title: e.title, start: e.start, end: e.end, color: e.color, type: 'ical' })),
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
        block.className = 'cal-time-event' + (ev.done ? ' cal-event-done' : '');
        block.style.cssText = `top:${top}px;height:${height}px;left:calc(${colIdx} * (100% / 7) + 48px + 2px);width:calc(100% / 7 - 6px);background:${ev.color}20;border-left:3px solid ${ev.color};`;
        block.innerHTML = `<span class="cal-ev-time">${fmt2(startD.getHours())}:${fmt2(startD.getMinutes())}</span><span class="cal-ev-title">${_esc(ev.title)}</span>`;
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
      cell.addEventListener('dblclick', () => {
        const dk = cell.dataset.date;
        const hour = cell.dataset.hour;
        if (window.TabFlowTodo && window.TabFlowTodo.showTodoModal) {
          const ts = new Date(dk + 'T' + fmt2(hour) + ':00:00').getTime();
          window.TabFlowTodo.showTodoModal(null, page, null, null, ts);
        }
      });
    });
  }

  // ---- Day View ----
  function buildDayView(content, page) {
    const d = calState.currentDate;
    const dk = dateKey(d);
    const todos = getTodosForDate(dk);
    const icals = getIcalEventsForDate(dk);
    const dayNames = getDayNames(false);

    let html = '<div class="cal-day-layout">';

    html += '<div class="cal-day-mini">';
    html += buildMiniMonth(d.getFullYear(), d.getMonth(), dk);
    html += '</div>';

    html += '<div class="cal-day-main">';
    html += `<div class="cal-day-title">${dayNames[d.getDay()]} ${zh() ? `${d.getMonth()+1}月${d.getDate()}日` : `${getShortMonthName(d.getMonth())} ${d.getDate()}`}</div>`;

    const allDay = [...icals.filter(e => e.allDay), ...todos.filter(t => { const td = new Date(t.dueDate); return td.getHours() === 0 && td.getMinutes() === 0; })];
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
      block.className = 'cal-time-event cal-day-event' + (ev.done ? ' cal-event-done' : '');
      block.style.cssText = `top:${startHour*48}px;height:${dur*48}px;background:${ev.color}20;border-left:3px solid ${ev.color}`;
      block.innerHTML = `<span class="cal-ev-time">${fmt2(startD.getHours())}:${fmt2(startD.getMinutes())} - ${fmt2(endD.getHours())}:${fmt2(endD.getMinutes())}</span><span class="cal-ev-title">${_esc(ev.title)}</span>`;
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
      cell.addEventListener('dblclick', () => {
        const hour = cell.dataset.hour;
        if (window.TabFlowTodo && window.TabFlowTodo.showTodoModal) {
          const ts = new Date(dk + 'T' + fmt2(hour) + ':00:00').getTime();
          window.TabFlowTodo.showTodoModal(null, page, null, null, ts);
        }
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
        if (hasTodos || hasIcal) cls += ' cal-year-has-event';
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

  function showToast(msg, type) {
    const existing = document.querySelector('.cal-toast');
    if (existing) existing.remove();
    const toast = document.createElement('div');
    toast.className = 'cal-toast cal-toast-' + type;
    toast.textContent = msg;
    document.body.appendChild(toast);
    requestAnimationFrame(() => toast.classList.add('show'));
    setTimeout(() => { toast.classList.remove('show'); setTimeout(() => toast.remove(), 300); }, 3000);
  }

  // ---- Subscription Panel ----
  function renderSubscriptionPanel(panel) {
    if (!panel) return;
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
    html += `<div class="cal-sub-actions"><button class="cal-sub-save" id="calSubSave">${zh()?'订阅':'Subscribe'}</button><button class="cal-sub-cancel" id="calSubCancel">${zh()?'取消':'Cancel'}</button></div>`;
    html += '</div>';

    html += '<div class="cal-sub-list" id="calSubList">';
    calState.subscriptions.forEach(sub => {
      html += `<div class="cal-sub-item" data-id="${sub.id}">
        <span class="cal-sub-dot" style="background:${sub.color}"></span>
        <span class="cal-sub-name">${_esc(sub.name)}</span>
        <span class="cal-sub-sync">${sub.lastFetched ? new Date(sub.lastFetched).toLocaleTimeString(zh()?'zh-CN':'en-US',{hour:'2-digit',minute:'2-digit'}) : '--'}</span>
        <label class="cal-sub-toggle"><input type="checkbox" ${sub.enabled?'checked':''} class="cal-sub-enabled" /><span class="cal-sub-slider"></span></label>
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
    panel.querySelector('#calSubAddBtn').addEventListener('click', () => {
      form.style.display = form.style.display === 'none' ? 'block' : 'none';
    });
    panel.querySelector('#calSubCancel')?.addEventListener('click', () => { form.style.display = 'none'; });

    panel.querySelectorAll('.cal-sub-color-dot').forEach(dot => {
      dot.addEventListener('click', () => {
        panel.querySelectorAll('.cal-sub-color-dot').forEach(d => d.classList.remove('active'));
        dot.classList.add('active');
      });
    });

    panel.querySelector('#calSubSave')?.addEventListener('click', async () => {
      const url = panel.querySelector('#calSubUrl').value.trim();
      const name = panel.querySelector('#calSubName').value.trim() || url.split('/').pop() || 'Calendar';
      const color = panel.querySelector('.cal-sub-color-dot.active')?.dataset.color || COLORS[0];
      if (!url) { showToast(zh()?'请输入日历链接':'Please enter a calendar URL', 'error'); return; }
      const saveBtn = panel.querySelector('#calSubSave');
      const origText = saveBtn.textContent;
      saveBtn.textContent = zh()?'订阅中...':'Subscribing...';
      saveBtn.disabled = true;
      saveBtn.style.opacity = '.6';
      const sub = { id: Date.now().toString(36), name, url, color, enabled: true, lastFetched: null };
      calState.subscriptions.push(sub);
      const ok = await fetchAndParseSubscription(sub);
      if (ok) {
        const evCount = (calState.icalEvents[sub.id] || []).length;
        showToast(zh()?`订阅成功！已加载 ${evCount} 个事件`:`Subscribed! ${evCount} events loaded`, 'success');
        await saveSubscriptions();
        await saveEventsCache();
        form.style.display = 'none';
        renderSubscriptionPanel(panel);
        const page = panel.closest('.cal-page');
        if (page) renderCalendarPage(page);
      } else {
        calState.subscriptions = calState.subscriptions.filter(s => s.id !== sub.id);
        const errDetail = sub._lastError ? ` (${sub._lastError})` : '';
        showToast(zh()?`订阅失败，请检查链接是否正确${errDetail}`:`Subscription failed. Check the URL.${errDetail}`, 'error');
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
      let cls = 'cal-home-day';
      if (item.other) cls += ' cal-home-other';
      if (isToday(item.date)) cls += ' cal-home-today';
      if (isWeekend(item.date)) cls += ' cal-home-we-day';
      html += `<div class="${cls}" data-date="${dk}">`;
      html += `<span class="cal-home-day-num">${item.date.getDate()}</span>`;
      if (icals.length || todos.length) {
        html += '<div class="cal-home-day-chips">';
        icals.slice(0, 2).forEach(ev => {
          html += `<div class="cal-home-chip" style="background:${ev.color}">${_esc(ev.title)}</div>`;
        });
        todos.slice(0, 2 - Math.min(icals.length, 2)).forEach(todo => {
          const color = PRIORITY_COLORS[todo.priority] || PRIORITY_COLORS.low;
          html += `<div class="cal-home-chip cal-home-chip-todo" style="border-left:2px solid ${color};opacity:${todo.done?0.4:1}">${_esc(todo.title)}</div>`;
        });
        const total = icals.length + todos.length;
        if (total > 2) html += `<div class="cal-home-chip-more">+${total - 2}</div>`;
        html += '</div>';
      }
      html += '</div>';
    });
    html += '</div>';
    html += '</div>';

    html += '<div class="cal-home-right">';
    const upcoming = [];
    for (let d = 0; d < 14; d++) {
      const day = new Date(now);
      day.setDate(day.getDate() + d);
      const dk = dateKey(day);
      const todos = getTodosForDate(dk).filter(t => !t.done);
      const icals = getIcalEventsForDate(dk);
      const items = [
        ...icals.map(e => ({ title: e.title, time: e.start, color: e.color, type: 'ical', allDay: e.allDay })),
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
        calState.selectedDate = cell.dataset.date;
        calState.currentDate = new Date(cell.dataset.date + 'T00:00:00');
        calState.view = 'month';
        if (_onNavigate) _onNavigate('calendar');
      });
    });
  }

  // ---- Public API ----
  return {
    async init(msg, t, esc, state, onNavigate) {
      _msg = msg; _t = t; _esc = esc; _state = state; _onNavigate = onNavigate;
      await loadSubscriptions();
      autoRefreshIfNeeded();
    },
    renderHomeWidget,
    renderCalendarPage,
    getTodosForDate,
    getEventsForDate: getIcalEventsForDate,
    refreshSubscriptions,
    get subscriptions() { return calState.subscriptions; }
  };
})();
