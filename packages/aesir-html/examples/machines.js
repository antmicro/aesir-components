import { setupMachineLogs } from './machine-logs.js';

const $ = (selector) => document.querySelector(selector);
await Promise.all(
  ['aesir-dialog', 'aesir-input', 'aesir-dropdown', 'aesir-date-picker', 'aesir-calendar', 'aesir-popover', 'aesir-status-bar', 'aesir-button', 'aesir-alert', 'aesir-toaster', 'aesir-tooltip', 'aesir-tabs', 'aesir-button-group', 'aesir-switch'].map((tag) => customElements.whenDefined(tag))
);
await new Promise(requestAnimationFrame);

const tabs = $('#machine-tabs');
const sections = Object.fromEntries(['overview', 'events', 'logs'].map((name) => [name, $(`#machine-${name}`)]));
const logs = setupMachineLogs(sections.logs);
const breadcrumb = $('aesir-breadcrumb');
const breadcrumbItems = JSON.parse(breadcrumb.getAttribute('items')).slice(0, -1);

function showSection(value) {
  for (const [section, panel] of Object.entries(sections)) panel.hidden = section !== value;
  breadcrumb.items = [...breadcrumbItems, { label: sections[value].getAttribute('aria-label') }];
  if (value === 'logs') logs.show();
  else logs.hide();
}

tabs.addEventListener('change', ({ detail: { value } }) => showSection(value));
$('#view-machine-events').addEventListener('click', () => {
  tabs.value = 'events';
  showSection('events');
  sections.events.focus();
});

const recentEventList = $('#recent-machine-events');
const eventList = $('#machine-event-list');
const eventTemplate = $('#machine-event-row');
const eventTypes = { boot: ['Boot', 'power'], shutdown: ['Shutdown', 'power'], reboot: ['Reboot', 'rotate-cw'] };
const bootMetadata = { kernel: 'Linux 6.12', firmware: '1.14.2' };
const textElement = (tag, textContent) => Object.assign(document.createElement(tag), { textContent });

function addMachineEvent({ type, timestamp, metadata, session_id }) {
  const [label, icon] = eventTypes[type];
  const row = eventTemplate.content.firstElementChild.cloneNode(true);
  row.querySelector('.event-icon').setAttribute('name', icon);
  row.querySelector('.event-type').textContent = label;
  const time = row.querySelector('time');
  time.dateTime = new Date(timestamp).toISOString();
  time.textContent = `${time.dateTime.slice(0, 19).replace('T', ' ')} UTC`;
  const details = row.querySelector('dl');
  const fields = Object.entries(metadata ?? {});
  if (session_id) fields.unshift(['session_id', session_id]);
  for (const [key, value] of fields) {
    details.append(textElement('dt', key), textElement('dd', typeof value === 'string' ? value : JSON.stringify(value)));
  }
  eventList.prepend(row);
  recentEventList.prepend(row.cloneNode(true));
  if (recentEventList.children.length > 3) recentEventList.lastElementChild.remove();
}

const dialog = $('#schedule-dialog');
const scheduleLayout = new ResizeObserver(([entry]) => {
  entry.target.classList.toggle('is-compact', entry.contentRect.width < 960);
  entry.target.classList.toggle('is-narrow', entry.contentRect.width <= 440);
});
scheduleLayout.observe($('#scheduled-section'));
const actionField = $('#schedule-action');
const repeatField = $('#schedule-repeat');
const dateField = $('#schedule-date');
const timeField = $('#schedule-time');
const labels = { reboot: 'Reboot', shutdown: 'Shutdown', 'power-on': 'Power on' };
const repeats = { once: 'Once', daily: 'Every day', weekdays: 'Weekdays', weekly: 'Every week' };
const storageKey = 'aesir-machines-demo-schedules-v1';
const formatDate = (time) => new Intl.DateTimeFormat(undefined, { dateStyle: 'medium', timeStyle: 'short' }).format(time);
const localDate = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`;
const localTime = (date) => `${String(date.getHours()).padStart(2, '0')}:${String(date.getMinutes()).padStart(2, '0')}`;
const toast = (title) => window.Aesir.toast.success(title);
let schedules = [];
let showHistory = false;
let editingId = null;
let originalDraft = null;
let selectedAction = 'reboot';
let selectedRepeat = 'once';
let busy = false;
let immediate = null;
let online = true;
let statusEvents = [{ time: new Date(Date.now() - 3600000).toISOString(), online: true, label: 'Machine online' }];

try {
  const saved = JSON.parse(localStorage.getItem(storageKey) || '[]');
  if (Array.isArray(saved)) schedules = saved.filter((item) => typeof item.id === 'string' && Object.hasOwn(labels, item.action) && Object.hasOwn(repeats, item.repeat) && Number.isFinite(item.at));
} catch {
  // Storage is optional: the example also works without browser persistence.
}

if (!schedules.some((item) => item.id === 'system-update')) {
  schedules.push({ id: 'system-update', name: 'System update', action: 'reboot', repeat: 'once', at: Date.now() + 86400000, locked: true });
}

function record(label, status, isOnline = online) {
  logs.record(label, status === 'degraded' ? 'WARN' : 'INFO');
  statusEvents = [...statusEvents.slice(-59), { time: new Date().toISOString(), online: isOnline, status, label }];
  $('#machine-status').items = statusEvents;
}

function nextOccurrence(schedule, after) {
  const next = new Date(schedule.at);
  do {
    next.setDate(next.getDate() + (schedule.repeat === 'weekly' ? 7 : 1));
  } while (next.getTime() <= after || (schedule.repeat === 'weekdays' && [0, 6].includes(next.getDay())));
  return next.getTime();
}

function scheduleActionCell({ action, name, repeat }) {
  const cell = document.createElement('td');
  const info = document.createElement('div');
  info.className = 'schedule-row__info';
  const icon = document.createElement('aesir-icon');
  icon.setAttribute('name', repeat === 'once' ? 'clock' : 'refresh-cw');
  icon.setAttribute('size', '16');
  const text = document.createElement('div');
  text.append(textElement('span', labels[action]));
  if (name) {
    const subtitle = textElement('span', name);
    subtitle.className = 'schedule-row__name';
    text.append(subtitle);
  }
  info.append(icon, text);
  cell.append(info);
  return cell;
}

function render() {
  try {
    localStorage.setItem(storageKey, JSON.stringify(schedules));
  } catch {
    /* In-memory fallback. */
  }
  const list = $('#scheduled-list');
  const archived = (item) => item.enabled === false && item.status !== 'running' && !(item.completedAt && Date.now() - item.completedAt < 10000);
  const visible = schedules.filter((item) => archived(item) === showHistory);
  const now = Date.now();
  const upcoming = schedules.filter((item) => item.enabled !== false && item.status !== 'running' && item.at > now).sort((a, b) => a.at - b.at);
  $('#overview-upcoming').hidden = !upcoming.length;
  const upcomingList = $('#overview-upcoming-list');
  upcomingList.replaceChildren();
  for (const schedule of upcoming) {
    const row = upcomingList.insertRow();
    row.append(scheduleActionCell(schedule), textElement('td', formatDate(schedule.at)));
  }
  $('#scheduled-section').hidden = !schedules.length;
  $('#schedule-history').setAttribute('aria-pressed', String(showHistory));
  $('#schedule-active').setAttribute('aria-pressed', String(!showHistory));
  $('#schedule-history').setAttribute('variant', showHistory ? 'secondary' : 'outline');
  $('#schedule-active').setAttribute('variant', showHistory ? 'outline' : 'secondary');
  $('#schedule-table').hidden = !visible.length;
  $('#schedule-empty').hidden = !!visible.length;
  $('#schedule-empty').textContent = showHistory ? 'No past runs.' : 'No upcoming events.';
  list.replaceChildren();
  for (const schedule of visible.sort((a, b) => (showHistory ? (b.lastRun || b.at) - (a.lastRun || a.at) : a.at - b.at))) {
    const row = document.createElement('tr');
    row.className = 'schedule-row';
    const actionCell = scheduleActionCell(schedule);
    const repeatCell = document.createElement('td');
    repeatCell.textContent = repeats[schedule.repeat];
    repeatCell.dataset.label = 'Schedule';
    const lastCell = document.createElement('td');
    lastCell.dataset.label = 'Last run';
    lastCell.textContent = schedule.lastRun ? formatDate(schedule.lastRun) : '—';
    const nextCell = document.createElement('td');
    nextCell.dataset.label = 'Next run';
    nextCell.textContent = schedule.enabled === false ? '—' : formatDate(schedule.at);
    const statusCell = document.createElement('td');
    const status = document.createElement('span');
    status.className = 'schedule-status';
    status.dataset.status = schedule.status || 'pending';
    status.textContent =
      { pending: 'Scheduled', running: 'Running', success: 'Success', skipped: 'Skipped', missed: 'Missed', failed: 'Failed', interrupted: 'Interrupted' }[status.dataset.status] || 'Scheduled';
    statusCell.append(status);
    const optionsCell = document.createElement('td');
    const menu = document.createElement('aesir-dropdown');
    menu.setAttribute('label', 'Scheduled event options');
    menu.items = [
      { value: 'edit', label: 'Edit', icon: 'square-pen', disabled: schedule.status === 'running' },
      { value: 'cancel', label: 'Cancel schedule', icon: 'trash', variant: 'destructive', disabled: schedule.status === 'running' }
    ];
    const button = document.createElement('aesir-button');
    // Custom Elements apply their initial props after mounting; do not animate that setup.
    button.style.setProperty('--ds-motion-duration-fast', '0ms');
    button.setAttribute('variant', 'ghost');
    button.setAttribute('size', 'icon-sm');
    if (schedule.enabled === false && schedule.status !== 'running') {
      button.innerHTML = '<aesir-icon name="trash" size="16"></aesir-icon><span class="sr-only">Remove history entry</span>';
      button.addEventListener('click', () => {
        schedules = schedules.filter((item) => item.id !== schedule.id);
        render();
      });
      optionsCell.append(button);
    } else if (schedule.locked) {
      const tooltip = document.createElement('aesir-tooltip');
      tooltip.style.textAlign = 'center';
      tooltip.setAttribute('content', 'Required system-update reboot. Cannot be cancelled.');
      const trigger = document.createElement('span');
      trigger.tabIndex = 0;
      trigger.setAttribute('role', 'button');
      trigger.setAttribute('aria-label', 'Options for system update reboot unavailable');
      trigger.setAttribute('aria-disabled', 'true');
      button.disabled = true;
      button.innerHTML = '<aesir-icon name="ellipsis" size="16"></aesir-icon>';
      trigger.append(button);
      tooltip.append(trigger);
      optionsCell.append(tooltip);
    } else {
      button.innerHTML = '<aesir-icon name="ellipsis" size="16"></aesir-icon><span class="sr-only"></span>';
      button.querySelector('span').textContent = `Options for ${labels[schedule.action]} scheduled ${formatDate(schedule.at)}`;
      menu.append(button);
      menu.addEventListener('select', ({ detail }) => {
        if (detail.value === 'edit') openScheduler(schedule.action, schedule);
        else if (detail.value === 'cancel') cancel(schedule.id);
      });
      optionsCell.append(menu);
    }
    row.append(actionCell, repeatCell, lastCell, nextCell, statusCell, optionsCell);
    list.append(row);
    requestAnimationFrame(() => requestAnimationFrame(() => button.style.removeProperty('--ds-motion-duration-fast')));
  }
}

function cancel(id) {
  const schedule = schedules.find((item) => item.id === id);
  if (!schedule || schedule.locked) return;
  schedules = schedules.filter((item) => item.id !== id);
  record(`${labels[schedule.action]} schedule cancelled`, 'operational');
  render();
  toast(`${labels[schedule.action]} schedule cancelled`);
}

function draft() {
  const at = new Date(`${dateField.value}T${timeField.value}:00`);
  return { id: editingId || crypto.randomUUID(), name: ($('#schedule-name').value || '').trim(), action: selectedAction, repeat: selectedRepeat, at: at.getTime() };
}

function updateDropdowns() {
  $('#action-label').textContent = labels[selectedAction];
  $('#repeat-label').textContent = repeats[selectedRepeat];
  actionField.items = Object.entries(labels).map(([value, label]) => ({ value, label, role: 'menuitemradio', checked: value === selectedAction }));
  repeatField.items = Object.entries(repeats).map(([value, label]) => ({ value, label, role: 'menuitemradio', checked: value === selectedRepeat }));
}

function preview() {
  const value = draft();
  $('#schedule-save').disabled = unchanged(value);
  $('#schedule-preview').textContent = Number.isFinite(value.at) ? `${labels[value.action]} · ${formatDate(value.at)} · ${repeats[value.repeat]}` : 'Choose a date and time.';
  $('#schedule-error').hidden = true;
}

function unchanged(value) {
  return originalDraft !== null && value.name === originalDraft.name && value.action === originalDraft.action && value.repeat === originalDraft.repeat && value.at === originalDraft.at;
}

function openScheduler(action = 'reboot', schedule) {
  if (schedule?.locked) return;
  editingId = schedule?.id ?? null;
  const at = new Date(schedule?.enabled !== false && schedule?.at > Date.now() ? schedule.at : Date.now() + 60000);
  dialog.title = schedule ? 'Edit scheduled event' : 'Schedule event';
  selectedAction = action;
  selectedRepeat = schedule?.repeat ?? 'once';
  $('#schedule-name').value = schedule?.name || '';
  updateDropdowns();
  dateField.value = localDate(at);
  dateField.min = localDate(new Date());
  timeField.value = localTime(at);
  originalDraft = schedule && schedule.enabled !== false ? draft() : null;
  $('#schedule-save').textContent = schedule ? 'Save changes' : 'Schedule event';
  preview();
  dialog.open = true;
}

// Keep Escape scoped to this modal, even if another page overlay still owns a layer.
dialog.addEventListener('keydown', (event) => {
  if (event.key !== 'Escape' || !dialog.open || [actionField, repeatField, dateField].some((field) => field.open)) return;
  event.preventDefault();
  event.stopPropagation();
  dialog.open = false;
}, { capture: true });

$('#schedule-save').addEventListener('click', () => {
  const value = draft();
  if (unchanged(value)) return;
  const date = new Date(value.at);
  let error = '';
  if (!Number.isFinite(value.at) || localDate(date) !== dateField.value || localTime(date) !== timeField.value) error = 'Choose a valid local date and time.';
  else if (value.at <= Date.now()) error = 'Choose a time in the future.';
  else if (value.repeat === 'weekdays' && [0, 6].includes(date.getDay())) error = 'Choose a weekday for the first occurrence.';
  else if (schedules.some((item) => item.enabled !== false && item.id !== value.id && item.at === value.at)) error = 'Another event is already scheduled at this time.';
  if (error) {
    $('#schedule-error').textContent = error;
    $('#schedule-error').hidden = false;
    return;
  }
  const previous = schedules.find((item) => item.id === value.id);
  schedules = [...schedules.filter((item) => item.id !== value.id), { ...previous, ...value, enabled: true }];
  showHistory = false;
  record(`${labels[value.action]} scheduled for ${formatDate(value.at)}`, 'maintenance');
  dialog.open = false;
  render();
  window.Aesir.toast({
    title: `${labels[value.action]} scheduled`,
    description: `${formatDate(value.at)} · ${repeats[value.repeat]}`,
    duration: 4000,
    action: { label: 'Cancel', onClick: () => cancel(value.id) }
  });
});

async function run(schedule, toastId) {
  const started = Date.now();
  if (schedule.id) {
    schedule.lastRun = started;
    schedule.status = 'running';
    render();
  }
  busy = true;
  $('#reboot').disabled = true;
  $('#shutdown').disabled = true;
  try {
    if ((schedule.action === 'power-on' && online) || (schedule.action !== 'power-on' && !online)) {
      record(`${labels[schedule.action]} skipped: machine already ${online ? 'online' : 'offline'}`, 'degraded');
      const message = { title: 'Action skipped', description: `Machine is already ${online ? 'online' : 'offline'}.`, action: undefined, duration: 4000 };
      if (toastId !== undefined) window.Aesir.toast.update(toastId, message);
      else window.Aesir.toast(message);
      schedule.status = 'skipped';
      return;
    }
    const loading = {
      title: schedule.action === 'reboot' ? 'Rebooting machine…' : schedule.action === 'power-on' ? 'Powering on machine…' : 'Shutting down machine…',
      description:
        schedule.action === 'reboot'
          ? 'Waiting for render-01 to come back online.'
          : schedule.action === 'power-on'
            ? 'Waiting for render-01 to come online.'
            : 'Saving state and powering off render-01.',
      variant: 'loading',
      action: undefined,
      duration: 0
    };
    if (toastId === undefined) toastId = window.Aesir.toast(loading);
    else window.Aesir.toast.update(toastId, loading);
    online = schedule.action === 'power-on';
    record(`${labels[schedule.action]} started (demo)`, 'maintenance');
    if (schedule.action === 'reboot') {
      await new Promise((resolve) => setTimeout(resolve, 8000));
      online = true;
    } else await new Promise((resolve) => setTimeout(resolve, 1200));
    const badge = $('.title aesir-badge');
    badge.textContent = online ? 'Online' : 'Offline';
    badge.setAttribute('variant', online ? 'success' : 'default');
    record(`${labels[schedule.action]} completed (demo)`, online ? 'operational' : 'outage');
    schedule.status = 'success';
    const type = schedule.action === 'power-on' ? 'boot' : schedule.action;
    const metadata = type === 'boot' ? { ...bootMetadata } : {};
    metadata.source = schedule.id ? 'Scheduled' : 'Manual';
    if (schedule.name) metadata.schedule = schedule.name;
    addMachineEvent({ type, timestamp: Date.now(), metadata });
    window.Aesir.toast.update(toastId, {
      title: online ? 'Machine is online' : 'Machine shut down',
      description: schedule.action === 'reboot' ? 'render-01 restarted successfully.' : online ? 'render-01 powered on successfully.' : 'render-01 is now offline.',
      variant: 'success',
      duration: 4000
    });
  } catch (error) {
    schedule.status = 'failed';
    window.Aesir.toast({ title: 'Scheduled event failed', description: error.message, variant: 'destructive' });
  } finally {
    if (schedule.id) {
      schedule.completedAt = Date.now();
      render();
    }
    busy = false;
    $('#reboot').disabled = !online;
    $('#shutdown').disabled = false;
    $('#shutdown').innerHTML = `<aesir-icon name="power" size="16"></aesir-icon>${online ? 'Shutdown' : 'Power on'}`;
  }
}

// Never replay destructive actions missed while the page was closed.
const missed = schedules.filter((item) => item.enabled !== false && item.at <= Date.now());
for (const schedule of missed) {
  if (schedule.repeat !== 'once') schedule.at = nextOccurrence(schedule, Date.now());
  else schedule.enabled = false;
  schedule.status = schedule.status === 'running' ? 'interrupted' : 'missed';
}
for (const schedule of schedules) if (schedule.status === 'running') schedule.status = 'interrupted';
if (missed.length) window.Aesir.toast({ title: 'Missed schedules', description: `${missed.length} past occurrence(s) skipped. No actions were replayed.` });

$('#timezone').textContent = Intl.DateTimeFormat().resolvedOptions().timeZone;
$('#schedule-new').addEventListener('click', () => openScheduler());
$('#schedule-history').addEventListener('click', () => {
  showHistory = true;
  render();
});
$('#schedule-active').addEventListener('click', () => {
  showHistory = false;
  render();
});
$('#reboot').addEventListener('click', () => {
  if (online) runNow('reboot');
});
$('#shutdown').addEventListener('click', () => {
  runNow(online ? 'shutdown' : 'power-on');
});
function runNow(action) {
  if (busy || immediate) return;
  $('#reboot').disabled = true;
  $('#shutdown').disabled = true;
  const actionAt = Date.now() + 5000;
  let seconds = 5;
  const countdown = (remaining) => `render-01 will ${action === 'reboot' ? 'reboot' : action === 'shutdown' ? 'shut down' : 'power on'} in ${remaining} seconds.`;
  const toastId = window.Aesir.toast({
    title: `${labels[action]} requested`,
    description: countdown(seconds),
    duration: 0,
    action: {
      label: 'Undo',
      onClick: () => {
        if (!immediate) return;
        clearInterval(immediate);
        immediate = null;
        $('#reboot').disabled = !online;
        $('#shutdown').disabled = false;
        record(`${labels[action]} cancelled`, 'operational');
        window.Aesir.toast.update(toastId, { title: `${labels[action]} cancelled`, description: 'render-01 was left unchanged.', variant: 'success', action: undefined, duration: 4000 });
      }
    }
  });
  record(`${labels[action]} requested`, 'maintenance');
  immediate = setInterval(() => {
    const remaining = Math.max(0, Math.ceil((actionAt - Date.now()) / 1000));
    if (remaining === seconds) return;
    seconds = remaining;
    if (remaining > 0) {
      window.Aesir.toast.update(toastId, { description: countdown(remaining) });
      return;
    }
    clearInterval(immediate);
    immediate = null;
    void run({ action }, toastId);
  }, 250);
}
$('#schedule-close').addEventListener('click', () => {
  dialog.open = false;
});
actionField.addEventListener('select', ({ detail }) => {
  selectedAction = detail.value;
  updateDropdowns();
  preview();
});
repeatField.addEventListener('select', ({ detail }) => {
  selectedRepeat = detail.value;
  updateDropdowns();
  preview();
});
dateField.addEventListener('select', () => queueMicrotask(preview));
timeField.addEventListener('input', () => queueMicrotask(preview));
$('#schedule-name').addEventListener('input', () => queueMicrotask(preview));
timeField.shadowRoot.addEventListener('change', () => queueMicrotask(preview));
$('#copy-ssh').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText('ssh operator@render-01.example');
    toast('SSH command copied');
  } catch {
    window.Aesir.toast({ title: 'Could not copy SSH command', description: 'Clipboard access is unavailable.' });
  }
});
$('#webssh').addEventListener('click', () => window.Aesir.toast({ title: 'WebSSH demo', description: 'Use Copy SSH command to try the example connection control.' }));
const demoEvents = [
  [326, 'boot', bootMetadata],
  [310, 'reboot', { source: 'Scheduled', schedule: 'Firmware update' }],
  [298, 'shutdown', { source: 'Manual' }],
  [287, 'boot', bootMetadata],
  [264, 'shutdown', { source: 'Scheduled', schedule: 'End of test window' }],
  [251, 'boot', bootMetadata],
  [235, 'reboot', { source: 'Manual' }],
  [212, 'shutdown', { source: 'Scheduled' }],
  [199, 'boot', bootMetadata],
  [181, 'reboot', { source: 'Scheduled', schedule: 'Kernel update' }],
  [169, 'shutdown', { source: 'Manual' }],
  [149, 'boot', bootMetadata],
  [128, 'reboot', { source: 'Manual' }],
  [113, 'shutdown', { source: 'Scheduled', schedule: 'Overnight maintenance' }],
  [96, 'boot', bootMetadata],
  [78, 'reboot', { source: 'Manual' }],
  [64, 'shutdown', { source: 'Scheduled' }],
  [62, 'boot', bootMetadata, 'demo-session-02']
];
const eventFixtureTime = Date.now();
for (const [hoursAgo, type, metadata, session_id] of demoEvents) {
  addMachineEvent({ type, timestamp: eventFixtureTime - hoursAgo * 3600000, metadata, session_id });
}
$('#machine-status').items = statusEvents;
render();
const timer = setInterval(() => {
  if (schedules.some((item) => item.completedAt && Date.now() - item.completedAt >= 10000)) {
    for (const item of schedules) if (item.completedAt && Date.now() - item.completedAt >= 10000) delete item.completedAt;
    render();
  }
  if (busy || immediate) return;
  const due = [...schedules].sort((a, b) => a.at - b.at).find((item) => item.enabled !== false && item.at <= Date.now());
  if (!due) return;
  if (due.repeat === 'once') due.enabled = false;
  else due.at = nextOccurrence(due, Date.now());
  render();
  void run(due);
}, 1000);
window.addEventListener('pagehide', ({ persisted }) => {
  if (persisted) return;
  clearInterval(timer);
  clearInterval(immediate);
  scheduleLayout.disconnect();
  logs.destroy();
});
