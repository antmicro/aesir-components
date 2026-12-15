const props = (rows, note) => ({ title: 'Props', rows, note });
const row = (name, type, defaultValue, description, flags = []) => {
  const resolvedFlags = flags.length || !description.startsWith('Bindable') ? flags : ['bindable'];
  return {
    name: resolvedFlags.length ? { value: name, badges: resolvedFlags.map((label) => ({ label, tone: label })) } : name,
    type,
    default: defaultValue,
    description
  };
};

const kebabCase = (value) => value.replace(/([a-z0-9])([A-Z])/g, '$1-$2').toLowerCase();
const htmlRow = (entry) => {
  const sourceName = typeof entry.name === 'string' ? entry.name : entry.name.value;
  const snippet = entry.type.startsWith('Snippet');
  const event = sourceName.startsWith('on') && entry.type.includes('=>');
  const value = sourceName === 'children' ? 'default slot' : snippet ? `${kebabCase(sourceName)} slot` : event ? kebabCase(sourceName.slice(2)) : kebabCase(sourceName);
  const badges = typeof entry.name === 'string' ? [] : entry.name.badges.filter((badge) => badge.label !== 'bindable');

  return {
    ...entry,
    name: badges.length ? { value, badges } : value,
    type: snippet ? 'slot' : event ? 'CustomEvent' : entry.type,
    description: entry.description.replace(/^Bindable /, 'Current ')
  };
};

const htmlGroups = (groups) => groups.map((group) => ({ ...group, rows: group.rows.map(htmlRow) }));

const elementOverrides = {
  portal: { descriptions: { to: 'A selector or node in the same shadow root. For a destination outside the root, move the host element to preserve slot projection.' } },
  'code-window': {
    omit: ['lineNumbers', 'highlightedLinesNumbers', 'addedLinesNumbers', 'removedLinesNumbers', 'renderLine', 'oncopied', 'oncopyerror'],
    add: [
      row('highlighted-lines', 'string', "''", 'Comma-separated line numbers to highlight.'),
      row('added-lines', 'string', "''", 'Comma-separated added line numbers.'),
      row('removed-lines', 'string', "''", 'Comma-separated removed line numbers.'),
      row('hide-line-numbers', 'boolean', 'false', 'Hide the line-number gutter.')
    ]
  },
  snippet: { omit: ['class'], defaults: { text: "''" } },
  'tag-input': { omit: ['name'] },
  'date-range-picker': { omit: ['weekStartsOn', 'isDateUnavailable'], descriptions: { value: 'Initial range. Read edits from the change event in detail.value.' } },
  'empty-state': { names: { title: 'empty-state-title' } },
  accordion: { omit: ['onValueChange', 'itemContent', 'media'] },
  'context-menu': {
    omit: ['children'],
    add: [
      row('items', 'MenuItem[]', '-', 'JSON array of menu entries. Set disabled or variant on an entry; nest items for a submenu.'),
      row('label', 'string', "'Context menu'", 'Accessible name for the menu.'),
      row('default slot', 'slot', '-', 'Visible control that opens the overlay.'),
      row('select', 'CustomEvent', '-', 'Emits the selected menu entry in detail.')
    ]
  },
  'autocomplete-box': { omit: ['name', 'filter', 'maxResults', 'loop', 'allowCustomValue', 'touched', 'emptyText'] },
  'date-picker': { omit: ['name', 'weekStartsOn', 'isDateUnavailable'] },
  'file-upload': { omit: ['files'], defaults: { description: "'Drag and drop or choose from your device'" } },
  menubar: { omit: ['value'], add: [row('open', 'string | null', 'null', 'Value of the open menu; null closes all menus.')] },
  navbar: { omit: ['logo', 'actions', 'utilities', 'secondary'], add: [row('search', 'boolean', 'false', 'Show the search button and dispatch search when it is activated.')] },
  annotation: {
    omit: ['author', 'messages', 'onremovemessage', 'onedit'],
    defaults: { time: "''" },
    add: [
      row('author-name', 'string', "''", 'Visible reviewer name.'),
      row('avatar-src', 'string', "''", 'URL of the reviewer avatar.'),
      row('avatar-fallback', 'string', "''", 'Initials shown in place of the reviewer image.')
    ]
  },
  avatar: {
    descriptions: { gradient: 'Enable with gradient="true" or the gradient JavaScript property; omit the attribute for a solid fallback.' },
    omit: ['aria-label'],
    add: [row('arialabel', 'string', '-', 'Accessible label passed to the avatar.')]
  },
  toggle: { omit: ['type', 'onpressedchange', 'ref'], add: [row('pressed-change', 'CustomEvent', '-', 'Emits the new pressed state in detail.pressed.')] },
  'toggle-group': { omit: ['loop', 'onvaluechange'], defaults: { value: "''", spacing: "'2'" }, add: [row('value-change', 'CustomEvent', '-', 'Emits the selection in detail.value.')] },
  card: {
    omit: ['titleElement'],
    names: { title: 'card-title' },
    add: [row('has-header-action', 'boolean', 'false', 'Render the header-action slot.'), row('has-footer', 'boolean', 'false', 'Render the footer slot.')]
  },
  checkbox: {
    add: [
      row('required', 'boolean', 'false', 'Require a value on the inner control.'),
      row('name', 'string', '-', 'Name of the inner form control.'),
      row('value', 'string', '-', 'Value of the inner control.'),
      row('form', 'string', '-', 'Form identifier passed to the inner control.')
    ]
  },
  collapsible: { names: { title: 'collapsible-title' } },
  'command-menu': { omit: ['title', 'itemContent', 'headerMeta', 'content', 'footer'] },
  dialog: { omit: ['closeOnEscape', 'closeOnBackdrop', 'showClose'], names: { title: 'dialog-title' }, add: [row('has-footer', 'boolean', 'false', 'Render the footer slot.')] },
  drawer: { omit: ['returnFocus', 'onclose'], add: [row('has-header', 'boolean', 'false', 'Render the header slot.'), row('has-footer', 'boolean', 'false', 'Render the footer slot.')] },
  input: {
    omit: ['readonly', 'leadingVisible', 'trailingVisible', 'aria-describedby'],
    add: [
      row('name', 'string', '-', 'Name of the inner form control.'),
      row('placeholder', 'string', '-', 'Hint displayed when the field is empty.'),
      row('autocomplete', 'string', '-', 'Native autocomplete hint.')
    ]
  },
  'native-select': { omit: ['values', 'multiple'], add: [row('name', 'string', '-', 'Name of the inner form control.')] },
  popover: { omit: ['contentClass', 'trigger'], add: [row('default slot', 'slot', '-', 'Visible control that opens the overlay.')] },
  progress: { omit: ['formatValue'] },
  radio: {
    add: [
      row('required', 'boolean', 'false', 'Require a value on the inner control.'),
      row('form', 'string', '-', 'Form identifier passed to the inner control.'),
      row('change', 'CustomEvent', '-', 'Emits the current selection.')
    ]
  },
  'scroll-area': { omit: ['type', 'scrollHideDelay', 'scrollbarSize', 'scrollbarClass', 'thumbClass', 'label', 'ref', 'viewportRef'] },
  sidebar: { omit: ['showTitle', 'onsectionaction', 'header', 'headerActions', 'itemLeading', 'itemActions', 'footer'], names: { title: 'sidebar-title' } },
  slider: { defaults: { value: '0', showValue: 'false' }, add: [row('name', 'string', '-', 'Name of the inner form control.')] },
  'status-bar': { omit: ['tooltip'], names: { getEvent: 'getEvent', getIntervalColor: 'getIntervalColor', formatInterval: 'formatInterval' } },
  switch: {
    add: [
      row('required', 'boolean', 'false', 'Require a value on the inner control.'),
      row('name', 'string', '-', 'Name of the inner form control.'),
      row('value', 'string', '-', 'Value of the inner control.'),
      row('form', 'string', '-', 'Form identifier passed to the inner control.')
    ]
  },
  toaster: { omit: ['aria-label', 'class', 'style'] },
  textarea: {
    add: [
      row('id', 'string', '-', 'Identifier for the inner textarea.'),
      row('name', 'string', '-', 'Name of the inner form control.'),
      row('placeholder', 'string', '-', 'Hint displayed when the field is empty.'),
      row('autocomplete', 'string', '-', 'Native autocomplete hint.')
    ]
  },
  tooltip: { omit: ['contentClass', 'contentStyle', 'trigger'], add: [row('default slot', 'slot', '-', 'Visible control that opens the overlay.')] },
  animate: { add: [row('repeat', 'boolean', 'false', 'Replay when the content re-enters the viewport; overrides once.')] }
};

export function componentApiForPlatform(route, platform) {
  const api = componentApiByRoute[route] ?? [];
  if (!Array.isArray(api)) return api[platform] ?? [];
  if (platform === 'svelte') return api;
  const slug = route.split('/').at(-2);
  return api.flatMap((group, index) => {
    if (slug === 'accordion' && index > 0) return [group];
    if (['context-menu', 'toggle-group'].includes(slug) && index > 0) return [];
    if (slug === 'toast' && group.title !== 'Toaster Props') return [{ ...group, note: undefined }];
    const name = slug === 'toast' ? 'toaster' : slug === 'badge' && index ? 'pill' : slug;
    const { omit = [], names = {}, defaults = {}, descriptions = {}, add = [] } = elementOverrides[name] ?? {};
    const rows = group.rows.flatMap((entry) => {
      const key = entry.name.value ?? entry.name;
      if (omit.includes(key)) return [];
      const converted = htmlRow(entry);
      return [{ ...converted, name: names[key] ?? converted.name, default: defaults[key] ?? converted.default, description: descriptions[key] ?? converted.description }];
    });
    return [{ title: group.title, rows: [...rows, ...add] }];
  });
}

const calendarProps = [
  row('value', '{ start: string; end: string }', 'empty selection', 'Selected dates as YYYY-MM-DD values.', ['bindable']),
  row('mode', "'single' | 'range'", "'single'", 'Select one date or two endpoints on one calendar.'),
  row('label', 'string', "'Calendar'", 'Accessible name for the calendar.'),
  row('locale', 'string', "'en-US'", 'Locale for date labels and weekday order.'),
  row('min', 'string', '-', 'Earliest selectable date.'),
  row('max', 'string', '-', 'Latest selectable date.'),
  row('weekStartsOn', '0 | 1 | 2 | 3 | 4 | 5 | 6', 'locale default', 'Overrides the first weekday, starting with Sunday at 0.'),
  row('disabled', 'boolean', 'false', 'Disables selection and month navigation.')
];

const previewProps = [
  row('contentless', 'boolean', 'false', 'Renders content directly inside the frame.'),
  row('embedded', 'boolean', 'false', 'Hides the outer border when another surface frames the preview.')
];

const timelineCharts = ['line', 'area', 'sparkline'];
const seriesCharts = [...timelineCharts, 'bar', 'radar', 'scatter', 'pie', 'arc', 'flow'];
const chartRows = (type) => {
  const all = !type;
  const has = (types) => all || types.includes(type);
  const xDefault = all
    ? "'timestamp', 'x', or 'label'"
    : type === 'sparkline'
      ? "'timestamp'; 'label' with bars"
      : timelineCharts.includes(type)
        ? "'timestamp'"
        : type === 'scatter'
          ? "'x'"
          : "'label'";
  const yDefault = all ? "'value' or 'y'" : type === 'scatter' ? "'y'" : "'value'";
  const arc = type === 'arc';
  return [
    row('type', "'area' | 'line' | 'bar' | 'pie' | 'arc' | 'radar' | 'scatter' | 'sparkline' | 'waterfall' | 'flow'", "'line'", 'Chart type.'),
    row('data', 'readonly ChartSample[]', '[]', 'Samples to plot.'),
    has(seriesCharts) &&
      row(
        'series',
        'readonly ChartSeries[]',
        '[]',
        'Keys, labels, and optional colors of series. In Pie, Arc, and Flow, keys match categories.' +
          (has(['flow']) ? ' In Flow, below: true stacks a category under the baseline.' : '') +
          (has(['bar']) ? " In Bar, axis: 'secondary' draws a series as a line on a right axis." : '')
      ),
    row(
      'x',
      'string | (sample) => number | string | Date',
      xDefault,
      has(timelineCharts) ? 'Field for the x value. Unix ms in timestamp gives a time axis, other numbers a linear axis, strings categories.' : 'Field for the x value.'
    ),
    row('y', 'string | (sample) => number', yDefault, 'Field for the plotted value.'),
    has([...timelineCharts, 'bar', 'radar', 'scatter']) &&
      row('seriesKey', 'string | (sample) => string | number', 'none', 'Field that names the series in long-format data. Duplicate x and series rows are summed.'),
    type === 'flow' && row('seriesKey', 'string | (sample) => string | number', "'series'", 'Field for the category of each entity in a period.'),
    has(['flow']) && row('entityKey', 'string | (sample) => string | number', "'id'", 'Field that identifies an entity across periods.'),
    has(['flow']) && row('selected', 'string | number', 'none', 'Id of the pinned entity, set by clicking it or pressing Enter and cleared with Escape.', ['bindable']),
    row('title', 'string', 'none', 'Heading above the chart.'),
    row('description', 'string', 'none', 'Supporting text under the title.'),
    row('label', 'string', "title or 'Chart'", 'Accessible name, and the caption when there is no title.'),
    row('unit', 'string', "''", 'Unit appended to values and the caption.'),
    type !== 'sparkline' && row('axisLabel', 'string', 'label and unit', 'Caption above the plot. An empty string hides it.'),
    has(timelineCharts) && row('from', 'number', 'first x value', 'Start of the visible window.'),
    has(timelineCharts) && row('to', 'number', 'last x value', 'End of the visible window.'),
    has(timelineCharts) && row('animateWindow', 'boolean', 'false', 'Slides a time axis when from and to change.'),
    has(timelineCharts) && row('curve', "'linear' | 'monotone' | 'step'", "'linear'", 'Interpolation between samples.'),
    has([...timelineCharts, 'radar']) && row('dots', 'boolean', 'false', 'Marks every sample.'),
    has(['sparkline']) && row('bars', 'boolean', 'false', 'Draws bars on a category axis instead of a line.'),
    has(['bar', 'line', 'area']) && row('labels', 'boolean', 'false', 'Prints values on the plot.'),
    has(['line', 'area']) && row('brush', 'boolean', 'false', 'Drag across the plot to zoom. Double-click resets.'),
    has(['pie']) && row('solid', 'boolean', 'false', 'Full pie without the center hole and total.'),
    has(['radar']) && row('radarGrid', "'circle' | 'polygon' | 'none'", "'circle'", 'Shape of the background grid.'),
    has(['radar']) && row('radarFill', 'boolean', 'false', 'Shades the rings of the grid.'),
    has(['arc', 'pie']) && row('arcRange', 'readonly [number, number]', '[0, 360]', 'Start and end angles in degrees.'),
    has(['bar']) && row('orientation', "'vertical' | 'horizontal'", "'vertical'", 'Direction of the bars.'),
    has(['bar', 'area', 'sparkline']) && row('seriesLayout', "'group' | 'stack' | 'stackExpand'", "'group'", 'Side by side or overlapping, stacked, or stacked to 100%.'),
    has(['scatter']) && row('radiusKey', 'string', 'none', 'Numeric field that sets the point radius.'),
    has(['scatter']) && row('radiusRange', 'readonly [number, number]', '[3, 14]', 'Minimum and maximum radius in pixels.'),
    type !== 'pie' && row('yMin', 'number', arc ? '0' : all ? 'automatic; Arc 0' : 'automatic', 'Lower bound of the value axis, after scale. Set with yMax.'),
    type !== 'pie' &&
      row(
        'yMax',
        'number',
        arc ? '100' : all ? 'automatic; Arc 100' : 'automatic',
        arc ? 'Upper bound of the scale. Grows to the largest value if exceeded.' : 'Upper bound of the value axis, after scale. Set with yMin.'
      ),
    row('colors', 'readonly string[]', 'chartColors', 'Palette for series and categories, in order. Repeats when exhausted.'),
    has(['scatter']) && row('zoom', 'boolean', 'false', 'Ctrl + scroll, pinch, or double-click zooms. Shift + double-click zooms out. Dragging pans.'),
    row('scale', 'number', '1', 'Divisor applied to values before plotting.'),
    has(['line', 'area', 'bar', 'waterfall', 'scatter', 'sparkline']) &&
      row(
        'annotations',
        'readonly ChartAnnotation[]',
        '[]',
        'Reference lines and bands. y is a value, x a position on the category or time axis; a [from, to] pair shades a band. Each takes an optional label and color; pattern: "hatch" hatches a band.'
      ),
    has(timelineCharts) && row('valueColors', 'readonly ChartValueColor[]', 'none', 'Colors a single-series line or area by value. Each stop is { value, color }; colors blend between stops.'),
    row('tooltipLabel', 'string | (sample) => string', 'x value', 'Field for the tooltip heading of each sample.'),
    type !== 'pie' && type !== 'arc' && row('onselect', '(selection: ChartSelection) => void', '-', 'Runs with a clicked x value or Flow entity and the samples behind it.'),
    has(timelineCharts) && row('timeZone', 'string', "browser's zone", 'IANA time zone, such as UTC, for times on the axis and in tooltips.'),
    row('loading', 'boolean', 'false', 'Shows a skeleton in place of the plot while data loads.'),
    row('error', 'string', 'none', 'Message shown in place of the plot, for example when data failed to load.')
  ].filter(Boolean);
};
const formatValueRow = row('formatValue', '(value: number) => string', 'none', 'Formats values in tooltips and summaries. Receives the value before scale.');
const chartApi = (type) => ({
  svelte: [props([...chartRows(type), formatValueRow])],
  html: htmlGroups([
    props(
      [
        ...chartRows(type).filter(({ name }) => name !== 'onselect'),
        type !== 'pie' && type !== 'arc' && row('select', 'CustomEvent<ChartSelection>', '-', 'Bubbling, composed event dispatched with a clicked x value or Flow entity and the samples behind it.'),
        type === 'flow' && row('change', 'CustomEvent<{ selected }>', '-', 'Bubbling, composed event dispatched when the pinned entity changes or is cleared.')
      ].filter(Boolean),
      'Pass the title with chart-title. Assign a function to the formatValue property to format values in tooltips and summaries.'
    )
  ])
});

const buttonProps = [
  row('variant', "'default' | 'accent' | 'secondary' | 'outline' | 'ghost' | 'destructive'", "'default'", 'Visual treatment.'),
  row('size', "'sm' | 'default' | 'lg' | 'icon-sm' | 'icon' | 'icon-lg'", "'default'", 'Control height and padding.'),
  row('width', "'default' | 'full'", "'default'", 'Content width or full container width.'),
  row('radius', "'none' | 'full'", '-', 'Optional radius override.'),
  row('href', 'string', '-', 'Renders an anchor instead of a button.'),
  row('type', "'button' | 'submit' | 'reset'", "'button'", 'Native button type when href is not set.'),
  row('disabled', 'boolean', 'false', 'Disables button or anchor interaction.'),
  row('ref', 'HTMLButtonElement | HTMLAnchorElement', 'null', 'Bindable reference to the rendered element.'),
  row('child', 'Snippet<{ props }>', '-', 'Opt-in render delegation. Spread props on one button or anchor.'),
  row('children', 'Snippet', '-', 'Button content.')
];

const alertProps = [
  row('variant', "'default' | 'info' | 'success' | 'warning' | 'destructive'", "'default'", 'Semantic visual treatment.'),
  row('icon', 'string', '-', 'Registered Aesir icon name.'),
  row('title', 'string', '-', 'Short alert heading.'),
  row('titleElement', 'string', "'div'", 'Element used for the title.'),
  row('description', 'string', '-', 'Supporting message.'),
  row('role', "'status' | 'alert'", 'derived', 'Defaults to alert for destructive and status otherwise.'),
  row('action', 'Snippet', '-', 'Compact related action.'),
  row('children', 'Snippet', '-', 'Custom description content.')
];

const tabsProps = [
  row('items', 'TabItem[]', '[]', 'Tabs with a value, label, and optional disabled state. Set content to text or a number for built-in panels.'),
  row('value', 'string | number', 'first enabled item', 'Bindable active tab value.'),
  row('size', "'default' | 'sm'", "'default'", 'Tab-list density.'),
  row('variant', "'default' | 'line' | 'badge'", "'default'", 'Tab-list treatment, including rounded badge tabs.'),
  row('width', "'default' | 'full'", "'default'", 'Content-sized or full-width tab list. Full-width tabs share the available space equally.'),
  row('border', 'boolean', 'false', 'Adds an outline to the default list or extends the line-variant separator.'),
  row('label', 'string', "'Tabs'", 'Accessible tab-list label.'),
  row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Tab-list direction.'),
  row('activationMode', "'automatic' | 'manual'", "'automatic'", 'Activates tabs on focus, or on Enter and Space.'),
  row('loop', 'boolean', 'true', 'Wraps arrow-key focus at the ends.'),
  row('disabled', 'boolean', 'false', 'Disables every tab.')
];

export const componentApiByRoute = {
  '/docs/animate/': [
    props([
      row('animation', 'string', "'fade-up'", 'Reveal preset, such as fade-up, zoom, or blur.'),
      row('as', 'string', "'div'", 'HTML tag used for the animated element.'),
      row('duration', 'number | string', '240', 'Transition duration in milliseconds or CSS time.'),
      row('delay', 'number | string', '0', 'Delay before the transition starts.'),
      row('easing', 'string', "'out'", 'Easing preset or CSS timing function.'),
      row('distance', 'string', "'var(--ds-spacing-2)'", 'Distance travelled during a directional reveal.'),
      row('threshold', 'number', '0.15', 'Visible fraction needed to start the reveal.'),
      row('rootMargin', 'string', "'0px 0px -10% 0px'", 'Margin around the intersection observer viewport.'),
      row('once', 'boolean', 'true', 'Reveal only the first time the element enters view.'),
      row('children', 'Snippet', '-', 'Content to reveal.')
    ])
  ],
  '/docs/components/portal/': [
    props([
      row('to', 'string | Element | DocumentFragment', 'current shadow root or body', 'An existing destination element, selector or shadow root.'),
      row('disabled', 'boolean', 'false', 'Leave the content in its original DOM position.'),
      row('children', 'Snippet', '-', 'Content moved to the destination.')
    ])
  ],
  '/docs/charts/': chartApi(),
  ...Object.fromEntries(['area', 'line', 'bar', 'pie', 'radar', 'arc', 'scatter', 'sparkline', 'waterfall', 'flow'].map((type) => ['/docs/charts/' + type + '/', chartApi(type)])),
  '/docs/components/alert-dialog/': {
    svelte: [
      props([
        row('open', 'boolean', 'false', 'Bindable dialog visibility.', ['bindable']),
        row('title', 'string', 'required', 'Accessible dialog title.', ['required']),
        row('description', 'string', 'required', 'Supporting dialog description.', ['required']),
        row('confirmLabel', 'string', "'Continue'", 'Confirm button text.'),
        row('cancelLabel', 'string', "'Cancel'", 'Cancel button text.'),
        row('destructive', 'boolean', 'false', 'Uses the destructive confirm-button treatment.'),
        row('errorText', 'string', "'Action failed. Try again.'", 'Message shown when onconfirm rejects.'),
        row('children', 'Snippet', '-', 'Optional dialog content.'),
        row('onconfirm', '() => void | Promise<void>', '-', 'Runs on confirmation; the dialog stays open while the promise is pending and shows errorText if it rejects.'),
        row('oncancel', '() => void', '-', 'Runs when Cancel is pressed.')
      ])
    ]
  },
  '/docs/components/hover-card/': {
    svelte: [
      props(
        [
          row('trigger', 'Snippet<[TriggerProps]>', 'required', 'Focusable trigger; spread the supplied pointer, focus, click, and ARIA props onto it.', ['required']),
          row('content', 'Snippet', 'required', 'Interactive preview content.', ['required']),
          row('open', 'boolean', 'false', 'Bindable card visibility.', ['bindable']),
          row('disabled', 'boolean', 'false', 'Prevents the card from opening.'),
          row('label', 'string', "'Preview'", 'Accessible card label.'),
          row('openDelay', 'number', '500', 'Delay before opening on hover or focus, in milliseconds.'),
          row('closeDelay', 'number', '250', 'Delay before closing after the pointer or focus leaves, in milliseconds.'),
          row('placement', "'top' | 'bottom'", "'bottom'", 'Preferred side of the trigger.'),
          row('class', 'string', "''", 'Additional class on the trigger anchor.'),
          row('contentClass', 'string', "''", 'Additional class on the card content.')
        ],
        'Additional span attributes are forwarded to the trigger anchor.'
      )
    ]
  },
  '/docs/components/segmented-fields/': {
    svelte: [
      {
        title: 'AesirSegmentedField',
        rows: [
          row('kind', "'date' | 'time'", 'required', 'Selects date or time segments.', ['required']),
          row('label', 'string', 'required', 'Visible field label.', ['required']),
          row('name', 'string', '-', 'Form field name.'),
          row('value', 'string', "''", 'Bindable ISO date or 24-hour time value.', ['bindable']),
          row('disabled', 'boolean', 'false', 'Disables segment editing.'),
          row('required', 'boolean', 'false', 'Requires a complete value for form validation.'),
          row('readonly', 'boolean', 'false', 'Prevents editing while leaving the value readable.'),
          row('locale', 'string', "'en-US'", 'Controls date segment order and separators.'),
          row('min', 'string', '-', 'Earliest accepted date or time.'),
          row('max', 'string', '-', 'Latest accepted date or time.'),
          row('description', 'string', '-', 'Supporting text below the field.'),
          row('onchange', '(value: string) => void', '-', 'Runs after the committed value changes.')
        ]
      },
      {
        title: 'AesirDateField / AesirTimeField',
        rows: [
          row('label', 'string', 'required', 'Visible field label.', ['required']),
          row('name', 'string', '-', 'Form field name.'),
          row('value', 'string', "''", 'Bindable ISO date or 24-hour time value.', ['bindable']),
          row('disabled', 'boolean', 'false', 'Disables segment editing.'),
          row('required', 'boolean', 'false', 'Requires a complete value for form validation.'),
          row('readonly', 'boolean', 'false', 'Prevents editing while leaving the value readable.'),
          row('locale', 'string', "'en-US'", 'Controls date segment order and separators.'),
          row('min', 'string', '-', 'Earliest accepted date or time.'),
          row('max', 'string', '-', 'Latest accepted date or time.'),
          row('description', 'string', '-', 'Supporting text below the field.'),
          row('onchange', '(value: string) => void', '-', 'Runs after the committed value changes.')
        ],
        note: 'These wrappers set kind to date or time and forward the remaining props to AesirSegmentedField.'
      },
      {
        title: 'AesirDateRangeField / AesirTimeRangeField',
        rows: [
          row('label', 'string', 'required', 'Group legend.', ['required']),
          row('name', 'string', '-', 'Base form name; endpoints submit as name.start and name.end.'),
          row('value', '{ start: string; end: string }', "{ start: '', end: '' }", 'Bindable start and end values.', ['bindable']),
          row('disabled', 'boolean', 'false', 'Disables both fields.'),
          row('required', 'boolean', 'false', 'Requires both endpoints.'),
          row('readonly', 'boolean', 'false', 'Prevents editing of both endpoints.'),
          row('locale', 'string', "'en-US'", 'Locale applied to both fields.'),
          row('min', 'string', '-', 'Earliest allowed endpoint.'),
          row('max', 'string', '-', 'Latest allowed endpoint.')
        ],
        note: 'These wrappers set kind to date or time and constrain each endpoint against the other.'
      }
    ]
  },
  '/docs/components/select/': {
    svelte: [
      props(
        [
          row('label', 'string', 'required', 'Visible field label.', ['required']),
          row('name', 'string', '-', 'Form field name.'),
          row('options', '(Option | Group)[]', 'required', 'Options or labeled groups; options have value, label, and optional disabled.', ['required']),
          row('value', 'string', "''", 'Bindable value in single-select mode.', ['bindable']),
          row('values', 'string[]', '[]', 'Bindable values in multiple-select mode.', ['bindable']),
          row('multiple', 'boolean', 'false', 'Allows selecting more than one option.'),
          row('open', 'boolean', 'false', 'Bindable listbox visibility.', ['bindable']),
          row('required', 'boolean', 'false', 'Enables form validation.'),
          row('disabled', 'boolean', 'false', 'Disables the trigger and selection.'),
          row('placeholder', 'string', "'Select an option'", 'Text shown when nothing is selected.'),
          row('loop', 'boolean', 'true', 'Wraps keyboard navigation at the ends of the list.'),
          row('description', 'string', '-', 'Supporting text below the control.'),
          row('selectedContent', 'Snippet<[{ selected, selections }]>', '-', 'Custom display for the selected option or options.'),
          row('onchange', '(value: string | string[]) => void', '-', 'Runs after selection changes.')
        ],
        'Class and additional div attributes are forwarded to the root.'
      )
    ]
  },
  '/docs/components/code-window/': [
    props([
      row('label', 'string', "'Code'", 'Accessible label for the window.'),
      row('filename', 'string', '-', 'Optional filename shown above the code.'),
      row('fileIcon', 'Snippet', '-', 'Optional icon before the filename.'),
      row('code', 'string', '-', 'Raw source for copying and built-in line rendering when children are absent.'),
      row('lineNumbers', 'boolean', 'true', 'Shows line numbers when code is provided.'),
      row('highlightedLinesNumbers', 'number[]', '[]', 'One-based lines to emphasize.'),
      row('addedLinesNumbers', 'number[]', '[]', 'One-based added lines.'),
      row('removedLinesNumbers', 'number[]', '[]', 'One-based removed lines.'),
      row('renderLine', 'Snippet<[string, number]>', '-', 'Optional renderer for the content of each line.'),
      row('oncopied', '(code: string) => void', '-', 'Runs after the code is copied.'),
      row('oncopyerror', '() => void', '-', 'Runs when copying fails.'),
      row('embedded', 'boolean', 'false', 'Removes the outer border and radius when composed inside another shell.'),
      row('controls', 'Snippet', '-', 'Controls positioned above the scrollable viewport.'),
      row('children', 'Snippet', '-', 'Custom code presentation; when provided, code remains the copied source.')
    ])
  ],
  '/docs/components/snippet/': [
    props([
      row('text', 'string', 'required', 'Command or value copied by the control.', ['required']),
      row('label', 'string', "'Copy snippet'", 'Accessible label for the copy button.'),
      row('prompt', 'boolean', 'false', 'Shows a visual shell prompt without adding it to the copied text.'),
      row('class', 'string', "''", 'Additional class on the component root.')
    ])
  ],
  '/docs/components/footer/': {
    svelte: [
      props([
        row('variant', "'columns' | 'compact' | 'minimal'", "'columns'", 'Selects the footer layout.'),
        row('label', 'string', "'Footer'", 'Accessible label for the footer landmark.'),
        row('brand', 'string', "'Aesir'", 'Default brand text.'),
        row('description', 'string', '-', 'Supporting brand copy in the columns layout.'),
        row('columns', 'FooterColumn[]', '[]', 'Navigation groups with labels and links.'),
        row('socials', 'FooterLink[]', '[]', 'Social or external icon links.'),
        row('legalLinks', 'FooterLink[]', '[]', 'Legal navigation links.'),
        row('copyright', 'string', '-', 'Copyright or ownership line.'),
        row('brandContent', 'Snippet', '-', 'Custom brand content.'),
        row('children', 'Snippet', '-', 'Additional content in the lower row.')
      ])
    ],
    html: [
      props(
        [
          row('variant', "'columns' | 'compact' | 'minimal'", "'columns'", 'Selects the footer layout.'),
          row('label', 'string', "'Footer'", 'Accessible label for the footer landmark.'),
          row('brand', 'string', "'Aesir'", 'Default brand text.'),
          row('description', 'string', '-', 'Supporting brand copy in the columns layout.'),
          row('columns', 'JSON array', '[]', 'Navigation groups with labels and links.'),
          row('socials', 'JSON array', '[]', 'Social or external icon links.'),
          row('legal-links', 'JSON array', '[]', 'Legal navigation links.'),
          row('copyright', 'string', '-', 'Copyright or ownership line.'),
          row('has-brand-content', 'boolean', 'false', 'Uses the named brand slot instead of the brand text.'),
          row('brand slot', 'slot', '-', 'Custom brand content.'),
          row('default slot', 'slot', '-', 'Additional content in the lower row.')
        ],
        'Set array properties from JavaScript or provide them as JSON attributes.'
      )
    ]
  },
  '/docs/components/selection-toolbar/': [
    props([
      row('count', 'number', '0', 'Number of selected records.'),
      row('visible', 'boolean', 'count > 0', 'Explicit visibility override.'),
      row('label', 'string', "'selected'", 'Text displayed after the count.'),
      row('toolbarLabel', 'string', "'Selection actions'", 'Accessible toolbar label.'),
      row('clearLabel', 'string', "'Clear selection'", 'Accessible clear-button label.'),
      row('position', "'fixed' | 'inline'", "'fixed'", 'Fixes the toolbar to the viewport or keeps it in the document flow.'),
      row('actions', 'Snippet', '-', 'Bulk action controls.'),
      row('onclear', '() => void', '-', 'Runs when the clear button is pressed.')
    ])
  ],
  '/docs/components/tree-view/': [
    props(
      [
        row('items', 'TreeItem[]', '[]', 'Recursive items with label, value/id, icon, description, disabled, and items.', ['required']),
        row('value', 'unknown', '-', 'Bindable selected item value.', ['bindable']),
        row('expanded', 'unknown[]', '[]', 'Bindable values of expanded branches.', ['bindable']),
        row('label', 'string', "'Tree view'", 'Accessible tree label.'),
        row('size', "'default' | 'sm'", "'default'", 'Row density.'),
        row('lines', 'boolean', 'true', 'Shows hierarchy guides aligned below ancestor disclosure controls.'),
        row('disabled', 'boolean', 'false', 'Disables the complete tree.'),
        row('selectBranches', 'boolean', 'false', 'Allows branch nodes to be selected; otherwise activating a branch only toggles it.'),
        row('onselect', '(item) => void', '-', 'Runs after selecting an enabled item.')
      ],
      'Class and additional attributes are forwarded to the tree root.'
    )
  ],
  '/docs/components/resizable-panels/': [
    props([
      row('size', 'number', '50', 'Bindable first-panel size as a percentage.', ['bindable']),
      row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Panel axis.'),
      row('min', 'number', '20', 'Minimum first-panel percentage.'),
      row('max', 'number', '80', 'Maximum first-panel percentage.'),
      row('label', 'string', "'Resize panels'", 'Accessible separator label.'),
      row('disabled', 'boolean', 'false', 'Disables pointer and keyboard resizing.'),
      row('animate', 'boolean', 'false', 'Animates size changes that are not dragged.'),
      row('onsizechange', '(size: number) => void', '-', 'Runs after the size changes.'),
      row('first', 'Snippet', '-', 'First panel content.', ['required']),
      row('second', 'Snippet', '-', 'Second panel content.', ['required'])
    ])
  ],
  '/docs/components/tag-input/': [
    props([
      row('options', 'TagOption[]', '[]', 'Available strings or objects with label, value, and disabled.'),
      row('value', 'unknown[]', '[]', 'Bindable selected values.', ['bindable']),
      row('query', 'string', "''", 'Bindable filter text.', ['bindable']),
      row('open', 'boolean', 'false', 'Bindable suggestion-list state.', ['bindable']),
      row('label', 'string', '-', 'Visible field label.'),
      row('description', 'string', '-', 'Supporting copy.'),
      row('name', 'string', '-', 'Form field name.'),
      row('placeholder', 'string', "'Add…'", 'Input placeholder.'),
      row('emptyText', 'string', "'No results'", 'Empty suggestion message.'),
      row('disabled', 'boolean', 'false', 'Disables editing and removal.'),
      row('max', 'number', '-', 'Maximum selected values.'),
      row('maxHeight', 'number', '256', 'Maximum suggestion panel height in pixels.'),
      row('allowCustom', 'boolean', 'false', 'Allows Enter to commit a value absent from options.'),
      row('closeOnSelect', 'boolean', 'true', 'Closes the suggestion panel after adding a value; disable for rapid multi-selection.'),
      row('onchange', '(value) => void', '-', 'Runs after adding or removing a value.')
    ])
  ],
  '/docs/components/calendar/': {
    svelte: [
      props([
        ...calendarProps,
        row('isDateUnavailable', '(date: string) => boolean', '-', 'Returns true for dates that cannot be selected.'),
        row('onselect', '(value) => void', '-', 'Runs after selecting a day.')
      ])
    ],
    html: [props([...calendarProps.map(htmlRow), row('select', 'CustomEvent', '-', 'Emits the selected start and end dates in event.detail.')])]
  },
  '/docs/components/date-range-picker/': [
    props([
      row('value', '{ start: string; end: string }', 'empty range', 'Bindable ISO date endpoints.', ['bindable']),
      row('label', 'string', "'Date range'", 'Group legend.'),
      row('startLabel', 'string', "'Start date'", 'Start picker label.'),
      row('endLabel', 'string', "'End date'", 'End picker label.'),
      row('locale', 'string', "'en-US'", 'Locale for both calendars.'),
      row('min', 'string', '-', 'Earliest start.'),
      row('max', 'string', '-', 'Latest end.'),
      row('weekStartsOn', '0 | 1 | 2 | 3 | 4 | 5 | 6', 'locale default', 'Overrides the first weekday, starting with Sunday at 0.'),
      row('isDateUnavailable', '(date: string) => boolean', '-', 'Returns true for dates that cannot be selected.'),
      row('disabled', 'boolean', 'false', 'Disables both pickers.'),
      row('onchange', '(range) => void', '-', 'Runs when either endpoint changes.')
    ])
  ],
  '/docs/components/stepper/': [
    props([
      row('items', 'StepperItem[]', '[]', 'Steps with value, label, description, eyebrow, icon, status, statusVariant, and disabled.', ['required']),
      row('value', 'unknown', 'first item', 'Bindable current step.', ['bindable']),
      row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Step layout.'),
      row('label', 'string', "'Progress'", 'Accessible navigation label.'),
      row('linear', 'boolean', 'false', 'Disables steps after the current step.'),
      row('showStatus', 'boolean', 'true', 'Shows a semantic status badge below each step.'),
      row('completedLabel', 'string', "'Completed'", 'Fallback label for completed steps.'),
      row('currentLabel', 'string', "'In progress'", 'Fallback label for the current step.'),
      row('upcomingLabel', 'string', "'Pending'", 'Fallback label for upcoming steps.'),
      row('onchange', '(item) => void', '-', 'Runs after selecting a step.')
    ])
  ],
  '/docs/components/field/': [
    props(
      [
        row('id', 'string', 'generated', 'Id assigned to the associated control.'),
        row('label', 'string', '-', 'Visible field label.'),
        row('description', 'string', '-', 'Supporting copy displayed below the control.'),
        row('error', 'string', '-', 'Validation message and invalid state.'),
        row('optional', 'boolean', 'false', 'Adds a quiet “(optional)” suffix to the label.'),
        row('required', 'boolean', 'false', 'Exposes required state to the control snippet.'),
        row('disabled', 'boolean', 'false', 'Exposes disabled state and dims the field.'),
        row('reserveMessageSpace', 'boolean', 'false', 'Keeps support-message space for aligned layouts.'),
        row('children', 'Snippet<FieldContext>', '-', 'Control renderer receiving controlId, describedBy, invalid, disabled, and required.', ['required'])
      ],
      'Class, style, and additional attributes are forwarded to the field root. Apply the received context attributes to the rendered control.'
    )
  ],
  '/docs/components/loader/': [
    props([
      row('size', "'sm' | 'default' | 'lg'", "'default'", 'Loader diameter.'),
      row('variant', "'ring' | 'lines' | 'grid'", "'ring'", 'Visual treatment. Ring preserves the original spinner.'),
      row('pattern', "'pulse' | 'wave' | 'orbit'", "'pulse'", 'Lighting sequence used by the grid variant.'),
      row('label', 'string', "'Loading'", 'Accessible status label.'),
      row('decorative', 'boolean', 'false', 'Hides the spinner from assistive technology when adjacent text already describes progress.')
    ])
  ],
  '/docs/components/kbd/': [
    props([
      row('meta', 'boolean', 'false', 'Adds Command on Apple platforms or Control on Windows and Linux.'),
      row('shift', 'boolean', 'false', 'Adds the platform-appropriate Shift label.'),
      row('alt', 'boolean', 'false', 'Adds Option on Apple platforms or Alt on Windows and Linux.'),
      row('ctrl', 'boolean', 'false', 'Adds Control.'),
      row('small', 'boolean', 'false', 'Uses the compact size for dense surfaces.'),
      row('children', 'Snippet', '-', 'One key, digit, or named key such as K, 7, Enter, or Esc.', ['required'])
    ])
  ],
  '/docs/components/skeleton/': [
    props([
      row('width', 'string | number', "'100%'", 'Placeholder width; numbers are interpreted as pixels.'),
      row('height', 'string | number', '16', 'Placeholder height; numbers are interpreted as pixels.'),
      row('radius', "'sm' | 'md' | 'lg' | 'full'", "'md'", 'Corner radius.'),
      row('animated', 'boolean', 'true', 'Enables the shimmer animation unless reduced motion is requested.')
    ])
  ],
  '/docs/components/empty-state/': [
    props(
      [
        row('title', 'string', '-', 'Short explanation of the empty view.'),
        row('description', 'string', '-', 'Supporting guidance.'),
        row('size', "'sm' | 'default'", "'default'", 'Spacing density.'),
        row('icon', 'Snippet', '-', 'Decorative icon renderer.'),
        row('actions', 'Snippet', '-', 'Primary and optional secondary actions.'),
        row('children', 'Snippet', '-', 'Additional supporting content.')
      ],
      'In @aesir/html markup, pass the title with empty-state-title. The JavaScript property remains title.'
    )
  ],
  '/docs/components/pagination/': [
    props([
      row('page', 'number', '1', 'Bindable current page.', ['bindable']),
      row('totalPages', 'number', '1', 'Total number of pages.'),
      row('siblingCount', 'number', '1', 'Pages shown on each side of the current page.'),
      row('disabled', 'boolean', 'false', 'Disables every pagination action.'),
      row('label', 'string', "'Pagination'", 'Accessible navigation label.'),
      row('onpagechange', '(page: number) => void', '-', 'Runs after the current page changes.')
    ])
  ],
  '/docs/components/separator/': [
    props(
      [
        row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Visual and semantic direction.'),
        row('decorative', 'boolean', 'true', 'Uses presentation semantics; set false when the division is meaningful.')
      ],
      'Class, style, and additional attributes are forwarded to the separator.'
    )
  ],
  '/docs/components/accordion/': [
    {
      title: 'AesirAccordion',
      rows: [
        row('items', 'AccordionItem[]', '[]', 'Sections rendered by the accordion. Media fields automatically enable the media layout.', ['required']),
        row('type', "'single' | 'multiple'", "'single'", 'Controls whether one or several items can be open. Media accordions always behave as single selection.'),
        row('value', 'string | string[]', 'first enabled item', 'Currently open item value, or values when type is multiple.', ['bindable']),
        row('collapsible', 'boolean', 'true', 'Allows the active item to close in single mode. Ignored by media accordions.'),
        row('disabled', 'boolean', 'false', 'Disables every accordion trigger.'),
        row('loop', 'boolean', 'true', 'Wraps focus when navigating triggers with Arrow Up and Arrow Down.'),
        row('headingLevel', '1 | 2 | 3 | 4 | 5 | 6', '3', 'Semantic heading level used for item headers.'),
        row('indicator', "'chevron' | 'plus-minus'", "'chevron'", 'Icon used to communicate the expanded state.'),
        row('onValueChange', '(value) => void', '-', 'Runs after the active value changes.'),
        row('itemContent', 'Snippet<{ item, open }>', '-', 'Custom renderer for expanded item content.'),
        row('media', 'Snippet<{ item }>', '-', 'Custom renderer for the active media panel.')
      ],
      note: 'Class, style, and additional attributes are forwarded to the accordion root.'
    },
    {
      title: 'AccordionItem',
      rows: [
        row('value', 'string', '-', 'Stable value used for selection and keyed rendering.', ['required']),
        row('title', 'string', '-', 'Visible trigger label.', ['required']),
        row('content', 'string', '-', 'Default expanded content when itemContent is not provided.'),
        row('disabled', 'boolean', 'false', 'Disables this item.'),
        row('icon', 'string', '-', 'Registered Aesir icon name displayed before the title.'),
        row('iconLabel', 'string', '-', 'Accessible label for a meaningful item icon.'),
        row('image', 'string', '-', 'Image URL. Adding it enables the media layout.'),
        row('imageAlt', 'string', "''", 'Alternative text for the image.'),
        row('video', 'string', '-', 'Video URL. Videos autoplay muted with playsinline and loop.'),
        row('poster', 'string', '-', 'Poster image shown while video data loads.'),
        row('mediaAlt', 'string', '-', 'Accessible label for video media.')
      ]
    }
  ],
  '/docs/components/component-preview/': {
    svelte: [
      props([
        ...previewProps,
        row('contentClass', 'string', "''", 'Class for the inner preview container.'),
        row('contentStyle', 'string', '-', 'Inline style for the inner preview container.'),
        row('children', 'Snippet', '-', 'Component or content to preview.')
      ])
    ],
    html: [props([...previewProps, row('default slot', 'slot', '-', 'Component or content to preview.')])]
  },
  '/docs/components/context-menu/': [
    {
      title: 'AesirContextMenu',
      rows: [
        row('open', 'boolean', 'false', 'Bindable open state.'),
        row('modal', 'boolean', 'true', 'Blocks interaction outside the open menu.'),
        row('children', 'Snippet', 'required', 'Compound trigger and content.', ['required'])
      ]
    },
    {
      title: 'ContextMenuTrigger',
      rows: [row('children', 'Snippet', 'required', 'Area that opens the menu from pointer or keyboard.', ['required']), row('ref', 'HTMLElement', '-', 'Bindable trigger element.')]
    },
    {
      title: 'ContextMenuContent',
      rows: [
        row('children', 'Snippet', 'required', 'Menu items.', ['required']),
        row('ref', 'HTMLDivElement', '-', 'Bindable menu element.'),
        row('portalProps', 'object', '-', 'Props forwarded to the portal.')
      ],
      note: 'ARIA attributes and additional props are forwarded to the menu.'
    },
    {
      title: 'ContextMenuItem',
      rows: [
        row('icon', 'IconName', '-', 'Leading icon.'),
        row('shortcut', 'string | string[]', "''", 'Runs the item shortcut while the context menu is open.'),
        row('variant', "'default' | 'destructive'", "'default'", 'Visual intent.'),
        row('disabled', 'boolean', 'false', 'Prevents selection.'),
        row('onclick', '(event) => void', '-', 'Selection handler.'),
        row('children', 'Snippet', '-', 'Item label.')
      ]
    }
  ],
  '/docs/components/autocomplete-box/': [
    props([
      row('options', 'AutocompleteOption[]', '[]', 'Options with label, value, and optional disabled state.', ['required']),
      row('name', 'string', '-', 'Form field name.'),
      row('filter', '(option, query) => boolean', 'label match', 'Custom option filter.'),
      row('maxResults', 'number', '-', 'Maximum number of listed options.'),
      row('loop', 'boolean', 'false', 'Wraps keyboard navigation at the ends of the list.'),
      row('allowCustomValue', 'boolean', 'true', 'Keeps typed text as the value when no option is selected.'),
      row('required', 'boolean', 'false', 'Shows Required after leaving an unselected field.'),
      row('touched', 'boolean', 'false', 'Bindable state set after the field is left.'),
      row('error', 'string', '-', 'Validation message and invalid input styling.'),
      row('errorPlacement', "'message' | 'label'", "'message'", 'Display the error below the input or beside its label.'),
      row('description', 'string', '-', 'Supporting text when there is no error.'),
      row('maxHeight', 'number', '256', 'List height limit in pixels, constrained by viewport space.'),
      row('value', 'unknown', 'null', 'Bindable selected value.'),
      row('query', 'string', "''", 'Bindable search query.'),
      row('open', 'boolean', 'false', 'Bindable popup state.'),
      row('label', 'string', '-', 'Visible field label.'),
      row('placeholder', 'string', "'Search…'", 'Input placeholder.'),
      row('emptyText', 'string', "'No results'", 'Empty result message.'),
      row('disabled', 'boolean', 'false', 'Disables the control.'),
      row('onselect', '(option) => void', '-', 'Runs after an option is selected.')
    ])
  ],
  '/docs/components/date-picker/': [
    props([
      row('value', 'string', "''", 'Bindable date in YYYY-MM-DD format.'),
      row('open', 'boolean', 'false', 'Bindable calendar state.'),
      row('label', 'string', '-', 'Visible field label.'),
      row('locale', 'string', "'en-US'", 'Locale for calendar labels.'),
      row('min', 'string', '-', 'Earliest selectable date.'),
      row('max', 'string', '-', 'Latest selectable date.'),
      row('disabled', 'boolean', 'false', 'Disables the picker.'),
      row('name', 'string', '-', 'Form field name.'),
      row('weekStartsOn', '0 | 1 | 2 | 3 | 4 | 5 | 6', 'locale default', 'Overrides the first weekday, starting with Sunday at 0.'),
      row('isDateUnavailable', '(date: string) => boolean', '-', 'Returns true for dates that cannot be selected.'),
      row('onselect', '(date) => void', '-', 'Runs after a date is selected.')
    ])
  ],
  '/docs/components/file-upload/': [
    props(
      [
        row('files', 'File[]', '[]', 'Bindable accepted files.'),
        row('accept', 'string', '-', 'Comma-separated MIME types or extensions accepted by the picker and dropzone.'),
        row('multiple', 'boolean', 'false', 'Allows more than one file.'),
        row('maxSize', 'number', '-', 'Maximum file size in bytes.'),
        row('maxFiles', 'number', '1 or unlimited', 'Maximum number of accepted files.'),
        row('disabled', 'boolean', 'false', 'Disables selection and dropping.'),
        row('label', 'string', "'Upload files'", 'Primary dropzone label.'),
        row('description', 'string', "'Drag and drop…'", 'Supporting instructions.'),
        row('browseLabel', 'string', "'Choose files'", 'Picker action label.'),
        row('showList', 'boolean', 'true', 'Shows accepted files with remove actions.'),
        row('onselect', '(files) => void', '-', 'Runs with newly accepted files.'),
        row('onreject', '(files) => void', '-', 'Runs with files rejected by type, size, or count.')
      ],
      'Client-side constraints improve feedback but do not replace server-side file validation.'
    )
  ],
  '/docs/components/menubar/': [
    props(
      [
        row('menus', 'MenubarMenu[]', '[]', 'Top-level menus and action items supporting icon, shortcut, action, role, checked, disabled, and variant.', ['required']),
        row('value', 'string | null', 'null', 'Bindable open menu value.'),
        row('label', 'string', "'Application menu'", 'Accessible menubar label.'),
        row('onselect', '(item) => void', '-', 'Runs after an action is selected.')
      ],
      'Item shortcuts work globally outside editable fields. Reserved browser shortcuts are neither rendered nor intercepted.'
    )
  ],
  '/docs/components/quantity-stepper/': [
    props(
      [
        row('value', 'number', '1', 'Bindable current quantity.'),
        row('min', 'number', '1', 'Lowest accepted quantity.'),
        row('max', 'number', 'Infinity', 'Highest accepted quantity.'),
        row('step', 'number', '1', 'Amount added or removed by each action.'),
        row('label', 'string', "'Quantity'", 'Accessible name used by the group, input, and actions.'),
        row('name', 'string', '-', 'Native form name for the number input.'),
        row('disabled', 'boolean', 'false', 'Disables typing and both actions.'),
        row('onchange', '(value) => void', '-', 'Runs after a committed typed or stepped value.')
      ],
      'Values are clamped to min and max. Additional attributes are forwarded to the root group.'
    )
  ],
  '/docs/components/navbar/': [
    props(
      [
        row('brand', 'NavbarBrand', "{ label: 'Aesir', href: '/' }", 'Brand label, destination, image source, icon, and accessible label.'),
        row(
          'items',
          'NavbarItem[]',
          '[]',
          'Links or dropdown groups. Set menu: "mega" to use a shared navbar-wide panel across desktop groups. Children accept label, description, icon, href, action, disabled, eyebrow, and featured.'
        ),
        row('layout', "'contained' | 'full'", "'contained'", 'Constrains content to 72rem or uses all available width.'),
        row('variant', "'default' | 'floating'", "'default'", 'Edge-to-edge bar or inset rounded surface. Positioning is controlled by the page.'),
        row('align', "'start' | 'center'", "'start'", 'Alignment of the primary navigation.'),
        row('brandPosition', "'start' | 'center'", "'start'", 'Centers the brand independently for editorial layouts.'),
        row('menuTrigger', "'click' | 'hover'", "'click'", 'Hover opens on mouse entry, with a short exit delay. Click, keyboard, and touch remain supported.'),
        row('menuOpenDelay', 'number', '90', 'Delay before a hover-triggered menu opens, in milliseconds.'),
        row('menuCloseDelay', 'number', '160', 'Delay before a hover-triggered menu closes, in milliseconds.'),
        row('onsearch', '(event) => void', '-', 'Shows a persistent search trigger. Connect to your shared Command Menu.'),
        row('searchLabel', 'string', "'Search…'", 'Visible search text and accessible label on mobile.'),
        row('searchHint', 'string', '-', 'Optional key rendered with a platform-aware Meta modifier; wire the shortcut in Command Menu.'),
        row('mobileOpen', 'boolean', 'false', 'Bindable mobile navigation state.'),
        row('label', 'string', "'Main navigation'", 'Accessible nav label.'),
        row('avatar', 'AvatarConfig', '-', 'Optional account avatar. Add items: DropdownItem[] for a built-in account menu.'),
        row('onselect', '(item) => void', '-', 'Runs after a link or dropdown item is selected.'),
        row('onavatarclick', '(event) => void', '-', 'Runs after the account avatar is pressed.'),
        row('logo', 'Snippet<{ brand }>', '-', 'Custom brand renderer.'),
        row('actions', 'Snippet', '-', 'Actions rendered before the avatar.'),
        row('utilities', 'Snippet', '-', 'Persistent controls between actions and avatar, visible on desktop and mobile.'),
        row('secondary', 'Snippet', '-', 'Optional second navigation row. Wraps on desktop and uses two columns on mobile.')
      ],
      'Navbar uses AesirDropdown, AesirButton, AesirAvatar, and AesirIcon internally. At narrow widths, links become an accessible disclosure menu.'
    )
  ],
  '/docs/button/': {
    svelte: [props(buttonProps, 'Additional attributes are forwarded to the rendered button or anchor.')],
    html: [
      props(
        htmlGroups([props(buttonProps.filter(({ name }) => name !== 'ref' && name?.value !== 'ref' && name !== 'child'))])[0].rows,
        'Custom Elements render the native button inside a shadow root. For an enclosing form, call requestSubmit or reset from the click handler.'
      )
    ]
  },
  '/docs/icons/': {
    svelte: [
      {
        title: 'AesirIcon',
        rows: [
          row('icon', 'Component<LucideProps> | IconNode', '-', 'Imported Lucide component, custom icon component, or Lucide icon-node data.'),
          row('name', 'string', '-', 'Registered icon name used when icon is not provided.'),
          row('label', 'string', '-', 'Accessible name for a meaningful standalone icon. Icons without a label are decorative.'),
          row('size', 'number | string', "'1em'", 'Icon width and height.'),
          row('color', 'string', "'currentColor'", 'Stroke or fill color inherited by the icon.'),
          row('strokeWidth', 'number | string', '2', 'Lucide stroke width.'),
          row('absoluteStrokeWidth', 'boolean', 'false', 'Keeps the apparent stroke width constant when the icon size changes.'),
          row('mirrored', 'boolean', 'false', 'Mirrors compatible icons horizontally.'),
          row('children', 'Snippet', '-', 'Additional SVG geometry rendered inside the icon.')
        ],
        note: 'Additional SVG attributes are forwarded to the rendered svg element.'
      },
      {
        title: 'AesirIconSwap',
        rows: [
          row('name', 'string', 'required', 'Icon shown in the inactive state.', ['required']),
          row('activeName', 'string', 'required', 'Icon shown in the active state.', ['required']),
          row('active', 'boolean', 'false', 'Selects the active icon.'),
          row('size', 'number | string', '16', 'Width and height of both icons.'),
          row('class', 'string', "''", 'Additional class on the component root.')
        ]
      }
    ],
    html: [
      {
        title: 'aesir-icon',
        rows: [
          row('name', 'string', 'required', 'Registered icon name.', ['required']),
          row('label', 'string', '-', 'Accessible name for a meaningful standalone icon. Icons without a label are decorative.'),
          row('size', 'number', '20', 'Icon width and height in pixels.'),
          row('stroke-width', 'number', '2', 'Lucide stroke width.')
        ],
        note: 'Load the icon catalog before the component bundle so names can be resolved.'
      },
      {
        title: 'aesir-icon-swap',
        rows: [
          row('name', 'string', 'required', 'Icon shown in the inactive state.', ['required']),
          row('active-name', 'string', 'required', 'Icon shown in the active state.', ['required']),
          row('active', 'boolean', 'false', 'Selects the active icon.'),
          row('size', 'number', '16', 'Width and height of both icons in pixels.')
        ]
      }
    ]
  },
  '/docs/components/alert/': {
    svelte: [props(alertProps, 'Additional attributes are forwarded to the alert container.')],
    html: [
      props([
        ...htmlGroups([props(alertProps.filter(({ name }) => !['title', 'titleElement'].includes(name)))])[0].rows,
        row('alert-title', 'string', '-', 'Short alert heading. Set the title property in JavaScript.'),
        row('has-action', 'boolean', 'false', 'Shows the named action slot.')
      ])
    ]
  },
  '/docs/components/annotation/': [
    props(
      [
        row('id', 'string', '-', 'Stable StateField entry identifier for the stored range or operation.'),
        row('kind', "'comment' | 'suggestion'", "'comment'", 'Selects discussion actions or suggestion review actions.'),
        row('author', 'AnnotationAuthor', '-', 'Author name, avatar src, and fallback initials.', ['required']),
        row('time', 'string', '-', 'Human-readable timestamp displayed below the author.'),
        row('text', 'string', "''", 'Comment body. Used when kind is comment.'),
        row('messages', 'AnnotationMessage[]', '-', 'Thread messages with author, time, text, and editable. Replaces the single comment.'),
        row('diff', 'AnnotationDiffPart[]', '[]', "Ordered diff parts with type 'del' or 'ins'. Used when kind is suggestion."),
        row('active', 'boolean', 'false', 'Shows the active treatment and reply composer.'),
        row('editable', 'boolean', 'false', 'Adds Edit to the comment actions menu.'),
        row('onactivate', '(active) => void', '-', 'Requests activation or deactivation of this annotation.'),
        row('onresolve', '() => void', '-', 'Runs when a comment is resolved.'),
        row('onremovemessage', '(index) => void', '-', 'Runs when a message is removed.'),
        row('onedit', '(index, text) => void', '-', 'Runs after an edited message is saved.'),
        row('onaccept', '() => void', '-', 'Runs when a suggestion is accepted.'),
        row('onreject', '() => void', '-', 'Runs when a suggestion is rejected.'),
        row('onreply', '(text) => void', '-', 'Runs after a reply is submitted.')
      ],
      'Class, style, and additional attributes are forwarded to the annotation root. Anchoring and persistence remain the responsibility of the containing review surface.'
    )
  ],
  '/docs/components/avatar/': [
    props(
      [
        row('src', 'string', '-', 'Image URL.'),
        row('alt', 'string', "''", 'Accessible identity label.'),
        row('aria-label', 'string', '-', 'Overrides the accessible label.'),
        row('fallback', 'string', "''", 'Initials shown when the image is absent or fails.'),
        row('size', "'2xs' | 'xs' | 'sm' | 'default' | 'lg'", "'default'", 'Avatar diameter.'),
        row('gradient', 'boolean', 'false', 'Uses a gradient fallback background.'),
        row('loading', "'lazy' | 'eager'", "'lazy'", 'Native image loading behavior.'),
        row('decoding', "'async' | 'sync' | 'auto'", "'async'", 'Native image decoding behavior.')
      ],
      'Additional attributes are forwarded to the avatar wrapper.'
    )
  ],
  '/docs/components/badge/': [
    {
      title: 'Badge Props',
      rows: [
        row('variant', "'default' | 'secondary' | 'outline' | 'accent' | 'info' | 'success' | 'warning' | 'destructive'", "'default'", 'Visual or semantic treatment.'),
        row('size', "'xs' | 'sm' | 'default' | 'lg'", "'default'", 'Badge size.'),
        row('font', "'default' | 'mono'", "'default'", 'Use mono for counters and code-like labels.'),
        row('children', 'Snippet', '-', 'Badge content.')
      ],
      note: 'Additional attributes are forwarded to the badge span.'
    },
    {
      title: 'Pill Props',
      rows: [row('href', 'string', '-', 'Link destination.', ['required']), row('size', "'sm' | 'default' | 'lg'", "'default'", 'Pill size.'), row('children', 'Snippet', '-', 'Pill content.')],
      note: 'Additional attributes are forwarded to the rendered anchor or span.'
    }
  ],
  '/docs/components/breadcrumb/': {
    svelte: [
      props(
        [
          row('items', 'BreadcrumbItem[]', '[]', 'Ordered hierarchy; the final item is the current page.'),
          row('label', 'string', "'Breadcrumb'", 'Accessible navigation label.'),
          row('separator', 'string', "'chevron-right'", 'Registered Aesir icon name.'),
          row('ref', 'HTMLElement', 'null', 'Bindable navigation element reference.')
        ],
        'Additional attributes are forwarded to the navigation element.'
      )
    ],
    html: [
      props(
        [
          row('items', 'JSON string | array', '[]', 'Ordered hierarchy; the final item is the current page. Nested menu entries follow the same schema as aesir-dropdown.'),
          row('label', 'string', "'Breadcrumb'", 'Accessible navigation label.'),
          row('separator', 'string', "'chevron-right'", 'Registered Aesir icon name.'),
          row('select', 'CustomEvent<{ item: DropdownItem, breadcrumb: BreadcrumbItem }>', '-', 'Bubbling, composed event dispatched after selecting a dropdown entry on an ancestor item.')
        ],
        'Set dropdown to true with a nested items array on any ancestor to fold related levels into a menu. Menu entries with href navigate; selecting an entry dispatches a select event carrying the chosen entry and its breadcrumb item.'
      )
    ]
  },
  '/docs/components/button-group/': [
    props(
      [
        row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Group direction.'),
        row('size', "'sm' | 'default' | 'lg'", "'default'", 'Normalizes child control height.'),
        row('children', 'Snippet', '-', 'Buttons, links, fields, or addons.')
      ],
      'Additional attributes are forwarded to the group container.'
    )
  ],
  '/docs/components/toggle/': [
    props(
      [
        row('pressed', 'boolean', 'false', 'Bindable on/off state.'),
        row('controlled', 'boolean', 'false', 'Leaves pressed to the owner; clicks only report the requested state through onpressedchange.'),
        row('variant', "'default' | 'outline'", "'default'", 'Visual treatment.'),
        row('size', "'sm' | 'default' | 'lg' | 'icon-sm' | 'icon' | 'icon-lg'", "'default'", 'Control size.'),
        row('disabled', 'boolean', 'false', 'Disables interaction.'),
        row('type', "'button' | 'submit' | 'reset'", "'button'", 'Native button type.'),
        row('onpressedchange', '(pressed: boolean) => void', '-', 'Runs after the pressed state changes.'),
        row('ref', 'HTMLButtonElement', 'null', 'Bindable button reference.'),
        row('children', 'Snippet', '-', 'Text, icon, or both.')
      ],
      'Additional native button attributes are forwarded to the button. Icon-only toggles require an aria-label.'
    )
  ],
  '/docs/components/toggle-group/': [
    {
      title: 'AesirToggleGroup',
      rows: [
        row('type', "'single' | 'multiple'", "'single'", 'Selects one value or an array of values.'),
        row('value', 'string | string[]', '-', 'Bindable selected value or values.'),
        row('variant', "'default' | 'outline'", "'default'", 'Visual treatment inherited by items.'),
        row('size', "'sm' | 'default' | 'lg' | 'icon-sm' | 'icon' | 'icon-lg'", "'default'", 'Size inherited by items.'),
        row('orientation', "'horizontal' | 'vertical'", "'horizontal'", 'Layout and arrow-key direction.'),
        row('spacing', 'number', '2', 'Gap token between items; use 0 for connected controls.'),
        row('disabled', 'boolean', 'false', 'Disables every item.'),
        row('required', 'boolean', 'false', 'Prevents clearing the selected value in single mode.'),
        row('loop', 'boolean', 'true', 'Wraps arrow-key focus at the group edges.'),
        row('label', 'string', "'Toggle group'", 'Accessible group label.'),
        row('onvaluechange', '(value: string | string[]) => void', '-', 'Runs after selection changes.'),
        row('children', 'Snippet', '-', 'AesirToggleGroupItem elements.')
      ]
    },
    {
      title: 'AesirToggleGroupItem',
      rows: [
        row('value', 'string', '-', 'Stable selection value.', ['required']),
        row('variant', "'default' | 'outline'", 'inherited', 'Optional item-level visual override.'),
        row('size', "'sm' | 'default' | 'lg' | icon sizes", 'inherited', 'Optional item-level size override.'),
        row('disabled', 'boolean', 'false', 'Disables this item.'),
        row('children', 'Snippet', '-', 'Text, icon, or both.')
      ]
    }
  ],
  '/docs/components/card/': [
    props(
      [
        row('title', 'string', '-', 'Card title.'),
        row('titleElement', 'string', "'div'", 'Element used for the title.'),
        row('description', 'string', '-', 'Supporting header copy.'),
        row('headerAction', 'Snippet', '-', 'Action aligned with the title.'),
        row('children', 'Snippet', '-', 'Main card content.'),
        row('footer', 'Snippet', '-', 'Footer content.')
      ],
      'Additional attributes are forwarded to the card container. In @aesir/html markup, pass the title with card-title; the JavaScript property remains title.'
    )
  ],
  '/docs/components/checkbox/': [
    props(
      [
        row('checked', 'boolean', 'false', 'Bindable checked state.'),
        row('indeterminate', 'boolean', 'false', 'Displays a mixed state for partial group selection.'),
        row('label', 'string', '-', 'Visible option label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('disabled', 'boolean', 'false', 'Disables the native checkbox.'),
        row('readonly', 'boolean', 'false', 'Prevents changes while keeping the control focusable.')
      ],
      'Native input attributes such as name, value, required, and onchange are forwarded.'
    )
  ],
  '/docs/components/collapsible/': [
    props(
      [
        row('variant', "'default' | 'ghost'", "'default'", 'Visual treatment. Ghost removes the border and fill for disclosures over bordered or tinted surfaces.'),
        row('open', 'boolean', 'false', 'Bindable expanded state.'),
        row('title', 'string', '-', 'Default trigger label when a custom trigger snippet is not provided.'),
        row('disabled', 'boolean', 'false', 'Disables the disclosure trigger.'),
        row('triggerPosition', "'top' | 'bottom'", "'top'", 'Places the trigger before or after the collapsible content.'),
        row('indicator', "'chevron' | 'plus-minus'", "'chevron'", 'Icon used to communicate the expanded state.'),
        row('trigger', 'Snippet<{ open }>', '-', 'Custom trigger content receiving the current expanded state.'),
        row('children', 'Snippet', '-', 'Content revealed by the collapsible.')
      ],
      'Class, style, and additional attributes are forwarded to the collapsible root. In HTML, use collapsible-title for a text label or slot="trigger" for rich trigger content. The root, trigger, trigger-content, and body parts can be styled with ::part().'
    )
  ],
  '/docs/components/command-menu/': [
    props([
      row('open', 'boolean', 'false', 'Bindable dialog visibility.'),
      row('groups', 'CommandGroup[]', '[]', 'Grouped command items. An item may define nested groups and a step-specific placeholder.'),
      row('placeholder', 'string', "'Type a command or search…'", 'Search input placeholder.'),
      row('emptyText', 'string', "'No commands found.'", 'Empty-result message.'),
      row('label', 'string', "'Command menu'", 'Accessible dialog label.'),
      row('title', 'string', '-', 'Optional visible title above the search field.'),
      row('shortcut', 'string | false', "'k'", 'Global ⌘/Ctrl shortcut key, or false to disable.'),
      row('showFooter', 'boolean', 'false', 'Shows keyboard hints.'),
      row('onselect', '(item) => void', '-', 'Runs after an enabled item is selected.'),
      row('itemContent', 'Snippet<CommandItem>', '-', 'Replaces the visual contents of each command while preserving its behavior.'),
      row('headerMeta', 'Snippet<{ query, currentPage }>', '-', 'Optional content aligned opposite the visible title.'),
      row('content', 'Snippet<{ query, currentPage, close }>', '-', 'Replaces the command list with a custom searchable surface.'),
      row('footer', 'Snippet<{ query, currentPage, close }>', '-', 'Replaces the standard keyboard-hint footer.')
    ])
  ],
  '/docs/components/dialog/': [
    props(
      [
        row('open', 'boolean', 'false', 'Bindable dialog visibility.'),
        row('title', 'string', '-', 'Dialog title and accessible label.'),
        row('description', 'string', '-', 'Supporting header copy.'),
        row('closeLabel', 'string', "'Close dialog'", 'Accessible close-button label.'),
        row('closeOnEscape', 'boolean', 'true', 'Closes on Escape.'),
        row('closeOnBackdrop', 'boolean', 'true', 'Closes on a backdrop click.'),
        row('showClose', 'boolean', 'true', 'Shows the close button.'),
        row('children', 'Snippet', '-', 'Dialog body.'),
        row('footer', 'Snippet<{ close }>', '-', 'Footer content with a close callback.'),
        row('onopenchange', '(open: boolean) => void', '-', 'Runs after the dialog closes itself (close button, Escape, backdrop or the footer close callback).')
      ],
      'Class, style, and additional attributes are forwarded to the dialog panel. In @aesir/html markup, pass the title with dialog-title; the JavaScript property remains title.'
    )
  ],
  '/docs/components/drawer/': [
    props(
      [
        row('open', 'boolean', 'false', 'Bindable drawer visibility.'),
        row('side', "'left' | 'right'", "'left'", 'Viewport edge the drawer enters from.'),
        row('label', 'string', "'Drawer'", 'Accessible dialog label.'),
        row('closeLabel', 'string', "'Close drawer'", 'Accessible close-button label.'),
        row('returnFocus', 'HTMLElement', 'previous focus', 'Element focused after the drawer closes.'),
        row('onclose', '() => void', '-', 'Runs after a close interaction.'),
        row('header', 'Snippet<{ close }>', '-', 'Optional content before the close button.'),
        row('children', 'Snippet<{ close }>', '-', 'Main drawer content.'),
        row('footer', 'Snippet<{ close }>', '-', 'Optional footer actions.')
      ],
      'Class, style, id, and additional attributes are forwarded to the drawer panel. Set --aesir-drawer-width to customize its width.'
    )
  ],
  '/docs/components/dropdown/': {
    svelte: [
      props(
        [
          row('items', 'DropdownItem[]', '[]', "Actions, links, recursive submenu items, labels (`type: 'label'`), or separators (`type: 'separator'`)."),
          row('open', 'boolean', 'false', 'Bindable menu visibility.'),
          row('modal', 'boolean', 'true', 'Blocks interaction outside the open menu.'),
          row('closeOnSelect', 'boolean', 'true', 'Closes the menu after selection.'),
          row('placement', "'top' | 'bottom'", "'bottom'", 'Preferred placement.'),
          row('align', "'start' | 'center' | 'end'", "'start'", 'Horizontal alignment against the trigger, clamped to the viewport.'),
          row('openOnHover', 'boolean', 'false', 'Mouse hover activation with a short exit delay; click and keyboard still work.'),
          row('openDelay', 'number', '90', 'Delay before opening from hover in milliseconds.'),
          row('closeDelay', 'number', '160', 'Delay before closing after hover in milliseconds.'),
          row('anchorElement', 'HTMLElement', '-', 'Optional positioning anchor instead of the trigger. Used by navbar-wide menus.'),
          row('focusElement', 'HTMLElement', '-', 'Optional active trigger to restore focus to when sharing one panel across triggers.'),
          row('hoverFromTrigger', 'boolean', 'true', 'Set false for grouped triggers and call the trigger snippet’s onpointerenter handler on each button.'),
          row('contentKey', 'unknown', '-', 'Changing this key updates panel positioning and subtly animates its contents, respecting keyboard and reduced-motion preferences.'),
          row('contentDirection', 'number', '1', 'Direction of shared-panel content transitions: 1 for the next group, -1 for the previous group.'),
          row('offset', 'number', '8', 'Distance from the trigger in pixels.'),
          row('matchTriggerWidth', 'boolean', 'false', 'Matches the menu panel width to its trigger.'),
          row('matchViewportWidth', 'boolean', 'false', 'Spans the viewport horizontally while retaining the vertical anchor position. Takes precedence over matchTriggerWidth.'),
          row('mobileLayout', "'compact' | 'full'", "'compact'", 'Keeps a compact panel anchored to its trigger or uses a viewport-width panel on small and coarse-pointer screens.'),
          row('mobileBreakpoint', 'number', '640', 'Viewport width in pixels at which the mobile layout activates.'),
          row('label', 'string', "'Dropdown menu'", 'Accessible menu label.'),
          row('error', 'boolean | string', 'false', 'Marks the trigger as invalid and applies aria-invalid with the destructive validation ring.'),
          row('contentClass', 'string', "''", 'Class applied to the portal menu panel.'),
          row('contentStyle', 'string', '-', 'Inline style applied to the portal menu panel.'),
          row('onselect', '(item) => void', '-', 'Runs after selection.'),
          row('trigger', 'Snippet<TriggerProps>', '-', 'Trigger receiving required interaction props.'),
          row('itemContent', 'Snippet<{ item }>', '-', 'Custom item renderer.')
        ],
        'Item shortcuts run while the menu is open. Reserved browser shortcuts are neither rendered nor intercepted. Class, style, and additional attributes are forwarded to the trigger root.'
      )
    ],
    html: [
      props(
        [
          row('items', 'JSON string | array', '[]', 'Actions, links, recursive submenu items, labels, or separators.'),
          row('open', 'boolean', 'false', 'Reflected menu visibility property.'),
          row('placement', "'top' | 'bottom'", "'bottom'", 'Preferred vertical placement.'),
          row('align', "'start' | 'center' | 'end'", "'end'", 'Horizontal alignment against the slotted trigger.'),
          row('open-on-hover', 'boolean', 'false', 'Opens from mouse hover while retaining click and keyboard interaction.'),
          row('offset', 'number', '8', 'Distance from the trigger in pixels.'),
          row('match-trigger-width', 'boolean', 'false', 'Matches the panel width to the trigger.'),
          row('match-viewport-width', 'boolean', 'false', 'Spans the viewport while retaining the vertical anchor position.'),
          row('mobile-layout', "'compact' | 'full'", "'compact'", 'Keeps a compact panel anchored to its trigger or uses a viewport-width panel on small and coarse-pointer screens.'),
          row('mobile-breakpoint', 'number', '640', 'Viewport width in pixels at which the mobile layout activates.'),
          row('width', "'auto' | 'full'", "'auto'", 'Stretches the trigger wrapper when set to full.'),
          row('content-class', 'string', "''", 'Class applied to the portal menu panel.'),
          row('content-style', 'string', '-', 'Inline style applied to the portal menu panel.'),
          row('label', 'string', "'Dropdown menu'", 'Accessible menu label.'),
          row('error', 'boolean', 'false', 'Marks the trigger as invalid.'),
          row('select', 'CustomEvent<DropdownItem>', '-', 'Bubbling, composed event dispatched after selecting an enabled terminal item.')
        ],
        'Place the trigger in the default slot. Styling hooks are exposed as the anchor, content, and label CSS parts.'
      )
    ]
  },
  '/docs/components/input/': [
    props(
      [
        row('value', 'string | number', "''", 'Bindable native input value.'),
        row('id', 'string', 'generated', 'Native input id.'),
        row('label', 'string', '-', 'Visible label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('error', 'string', '-', 'Validation message and invalid state.'),
        row('errorPlacement', "'message' | 'label'", "'message'", 'Places validation below the field or beside its label.'),
        row('type', 'string', "'text'", 'Native input type.'),
        row('size', "'sm' | 'default' | 'lg'", "'default'", 'Control height, text size, and number-stepper size.'),
        row('disabled', 'boolean', 'false', 'Disables the native input.'),
        row('readonly', 'boolean', 'false', 'Makes the native input read-only.'),
        row('optional', 'boolean', 'false', 'Adds a quiet “(optional)” suffix to the label.'),
        row('required', 'boolean', 'false', 'Enables native required-field validation.'),
        row('reserveMessageSpace', 'boolean', 'false', 'Keeps support-message space for aligned layouts.'),
        row('min', 'string | number', '-', 'Native minimum value.'),
        row('max', 'string | number', '-', 'Native maximum value.'),
        row('step', 'string | number', '-', 'Native step interval.'),
        row('leading', 'Snippet', '-', 'Content before the input.'),
        row('trailing', 'Snippet', '-', 'Content after the input.'),
        row('leadingVisible', 'boolean', 'true', 'Shows the leading content.'),
        row('trailingVisible', 'boolean', 'true', 'Shows the trailing content.'),
        row('aria-describedby', 'string', '-', 'Additional description ids.')
      ],
      'Native input attributes such as name, autocomplete, placeholder, required, and inputmode are forwarded.'
    )
  ],
  '/docs/components/native-select/': [
    props(
      [
        row('value', 'string | number', '-', 'Bindable selected value.'),
        row('values', '(string | number)[]', '[]', 'Bindable selected values when multiple is set.'),
        row('multiple', 'boolean', 'false', 'Allows selecting more than one option.'),
        row('options', 'SelectOption[]', '[]', 'Options with value, label, and optional disabled.'),
        row('label', 'string', '-', 'Visible label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('placeholder', 'string', '-', 'Disabled placeholder option.'),
        row('disabled', 'boolean', 'false', 'Disables the native select.'),
        row('optional', 'boolean', 'false', 'Adds a quiet “(optional)” suffix to the label.'),
        row('required', 'boolean', 'false', 'Enables native required-field validation.')
      ],
      'Native select attributes such as name, required, and onchange are forwarded.'
    )
  ],
  '/docs/components/popover/': [
    props(
      [
        row('open', 'boolean', 'false', 'Bindable popover visibility.'),
        row('placement', "'top' | 'bottom'", "'bottom'", 'Preferred placement.'),
        row('align', "'start' | 'center' | 'end'", "'center'", 'Aligns the panel along the trigger.'),
        row('offset', 'number', '8', 'Distance from the trigger in pixels.'),
        row('openOnHover', 'boolean', 'false', 'Opens from mouse hover while preserving click interaction.'),
        row('modal', 'boolean', 'true', 'Blocks page scroll and interaction outside a popover opened by click.'),
        row('openDelay', 'number', '700', 'Delay before opening from hover in milliseconds.'),
        row('closeDelay', 'number', '300', 'Delay before closing after leaving the hover grace area.'),
        row('contentClass', 'string', "''", 'Class applied to the portal popover panel.'),
        row('contentStyle', 'string', '-', 'Inline style applied to the portal popover panel.'),
        row('contentLabel', 'string', '-', 'Accessible label for the popover dialog.'),
        row('trigger', 'Snippet<TriggerProps>', '-', 'Trigger receiving required interaction props.'),
        row('content', 'Snippet<{ close }>', '-', 'Popover content with a close callback.')
      ],
      'Class, style, and additional attributes are forwarded to the trigger root.'
    )
  ],
  '/docs/components/progress/': [
    props([
      row('value', 'number', '0', 'Current completed value.'),
      row('max', 'number', '100', 'Value representing completion.'),
      row('label', 'string', '-', 'Visible and accessible operation label.'),
      row('showValue', 'boolean', 'false', 'Shows the formatted value beside the label.'),
      row('indeterminate', 'boolean', 'false', 'Communicates activity when completion cannot be measured.'),
      row('size', "'sm' | 'default' | 'lg'", "'default'", 'Track thickness.'),
      row('variant', "'default' | 'success' | 'warning' | 'destructive'", "'default'", 'Semantic indicator color.'),
      row('formatValue', '(value, max) => string', '-', 'Formats visible and assistive value text.')
    ])
  ],
  '/docs/components/radio/': [
    props(
      [
        row('group', 'unknown', '-', 'Bindable value shared by every option in the group.'),
        row('value', 'unknown', '-', 'Value represented by this option.'),
        row('label', 'string', '-', 'Visible option label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('name', 'string', '-', 'Native radio group name.'),
        row('disabled', 'boolean', 'false', 'Disables the native radio.'),
        row('readonly', 'boolean', 'false', 'Prevents changes while keeping the control focusable.')
      ],
      'Additional native input attributes are forwarded.'
    )
  ],
  '/docs/components/scroll-area/': [
    props(
      [
        row('orientation', "'vertical' | 'horizontal' | 'both'", "'vertical'", 'Enabled scroll axes.'),
        row('type', "'hover' | 'scroll' | 'auto' | 'always'", "'hover'", 'When scrollbars are visible.'),
        row('scrollHideDelay', 'number', '600', 'Delay before scrollbars hide, in milliseconds.'),
        row('scrollbarSize', 'number', '8', 'Scrollbar thickness in pixels.'),
        row('scrollbarClass', 'string', "''", 'Class on each scrollbar.'),
        row('thumbClass', 'string', "''", 'Class on each thumb.'),
        row('label', 'string', "'Scrollable content'", 'Accessible viewport label.'),
        row('ref', 'HTMLElement', 'null', 'Bindable root element reference.'),
        row('viewportRef', 'HTMLElement', 'null', 'Bindable scrolling viewport reference.'),
        row('children', 'Snippet', '-', 'Scrollable content.')
      ],
      'Set an explicit height on the component or its containing layout.'
    )
  ],
  '/docs/components/sidebar/': [
    props(
      [
        row('title', 'string', "'Navigation'", 'Mobile header title.'),
        row('showTitle', 'boolean', 'false', 'Shows the title above navigation.'),
        row('label', 'string', 'title', 'Accessible navigation label.'),
        row('variant', "'classic' | 'app'", "'classic'", 'Visual treatment. App is the denser treatment for application shells; Classic preserves the original design.'),
        row('mode', "'responsive' | 'desktop' | 'mobile'", "'responsive'", 'Responsive behavior, or an explicitly controlled presentation mode.'),
        row('items', 'SidebarItem[]', '[]', 'Navigation items with id/value, label, href, items, icon/iconSrc, badge, divider, target, rel and disabled.'),
        row('branchBehavior', "'toggle' | 'split' | 'navigate'", "'toggle'", 'Navigate follows a parent link and expands its children; split keeps a separate disclosure control.'),
        row(
          'autoExpandActive',
          'boolean',
          'true',
          'Expands the active branch and its ancestors whenever value or its navigation path changes. Manual collapse remains possible until navigation changes.'
        ),
        row('treeLines', 'boolean', 'false', 'Adds a left border along every expanded child list. Customize with --aesir-sidebar-tree-border.'),
        row('stickyBranches', 'boolean', 'false', 'Pins expanded top-level branch headings inside the navigation scroll.'),
        row('mobileTrigger', "'header' | 'floating'", "'header'", 'Mobile location bar or floating drawer trigger.'),
        row('sections', 'SidebarSection[]', '[]', 'Grouped navigation; takes precedence over items.'),
        row('value', 'unknown', '-', 'Bindable selected item value.'),
        row('expanded', 'unknown[]', '[]', 'Bindable values of expanded items with nested navigation.'),
        row('open', 'boolean', 'false', 'Bindable mobile drawer visibility.'),
        row('width', 'number', '256', 'Bindable desktop width in pixels.'),
        row('minWidth', 'number', '208', 'Minimum resizable desktop width in pixels.'),
        row('maxWidth', 'number', '448', 'Maximum resizable desktop width in pixels.'),
        row('resizable', 'boolean', 'false', 'Enables the pointer and keyboard resize handle on desktop.'),
        row('collapsible', 'boolean', 'false', 'Enables a desktop edge trigger that can hide the sidebar completely.'),
        row('collapsed', 'boolean', 'false', 'Bindable desktop collapsed state.'),
        row('collapseTrigger', "'edge' | 'external'", "'edge'", 'Renders the built-in edge trigger or delegates the control to the application shell.'),
        row('sticky', 'boolean', 'true', 'Keeps desktop navigation pinned within the viewport.'),
        row('stickyTop', 'string', "'0px'", 'Offset shared by the desktop sidebar and mobile breadcrumb header.'),
        row('resizeLabel', 'string', "'Resize navigation'", 'Accessible resize-handle label.'),
        row('collapseLabel', 'string', "'Collapse navigation'", 'Accessible label while the desktop sidebar is open.'),
        row('expandLabel', 'string', "'Expand navigation'", 'Accessible label while the desktop sidebar is collapsed.'),
        row('closeLabel', 'string', "'Close navigation'", 'Accessible close-button label.'),
        row('menuLabel', 'string', "'Open navigation'", 'Accessible menu-button label.'),
        row('onselect', '(item) => void', '-', 'Runs after an enabled item is selected.'),
        row('onsectionaction', '(section, action) => void', '-', 'Runs when a section action is pressed.'),
        row('header', 'Snippet', '-', 'Optional workspace or brand content above navigation.'),
        row('headerActions', 'Snippet', '-', 'Actions beside the title.'),
        row('itemLeading', 'Snippet<[SidebarItem]>', '-', 'Custom content before each item label.'),
        row('itemActions', 'Snippet<[SidebarItem]>', '-', 'Actions after each item.'),
        row('footer', 'Snippet', '-', 'Optional account or secondary content below navigation.')
      ],
      'Class, style, and additional attributes are forwarded to the sidebar root. In @aesir/html markup, pass the title with sidebar-title; the JavaScript property remains title.'
    )
  ],
  '/docs/components/slider/': [
    props(
      [
        row('value', 'number', '50', 'Bindable slider value.'),
        row('min', 'number', '0', 'Minimum value.'),
        row('max', 'number', '100', 'Maximum value.'),
        row('step', 'number', '1', 'Allowed value increment.'),
        row('label', 'string', '-', 'Visible slider label.'),
        row('showValue', 'boolean', 'true', 'Shows the current value.'),
        row('disabled', 'boolean', 'false', 'Disables the native range input.')
      ],
      'Native range attributes such as name and onchange are forwarded.'
    )
  ],
  '/docs/components/status-bar/': [
    props(
      [
        row('label', 'string', "'Service'", 'Service label.'),
        row('items', 'StatusItem[]', '[]', 'Historical status points.'),
        row('descriptions', 'Record<Status, string>', '{}', 'Fallback description by status.'),
        row('total', 'number', 'items.length', 'Requested number of visible periods.'),
        row('status', 'Status', 'last item', 'Current status override.'),
        row('statusLabel', 'string', 'derived', 'Current status label override.'),
        row('startLabel', 'string', 'derived', 'Range start label.'),
        row('endLabel', 'string', "'Today'", 'Range end label.'),
        row('tooltipPlacement', "'top' | 'bottom'", "'top'", 'Tooltip placement.'),
        row('tooltip', 'Snippet<TooltipContext>', '-', 'Custom tooltip renderer.'),
        row('interval', "number | 'minute' | '5-minutes' | 'quarter' | 'hour'", '-', 'Groups timestamped events into periods of this length, in milliseconds.'),
        row('startDate', 'string | number | Date', 'now', 'End of the interval timeline.'),
        row('defaultStatus', 'Status', "'unknown'", 'Status of periods without events.'),
        row('getEvent', '(item) => StatusEvent', 'item', 'Maps an item to its event data.'),
        row('getIntervalColor', '(period) => string', '-', 'Custom period color.'),
        row('formatInterval', '(start: Date, end: Date) => string', '-', 'Formats period labels.')
      ],
      'Status is operational, degraded, outage, maintenance, or unknown.'
    )
  ],
  '/docs/components/switch/': [
    props(
      [
        row('checked', 'boolean', 'false', 'Bindable checked state.'),
        row('label', 'string', '-', 'Visible setting label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('disabled', 'boolean', 'false', 'Disables the native checkbox.'),
        row('readonly', 'boolean', 'false', 'Prevents changes while keeping the control focusable.'),
        row('oncheckedchange', '(checked: boolean) => void', '-', 'Runs after the user changes the checked state.')
      ],
      'Native input attributes such as name, value, required, and onchange are forwarded.'
    )
  ],
  '/docs/components/table/': {
    svelte: [
      props(
        [
          row('columns', 'TableColumn[]', '[]', 'Column definitions.'),
          row('rows', 'Record<string, unknown>[]', '[]', 'Table records when sections is empty.'),
          row('sections', 'TableSection[]', '[]', 'Groups with label, optional id, rows, and nested sections. Takes precedence over rows.'),
          row('caption', 'string', '-', 'Accessible table caption.'),
          row('showHeader', 'boolean', 'true', 'Shows the column header row.'),
          row('variant', "'default' | 'striped' | 'minimal'", "'default'", 'Table treatment.'),
          row('density', "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'default' | 'compact'", "'default'", 'Header and row size. default = lg; compact = sm.'),
          row('layout', "'auto' | 'fixed'", "'auto'", 'Fixed layout keeps column widths stable as rows reorder.'),
          row('tableStyle', 'string', '-', 'Inline style on the table element.'),
          row('cell', 'Snippet<{ row, column, value }>', '-', 'Custom cell renderer.'),
          row('rowActions', 'Snippet<{ row, index }>', '-', 'Actions in a dedicated trailing column.'),
          row('copyable', 'boolean', 'false', 'Adds a copy action to each row.'),
          row('copyColumn', 'string', 'last column', 'Row field copied by default.'),
          row('getCopyValue', '(row) => string | null', '-', 'Custom per-row copy value.'),
          row('copyLabel', 'string', "'Copy value'", 'Accessible copy-button label.'),
          row('selectable', 'boolean', 'false', 'Adds row and current-page selection controls.'),
          row('selected', 'unknown[]', '[]', 'Bindable selected row keys.', ['bindable']),
          row('rowKey', 'string', "'id'", 'Field used as the stable row key.'),
          row('getRowKey', '(row, index) => unknown', '-', 'Custom row-key resolver.'),
          row('selectionLabel', 'string', "'Select row'", 'Accessible prefix for row selection controls.'),
          row('onselectionchange', '(keys) => void', '-', 'Runs whenever row selection changes.'),
          row('sortKey', 'string', '-', 'Currently sorted column key.', ['bindable']),
          row('sortDirection', "'ascending' | 'descending'", "'ascending'", 'Current sort direction.', ['bindable']),
          row('onsortchange', '(sort) => void', '-', 'Requests sorting; reorder rows within each section yourself.')
        ],
        'Column definitions support key, label, width, align, rowHeader, displayKey, optional cell snippets, linkKey, and avatar field mappings.'
      )
    ],
    html: [
      props(
        [
          row('columns', 'JSON array', '[]', 'Column definitions.'),
          row('rows', 'JSON array', '[]', 'Table records when sections is empty.'),
          row('sections', 'JSON array', '[]', 'Groups with label, optional id, rows, and nested sections. Set as an attribute or JavaScript property.'),
          row('caption', 'string', '-', 'Accessible table caption.'),
          row('show-header', 'boolean', 'true', 'Shows the column header row.'),
          row('hide-header', 'boolean', 'false', 'Hides the column header row.'),
          row('variant', "'default' | 'striped' | 'minimal'", "'default'", 'Table treatment.'),
          row('density', "'xs' | 'sm' | 'md' | 'lg' | 'xl' | 'default' | 'compact'", "'default'", 'Header and row size. default = lg; compact = sm.'),
          row('layout', "'auto' | 'fixed'", "'auto'", 'Fixed layout keeps column widths stable as rows reorder.'),
          row('copyable', 'boolean', 'false', 'Adds a copy action to each row.'),
          row('copy-column', 'string', 'last column', 'Row field copied by default.'),
          row('copy-label', 'string', "'Copy value'", 'Accessible copy-button label.'),
          row('selectable', 'boolean', 'false', 'Adds row and current-page selection controls.'),
          row('selected', 'array', '[]', 'Selected row keys.'),
          row('row-key', 'string', "'id'", 'Field used as the stable row key.'),
          row('selection-label', 'string', "'Select row'", 'Accessible prefix for row selection controls.'),
          row('sort-key', 'string', '-', 'Currently sorted column key.'),
          row('sort-direction', "'ascending' | 'descending'", "'ascending'", 'Current sort direction.'),
          row('selectionchange', 'CustomEvent', '-', 'Emitted with selected keys in detail.value.'),
          row('sortchange', 'CustomEvent', '-', 'Emitted with the next sort key and direction.')
        ],
        'Set columns, rows, sections, and selected from JavaScript or provide them as JSON attributes.'
      )
    ]
  },
  '/docs/components/tabs/': {
    svelte: [props(tabsProps, 'Additional attributes are forwarded to the tabs container.')],
    html: [
      props(
        [...htmlGroups([props(tabsProps)])[0].rows, row('change', 'CustomEvent', '-', 'Emitted when the user selects a tab. Read the selected value from detail.value.')],
        'Set items with a JSON attribute or JavaScript array. Set loop to false as a JavaScript property to stop keyboard navigation from wrapping.'
      )
    ]
  },
  '/docs/components/toast/': [
    {
      title: 'Toast Options',
      rows: [
        row('title', 'string', 'required', 'Primary notification message.'),
        row('description', 'string', '-', 'Supporting message.'),
        row('variant', "'default' | 'info' | 'success' | 'warning' | 'destructive' | 'loading'", "'default'", 'Semantic state.'),
        row('color', 'ToastColor', '-', 'Overrides the visual palette of an individual toast. Available colors are blue, green, orange, red, yellow, purple, teal, cyan, pink, and lime.'),
        row(
          'duration',
          'number',
          '4000 / 0',
          'Auto-dismiss delay in milliseconds. Errors and toasts with actions persist by default; 0 disables dismissal. An explicit duration overrides the default.'
        ),
        row('action', '{ label, onClick, dismiss? }', '-', 'Optional action. The toast closes after it runs unless dismiss is false.')
      ]
    },
    {
      title: 'Toast Methods',
      rows: [
        row('toast(options)', 'function', '-', 'Creates a toast and returns its id.'),
        row('toast.success/info/warning/error', 'function', '-', 'Creates a semantic toast.'),
        row('toast.loading', 'function', '-', 'Creates a persistent loading toast.'),
        row('toast.promise', 'function', '-', 'Updates one toast across loading, success, and error.'),
        row('toast.update', 'function', '-', 'Updates an existing toast by id.'),
        row('toast.dismiss(id?)', 'function', '-', 'Dismisses one toast by id or all current toasts. Pending promises continue, and bulk-dismissed notifications stay closed.')
      ],
      note: 'Mount one AesirToaster in the root layout.'
    },
    {
      title: 'Toaster Props',
      rows: [
        row('coloredStates', 'boolean', 'false', 'Uses tinted surfaces for info, success, warning, and error.'),
        row('dismissAllThreshold', 'number', '10', 'Number of open toasts that shows Dismiss all. Use 0 to hide it. HTML attribute: dismiss-all-threshold.'),
        row('aria-label', 'string', "'Notifications'", 'Accessible region label.'),
        row('class', 'string', "''", 'Class applied to the portal toaster root.'),
        row('style', 'string', '-', 'Inline style applied to the portal toaster root.')
      ]
    }
  ],
  '/docs/components/textarea/': [
    props(
      [
        row('value', 'string', "''", 'Bindable textarea value.'),
        row('label', 'string', '-', 'Visible field label.'),
        row('description', 'string', '-', 'Supporting copy.'),
        row('error', 'string', '-', 'Validation message and invalid state.'),
        row('errorPlacement', "'message' | 'label'", "'message'", 'Places validation below the field or beside its label.'),
        row('size', "'sm' | 'default' | 'lg'", "'default'", 'Text and padding density.'),
        row('resize', "'vertical' | 'none' | 'auto'", "'vertical'", 'Native vertical resize, fixed height, or automatic growth.'),
        row('rows', 'number', '4', 'Initial native textarea rows.'),
        row('maxlength', 'number', '-', 'Native maximum character count.'),
        row('showCount', 'boolean', 'false', 'Shows the current character count.'),
        row('disabled', 'boolean', 'false', 'Disables the native textarea.'),
        row('optional', 'boolean', 'false', 'Adds a quiet optional suffix.'),
        row('required', 'boolean', 'false', 'Enables native required validation.'),
        row('reserveMessageSpace', 'boolean', 'false', 'Keeps a support row for aligned field layouts.')
      ],
      'Native textarea attributes such as name, autocomplete, placeholder, minlength, and onchange are forwarded.'
    )
  ],
  '/docs/components/tooltip/': [
    props(
      [
        row('content', 'string | Snippet', 'required', 'Short supplementary text.'),
        row('placement', "'top' | 'bottom'", "'top'", 'Preferred placement.'),
        row('offset', 'number', '8', 'Distance from the trigger in pixels.'),
        row('delay', 'number', '250', 'Initial hover delay in milliseconds.'),
        row('disabled', 'boolean', 'false', 'Prevents the tooltip from opening.'),
        row('contentClass', 'string', "''", 'Class applied to the portal tooltip panel.'),
        row('contentStyle', 'string', '-', 'Inline style applied to the portal tooltip panel.'),
        row('trigger', 'Snippet<TriggerProps>', 'required', 'Trigger receiving hover, focus, and ARIA props.')
      ],
      'Class, style, and additional attributes are forwarded to the trigger root.'
    )
  ]
};

const componentApiSources = {
  'aesir-animate/aesir-animate.svelte': ['/docs/animate/'],
  'aesir-accordion/aesir-accordion.svelte': ['/docs/components/accordion/', 'AesirAccordion'],
  'aesir-badge/aesir-badge.svelte': ['/docs/components/badge/', 'Badge Props'],
  'aesir-button/aesir-button.svelte': ['/docs/button/'],
  'aesir-chart/aesir-chart.svelte': ['/docs/charts/'],
  'aesir-context-menu/aesir-context-menu.svelte': ['/docs/components/context-menu/', 'AesirContextMenu'],
  'aesir-context-menu/context-menu-content.svelte': ['/docs/components/context-menu/', 'ContextMenuContent'],
  'aesir-context-menu/context-menu-item.svelte': ['/docs/components/context-menu/', 'ContextMenuItem'],
  'aesir-context-menu/context-menu-trigger.svelte': ['/docs/components/context-menu/', 'ContextMenuTrigger'],
  'aesir-icon/aesir-icon.svelte': ['/docs/icons/', 'AesirIcon'],
  'aesir-icon-swap/aesir-icon-swap.svelte': ['/docs/icons/', 'AesirIconSwap'],
  'aesir-pill/aesir-pill.svelte': ['/docs/components/badge/', 'Pill Props'],
  'aesir-segmented-field/aesir-segmented-field.svelte': ['/docs/components/segmented-fields/', 'AesirSegmentedField'],
  'aesir-segmented-field/aesir-segmented-range-field.svelte': ['/docs/components/segmented-fields/', 'AesirDateRangeField / AesirTimeRangeField'],
  'aesir-toast/aesir-toaster.svelte': ['/docs/components/toast/', 'Toaster Props'],
  'aesir-toggle-group/aesir-toggle-group.svelte': ['/docs/components/toggle-group/', 'AesirToggleGroup'],
  'aesir-toggle-group/aesir-toggle-group-item.svelte': ['/docs/components/toggle-group/', 'AesirToggleGroupItem']
};

export const componentApiSource = (file) => {
  if (componentApiSources[file]) return componentApiSources[file];
  const slug = file.match(/^aesir-([\w-]+)\/aesir-\1\.svelte$/)?.[1];
  const route = `/docs/components/${slug}/`;
  return slug && componentApiByRoute[route] ? [route] : undefined;
};
