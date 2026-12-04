import { autoUpdateAnchoredPosition, registerDismissableOverlay } from './overlay/overlay.js';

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
  $effect(() => {
    const anchor = options.anchor();
    const list = options.list();
    if (!options.open() || !anchor || !list) return;
    return autoUpdateAnchoredPosition(anchor, list, options.placement(), (next: { style: string }) => options.onposition(next.style));
  });
  $effect(() => {
    const active = options.active();
    const option = options.list()?.querySelector(`[id="${options.optionId(active)}"]`);
    if (options.open() && active >= 0) option?.scrollIntoView({ block: 'nearest' });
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
