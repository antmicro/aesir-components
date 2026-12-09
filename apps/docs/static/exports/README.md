# Generated exports

Token files in this directory are generated from `packages/tokens/src/` and intended for external graphical tools.

The canonical build outputs live in `integrations/figma/dist/` and
`integrations/penpot/dist/`. Documentation builds copy them here so the files
can be downloaded from the static site. The copied directories are not tracked.

- `figma/` - DTCG collections for Figma and Tokens Studio workflows.
- `penpot/` - global and dark token sets with Penpot theme metadata.
- `component-manifest.json` - every Aesir component with its Svelte and Custom
  Elements imports, props, events, slots, allowed values, and the `--ds-*`
  tokens its styles use, read from component sources and the API tables.
  Run `npm run manifest` to regenerate it.

Do not edit these files by hand. Run `npm run tokens:design-tools` to regenerate them.
