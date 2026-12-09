import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { parseArgs } from 'node:util';
import { PenpotClient } from './client.mjs';
import { diffBundles, loadGeneratedBundle, normalizeBundle, stableJson } from './tokens.mjs';
import { buildTypographies, diffTypographies } from './typographies.mjs';

const { values } = parseArgs({ options: { write: { type: 'boolean', default: false } } });
const required = (name, fallback) => {
  const value = process.env[name] ?? fallback;
  if (!value) throw new Error(`Missing required environment variable: ${name}`);
  return value;
};

const baseUrl = required('PENPOT_BASE_URL');
const fileId = required('PENPOT_FILE_ID');
const accessToken = required('PENPOT_ACCESS_TOKEN');
const artifactDirectory = resolve(process.env.PENPOT_ARTIFACT_DIR ?? 'artifacts/penpot');
const client = new PenpotClient({ baseUrl, fileId, accessToken });

await mkdir(artifactDirectory, { recursive: true });
const targetRaw = await loadGeneratedBundle();
const target = normalizeBundle(targetRaw);
const file = await client.getFile();
if (!file?.permissions?.canEdit) throw new Error('The Penpot access token does not have edit permission for the target file');

const remoteRaw = file.data?.tokensLib ?? { $themes: [], $metadata: {} };
const remote = normalizeBundle(remoteRaw);
const diff = diffBundles(remote, target);
const typographies = buildTypographies(targetRaw['AESIR/global']);
const typographyChanges = diffTypographies(file.data?.typographies, typographies);

await Promise.all([
  writeFile(resolve(artifactDirectory, 'remote-before.json'), stableJson(remote)),
  writeFile(resolve(artifactDirectory, 'target.json'), stableJson(target)),
  writeFile(resolve(artifactDirectory, 'diff.json'), stableJson(diff)),
  writeFile(resolve(artifactDirectory, 'typography-diff.json'), stableJson(typographyChanges))
]);

console.log(`Penpot token diff: +${diff.created.length} ~${diff.updated.length} -${diff.deleted.length}; configuration ${diff.configurationChanged ? 'changed' : 'unchanged'}`);
console.log(`Penpot text style diff: +${typographyChanges.filter(({ type }) => type === 'add-typography').length} ~${typographyChanges.filter(({ type }) => type === 'mod-typography').length}`);
if (!diff.changed && !typographyChanges.length) {
  console.log('Penpot tokens and text styles are already synchronized.');
  process.exit(0);
}
if (!values.write) {
  console.log('Dry run complete. Pass --write to update Penpot.');
  process.exit(0);
}

await client.update(file, targetRaw, typographyChanges);
const verifiedFile = await client.getFile();
const verified = normalizeBundle(verifiedFile.data?.tokensLib ?? {});
await writeFile(resolve(artifactDirectory, 'remote-after.json'), stableJson(verified));

const verificationDiff = diffBundles(verified, target);
await writeFile(resolve(artifactDirectory, 'verification-diff.json'), stableJson(verificationDiff));
if (stableJson(verified) !== stableJson(target)) throw new Error('Penpot accepted the update, but read-back verification did not match the generated token bundle');
if (diffTypographies(verifiedFile.data?.typographies, typographies).length) throw new Error('Penpot accepted the update, but read-back verification did not match the generated text styles');

console.log('Penpot tokens and text styles synchronized and verified.');
