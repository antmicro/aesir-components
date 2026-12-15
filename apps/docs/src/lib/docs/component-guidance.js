export const componentGuidance = {
  'aesir-accordion': {
    summary: 'Stacked sections that open on demand.',
    useWhen: ['Show details such as delivery terms when customers can scan the section titles before opening them.'],
    useInstead: [
      { component: 'aesir-collapsible', reason: 'for one optional section' },
      { component: 'aesir-tabs', reason: 'when switching views should replace the visible panel' }
    ],
    composition: ['Use single mode when one panel is enough.', 'Allow multiple panels when readers compare their details.'],
    content: ['Use specific headings such as Shipping and Returns.'],
    accessibility: [
      'Each heading contains a button linked to its panel with aria-controls and aria-expanded. Choose headingLevel to fit the surrounding outline.',
      'Enter or Space toggles a section. Up/Down move between enabled headers; Home/End reach the first or last.'
    ]
  },
  'aesir-alert': {
    summary: 'An inline notice about the current page or task.',
    useWhen: ['Show a condition that affects the current task, such as a timeout above a results list.'],
    useInstead: [
      { component: 'aesir-input', reason: 'for validation beside a field' },
      { component: 'aesir-toast', reason: 'for a brief notification after background work' }
    ],
    composition: ['Place the alert beside the affected content. Use one recovery action, such as Retry.'],
    content: ['Name the problem and next step. For example, “Projects could not load” and “Retry”.'],
    accessibility: [
      'The component sets alert for destructive messages and status for other variants.',
      'Use text to identify the severity. Set titleElement only when the title belongs in the heading outline.'
    ],
    comparison: { file: 'alert-content-guidance-example', title: 'Write a recovery message', caption: 'Use `title` and `description` to name what failed and how to recover.' }
  },
  'aesir-alert-dialog': {
    summary: 'A blocking prompt for an important decision.',
    useWhen: ['Ask for a decision before revoking access, deleting data, or making another irreversible change.'],
    useInstead: [
      { component: 'aesir-dialog', reason: 'for routine editing' },
      { component: 'aesir-toast', reason: 'to offer Undo after a reversible action' }
    ],
    composition: ['Return the confirmation promise from onconfirm so the dialog stays open on failure.'],
    content: ['Name the item and consequence.', 'Use a confirm label such as Revoke key.'],
    accessibility: [
      'The component renders a modal alertdialog and associates its title and description. Name the affected item and the consequence.',
      'With standard content, focus starts on Cancel. Tab stays inside; Escape and backdrop clicks do not dismiss the decision. Keep both action labels distinct.'
    ]
  },
  'aesir-animate': {
    summary: 'A viewport-triggered reveal for content.',
    useWhen: ['Reveal supporting content on scroll where the motion helps preserve reading order.'],
    useInstead: [{ component: 'aesir-dialog', reason: 'when the motion belongs to opening or closing a modal' }],
    composition: ['Wrap one coherent content block and prefer a single reveal unless replay serves a purpose.'],
    content: ['Keep essential instructions available immediately when a user needs to act.'],
    accessibility: ['The reveal respects reduced motion. Keep the DOM in reading order and give important controls a usable label before they enter view.']
  },
  'aesir-annotation': {
    summary: 'A compact review surface for document comments and suggested edits.',
    useWhen: ['Discuss a specific passage or show a proposed addition, deletion, or replacement.'],
    useInstead: [{ component: 'aesir-alert', reason: 'for a notice that applies to the whole page' }],
    composition: ['Keep the annotation tied to the passage it refers to and choose the matching comment or suggestion kind.'],
    content: ['Name the reviewer and distinguish the original text from the proposed wording.'],
    accessibility: [
      "The discussion, Accept, Reject, and Resolve controls are named buttons. Supply the reviewer's name and the exact passage under discussion.",
      'After accepting or dismissing a suggestion, return focus to the passage or the next review control if the focused card was removed.'
    ]
  },
  'aesir-autocomplete-box': {
    summary: 'A text input with selectable suggestions.',
    useWhen: ['Use search suggestions when the user knows what to type, such as a person’s name or project key.'],
    useInstead: [
      { component: 'aesir-select', reason: 'for a short list people can scan' },
      { component: 'aesir-tag-input', reason: 'when people need to pick several values' }
    ],
    composition: ['Keep the typed query distinct from the chosen option.'],
    content: ['Add a team or project name to disambiguate options with identical labels.'],
    accessibility: [
      'Supply a visible label. The input exposes a combobox with its expanded state and active option; an error is linked to the input and announced politely.',
      'Up and Down move through enabled suggestions, Enter selects, and Escape closes the list. Focus stays on the input while navigating suggestions.'
    ]
  },
  'aesir-avatar': {
    summary: 'An image or fallback that identifies a person or entity.',
    useWhen: ['Show who owns, authored, or participates in the surrounding item.'],
    useInstead: [
      { component: 'aesir-icon', reason: 'for a generic symbol' },
      { component: 'aesir-badge', reason: 'for a status that needs a label' }
    ],
    composition: ['Pair the avatar with a visible name in lists and provide a fallback for missing images.'],
    content: ['Use initials from the same name shown beside the avatar.'],
    accessibility: [
      "Provide the person's full name as alt when the avatar identifies them. Initials alone may not identify the person.",
      'If the adjacent text already names the person, hide the duplicate avatar from assistive technology.'
    ]
  },
  'aesir-badge': {
    summary: 'A compact label for status or category.',
    useWhen: ['Name a record’s state in a list or beside its title, such as Pending or Archived.'],
    useInstead: [
      { component: 'aesir-pill', reason: 'when the label links to another page' },
      { component: 'aesir-alert', reason: 'when a problem needs an explanation or a recovery action' }
    ],
    composition: ['Use the same label and variant for the same state throughout a workflow.'],
    content: ['Use a state word that makes sense out of context.'],
    accessibility: ['A badge is text, not a control. Write the state, such as Failed, rather than relying on its color.']
  },
  'aesir-breadcrumb': {
    summary: 'A trail of links through a content hierarchy.',
    useWhen: ['Show where a deeply nested page sits and let people navigate to its ancestors.'],
    useInstead: [
      { component: 'aesir-navbar', reason: 'for top-level destinations' },
      { component: 'aesir-tabs', reason: 'for views on the same page' }
    ],
    composition: ['Order items from the broadest ancestor to the current page.'],
    content: ['Reuse the actual titles of destination pages.'],
    accessibility: [
      'The component renders a labeled navigation landmark, an ordered list, and aria-current on the last page. Supply meaningful item labels and a distinct region label if there are multiple trails.',
      'Ancestors with href are native links. A collapsed ancestor uses a menu button; keep its label meaningful even when the path is shortened.'
    ]
  },
  'aesir-button': {
    summary: 'A control for actions and button-styled links.',
    useWhen: ['Use a button to submit a form, open a dialog, or run an action such as Publish draft.'],
    useInstead: [
      { component: 'aesir-toggle', reason: 'for an action that stays on after a click' },
      { component: 'aesir-button-group', reason: 'for related actions such as Copy and Download' }
    ],
    composition: ['Give the main action the strongest emphasis. Place secondary actions next to it.', 'Set disabled while a repeated submission would cause problems.'],
    content: ['Start with a verb that names the result, such as Publish draft.'],
    accessibility: [
      'The component renders a native button, or an anchor when href is set. Buttons respond to Enter and Space.',
      'Name icon-only actions. In Custom Elements, give the slotted icon an accessible label.'
    ]
  },
  'aesir-button-group': {
    summary: 'A visual group of closely related buttons.',
    useWhen: ['Keep neighboring actions together when they operate on the same object or workflow.'],
    useInstead: [
      { component: 'aesir-toggle-group', reason: 'when a choice stays selected' },
      { component: 'aesir-selection-toolbar', reason: 'for actions on selected rows' }
    ],
    composition: ['Group actions of comparable scope and preserve each button’s individual behavior.'],
    content: ['Use parallel, distinct labels for the actions.'],
    accessibility: [
      'Buttons remain separate Tab stops and retain normal Enter and Space activation. This group does not implement arrow-key selection.',
      'The group supplies role=group. Give each icon-only button its own accessible name and identify the purpose of the group in context.'
    ]
  },
  'aesir-calendar': {
    summary: 'An inline calendar for choosing a day or range.',
    useWhen: ['Keep a calendar visible when comparing neighboring dates is part of the task.'],
    useInstead: [
      { component: 'aesir-date-picker', reason: 'for one date in a form' },
      { component: 'aesir-date-range-picker', reason: 'for two endpoints in a compact field' }
    ],
    composition: ['Set selectable bounds so the calendar matches booking or reporting rules.'],
    content: ['Explain why dates are unavailable when that affects the choice.'],
    accessibility: [
      'Give the calendar group a label such as Delivery date. Day buttons have full date names and expose selection with aria-pressed.',
      'One available day is in the Tab order. Arrows move by day or week, Home and End go to the ends of the week, and Page Up or Down changes month (hold Shift for a year). Enter or Space selects the focused day.'
    ]
  },
  'aesir-card': {
    summary: 'A surface that groups a coherent item or subject.',
    useWhen: ['Give each item in a gallery its own heading, preview, and optional action.'],
    useInstead: [{ component: 'aesir-table', reason: 'when people need to compare the same fields across records' }],
    composition: ['Place actions with the item they affect.', 'Avoid making a container clickable when it also contains interactive controls.'],
    content: ['Lead with the object’s name and keep metadata scannable.'],
    accessibility: [
      'The default card title is neutral text. In Svelte, choose titleElement to match the page heading hierarchy; in HTML, provide a heading in the default slot when needed.',
      'Use links or buttons for card actions, with a specific name such as Open build log.'
    ]
  },
  'aesir-chart': {
    summary: 'Data visualizations for trends, comparisons, distributions, and flows.',
    useWhen: ['Use a chart when shape, change, or relationships help answer a question about the data.'],
    useInstead: [{ component: 'aesir-table', reason: 'when people need exact values more than a visual comparison' }],
    composition: ['Choose the chart by the comparison it supports and identify the series, units, and time range.'],
    content: ['Use metric names and units in the title or axis context, and label loading and empty states.'],
    accessibility: ['Provide an accessible chart name and a text or tabular equivalent for essential data.']
  },
  'aesir-checkbox': {
    summary: 'A control for an independent checked state.',
    useWhen: ['Use checkboxes for choices users can combine, such as choosing which reports to export.'],
    useInstead: [
      { component: 'aesir-radio', reason: 'for exactly one answer' },
      { component: 'aesir-switch', reason: 'for a setting that takes effect immediately' }
    ],
    composition: ['A select-all checkbox is indeterminate when some of its children are checked.'],
    content: ['Write the label for the checked state, such as Include invoices.'],
    accessibility: [
      'Supply a visible label. Use a fieldset and legend when several choices answer the same question.',
      'Space toggles the native checkbox. An indeterminate checkbox reports mixed; readonly remains focusable, while disabled removes it from the Tab order.'
    ]
  },
  'aesir-code-window': {
    summary: 'A framed surface for code, output, or an example.',
    useWhen: ['Present a code sample or terminal output that benefits from a title or surrounding frame.'],
    useInstead: [
      { component: 'aesir-snippet', reason: 'for one copyable command' },
      { component: 'aesir-component-preview', reason: 'for a live demonstration' }
    ],
    composition: ['Keep associated controls and the sample in the same frame.'],
    content: ['Name the file or language and include enough context to make the example usable.'],
    accessibility: [
      'Set label to name the code region. The copy button has an accessible name and announces a successful copy.',
      'Explain the meaning of added, removed, or highlighted lines in text when the change itself matters.'
    ]
  },
  'aesir-collapsible': {
    summary: 'A trigger and one expandable content region.',
    useWhen: ['Hide optional details behind a single disclosure.'],
    useInstead: [
      { component: 'aesir-accordion', reason: 'for a set of related disclosures' },
      { component: 'aesir-tabs', reason: 'when only one peer view should be visible' }
    ],
    composition: ['Keep the trigger close to the content and preserve its expanded state when controlled.'],
    content: ['Label the trigger with the subject of the hidden content.'],
    accessibility: [
      'The disclosure button sets aria-expanded and aria-controls. Give it a title or trigger text that describes the hidden content.',
      'Enter or Space toggles the section. Keep links and other controls in the content, outside the disclosure button.'
    ]
  },
  'aesir-command-menu': {
    summary: 'A searchable overlay for navigation and commands.',
    useWhen: ['Offer quick access across a large collection of actions or destinations.'],
    useInstead: [
      { component: 'aesir-dropdown', reason: 'for a short list of commands' },
      { component: 'aesir-autocomplete-box', reason: 'when search should set a field value' }
    ],
    composition: ['Organize commands into a few groups and keep the entry shortcut consistent.'],
    content: ['Name actions with recognizable verbs and distinguish similarly named destinations.'],
    accessibility: [
      'The modal dialog supplies a combobox and listbox; provide a label that names the command menu. Custom content uses a searchbox and owns its keyboard navigation.',
      'Up/Down move through enabled results; Home/End reach the ends. Enter runs a command; Ctrl/⌘+Enter opens the active link in a new tab.',
      'Escape steps back or closes the menu and restores focus. With an empty search, Left or Backspace also steps back.'
    ]
  },
  'aesir-component-preview': {
    summary: 'A neutral surface for an interactive component example.',
    useWhen: ['Frame a demonstration so readers can recognize the boundary of the example.'],
    useInstead: [
      { component: 'aesir-card', reason: 'to group production content' },
      { component: 'aesir-code-window', reason: 'to show its source code' }
    ],
    composition: ['Give the component enough room to wrap and use embedded mode when the surrounding frame supplies the border.'],
    content: ['Use realistic example labels that demonstrate the intended behavior.'],
    accessibility: ['Keep real labels and keyboard interactions on the controls inside the preview. The surrounding frame does not name those controls.']
  },
  'aesir-context-menu': {
    summary: 'A menu opened from the object its actions affect.',
    useWhen: ['Provide secondary actions that depend on the item the user invoked the menu on.'],
    useInstead: [
      { component: 'aesir-dropdown', reason: 'for commands behind a visible trigger' },
      { component: 'aesir-button', reason: 'for an action people must discover immediately' }
    ],
    composition: ['Keep commands scoped to the trigger object and group destructive actions separately.'],
    content: ['Use short action labels, such as Rename or Move.'],
    accessibility: [
      'Give the target a focusable control. Right-click, Shift+F10, and the Context Menu key open its menu.',
      'Arrow keys move through enabled commands; Home/End reach the ends. Escape dismisses the menu and returns focus to its target.'
    ]
  },
  'aesir-date-picker': {
    summary: 'A compact field for selecting one date.',
    useWhen: ['Collect a date in a form where the calendar can open on demand.'],
    useInstead: [
      { component: 'aesir-calendar', reason: 'when dates should stay visible' },
      { component: 'aesir-date-range-picker', reason: 'when the user needs both a start and an end' }
    ],
    composition: ['Use a visible field label and set date bounds consistently with validation.'],
    content: ['Explain significant constraints beside the field and show an example format if users can type.'],
    accessibility: [
      'Give the trigger a visible label such as Due date. It announces whether its calendar dialog is expanded.',
      'Enter or Space on the trigger opens the calendar and focuses a day. Arrows move between dates; selecting a day or pressing Escape returns focus to the trigger.'
    ]
  },
  'aesir-date-range-picker': {
    summary: 'A compact control for selecting the start and end of a date range.',
    useWhen: ['Collect dates that work together, such as a report window or booking period.'],
    useInstead: [
      { component: 'aesir-date-picker', reason: 'for a single day' },
      { component: 'aesir-calendar', reason: 'when the calendar should stay visible' }
    ],
    composition: ['Label the range as a unit and apply the same bounds to input and calendar selection.'],
    content: ['Distinguish start and end clearly and explain unavailable dates if they affect the task.'],
    accessibility: [
      'Set label for the fieldset legend and name each endpoint with startLabel and endLabel (for example, Departure and Return).',
      'Each endpoint has its own calendar trigger. Open it with Enter or Space; selecting a day or pressing Escape returns focus to that same trigger.'
    ]
  },
  'aesir-dialog': {
    summary: 'A modal surface for a focused task.',
    useWhen: ['Open a dialog for a short, focused task such as renaming a workspace.'],
    useInstead: [
      { component: 'aesir-alert-dialog', reason: 'for an irreversible confirmation' },
      { component: 'aesir-drawer', reason: 'for contextual details in a side panel' }
    ],
    composition: ['Keep draft input separate from the saved value so Cancel can discard it.'],
    content: ['Use a title that states the task and a primary label like Save name.'],
    accessibility: [
      'Supply a title for the dialog’s accessible name. The component links its description, marks the dialog modal, and keeps Tab inside.',
      'By default Escape closes the dialog and focus returns to its opener. If dismissal shortcuts are disabled, keep a clearly labeled close action reachable.'
    ]
  },
  'aesir-drawer': {
    summary: 'An overlay panel that opens from the edge of the screen.',
    useWhen: ['Show contextual details or controls when a side panel suits the amount of content.'],
    useInstead: [
      { component: 'aesir-dialog', reason: 'for a short modal task' },
      { component: 'aesir-sidebar', reason: 'for navigation that stays available while working' }
    ],
    composition: ['Give the panel a title and keep important actions easy to reach as the body scrolls.'],
    content: ['Identify the item or task the drawer belongs to.'],
    accessibility: [
      'Give the drawer a label that identifies its task. The component marks it as a modal dialog and labels the built-in close button.',
      'Tab stays inside while open. Escape or the close button dismisses the drawer; keep its opener available for focus to return.'
    ]
  },
  'aesir-dropdown': {
    summary: 'A menu of commands opened by a visible trigger.',
    useWhen: ['Put secondary commands behind a visible trigger near the item they affect.'],
    useInstead: [{ component: 'aesir-select', reason: 'when the user is setting a form value' }],
    composition: ['Use a separator between ordinary commands and a destructive command.'],
    content: ['Use verbs for menu items, such as Duplicate, Rename, or Archive.'],
    accessibility: [
      'Forward the trigger snippet props so the button exposes aria-haspopup and aria-expanded. In HTML, slot a focusable trigger with its own accessible name.',
      'Up/Down move between commands, Home/End jump to the ends, and Escape closes the menu. Tab stays inside a modal menu and leaves a non-modal menu.'
    ]
  },
  'aesir-empty-state': {
    summary: 'A message for a view that has no content to show.',
    useWhen: ['Use an empty state once the collection has loaded, whether it has never had items or a filter hid every item.'],
    useInstead: [
      { component: 'aesir-skeleton', reason: 'while results are loading' },
      { component: 'aesir-alert', reason: 'when the request failed' }
    ],
    composition: ['For filtered results, put a Clear filters action where the results would appear.'],
    content: ['Say No matching deployments for a filter and No deployments yet for a new workspace.'],
    accessibility: [
      'The supplied title renders as a heading. Explain the missing content in text, including when you supply an icon.',
      'Give any recovery action an explicit name such as Clear filters.'
    ]
  },
  'aesir-field': {
    summary: 'A label, control, and supporting text grouped as one field.',
    useWhen: ['Wrap a custom form control when it needs a visible label, helper text, or validation.'],
    useInstead: [
      { component: 'aesir-input', reason: 'for single-line text with a built-in label' },
      { component: 'aesir-textarea', reason: 'for multiline text with its own validation' }
    ],
    composition: ['Link error and help text to the control it describes.'],
    content: ['Keep the label short and put format examples or recovery steps in the supporting text.'],
    accessibility: [
      'In Svelte, pass controlId to the input’s id and describedBy to aria-describedby. Forward invalid to aria-invalid and apply required and disabled to the control itself.',
      'In HTML, give the slotted control its own accessible name and description. The field’s shadow-root label and message cannot label that control across the slot.'
    ]
  },
  'aesir-file-upload': {
    summary: 'A control for adding local files.',
    useWhen: ['Use File Upload when users need to choose or drop local files, such as inspection reports.'],
    useInstead: [
      { component: 'aesir-input', reason: 'when the file is supplied as a URL' },
      { component: 'aesir-progress', reason: 'to report an upload already in progress' }
    ],
    composition: ['Apply accept, maxFiles, and maxSize in the UI and validate those limits on the server.'],
    content: ['List permitted types and limits before selection, such as Up to 3 PDFs, 5 MB each.'],
    accessibility: [
      'Give the drop zone a label and describe accepted types or limits. The browse button opens the native picker with Enter or Space, so dragging is optional.',
      'The built-in list has a named Remove button for each file. If you replace it or handle rejection, expose the result as text; use a status region for feedback that appears without moving focus.'
    ]
  },
  'aesir-footer': {
    summary: 'A closing region for site or product links.',
    useWhen: ['Organize secondary navigation, legal links, and other destinations readers expect at the bottom.'],
    useInstead: [
      { component: 'aesir-navbar', reason: 'for primary navigation at the top of a page' },
      { component: 'aesir-sidebar', reason: 'for navigation across a workspace' }
    ],
    composition: ['Group related links under short headings and keep the order consistent across pages.'],
    content: ['Use destination names that make sense outside the immediate page context.'],
    accessibility: [
      'The footer and its navigation regions have accessible names. Set label to distinguish multiple footers.',
      'Supply a descriptive label for each social link; it names the icon-only control.'
    ]
  },
  'aesir-hover-card': {
    summary: 'A preview of secondary information revealed near a trigger.',
    useWhen: ['Let people glance at details about a linked item while keeping the main content in place.'],
    useInstead: [
      { component: 'aesir-tooltip', reason: 'for a short hint' },
      { component: 'aesir-popover', reason: 'when readers need to open and interact with the panel' }
    ],
    composition: ['Keep the preview tied to a single subject and put essential content in the main view.'],
    content: ['Lead with the item name and keep metadata scannable.'],
    accessibility: [
      'Forward the trigger props to a focusable element. The open preview is a group associated with its trigger by aria-describedby; label the group if its purpose is unclear.',
      'Keyboard focus opens the preview. Keep essential information available without hovering and give links in the card descriptive text.'
    ]
  },
  'aesir-icon': {
    summary: 'A small visual symbol for an action or concept.',
    useWhen: ['Use familiar symbols to reinforce labels or help readers scan repeated items.'],
    useInstead: [
      { component: 'aesir-avatar', reason: 'to identify a person' },
      { component: 'aesir-badge', reason: 'to name a status in text' }
    ],
    composition: ['Use a consistent icon size within a group and pair unfamiliar symbols with labels.'],
    content: ['Keep the surrounding label specific even when the icon looks recognizable.'],
    accessibility: ['The SVG is decorative by default. Give a standalone meaningful icon a label. For an icon-only action, name the button itself.']
  },
  'aesir-icon-swap': {
    summary: 'An icon that transitions between two states.',
    useWhen: ['Show a meaningful change in an existing control, such as play to pause.'],
    useInstead: [
      { component: 'aesir-icon', reason: 'for a glyph that stays the same' },
      { component: 'aesir-toggle', reason: 'when the control itself needs a pressed state' }
    ],
    composition: ['Keep both icons the same visual size and put the interaction on the surrounding control.'],
    content: ['Update the control’s accessible label when the offered action changes.'],
    accessibility: ['The swap is decorative; it does not announce a change or supply a button role. Put the accessible name and pressed or expanded state on the control.']
  },
  'aesir-input': {
    summary: 'A field for a single line of text or another native input value.',
    useWhen: ['Use Input for one line of information, such as an email address, hostname, or ticket number.'],
    useInstead: [
      { component: 'aesir-textarea', reason: 'for multiline text' },
      { component: 'aesir-autocomplete-box', reason: 'to search an existing set of options' }
    ],
    composition: ['Set the native type and autocomplete to match the value.'],
    content: ['Use a visible field name and show the expected format when readers are likely to need it.'],
    accessibility: [
      'Provide label even when a placeholder is present. The native input is associated with its description or error; an error sets aria-invalid and is announced politely.',
      'Name any icon-only action you add. The number input’s built-in increase and decrease buttons return focus to the input after changing the value.'
    ]
  },
  'aesir-kbd': {
    summary: 'A visual label for a key or keyboard shortcut.',
    useWhen: ['Show how to trigger an action from the keyboard.'],
    useInstead: [{ component: 'aesir-button', reason: 'when the user should be able to click the command' }],
    composition: ['Place the shortcut beside the action it invokes and keep key order accurate.'],
    content: ['Use the current platform’s names for modifier keys.'],
    accessibility: [
      'Kbd uses a native kbd element and exposes modifier names to screen readers. It does not register a shortcut or receive focus.',
      'Keep the underlying action available through a labeled control as well as the shortcut.'
    ]
  },
  'aesir-loader': {
    summary: 'An indeterminate indication that work is in progress.',
    useWhen: ['Use Loader for a pending action whose progress you cannot measure, such as waiting for a response after saving.'],
    useInstead: [
      { component: 'aesir-skeleton', reason: 'when the pending content has a predictable shape' },
      { component: 'aesir-progress', reason: 'when the amount of completed work is known' }
    ],
    composition: ['Keep the indicator next to the action that started the work.'],
    content: ['Use a label such as Saving changes if the indicator appears without its action.'],
    accessibility: [
      'A loader sets role=status and takes its accessible name from label. Identify the work, for example Loading projects.',
      'Set decorative only when nearby text already conveys the loading state.'
    ]
  },
  'aesir-menubar': {
    summary: 'A horizontal row of menus for application commands.',
    useWhen: ['Organize commands such as File, Edit, and View in an application workspace.'],
    useInstead: [
      { component: 'aesir-navbar', reason: 'to navigate between pages' },
      { component: 'aesir-dropdown', reason: 'for a single command menu' }
    ],
    composition: ['Group commands by purpose and use predictable ordering across menus.'],
    content: ['Keep top-level labels short and distinguish commands with action verbs.'],
    accessibility: [
      'The component provides a labeled menubar and a single Tab stop among its top-level items. Supply a menu label that distinguishes it from other navigation.',
      'Left/Right switch top-level menus; Down opens a menu. Inside, Up/Down move through items, Home/End reach the ends, and Escape returns to the trigger.'
    ]
  },
  'aesir-native-select': {
    summary: 'A platform-native single-value select field.',
    useWhen: ['Use Native Select when a standard browser or mobile picker fits the list and the task.'],
    useInstead: [
      { component: 'aesir-radio', reason: 'to keep a few choices visible' },
      { component: 'aesir-autocomplete-box', reason: 'to search a long list' }
    ],
    composition: ['Use option groups only when the labels help users find a choice.'],
    content: ['Give each option a distinct name and keep placeholder copy separate from valid choices.'],
    accessibility: [
      'Supply a visible label and use description for instructions; both are associated with the native select.',
      'Preserve the browser’s native keyboard and touch picker. In a Svelte multiple listbox, explain how to select several options if the interaction is unfamiliar.'
    ]
  },
  'aesir-navbar': {
    summary: 'A horizontal region for primary navigation and related actions.',
    useWhen: ['Expose key product destinations and global controls across pages.'],
    useInstead: [
      { component: 'aesir-sidebar', reason: 'for a deep navigation tree' },
      { component: 'aesir-tabs', reason: 'for views within a page' }
    ],
    composition: ['Keep the most important links available across viewport sizes and mark the active destination.'],
    content: ['Use short destination names that remain recognizable when space is limited.'],
    accessibility: [
      'Supply a distinct navigation label and meaningful brand and link names. Mark the current destination active so the component sets aria-current.',
      'Left/Right move between desktop entries; Home/End reach the ends. The mobile menu traps focus while open and closes on Escape.'
    ]
  },
  'aesir-pagination': {
    summary: 'Controls for moving through pages of results.',
    useWhen: ['Split a collection into predictable groups and let readers return to a page.'],
    useInstead: [{ component: 'aesir-scroll-area', reason: 'for a short list people can browse continuously' }],
    composition: ['Place controls near the results and update the current page when filtering or sorting.'],
    content: ['Show the current position and label previous and next actions clearly.'],
    accessibility: [
      'The component labels its navigation, marks the current page with aria-current, and disables Previous or Next at the ends. Use a distinct label if the page has multiple lists.',
      'Page controls are native buttons. Tab to a page and activate it with Enter or Space; announce changes to the associated results when necessary.'
    ]
  },
  'aesir-pill': {
    summary: 'A compact, pill-shaped link.',
    useWhen: ['Link a short category, label, or related value to a destination.'],
    useInstead: [
      { component: 'aesir-badge', reason: 'for a passive status' },
      { component: 'aesir-tag-input', reason: 'for editable tags' },
      { component: 'aesir-button', reason: 'for an action on the current page' }
    ],
    composition: ['Keep related pills together and give each destination its own link.'],
    content: ['Name the destination with a short, recognizable label.'],
    accessibility: ['A Pill with href is a link. Use a destination name such as Release notes; the link can be activated with Enter.']
  },
  'aesir-popover': {
    summary: 'A small floating surface anchored to a trigger.',
    useWhen: ['Offer supplementary controls or information without taking over the page.'],
    useInstead: [
      { component: 'aesir-tooltip', reason: 'for a short noninteractive hint' },
      { component: 'aesir-dropdown', reason: 'for a menu of commands' },
      { component: 'aesir-dialog', reason: 'for a task that needs modal focus' }
    ],
    composition: ['Keep the anchor next to the affected content and choose enough space for the panel.'],
    content: ['Give the trigger a clear purpose and keep panel content focused on one task.'],
    accessibility: [
      'Forward the trigger props to a focusable control; the component sets aria-haspopup and aria-expanded. Give the panel an accessible name with contentLabel.',
      'Escape dismisses the panel and restores trigger focus. Keep interactive content keyboard reachable and preserve click activation when hover is enabled.'
    ]
  },
  'aesir-portal': {
    summary: 'A utility that moves rendered content to a separate DOM container.',
    useWhen: ['Place custom floating content outside an ancestor’s clipping context.'],
    useInstead: [
      { component: 'aesir-popover', reason: 'when a panel needs an anchor and dismissal behavior' },
      { component: 'aesir-dialog', reason: 'when the overlay needs modal focus' }
    ],
    composition: ['Choose a destination deliberately and account for theme inheritance and logical placement.'],
    content: ['Keep the moved content’s reading order and relationship to its trigger clear.'],
    accessibility: [
      'Moving the content does not add a role, move focus, or trap Tab. Supply these behaviors if you are building an overlay.',
      'Keep the destination in the same accessible reading context and restore focus when a custom overlay closes.'
    ]
  },
  'aesir-progress': {
    summary: 'A track showing measurable completion.',
    useWhen: ['Use Progress when you can report a completed amount, such as files uploaded out of the selected total.'],
    useInstead: [
      { component: 'aesir-loader', reason: 'when completion cannot be measured' },
      { component: 'aesir-stepper', reason: 'to show named stages in a workflow' }
    ],
    composition: ['Set max to the total and update value from work actually completed.'],
    content: ['Put the unit beside the indicator when a percentage alone would be ambiguous.'],
    accessibility: [
      'The progressbar reports minimum, maximum, and current value; indeterminate progress omits the current value.',
      'Use a task-specific label such as Uploading report and provide text for errors or warnings.'
    ]
  },
  'aesir-quantity-stepper': {
    summary: 'A numeric field with increment and decrement controls.',
    useWhen: ['Use Quantity Stepper when adjacent values are useful, such as choosing how many copies to print.'],
    useInstead: [
      { component: 'aesir-input', reason: 'when people usually type an exact number' },
      { component: 'aesir-slider', reason: 'for a rough adjustment along a range' }
    ],
    composition: ['Set the step and bounds to values the application really accepts.'],
    content: ['Use the label to name the unit, such as Number of copies.'],
    accessibility: [
      'Set label to the quantity being changed, such as Seats. It names the group, the numeric input, and both adjustment buttons.',
      'The native number input supports direct entry and arrow keys. The decrease and increase buttons can be activated with Enter or Space and are disabled at their respective bounds.'
    ]
  },
  'aesir-radio': {
    summary: 'A control for one selection in a group.',
    useWhen: ['Show all mutually exclusive options when the user benefits from comparing them.'],
    useInstead: [
      { component: 'aesir-checkbox', reason: 'for independent choices' },
      { component: 'aesir-select', reason: 'for a longer list' }
    ],
    composition: ['Group related radios under one question and choose a default only when it is safe.'],
    content: ['Write comparable option labels and explain only meaningful differences.'],
    accessibility: [
      'Place related choices in a fieldset with a legend, give each option a visible label, and use the same name within that group.',
      'In Svelte, native radios sharing a name support arrow-key navigation. In HTML, each element is a separate Tab stop; use Tab to focus an option and Space to select it.',
      'If the choice is fixed, say so in text. The readonly option prevents changes but does not announce a read-only state.'
    ]
  },
  'aesir-resizable-panels': {
    summary: 'Adjacent panes separated by a movable divider.',
    useWhen: ['Let users prioritize space between workspace panes that they use together.'],
    useInstead: [{ component: 'aesir-drawer', reason: 'when the second pane is needed only occasionally' }],
    composition: ['Set useful minimum sizes and preserve access to essential controls in each pane.'],
    content: ['Use recognizable pane names when the divider needs an accessible label.'],
    accessibility: [
      'The divider reports its orientation and current size. Give it a label that identifies the panes.',
      'Arrow keys resize the first pane, Shift increases the step, and Home and End reach the configured limits. A disabled divider is skipped by Tab.'
    ]
  },
  'aesir-scroll-area': {
    summary: 'A bounded region with independent scrolling.',
    useWhen: ['Keep a list or panel usable inside a fixed area while surrounding controls stay visible.'],
    useInstead: [{ component: 'aesir-pagination', reason: 'to divide a large set of results into pages' }],
    composition: ['Avoid nesting scroll regions on the same axis when one container is sufficient.'],
    content: ['Put related content in the same scroll region so its boundaries stay predictable.'],
    accessibility: [
      'An overflowing viewport becomes a focusable region so keyboard users can scroll it. Its custom scrollbar thumbs are excluded from the tab order.',
      'In Svelte, use label to distinguish scrollable regions. In HTML, put a visible heading beside the area; the wrapper does not forward label.'
    ]
  },
  'aesir-segmented-field': {
    summary: 'An editable value split into meaningful segments.',
    useWhen: ['Collect a structured date, time, or range where each part can be edited directly.'],
    useInstead: [
      { component: 'aesir-date-picker', reason: 'when a calendar helps people choose a date' },
      { component: 'aesir-input', reason: 'for free-form text' }
    ],
    composition: ['Keep the segments in locale order and use consistent bounds for compound values.'],
    content: ['Label the whole value clearly and explain any format constraints that are not visible.'],
    accessibility: [
      'Supply label for the group. Each numeric text input is named with the field label and segment, such as Due date month. Range fields group Start and End under a legend.',
      'Tab moves between segments. Up and Down adjust the current value; Left and Right move to adjacent segments at the edge of the text.'
    ]
  },
  'aesir-select': {
    summary: 'A form field for choosing one or more options from a list.',
    useWhen: ['Use Select when users benefit from grouped options or a consistent listbox across browsers.'],
    useInstead: [
      { component: 'aesir-native-select', reason: 'for a simple field using the platform picker' },
      { component: 'aesir-autocomplete-box', reason: 'when users need to type to find an option' }
    ],
    composition: ['Use value for one choice and values with multiple for several choices.', 'Give options unique values. Mark unavailable choices disabled.'],
    content: ['Use a visible field label and a prompt such as Choose an owner when the field is empty.'],
    accessibility: [
      'Supply the visible label. Select connects the trigger to the listbox and manages option focus.',
      'Arrow keys move through options, typing jumps to a matching name, and Escape closes the listbox.'
    ]
  },
  'aesir-selection-toolbar': {
    summary: 'A contextual action bar for selected items.',
    useWhen: ['Offer actions that only make sense after records are selected.'],
    useInstead: [
      { component: 'aesir-button-group', reason: 'for related actions that are always available' },
      { component: 'aesir-dropdown', reason: 'for actions on a single item' }
    ],
    composition: ['Place the toolbar near the selection and provide a way to clear it.'],
    content: ['Show the selected count and name actions by what happens to the selected items.'],
    accessibility: [
      'The toolbar has a name and announces the selection count. Set toolbarLabel and clearLabel to distinguish multiple collections.',
      'Name every icon-only action. Return focus to the list if clearing or deleting the selection removes the focused control.'
    ]
  },
  'aesir-separator': {
    summary: 'A visual divider between adjacent items or groups.',
    useWhen: ['Create a boundary where spacing alone does not make the groups clear.'],
    useInstead: [{ component: 'aesir-card', reason: 'when a titled item and its actions belong on one surface' }],
    composition: ['Match the divider orientation to the layout and avoid empty or isolated groups.'],
    content: ['Label groups with headings when the distinction matters to the task.'],
    accessibility: [
      'By default, the divider is presentational and cannot receive focus.',
      'Set decorative to false only for a meaningful boundary. The component then exposes separator and its orientation.'
    ]
  },
  'aesir-sidebar': {
    summary: 'A persistent side region for navigation or workspace controls.',
    useWhen: ['A sidebar lets people move between sections of a workspace or browse a documentation tree without losing their place.'],
    useInstead: [
      { component: 'aesir-navbar', reason: 'for a few top-level destinations' },
      { component: 'aesir-drawer', reason: 'for temporary workspace details' }
    ],
    composition: ['Group related destinations, mark the current page, and keep nesting shallow.'],
    content: ['Use stable names for destinations and clearly distinguish actions from links.'],
    accessibility: [
      'Name the navigation landmark. The sidebar marks the active item with aria-current and sets aria-expanded on branch controls.',
      'Use Tab to reach links and disclosure buttons. The resize handle supports Left/Right for width adjustments and Home/End for its limits; give custom rail controls action labels.'
    ]
  },
  'aesir-skeleton': {
    summary: 'A placeholder that reserves space for loading content.',
    useWhen: ['Use it when the incoming content has a predictable shape or layout.'],
    useInstead: [
      { component: 'aesir-loader', reason: 'when the final layout is unknown' },
      { component: 'aesir-empty-state', reason: 'once loading finishes without results' }
    ],
    composition: ['Approximate the final layout to prevent content from jumping when it loads.'],
    content: ['Keep placeholder shapes decorative and use a separate status when loading needs a label.'],
    accessibility: ['Skeletons are hidden from assistive technology and respect reduced motion.', 'Mark the loading region busy or announce a single status message. Do not announce each placeholder.']
  },
  'aesir-slider': {
    summary: 'A control for choosing a value along a range.',
    useWhen: ['Adjust an approximate or continuous value, such as volume or opacity.'],
    useInstead: [
      { component: 'aesir-quantity-stepper', reason: 'for a count that changes in exact steps' },
      { component: 'aesir-input', reason: 'when people should type a precise value' }
    ],
    composition: ['Set a meaningful range and step, and show the current value when precision matters.'],
    content: ['Include a concise label and the unit or endpoints where helpful.'],
    accessibility: [
      'Include the unit in label, such as Storage (GB). The native range input supplies the slider role, value, and bounds even when showValue is off.',
      'Arrow keys change the value by step; Home and End select the minimum and maximum. Avoid a range so large that keyboard users need hundreds of steps.'
    ]
  },
  'aesir-snippet': {
    summary: 'A compact presentation of text intended to be copied.',
    useWhen: ['Show a short command, token, or configuration value that readers need to reuse.'],
    useInstead: [{ component: 'aesir-code-window', reason: 'for a longer sample with line numbers' }],
    composition: ['Keep the copy action close to the exact visible text it copies.'],
    content: ['Include only the characters users need and keep explanatory text outside the copied value.'],
    accessibility: [
      'The copy button announces a successful copy; set label to identify what it copies, such as Copy install command.',
      'The visual prompt is hidden from assistive technology and excluded from the copied value.'
    ]
  },
  'aesir-status-bar': {
    summary: 'A compact history of service health and incidents.',
    useWhen: ['Show current service status alongside a series of recent periods.'],
    useInstead: [
      { component: 'aesir-alert', reason: 'for an incident that needs attention' },
      { component: 'aesir-chart', reason: 'to compare numerical trends' }
    ],
    composition: ['Keep periods in chronological order and use consistent states across segments.'],
    content: ['Name the service and summarize any incident in direct language.'],
    accessibility: [
      'Each segment is a named button. Focusing it opens the details, and Escape dismisses them.',
      'Give the service and its intervals meaningful labels so an outage is understandable without its color.'
    ]
  },
  'aesir-stepper': {
    summary: 'A sequence that shows progress through named stages.',
    useWhen: ['Orient users in an ordered, multi-step workflow.'],
    useInstead: [
      { component: 'aesir-tabs', reason: 'for peer views' },
      { component: 'aesir-progress', reason: 'when an operation has a measurable total' }
    ],
    composition: ['Order steps by the workflow and distinguish the current, completed, and unavailable stages.'],
    content: ['Use short names that describe what happens in each step.'],
    accessibility: [
      'The active button sets aria-current to step. Disabled steps and future steps in a linear workflow cannot be activated.',
      'Name the navigation with label, and use distinct step labels such as Review changes.'
    ]
  },
  'aesir-switch': {
    summary: 'A control for a setting that is either on or off.',
    useWhen: ['Use Switch for a setting that changes immediately, such as pausing incident alerts.'],
    useInstead: [
      { component: 'aesir-checkbox', reason: 'when the choice takes effect on form submission' },
      { component: 'aesir-toggle', reason: 'for a toolbar mode' }
    ],
    composition: ['Keep the switch beside the setting it changes and update checked from the actual setting.'],
    content: ['Name the setting, such as Incident alerts.', 'Keep that label in both states.'],
    accessibility: [
      'Use a stable label for the setting, such as Incident alerts. It stays the same when the state changes.',
      'The native checkbox exposes the switch role and checked state. Space toggles it; readonly preserves focus and prevents changes, while disabled takes it out of the Tab order.'
    ]
  },
  'aesir-table': {
    summary: 'Rows and columns for structured records.',
    useWhen: ['Support scanning, sorting, or comparing values across comparable records.'],
    useInstead: [
      { component: 'aesir-card', reason: 'for items that do not share a set of fields' },
      { component: 'aesir-chart', reason: 'when the trend matters more than exact values' }
    ],
    composition: ['Give each column one meaning and use stable row keys for selection or sorting.'],
    content: ['Use concise column labels and show consistent formats and units.'],
    accessibility: [
      'Use caption to identify the table. The component supplies column headers and announces sort direction on sortable headers.',
      'Use a row-header column for record names, and label selection actions so users know which record they affect.'
    ]
  },
  'aesir-tabs': {
    summary: 'A set of labels that switch between related content panels.',
    useWhen: ['Use tabs for related views in the same context, such as Activity and Deployments in a workspace.'],
    useInstead: [
      { component: 'aesir-accordion', reason: 'when several sections should stay open together' },
      { component: 'aesir-navbar', reason: 'when each destination is a separate page' }
    ],
    composition: ['Use items with stable values. Set content for simple panels, or control value for panels rendered outside the tab list.'],
    content: ['Use short, parallel labels such as Activity, Deployments, and Settings.'],
    accessibility: [
      'Give the tab list a label. The component sets tab roles, selected state, and focus order.',
      'Arrow keys move focus. In manual mode use Enter or Space to activate the focused tab.',
      'Associate externally rendered panels with their tabs.'
    ]
  },
  'aesir-tag-input': {
    summary: 'A field for editing a collection of tags.',
    useWhen: ['Let users choose and remove several short values from a searchable set.'],
    useInstead: [
      { component: 'aesir-autocomplete-box', reason: 'for one searchable value' },
      { component: 'aesir-checkbox', reason: 'for a short fixed set of options' }
    ],
    composition: ['Keep the entry field and removable tags together and give each option a stable value.'],
    content: ['Show a short example when users need to know what counts as a valid tag.'],
    accessibility: [
      'Give the combobox a visible label. The input identifies the open list and active suggestion; each selected tag has its own named Remove button.',
      'Up and Down move through suggestions, Enter adds a tag, and Escape dismisses the list. Backspace in an empty query removes the last tag; adding or removing a tag puts focus back in the input.'
    ]
  },
  'aesir-textarea': {
    summary: 'A field for multi-line text.',
    useWhen: ['Collect notes, descriptions, or other text where users need multiple lines.'],
    useInstead: [{ component: 'aesir-input', reason: 'for a single line of text' }],
    composition: ['Give the field room for typical content and place any character count near the field.'],
    content: ['Use a visible label and explain length constraints or expected detail when useful.'],
    accessibility: [
      'Give the native textarea a visible label. A supplied error sets aria-invalid, is linked with aria-describedby, and is announced politely.',
      'If maxlength matters to the task, put the limit in description as well. The character counter is visible text, not an announced validation message.'
    ]
  },
  'aesir-toast': {
    summary: 'A notification that reports an outcome without interrupting the current task.',
    useWhen: ['Confirm a completed action or report work that can continue in the background.'],
    useInstead: [{ component: 'aesir-alert', reason: 'when feedback needs to stay beside the affected content' }],
    composition: ['Mount one toaster at the application root.', 'Keep an Undo toast available long enough for users to act.'],
    content: ['Lead with the outcome, such as Report archived, and include a next action only when it is useful.'],
    accessibility: [
      'Errors use an alert announcement; other messages use a status announcement. Avoid adding another live region for the same message.',
      'Give optional actions distinct labels, such as Undo archive. Keep essential information available outside a transient notification.'
    ]
  },
  'aesir-toggle': {
    summary: 'A button with a persistent pressed state.',
    useWhen: ['Turn a mode on or off where a button presentation fits, such as Bold in a toolbar.'],
    useInstead: [
      { component: 'aesir-switch', reason: 'for a setting that takes effect immediately' },
      { component: 'aesir-button', reason: 'for a one-time action' }
    ],
    composition: ['Keep the control in the same position and let its pressed state reflect the actual mode.'],
    content: ['Use a stable label that names the mode.'],
    accessibility: ['The native button exposes aria-pressed and supports Enter and Space. Keep its label stable when the state changes.', 'Name icon-only toggles, for example Bold.']
  },
  'aesir-toggle-group': {
    summary: 'A group of toggle buttons for related settings.',
    useWhen: ['Choose one or several compact options, such as alignment or view density.'],
    useInstead: [
      { component: 'aesir-tabs', reason: 'to switch content panels' },
      { component: 'aesir-radio', reason: 'for one answer in a form' },
      { component: 'aesir-button-group', reason: 'for independent commands' }
    ],
    composition: ['Choose single or multiple selection to match the task and keep the available options stable.'],
    content: ['Use short, parallel option labels and identify the purpose of the group.'],
    accessibility: [
      'Give the group a label and keep an accessible name on every item. Each toggle exposes its pressed state.',
      'In Svelte, arrows move focus in the group orientation; Home and End reach the first and last enabled item. HTML uses slotted toggle buttons in the normal tab order.'
    ]
  },
  'aesir-tooltip': {
    summary: 'Brief supporting text shown near a focused or hovered control.',
    useWhen: ['Use a tooltip for a brief detail about an existing control, such as what an icon button copies.'],
    useInstead: [{ component: 'aesir-popover', reason: 'when the additional content needs links or actions' }],
    composition: ['Attach the tooltip to its trigger, without putting actions inside the tooltip.'],
    content: ['Keep the text short and make the trigger understandable before the tooltip opens.'],
    accessibility: [
      'Give the trigger its own accessible name, especially for icon-only buttons. The tooltip supplies a description through aria-describedby, not a replacement name.',
      'Forward trigger props to a focusable element. Keyboard focus can reveal the hint; keep links and buttons out of the tooltip.'
    ]
  },
  'aesir-tree-view': {
    summary: 'A navigable hierarchy of expandable nodes.',
    useWhen: ['Show items with meaningful parent-child relationships, such as files and folders.'],
    useInstead: [
      { component: 'aesir-sidebar', reason: 'for page navigation' },
      { component: 'aesir-accordion', reason: 'for a few independent sections' }
    ],
    composition: ['Keep relationships predictable and distinguish selection from expansion.'],
    content: ['Use concise node names and add disambiguating context for otherwise identical labels.'],
    accessibility: [
      'Supply a label for the tree. The component sets treeitem roles, selection and expansion state, and a single roving Tab stop.',
      'Up/Down move through visible nodes; Right expands or enters a branch, Left collapses or returns to its parent, and Home/End reach the boundaries.'
    ]
  }
};

const componentRoutes = {
  'aesir-animate': '/docs/animate/',
  'aesir-button': '/docs/button/',
  'aesir-chart': '/docs/charts/',
  'aesir-component-preview': '/docs/components/component-preview/',
  'aesir-icon': '/docs/icons/',
  'aesir-icon-swap': '/docs/icons/',
  'aesir-pill': '/docs/components/badge/',
  'aesir-segmented-field': '/docs/components/segmented-fields/'
};

export function componentDocsRoute(name) {
  return componentRoutes[name] ?? `/docs/components/${name.slice('aesir-'.length)}/`;
}

export const chartGuidance = {
  arc: {
    summary: 'An arc that shows one value against a range.',
    useWhen: ['Show completion or utilization of a known maximum.'],
    useInstead: [{ component: 'aesir-progress', reason: 'for the completion of a single task' }],
    composition: ['Choose a meaningful maximum and pair the arc with its current value.'],
    content: ['Name the metric and display its unit.'],
    accessibility: ['Include the numerical value and range in accessible text.']
  },
  area: {
    summary: 'A line with filled space beneath it.',
    useWhen: ['Emphasize magnitude over time or the total of related series.'],
    useInstead: [{ component: 'aesir-chart', chart: 'line', reason: 'when comparing the shapes of trends matters more than their volume' }],
    composition: ['Use a meaningful baseline and stack comparable series only when the total has meaning.'],
    content: ['Label series, axes, and units.'],
    accessibility: ['Identify series through their labels and provide the important values as text.']
  },
  bar: {
    summary: 'Bars that compare values across categories.',
    useWhen: ['Compare magnitudes across discrete groups.'],
    useInstead: [
      { component: 'aesir-chart', chart: 'line', reason: 'for a continuous timeline' },
      { component: 'aesir-table', reason: 'for exact values' }
    ],
    composition: ['Choose a zero baseline for magnitude comparisons and use horizontal bars for long category labels.'],
    content: ['Name the unit and keep category labels distinct.'],
    accessibility: ['Give the chart an accessible name and avoid relying on bar colors alone.']
  },
  flow: {
    summary: 'Connected nodes that show how items move between periods or categories.',
    useWhen: ['Explain transitions, splits, and merges.'],
    useInstead: [
      { component: 'aesir-chart', chart: 'bar', reason: 'to compare category totals without tracing individual movement' },
      { component: 'aesir-table', reason: 'to look up a transition' }
    ],
    composition: ['Keep period ordering stable and use consistent colors for the same categories.'],
    content: ['Name the stages and distinguish source and destination.'],
    accessibility: ['Keep keyboard selection and provide a text summary for crucial transitions.']
  },
  line: {
    summary: 'Connected points that show change along an ordered axis.',
    useWhen: ['Show a time trend or the relationship between ordered measurements.'],
    useInstead: [
      { component: 'aesir-chart', chart: 'bar', reason: 'to compare discrete categories' },
      { component: 'aesir-chart', chart: 'scatter', reason: 'for two independent measurements' }
    ],
    composition: ['Keep scales consistent and pass missing samples as gaps when continuity would be misleading.'],
    content: ['Label the unit and window and use distinct series names.'],
    accessibility: ['Provide a readable summary of the key trend and any gaps.']
  },
  pie: {
    summary: 'Slices that show parts of one whole.',
    useWhen: ['Compare a few positive categories that form a meaningful total.'],
    useInstead: [{ component: 'aesir-chart', chart: 'bar', reason: 'for negative values, many categories or very similar shares' }],
    composition: ['Use mutually exclusive categories and group only meaningful small slices.'],
    content: ['Name each category and include its value or percentage.'],
    accessibility: ['Provide labels or a data summary alongside colored slices.']
  },
  radar: {
    summary: 'Radial axes that compare a profile across dimensions.',
    useWhen: ['Compare a small set of profiles on a common scale.'],
    useInstead: [
      { component: 'aesir-chart', chart: 'bar', reason: 'to compare magnitudes on one axis' },
      { component: 'aesir-table', reason: 'for exact values on each dimension' }
    ],
    composition: ['Use comparable scales for all axes and keep their order fixed.'],
    content: ['Name the dimensions and explain how their values were normalized.'],
    accessibility: ['Provide a table or text summary of each profile’s values.']
  },
  scatter: {
    summary: 'Points placed on two numerical axes.',
    useWhen: ['Explore relationships, clusters, or unusual observations.'],
    useInstead: [
      { component: 'aesir-chart', chart: 'line', reason: 'for observations in sequence' },
      { component: 'aesir-chart', chart: 'bar', reason: 'for categorical comparisons' }
    ],
    composition: ['Use comparable scales and identify series or size encodings.'],
    content: ['Label both axes and specify units for position and size.'],
    accessibility: ['Describe the main relationship and provide data for important outliers.']
  },
  sparkline: {
    summary: 'A compact chart showing the shape of a trend.',
    useWhen: ['Add directional context beside a metric in a limited space.'],
    useInstead: [{ component: 'aesir-chart', chart: 'line', reason: 'when readers need axes, precise values or interaction' }],
    composition: ['Pair the sparkline with its metric and time range.'],
    content: ['Show the current value and label the metric outside the plot.'],
    accessibility: ['Give the sparkline a meaningful name or hide it when equivalent text conveys the trend.']
  },
  waterfall: {
    summary: 'Bars that show cumulative increases and decreases.',
    useWhen: ['Explain how individual changes lead from a starting value to a result.'],
    useInstead: [{ component: 'aesir-chart', chart: 'bar', reason: 'when values are independent rather than cumulative' }],
    composition: ['Order contributions by the sequence of the calculation and distinguish totals from steps.'],
    content: ['Name the starting value, contributions, and final total.'],
    accessibility: ['Label gains and losses and make their signs clear without color alone.']
  }
};

export const alternativeRoute = ({ component, chart }) => (chart ? `/docs/charts/${chart}/` : componentDocsRoute(component));

export function guidanceForRoute(route) {
  const chart = route?.match(/^\/docs\/charts\/([^/]+)\/$/)?.[1];
  if (chart && chartGuidance[chart]) return [{ name: 'aesir-chart', ...chartGuidance[chart] }];
  return Object.entries(componentGuidance)
    .filter(([name]) => componentDocsRoute(name) === route)
    .map(([name, guidance]) => ({ name, ...guidance }));
}
