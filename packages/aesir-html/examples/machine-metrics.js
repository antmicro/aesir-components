const hour = 3600_000;
const gib = 1024 ** 3;
const historyBuckets = 96;
const number = new Intl.NumberFormat('en', { maximumFractionDigits: 1 });
const percent = (value) => number.format(value) + '%';
const tasks = (value) => number.format(value) + (value === 1 ? ' task' : ' tasks');
const timeUnits = Object.entries({ d: 86400, h: 3600, min: 60 });
const byteUnit = (value) => {
  const units = ['B', 'KiB', 'MiB', 'GiB', 'TiB'];
  const unit = Math.min(units.length - 1, Math.max(0, Math.floor(Math.log(Math.max(1, value)) / Math.log(1024))));
  return [units[unit], 1024 ** unit];
};
const timeUnit = (seconds) => timeUnits.find(([, scale]) => seconds >= scale) ?? ['s', 1];
const withUnit = (value, [unit, scale]) => number.format(value / scale) + ' ' + unit;
const bytes = (value) => withUnit(value, byteUnit(value));
const uptime = (value) => withUnit(value, timeUnit(value));
const metrics = {
  'cpu.percent': ['CPU usage', percent, 'CPU utilization (%)'],
  'cpu.load.1m': ['CPU load (1 min)', tasks],
  'cpu.load.5m': ['CPU load (5 min)', tasks],
  'cpu.load.15m': ['CPU load (15 min)', tasks],
  'memory.percent': ['Memory usage', percent, 'Memory used (%)'],
  'memory.used_bytes': ['Memory used', bytes],
  'disk.percent': ['Disk usage', percent, 'Disk used (%)'],
  'disk.used_bytes': ['Disk used', bytes],
  'network.bytes_sent': ['Network sent', bytes, 'Total sent'],
  'network.bytes_recv': ['Network received', bytes, 'Total received'],
  'system.uptime_seconds': ['System uptime', uptime, 'Time since boot']
};
const defaultMetrics = ['cpu.percent', 'cpu.load.1m', 'memory.percent', 'disk.percent', 'network.bytes_recv'];
const periods = { 1: 'Last hour', 24: 'Last 24 hours', 168: 'Last 7 days' };
const metricLabels = Object.entries(metrics).map(([name, [label]]) => [name, label]);
const read = (load) =>
  Promise.resolve()
    .then(load)
    .catch(() => null);

function bindPicker(picker, labels, selected, onSelect, options) {
  function select(value) {
    selected = value;
    picker.items = labels.map(([value, label]) => ({ value, label, role: 'menuitemradio', checked: value === selected }));
    onSelect(value);
  }
  picker.addEventListener(
    'select',
    ({ detail: { value } }) => {
      if (value !== selected) select(value);
    },
    options
  );
  select(selected);
}

function createDemoSource(now = Date.now()) {
  const origin = Math.floor(now / 60_000) * 60_000;
  function sample(timestamp = Date.now()) {
    const age = (origin - timestamp) / hour;
    const activity = Math.sin(age * 0.6) * 13 + Math.cos(age * 2.4) * 8 + Math.sin(age * 13.3) * 6;
    const cpu = Math.max(0, 32 + activity + Math.sin(timestamp / 4_600) * 4 + Math.sin(timestamp / 1_130) * 3);
    const memory = 56 + Math.sin(age * 0.35) * 7 + activity / 6;
    const disk = 44 - age / 45;
    const values = {
      'cpu.percent': cpu,
      'cpu.cores': 16,
      'cpu.load.1m': cpu / 12,
      'cpu.load.5m': (32 + activity * 0.7) / 12,
      'cpu.load.15m': (32 + activity * 0.4) / 12,
      'memory.percent': memory,
      'memory.used_bytes': Math.round((memory * 64 * gib) / 100),
      'memory.total_bytes': 64 * gib,
      'disk.percent': disk,
      'disk.used_bytes': Math.round((disk * 1024 * gib) / 100),
      'disk.total_bytes': 1024 * gib,
      'network.bytes_sent': Math.round((48 - age * 0.09) * gib),
      'network.bytes_recv': Math.round((99 - age * 0.24) * gib),
      'system.uptime_seconds': Math.round(((62 - age + 192) % 96) * 3600)
    };
    return { timestamp, values };
  }

  return {
    readSnapshot: sample,
    subscribe(onSnapshot) {
      const timer = setInterval(() => onSnapshot(sample()), 2000);
      return () => clearInterval(timer);
    },
    query({ name, from, to }) {
      const step = (to - from) / historyBuckets;
      const times = [from];
      for (let timestamp = (Math.floor(from / step) + 1) * step; timestamp < to; timestamp += step) {
        times.push(timestamp);
      }
      return [...times, to].map((timestamp) => ({ timestamp, value: sample(timestamp).values[name] }));
    }
  };
}

function setupMetricChart(card, name, source, options, getSnapshot) {
  const picker = card.querySelector('aesir-dropdown');
  const status = card.querySelector('.metric-status');
  const reading = card.querySelector('.metric-reading');
  const chart = card.querySelector('aesir-chart');
  let timeWindow;
  let points;
  let request = 0;

  function draw() {
    const { from, to } = timeWindow;
    const [label, format, axisLabel = label] = metrics[name];
    const max = points.reduce((largest, { value }) => Math.max(largest, value), 0);
    const [unit, scale] = format === bytes ? byteUnit(max) : format === uptime ? timeUnit(max) : ['', 1];
    const latest = points.findLast(({ value }) => Number.isFinite(value));
    reading.textContent = latest ? format(latest.value) : '';
    Object.assign(chart, {
      from,
      to,
      label,
      scale,
      data: points,
      formatValue: format,
      unit: format === percent ? '%' : unit,
      yMin: format === percent ? 0 : undefined,
      yMax: format === percent ? 100 : undefined,
      axisLabel: format === tasks ? 'Avg. runnable or I/O-blocked tasks' : unit ? axisLabel + ' (' + unit + ')' : axisLabel
    });
    status.hidden = true;
  }

  function appendSnapshot(snapshot) {
    if (!points || !snapshot || snapshot.timestamp <= timeWindow.to) return;
    const { timestamp, values } = snapshot;
    const value = values[name];
    if (value !== null && !Number.isFinite(value)) return;
    const duration = timeWindow.to - timeWindow.from;
    const from = timestamp - duration;
    timeWindow = { from, to: timestamp };
    points = points.slice(Math.max(0, points.findLastIndex((point) => point.timestamp < from)));
    if (points.length >= 2 * historyBuckets) {
      const bucket = (point) => Math.floor(point.timestamp / (duration / historyBuckets));
      points = points.filter((point, index) => index === points.length - 1 || (point.value === null) !== (points[index + 1].value === null) || bucket(point) !== bucket(points[index + 1]));
    }
    points.push({ timestamp, value });
    draw();
  }

  async function render(nextWindow = timeWindow) {
    const currentRequest = ++request;
    timeWindow = nextWindow;
    points = undefined;
    reading.textContent = '';
    status.hidden = false;
    status.textContent = 'Loading metrics…';
    chart.loading = true;
    chart.data = [];

    const query = { name, ...nextWindow };
    const samples = await read(() => source.query(query));
    if (currentRequest !== request || options.signal.aborted) return;
    points = Array.isArray(samples) ? samples.filter((point) => Number.isFinite(point?.timestamp) && (point.value === null || Number.isFinite(point.value))).sort((a, b) => a.timestamp - b.timestamp) : [];
    if (points.length) draw();
    else status.textContent = Array.isArray(samples) ? 'No samples in this period.' : 'Could not load metric history.';
    appendSnapshot(getSnapshot());
    chart.loading = false;
    if (Array.isArray(samples) && !points.length) draw();
  }

  function selectMetric(value) {
    name = card.dataset.metric = value;
    card.querySelector('.metric-label').textContent = metrics[name][0];
    if (timeWindow) void render();
  }
  bindPicker(picker, metricLabels, name, selectMetric, options);

  return { appendSnapshot, render };
}

function renderSummary(panel, values) {
  const totals = (resource) => bytes(values[resource + '.used_bytes']) + ' of ' + bytes(values[resource + '.total_bytes']);
  const summary = {
    cpu: [percent(values['cpu.percent']), values['cpu.cores'] + ' cores'],
    memory: [percent(values['memory.percent']), totals('memory')],
    disk: [percent(values['disk.percent']), totals('disk')],
    network: [bytes(values['network.bytes_recv']), 'Received · ' + bytes(values['network.bytes_sent']) + ' sent']
  };
  for (const group of panel.querySelectorAll('[data-resource]')) {
    const [value, detail] = summary[group.dataset.resource];
    group.querySelector('.metric-value').textContent = value;
    group.querySelector('.metric-detail').textContent = detail;
  }
}

export function setupMachineMetrics(panel, source = createDemoSource()) {
  const periodPicker = panel.querySelector('#metric-period-picker');
  const periodLabel = panel.querySelector('#metric-period-label');
  const status = panel.querySelector('#metric-status');
  const grid = panel.querySelector('#metric-charts');
  const template = document.querySelector('#metric-chart-template');
  const listeners = new AbortController();
  const options = { signal: listeners.signal };
  let period;
  let refreshRequest = 0;
  let lastSnapshot;
  let active = false;
  let unsubscribe;

  const charts = defaultMetrics.map((name) => {
    const card = template.content.firstElementChild.cloneNode(true);
    grid.append(card);
    return setupMetricChart(card, name, source, options, () => lastSnapshot);
  });

  async function refresh() {
    const request = ++refreshRequest;
    const snapshot = await read(() => source.readSnapshot());
    if (request !== refreshRequest) return;
    if (!Number.isFinite(snapshot?.timestamp) || !snapshot.values) {
      status.textContent = 'Could not load metrics.';
      status.hidden = false;
      return;
    }
    if (!lastSnapshot || snapshot.timestamp >= lastSnapshot.timestamp) lastSnapshot = snapshot;
    const { timestamp: to, values } = lastSnapshot;
    renderSummary(panel, values);
    status.hidden = true;
    for (const chart of charts) void chart.render({ from: to - Number(period) * hour, to });
  }

  function receiveSnapshot(snapshot) {
    if (!active || (lastSnapshot && snapshot.timestamp <= lastSnapshot.timestamp)) return;
    lastSnapshot = snapshot;
    renderSummary(panel, snapshot.values);
    for (const chart of charts) chart.appendSnapshot(snapshot);
  }

  function setVisible(visible) {
    if (visible === active) return;
    active = visible;
    if (visible) {
      void refresh();
      unsubscribe = source.subscribe?.(receiveSnapshot);
    } else {
      refreshRequest += 1;
      unsubscribe?.();
    }
  }

  function selectPeriod(value) {
    period = value;
    periodLabel.textContent = periods[value];
    if (active) void refresh();
  }
  bindPicker(periodPicker, Object.entries(periods), '24', selectPeriod, options);

  return {
    setVisible,
    destroy() {
      setVisible(false);
      listeners.abort();
    }
  };
}
