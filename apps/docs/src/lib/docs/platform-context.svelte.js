import { createContext, onMount } from 'svelte';

const [getDocsPlatform, setDocsPlatform] = createContext();
const storageKey = 'aesir-docs-platform';

export { getDocsPlatform };

export function provideDocsPlatform() {
  let value = $state('svelte');

  onMount(() => {
    try {
      if (localStorage.getItem(storageKey) === 'html') value = 'html';
    } catch {
      // The documentation also works when storage is disabled.
    }
  });

  setDocsPlatform({
    get value() {
      return value;
    },
    set value(next) {
      if (next !== 'svelte' && next !== 'html') return;
      value = next;
      try {
        localStorage.setItem(storageKey, value);
      } catch {
        // Keep the new platform for this visit.
      }
    }
  });
}
