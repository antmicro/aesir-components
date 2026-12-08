import { autoUpdateOverlayPosition, getAnchoredPosition, registerDismissableOverlay } from './overlay/overlay.js';

type Node = HTMLElement | null | undefined;

export function nextEnabled(items: { disabled?: boolean }[], start: number, direction: number, loop = false) {
  const count = items.length;
  for (let step = 1; step <= count; step += 1) {
    let index = start + direction * step;
    if (loop) index = ((index % count) + count) % count;
    else if (index < 0 || index >= count) break;
    if (!items[index].disabled) return index;
  }
  return start;
}

export function listboxPopup(options: {
  open: () => boolean;
  root: () => Node;
  anchor: () => Node;
  list: () => Node;
  placement: () => Record<string, unknown>;
  onposition: (style: string) => void;
  active: () => number;
  optionId: (index: number) => string;
  ondismiss: (reason: string) => void;
}) {
  let positioned = $state(false);
  $effect(() => {
    const anchor = options.anchor();
    const list = options.list();
    if (!options.open() || !anchor || !list) return;
    // Placement is read on every update, as a width taken from the anchor changes with it.
    const stop = autoUpdateOverlayPosition(anchor, list, () => {
      options.onposition(getAnchoredPosition(anchor, list, options.placement()).style);
      positioned = true;
    });
    return () => {
      stop();
      positioned = false;
    };
  });
  $effect(() => {
    const active = options.active();
    const option = options.list()?.querySelector(`[id="${options.optionId(active)}"]`);
    // Before the list is shown and sized, scrolling it to the option has no effect.
    if (positioned && active >= 0) option?.scrollIntoView({ block: 'nearest' });
  });
  $effect(() => {
    const root = options.root();
    if (!options.open() || !root) return;
    return registerDismissableOverlay(root.ownerDocument, {
      branches: () => [root, options.list()],
      exclusive: true,
      onDismiss: options.ondismiss
    });
  });
}
