import fs from 'node:fs';
import path from 'node:path';

const rootDir = process.cwd();
const cmsDir = path.join(rootDir, 'cms');
const basePath = path.join(cmsDir, 'base.yml');
const sectionsDir = path.join(cmsDir, 'sections');
const collectionsDir = path.join(cmsDir, 'collections');
const outputPath = path.join(rootDir, '.pages.yml');

const readYamlFiles = (dirPath) => {
  if (!fs.existsSync(dirPath)) return [];
  return fs
    .readdirSync(dirPath)
    .filter((file) => file.endsWith('.yml') || file.endsWith('.yaml'))
    .sort((a, b) => a.localeCompare(b, 'en'))
    .map((file) => ({
      name: file,
      content: fs.readFileSync(path.join(dirPath, file), 'utf8'),
    }));
};

const toYamlListItem = (raw, itemIndentSpaces) => {
  const padItem = ' '.repeat(itemIndentSpaces);
  const padBody = ' '.repeat(itemIndentSpaces + 2);
  const lines = raw.replace(/\r\n/g, '\n').split('\n');

  const firstIdx = lines.findIndex((line) => {
    const trimmed = line.trim();
    return trimmed.length > 0 && !trimmed.startsWith('#');
  });
  if (firstIdx === -1) return '';

  const bodyLines = lines.slice(firstIdx);
  const firstTrimmed = bodyLines[0].trimStart();
  const hasLeadingDash = firstTrimmed.startsWith('- ');
  const baseIndent = bodyLines[0].length - firstTrimmed.length;

  const out = [];
  bodyLines.forEach((line, idx) => {
    if (!line.trim()) {
      out.push('');
      return;
    }
    if (idx === 0) {
      const cleaned = hasLeadingDash ? firstTrimmed.slice(2).trimStart() : firstTrimmed;
      out.push(`${padItem}- ${cleaned}`);
    } else {
      const stripCount = baseIndent + (hasLeadingDash ? 2 : 0);
      const stripped =
        line.slice(0, stripCount).trim() === ''
          ? line.slice(stripCount)
          : line.trimStart();
      out.push(`${padBody}${stripped}`);
    }
  });

  while (out.length > 0 && out[out.length - 1] === '') {
    out.pop();
  }
  return out.join('\n');
};

const baseContent = fs.existsSync(basePath)
  ? fs.readFileSync(basePath, 'utf8').replace(/\r\n/g, '\n').trimEnd()
  : '';

const sectionBlocks = readYamlFiles(sectionsDir)
  .map((f) => toYamlListItem(f.content, 6))
  .filter(Boolean);

const collectionBlocks = readYamlFiles(collectionsDir)
  .map((f) => toYamlListItem(f.content, 2))
  .filter(Boolean);

const parts = [
  '# AUTO-GENERATED FROM cms/ — DO NOT EDIT DIRECTLY',
  '# Edit files inside cms/sections/ or cms/collections/ instead.',
  '',
];

if (baseContent) {
  parts.push(baseContent, '');
}

parts.push('content:');

if (sectionBlocks.length > 0) {
  parts.push(
    '  - name: site_sections',
    '    label: Homepage & Layout Sections',
    '    type: group',
    '    items:',
    sectionBlocks.join('\n\n'),
    ''
  );
}

if (collectionBlocks.length > 0) {
  parts.push(collectionBlocks.join('\n\n'), '');
}

const finalYaml = parts.join('\n').replace(/\n{3,}/g, '\n\n').trimEnd() + '\n';
fs.writeFileSync(outputPath, finalYaml, 'utf8');
console.log(
  `Generated .pages.yml (${sectionBlocks.length} sections, ${collectionBlocks.length} collections)`
);
