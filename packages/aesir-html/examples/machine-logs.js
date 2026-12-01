const messages = {
  ERROR: ['database connection lost', 'failed to write to disk', 'upstream service timeout'],
  WARN: ['slow query detected (1.2s)', 'retrying request (attempt 2/3)', 'cache miss rate above threshold'],
  INFO: ['request completed 200 OK', 'job finished successfully', 'configuration reloaded'],
  DEBUG: ['cache lookup key=user:42', 'payload size 2048 bytes', 'entering middleware chain']
};
const services = ['api', 'db', 'auth', 'cache', 'worker', 'scheduler'];
const pick = (items) => items[Math.floor(Math.random() * items.length)];
const rowHeight = 28;
const maxLogs = 100_000;
const minute = 60_000;
const archiveDuration = 14 * 24 * 60 * minute;
const archiveInterval = 5 * minute;
const utcDate = (time) => new Date(time).toISOString().slice(0, 10);
const startOfDay = '00:00';
const endOfDay = '23:59';
const dateFilter = /(?:^|\s)DATE:(\S*)/gi;
const dateEndpoint = /^(?:(?<day>\d{2})-(?<month>\d{2})-(?<year>\d{4})|(?<iso>\d{4}-\d{2}-\d{2}))(?:T(?<time>\d{2}:\d{2}))?$/i;
const displayDate = (date) => date.split('-').reverse().join('-');

function parseEndpoint(value, defaultTime) {
  const parts = dateEndpoint.exec(value)?.groups;
  if (!parts) return undefined;
  const date = parts.iso ?? `${parts.year}-${parts.month}-${parts.day}`;
  const time = parts.time ?? defaultTime;
  const stamp = `${date}T${time}`;
  const timestamp = Date.parse(`${stamp}:00Z`);
  if (!Number.isFinite(timestamp) || new Date(timestamp).toISOString().slice(0, 16) !== stamp) return undefined;
  return { date, time, timestamp };
}

function readLogSearch(value) {
  const [match, duplicate] = value.matchAll(dateFilter);
  const text = value.replace(dateFilter, '').trim();
  if (!match) return { text };
  if (duplicate) return { text, error: 'Use one DATE filter.' };

  const [first, last, extra] = match[1].split('..');
  const start = parseEndpoint(first, startOfDay);
  const end = parseEndpoint(last ?? first, endOfDay);
  if (extra !== undefined || !start || !end) return { text, error: 'Use DATE:DD-MM-YYYY or choose a period in the calendar.' };
  if (start.timestamp > end.timestamp) return { text, error: 'End time must be on or after the start.' };
  return { text, range: { start, end } };
}

function pickerDateFilter({ start, end }, startTime, endTime) {
  const from = displayDate(start) + (startTime === startOfDay ? '' : `T${startTime}`);
  const to = displayDate(end || start) + (endTime === endOfDay ? '' : `T${endTime}`);
  if (from === to && startTime === startOfDay) return `DATE:${from}`;
  return `DATE:${from}..${to}`;
}

function parsePickerDate(value) {
  const date = value.trim();
  if (!date) return '';
  return date.length === 10 ? parseEndpoint(date, startOfDay)?.date : undefined;
}

function demoLog(time = Date.now()) {
  const chance = Math.random();
  const level = chance < 0.05 ? 'ERROR' : chance < 0.2 ? 'WARN' : chance < 0.65 ? 'INFO' : 'DEBUG';
  return { time, level, message: `[${pick(services)}] ${pick(messages[level])}` };
}

function highlight(target, text, query) {
  const match = query?.exec(text);
  if (!match) {
    target.textContent = text;
    return;
  }

  const mark = document.createElement('mark');
  mark.textContent = match[0];
  target.append(text.slice(0, match.index), mark, text.slice(match.index + match[0].length));
}

function setupSearchHighlight(input) {
  const style = document.createElement('style');
  style.textContent = `
    .aesir-input__control:has(.log-search-highlight) {
      position: relative;
      display: grid;
      grid-template-columns: auto minmax(0, 1fr);
    }
    input:has(+ .log-search-highlight) {
      position: relative;
      grid-column: 2;
      z-index: 1;
    }
    .log-search-highlight:not([hidden]) {
      position: absolute;
      grid-column: 2;
      inset-block: 0;
      inset-inline: var(--ds-spacing-2) var(--ds-spacing-3);
      display: flex;
      align-items: center;
      overflow: hidden;
      pointer-events: none;
      white-space: pre;
      font: var(--aesir-input-font-size)/var(--ds-font-line-height-sm) var(--ds-font-family-sans);
      letter-spacing: normal;
    }
    .log-search-highlight > span { flex: none; }
    @media (forced-colors: none) {
      input:has(+ .log-search-highlight:not([hidden])) {
        color: transparent;
        caret-color: var(--ds-foreground);
      }
    }
    @media (forced-colors: active) {
      .log-search-highlight:not([hidden]) { display: none; }
    }
  `;
  const mirror = document.createElement('span');
  mirror.className = 'log-search-highlight';
  mirror.setAttribute('aria-hidden', 'true');
  const text = mirror.appendChild(document.createElement('span'));
  input.after(mirror, style);

  let composing = false;
  const syncScroll = () => (mirror.scrollLeft = input.scrollLeft);

  function update() {
    const parts = input.value.split(/(?<!\S)(DATE:)/gi);
    mirror.hidden = parts.length === 1 || composing || (input.matches(':focus') && input.selectionStart !== input.selectionEnd);
    if (mirror.hidden) return;
    const highlighted = document.createDocumentFragment();
    for (const [index, part] of parts.entries()) {
      if (index % 2 === 0) {
        highlighted.append(part);
        continue;
      }
      const prefix = document.createElement('span');
      prefix.style.color = 'var(--ds-foreground-muted-blue)';
      prefix.textContent = part;
      highlighted.append(prefix);
    }
    text.replaceChildren(highlighted);
    syncScroll();
  }

  for (const type of ['input', 'select', 'selectionchange', 'focus', 'blur']) input.addEventListener(type, update);
  for (const type of ['compositionstart', 'compositionend']) {
    input.addEventListener(type, () => {
      composing = type === 'compositionstart';
      update();
    });
  }
  input.addEventListener('scroll', syncScroll);
  update();
  return update;
}

export function setupMachineLogs(panel) {
  const searchField = panel.querySelector('#log-search');
  const search = searchField.shadowRoot.querySelector('input');
  search.setAttribute('aria-label', 'Search logs');
  const updateSearchHighlight = setupSearchHighlight(search);
  const viewport = panel.querySelector('#log-scroll');
  const lines = panel.querySelector('#log-lines');
  const empty = panel.querySelector('#log-empty');
  const count = panel.querySelector('#log-count');
  const status = panel.querySelector('#log-state');
  const followSwitch = panel.querySelector('#log-follow');
  const pauseButton = panel.querySelector('#log-pause');
  const streamToggle = pauseButton.shadowRoot.querySelector('button');
  const streamIcon = pauseButton.querySelector('aesir-icon');
  const streamLabel = panel.querySelector('#log-pause-label');
  const rangePopover = panel.querySelector('#log-history');
  const rangeTrigger = panel.querySelector('#log-history-trigger');
  const periodLabel = panel.querySelector('#log-period-label');
  const clearRange = panel.querySelector('#log-history-clear');
  const calendar = panel.querySelector('#log-calendar');
  const startDate = panel.querySelector('#log-range-start-date');
  const endDate = panel.querySelector('#log-range-end-date');
  const startTime = panel.querySelector('#log-range-start');
  const endTime = panel.querySelector('#log-range-end');
  const startDateInput = startDate.shadowRoot.querySelector('input');
  const endDateInput = endDate.shadowRoot.querySelector('input');
  startDateInput.setAttribute('aria-label', 'Start date (UTC)');
  endDateInput.setAttribute('aria-label', 'End date (UTC)');
  startTime.shadowRoot.querySelector('input').setAttribute('aria-label', 'Start time (UTC)');
  endTime.shadowRoot.querySelector('input').setAttribute('aria-label', 'End time (UTC)');
  const rangeFields = panel.querySelector('.log-range-fields');
  const rangeError = panel.querySelector('#log-range-error');
  const rangeSelection = panel.querySelector('#log-range-selection');
  const applyRange = panel.querySelector('#log-range-apply');
  const allLevels = Object.keys(messages);
  const levels = new Set(allLevels);
  const controls = Array.from(panel.querySelectorAll('.log-levels aesir-button'), (element) => ({
    element,
    button: element.shadowRoot.querySelector('button'),
    level: element.dataset.level
  }));
  const now = Date.now();
  const archiveStart = now - archiveDuration;
  const archive = Array.from({ length: archiveDuration / archiveInterval }, (_, index) => demoLog(archiveStart + index * archiveInterval));
  const logs = Array.from({ length: 30_000 }, (_, index) => demoLog(now - (30_000 - index) * 150));
  const formatCount = new Intl.NumberFormat();
  const formatDates = new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeZone: 'UTC' });
  const shortDate = new Intl.DateTimeFormat(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  const formatTime = new Intl.DateTimeFormat(undefined, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23', timeZone: 'UTC' });
  let visible = logs.slice();
  let history;
  let query;
  let follow = true;
  let paused = false;
  let timer;
  let frame;

  lines.style.setProperty('--log-row-height', `${rowHeight}px`);
  const passes = (entry) => levels.has(entry.level) && (!query || query.test(entry.level) || query.test(entry.message));
  const currentLogs = () => history?.entries ?? logs;

  function createRow(entry, index) {
    const row = document.createElement('div');
    row.className = 'log-row';
    row.style.top = `${index * rowHeight}px`;
    const time = document.createElement('time');
    time.dateTime = new Date(entry.time).toISOString();
    time.textContent = history ? time.dateTime.slice(0, 23).replace('T', ' ') : time.dateTime.slice(11, 23);
    time.title = time.dateTime;
    const level = document.createElement('span');
    level.dataset.level = entry.level;
    highlight(level, entry.level, query);
    const message = document.createElement('span');
    message.className = 'log-message';
    message.title = entry.message;
    highlight(message, entry.message, query);
    row.append(time, level, message);
    return row;
  }

  function render() {
    frame = undefined;
    if (panel.hidden) return;
    const start = Math.max(0, Math.floor(viewport.scrollTop / rowHeight) - 10);
    const end = Math.min(visible.length, Math.ceil((viewport.scrollTop + viewport.clientHeight) / rowHeight) + 10);
    const fragment = document.createDocumentFragment();
    for (let index = start; index < end; index++) fragment.append(createRow(visible[index], index));
    lines.replaceChildren(fragment);
  }

  function requestRender() {
    frame ??= requestAnimationFrame(render);
  }

  function update() {
    lines.style.height = `${visible.length * rowHeight}px`;
    empty.hidden = visible.length > 0;
    count.textContent = `${formatCount.format(visible.length)} / ${formatCount.format(currentLogs().length)} lines`;
    if (!history && follow && !panel.hidden) viewport.scrollTop = viewport.scrollHeight;
    requestRender();
  }

  function filter() {
    visible = currentLogs().filter(passes);
    if (history || !follow) viewport.scrollTop = 0;
    update();
  }

  function append(entries) {
    logs.push(...entries);
    if (logs.length > maxLogs) {
      const dropped = logs.splice(0, logs.length - maxLogs);
      if (history) return;
      if (!follow && !panel.hidden) viewport.scrollTop -= dropped.filter(passes).length * rowHeight;
      visible = logs.filter(passes);
    } else if (!history) {
      visible.push(...entries.filter(passes));
    }
    if (!history) update();
  }

  function formatPeriod({ start, end }) {
    const year = utcDate(Date.now()).slice(0, 4);
    const formatDate = start.date.startsWith(year) && end.date.startsWith(year) ? shortDate : formatDates;
    const { timestamp: from } = start;
    const { timestamp: to } = end;
    if (start.time === startOfDay && end.time === endOfDay) return formatDate.formatRange(from, to);
    if (start.date === end.date) return `${formatDate.format(from)}, ${formatTime.formatRange(from, to)}`;
    const endpoint = ({ timestamp, time }, defaultTime) => formatDate.format(timestamp) + (time === defaultTime ? '' : `, ${formatTime.format(timestamp)}`);
    return `${endpoint(start, startOfDay)} – ${endpoint(end, endOfDay)}`;
  }

  function updateMode() {
    const historical = Boolean(history);
    const live = !historical && !paused;
    panel.toggleAttribute('data-history', historical);
    empty.textContent = history && !history.entries.length ? 'No logs in this time range.' : 'No logs match your filters.';
    const period = history ? formatPeriod(history) : '';
    periodLabel.textContent = period || 'Select period';
    rangeTrigger.title = period;
    clearRange.hidden = !historical;
    followSwitch.hidden = historical;
    pauseButton.variant = live ? 'accent' : 'outline';
    pauseButton.title = historical ? 'Return to live logs' : paused ? 'Resume stream' : 'Pause stream';
    streamToggle.setAttribute('aria-pressed', String(live));
    streamIcon.name = live ? 'pause' : 'circle-play';
    streamLabel.textContent = !historical && paused ? 'Paused' : 'Live';
    status.textContent = historical ? 'History' : `Simulated stream · ${streamLabel.textContent}`;
  }

  function closeRange() {
    rangePopover.open = false;
    rangeTrigger.shadowRoot.querySelector('button').focus();
  }

  function announceDates({ start, end }) {
    rangeSelection.textContent = start ? formatDates.formatRange(Date.parse(start), Date.parse(end || start)) : 'Date selection cleared';
  }

  function showSelectedDates({ start, end }) {
    startDate.value = displayDate(start);
    endDate.value = displayDate(end);
    announceDates({ start, end });
    applyRange.disabled = !start;
    rangeError.hidden = true;
  }

  function fillPicker(range) {
    calendar.value = { start: range?.start.date ?? '', end: range?.end.date ?? '' };
    startTime.value = range?.start.time ?? startOfDay;
    endTime.value = range?.end.time ?? endOfDay;
    showSelectedDates(calendar.value);
  }

  function readPickerDates() {
    return { start: parsePickerDate(startDateInput.value), end: parsePickerDate(endDateInput.value) };
  }

  rangeFields.addEventListener('input', ({ target }) => {
    rangeError.hidden = true;
    if (target !== startDate && target !== endDate) return;
    applyRange.disabled = !startDateInput.value.trim();
    const dates = readPickerDates();
    if (dates.start === undefined || dates.end === undefined || (dates.end && (!dates.start || dates.end < dates.start))) return;
    calendar.value = dates;
    announceDates(dates);
  });

  function applySearch(value, { reportError = false, refresh = false } = {}) {
    const { text, range, error } = readLogSearch(value);
    searchField.error = reportError ? error : undefined;
    if (error) return error;

    query = text ? new RegExp(text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'iu') : undefined;
    const from = range?.start.timestamp;
    const to = range?.end.timestamp;
    if (refresh || from !== history?.start.timestamp || to !== history?.end.timestamp) {
      if (range) {
        const inRange = (entry) => entry.time >= from && entry.time < to + minute;
        const entries = archive.filter((entry) => entry.time < logs[0].time && inRange(entry)).concat(logs.filter(inRange));
        history = { ...range, entries };
      } else {
        history = undefined;
      }
      updateMode();
    }
    filter();
    return undefined;
  }

  function setDateFilter(clause = '') {
    const value = [clause, readLogSearch(search.value).text].filter(Boolean).join(' ');
    const error = applySearch(value, { refresh: true });
    if (error) return error;
    searchField.value = value;
    if (clause) {
      search.setSelectionRange(0, 0);
      search.scrollLeft = 0;
    }
    updateSearchHighlight();
  }

  rangeTrigger.addEventListener('click', () => {
    if (rangePopover.open) return;
    calendar.min = utcDate(archiveStart);
    calendar.max = utcDate(Date.now());
    fillPicker(history);
  });
  calendar.addEventListener('select', ({ detail }) => showSelectedDates(detail));
  clearRange.addEventListener('click', () => {
    closeRange();
    setDateFilter();
  });
  panel.querySelector('#log-range-reset').addEventListener('click', () => fillPicker());
  panel.querySelector('#log-range-cancel').addEventListener('click', closeRange);
  function applyPickerRange() {
    const dates = readPickerDates();
    const start = startTime.value;
    const end = endTime.value;
    let error;
    if (dates.start === undefined || dates.end === undefined) error = 'Enter dates as DD-MM-YYYY.';
    else if (!dates.start || !start || !end) error = 'Choose a start date and enter both times.';
    else error = setDateFilter(pickerDateFilter(dates, start, end));
    rangeError.textContent = error ?? '';
    rangeError.hidden = !error;
    if (error) return;

    closeRange();
  }

  applyRange.addEventListener('click', applyPickerRange);
  rangeFields.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter' || applyRange.disabled) return;
    event.preventDefault();
    applyPickerRange();
  });

  updateMode();

  search.addEventListener('input', () => applySearch(search.value));
  search.addEventListener('keydown', (event) => {
    if (event.key === 'Enter') applySearch(search.value, { reportError: true });
  });
  function updateLevelControls() {
    for (const { element, button, level } of controls) {
      const enabled = level ? levels.has(level) : levels.size === allLevels.length;
      element.toggleAttribute('data-enabled', enabled);
      button.setAttribute('aria-pressed', String(enabled));
    }
  }

  updateLevelControls();
  for (const { element, level } of controls) {
    element.addEventListener('click', () => {
      if (!level) {
        for (const entry of allLevels) levels.add(entry);
      } else if (!levels.delete(level)) {
        levels.add(level);
      }
      updateLevelControls();
      filter();
    });
  }
  followSwitch.addEventListener('checkedchange', ({ detail }) => {
    follow = detail.checked;
    update();
  });
  viewport.addEventListener('scroll', () => {
    if (!history && follow && viewport.scrollHeight - viewport.scrollTop - viewport.clientHeight > rowHeight) {
      follow = false;
      followSwitch.checked = false;
    }
    requestRender();
  });
  pauseButton.addEventListener('click', () => {
    if (history) {
      paused = false;
      follow = true;
      followSwitch.checked = true;
      setDateFilter();
      return;
    }
    paused = !paused;
    updateMode();
  });
  const resize = new ResizeObserver(requestRender);
  resize.observe(viewport);

  return {
    show() {
      update();
      timer ??= setInterval(() => {
        if (!paused) append(Array.from({ length: 1 + Math.floor(Math.random() * 8) }, () => demoLog()));
      }, 150);
    },
    hide() {
      rangePopover.open = false;
      clearInterval(timer);
      timer = undefined;
    },
    record(message, level) {
      append([{ time: Date.now(), level, message: `[scheduler] ${message}` }]);
    },
    destroy() {
      clearInterval(timer);
      cancelAnimationFrame(frame);
      resize.disconnect();
    }
  };
}
