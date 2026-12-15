import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { guidanceForRoute } from '$lib/docs/component-guidance';
import { getDocsNavigation } from '$lib/docs/navigation';

export function load({ url }) {
  const navigation = getDocsNavigation(url);
  const guidance = guidanceForRoute(navigation.currentPage?.href);
  const sources = ['svelte', 'html'].flatMap((platform) =>
    guidance.flatMap(({ name }) => {
      const path = `/exports/component-source/${platform}/${name}.svelte.txt`;
      return existsSync(resolve('static', path.slice(1))) ? [{ platform, name, path }] : [];
    })
  );

  return { ...navigation, guidance, sources };
}
