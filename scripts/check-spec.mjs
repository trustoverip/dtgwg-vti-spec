#!/usr/bin/env node
/**
 * Automated consistency checker for the VTI specification.
 *
 * Verifies:
 *  1. specs.json markdown_paths <-> spec/*.md files & STRUCTURE.md chapter map
 *  2. Unique VTI-<AREA>-<NNN> definitions (no duplicates)
 *  3. Every <AREA> code is registered in spec/95-conformance.md
 *  4. Every normative chapter heading is bound to a profile in spec/95-conformance.md
 *  5. Every VTI-<AREA>-<NNN> cross-reference (and range endpoint) resolves
 *  6. No empty Markdown tables in spec/*.md
 *  7. Every local glossary term in spec/terms-definitions/ is referenced and every [[ref: ...]] resolves
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const specDir = path.join(rootDir, 'spec');

const errors = [];

// 1. Load specs.json and verify markdown_paths <-> spec/*.md & STRUCTURE.md
const specsJson = JSON.parse(fs.readFileSync(path.join(rootDir, 'specs.json'), 'utf8'));
const specCfg = specsJson.specs[0];
const markdownPaths = specCfg.markdown_paths;

for (const rel of markdownPaths) {
  const full = path.join(specDir, rel);
  if (!fs.existsSync(full)) {
    errors.push(`specs.json lists missing file: spec/${rel}`);
  }
}

const actualSpecMd = fs
  .readdirSync(specDir)
  .filter((f) => f.endsWith('.md') && fs.statSync(path.join(specDir, f)).isFile());

for (const f of actualSpecMd) {
  if (!markdownPaths.includes(f)) {
    errors.push(`spec/${f} exists on disk but is missing from specs.json markdown_paths`);
  }
}

const structureText = fs.readFileSync(path.join(rootDir, 'STRUCTURE.md'), 'utf8');
for (const rel of markdownPaths) {
  if (rel === 'header.md') continue;
  if (!structureText.includes(`\`spec/${rel}\``)) {
    errors.push(`STRUCTURE.md chapter map does not reference \`spec/${rel}\``);
  }
}

// 2. Scan all spec/*.md files for requirement definitions, headings, tables, and glossary refs
const reqDefs = new Map(); // id -> { file, line }
const usedAreas = new Set();
const normativeChapters = []; // { file, title }

for (const rel of markdownPaths) {
  const full = path.join(specDir, rel);
  if (!fs.existsSync(full)) continue;
  const content = fs.readFileSync(full, 'utf8');
  const lines = content.split('\n');

  let h2Title = null;
  let topIsNormative = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    if (!h2Title && line.startsWith('## ')) {
      h2Title = line.replace(/^##\s+/, '').trim();
    }
    if (i < 10 && /^This section is normative\b/.test(line.trim())) {
      topIsNormative = true;
    }

    // Requirement definition at start of paragraph: **VTI-XXX-NNN**
    const defMatch = line.match(/^\*\*(VTI-([A-Z]{3})-\d{3})\*\*/);
    if (defMatch) {
      const id = defMatch[1];
      const area = defMatch[2];
      usedAreas.add(area);
      if (reqDefs.has(id)) {
        const prev = reqDefs.get(id);
        errors.push(`Duplicate requirement definition ${id} at spec/${rel}:${i + 1} (already at spec/${prev.file}:${prev.line})`);
      } else {
        reqDefs.set(id, { file: rel, line: i + 1 });
      }
    }

    // Empty markdown table check: separator row not followed by a table row
    if (/^\|[\s:-]+\|/.test(line.trim()) && i > 0 && lines[i - 1].trim().startsWith('|')) {
      const nextLine = (lines[i + 1] ?? '').trim();
      if (!nextLine.startsWith('|')) {
        errors.push(`Empty markdown table at spec/${rel}:${i}`);
      }
    }
  }

  if (topIsNormative && h2Title && rel !== '95-conformance.md' && rel !== 'appendix.md') {
    normativeChapters.push({ file: rel, title: h2Title });
  }
}

// 3 & 4. Parse 95-conformance.md for profile chapter bindings and registered areas
const conformanceText = fs.readFileSync(path.join(specDir, '95-conformance.md'), 'utf8');

const profilesSectionMatch = conformanceText.match(/### Profiles([\s\S]*?)### Targets/);
const profilesSection = profilesSectionMatch ? profilesSectionMatch[1].toLowerCase() : '';

for (const ch of normativeChapters) {
  if (!profilesSection.includes(ch.title.toLowerCase())) {
    errors.push(`Normative chapter "${ch.title}" (spec/${ch.file}) is not bound in 95-conformance.md Profiles table`);
  }
}

const registeredAreas = new Set();
const areaSectionMatch = conformanceText.match(/### Requirement identifier areas([\s\S]*?)### Coverage/);
if (areaSectionMatch) {
  for (const m of areaSectionMatch[1].matchAll(/^\|\s*`([A-Z]{3})`\s*\|/gm)) {
    registeredAreas.add(m[1]);
  }
}

for (const area of usedAreas) {
  if (!registeredAreas.has(area)) {
    errors.push(`Requirement area "${area}" is used in spec requirements but missing from 95-conformance.md area table`);
  }
}
for (const area of registeredAreas) {
  if (!usedAreas.has(area)) {
    errors.push(`Requirement area "${area}" is listed in 95-conformance.md but has zero requirements`);
  }
}

// 5. Cross-reference check across spec/*.md and DIVERGENCES_CLOSED.md
const filesToCheckRefs = [
  ...markdownPaths.map((rel) => ({ label: `spec/${rel}`, full: path.join(specDir, rel) })),
  ...(fs.existsSync(path.join(rootDir, 'DIVERGENCES_CLOSED.md'))
    ? [{ label: 'DIVERGENCES_CLOSED.md', full: path.join(rootDir, 'DIVERGENCES_CLOSED.md') }]
    : []),
];

for (const { label, full } of filesToCheckRefs) {
  if (!fs.existsSync(full)) continue;
  const lines = fs.readFileSync(full, 'utf8').split('\n');
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    // Full VTI-XXX-NNN references
    for (const m of line.matchAll(/\bVTI-([A-Z]{3})-(\d{3})\b/g)) {
      const id = m[0];
      if (!reqDefs.has(id)) {
        errors.push(`Unresolved requirement reference ${id} at ${label}:${i + 1}`);
      }
    }
    // Shorthand range endpoint: VTI-XXX-NNN – MMM or VTI-XXX-NNN - MMM
    for (const m of line.matchAll(/\bVTI-([A-Z]{3})-(\d{3})\s*[–-]\s*(\d{3})\b/g)) {
      const endId = `VTI-${m[1]}-${m[3]}`;
      if (!reqDefs.has(endId)) {
        errors.push(`Unresolved range endpoint ${endId} (in "${m[0]}") at ${label}:${i + 1}`);
      }
    }
  }
}

// 6. Glossary term checks (spec/terms-definitions/*.md)
const termsDir = path.join(specDir, specCfg.spec_terms_directory);
if (fs.existsSync(termsDir)) {
  const localTerms = new Map(); // canonical lower -> display term
  for (const tf of fs.readdirSync(termsDir).filter((f) => f.endsWith('.md'))) {
    const tContent = fs.readFileSync(path.join(termsDir, tf), 'utf8');
    const defLine = tContent.match(/^\[\[def:\s*([^\]]+)\]\]/m);
    if (defLine) {
      for (const alias of defLine[1].split(',').map((s) => s.trim())) {
        if (alias) localTerms.set(alias.toLowerCase(), tf);
      }
    }
  }

  const referencedTermFiles = new Set();
  for (const rel of markdownPaths) {
    const full = path.join(specDir, rel);
    if (!fs.existsSync(full)) continue;
    const content = fs.readFileSync(full, 'utf8');
    for (const m of content.matchAll(/\[\[ref:\s*([^\]]+)\]\]/g)) {
      const refName = m[1].trim().toLowerCase();
      const tf = localTerms.get(refName);
      if (!tf) {
        errors.push(`Unresolved local glossary [[ref: ${m[1].trim()}]] in spec/${rel}`);
      } else {
        referencedTermFiles.add(tf);
      }
    }
  }
  // Also scan term definitions themselves for cross-term [[ref: ...]]
  for (const tf of fs.readdirSync(termsDir).filter((f) => f.endsWith('.md'))) {
    const content = fs.readFileSync(path.join(termsDir, tf), 'utf8');
    for (const m of content.matchAll(/\[\[ref:\s*([^\]]+)\]\]/g)) {
      const refName = m[1].trim().toLowerCase();
      const targetTf = localTerms.get(refName);
      if (!targetTf) {
        errors.push(`Unresolved local glossary [[ref: ${m[1].trim()}]] in spec/terms-definitions/${tf}`);
      } else {
        referencedTermFiles.add(targetTf);
      }
    }
  }

  for (const tf of new Set(localTerms.values())) {
    if (!referencedTermFiles.has(tf)) {
      errors.push(`Dangling glossary definition spec/terms-definitions/${tf} (never referenced via [[ref: ...]])`);
    }
  }
}

if (errors.length > 0) {
  console.error(`Spec check failed with ${errors.length} error(s):`);
  for (const err of errors) {
    console.error(`  - ${err}`);
  }
  process.exit(1);
}

console.log(
  `Spec check passed: ${markdownPaths.length} files, ${normativeChapters.length} normative chapters bound, ${reqDefs.size} unique requirements across ${registeredAreas.size} areas, 0 broken references, 0 dangling terms.`
);
