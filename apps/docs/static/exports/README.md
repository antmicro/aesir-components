# Generated exports

Token files in this directory are generated from `packages/tokens/src/` and intended for external graphical tools.

The canonical build outputs live in `integrations/figma/dist/` and
`integrations/penpot/dist/`. Documentation builds copy them here so the files
can be downloaded from the static site. The copied directories are not tracked.

- `figma/` - DTCG collections for Figma and Tokens Studio workflows.
- `penpot/` - global and dark token sets with Penpot theme metadata.
- `component-manifest.json` - every Aesir component with its Svelte and Custom
  Elements imports, API, `--ds-*` tokens, usage guidance, and examples where available.
- `components/` - Markdown versions of component pages with structured guidance,
  examples, API tables, and accessibility notes.
- `component-source/` - plain-text Svelte and Custom Element source linked from the component pages.

`npm run manifest` regenerates these component exports and the root `llms.txt` guidance file.
Component pages link to the Penpot token export by default. To link to a design library, set `AESIR_PENPOT_SHARE_URL` to a public view link from `design.penpot.app` when building the docs.

Run `npm run tokens:design-tools` to regenerate the token files.
