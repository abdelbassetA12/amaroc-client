import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../src/i18n/locales');
const languages = ['ar', 'en', 'fr'];
const namespaces = fs.readdirSync(path.join(root, 'ar')).filter((name) => name.endsWith('.json')).sort();
const read = (language, file) => JSON.parse(fs.readFileSync(path.join(root, language, file), 'utf8'));
const issues = [];

function compare(reference, candidate, location, language) {
  for (const key of Object.keys(reference)) {
    const next = `${location}.${key}`;
    if (!(key in candidate)) {
      issues.push(`${language}: missing ${next}`);
      continue;
    }
    const expected = reference[key];
    const actual = candidate[key];
    if (Array.isArray(expected)) {
      if (!Array.isArray(actual) || actual.length !== expected.length) {
        issues.push(`${language}: array mismatch at ${next}`);
      } else {
        expected.forEach((item, index) => compare(item, actual[index], `${next}[${index}]`, language));
      }
    } else if (expected && typeof expected === 'object') {
      if (!actual || typeof actual !== 'object' || Array.isArray(actual)) issues.push(`${language}: expected object at ${next}`);
      else compare(expected, actual, next, language);
    } else if (typeof expected !== typeof actual) {
      issues.push(`${language}: type mismatch at ${next}`);
    } else if (typeof actual === 'string' && !actual.trim()) {
      issues.push(`${language}: empty translation at ${next}`);
    }
  }
}

for (const file of namespaces) {
  const reference = read('ar', file);
  for (const language of languages.slice(1)) compare(reference, read(language, file), file, language);
}

if (issues.length) {
  console.error(`Translation audit failed (${issues.length} issue(s))`);
  for (const issue of issues) console.error(`- ${issue}`);
  process.exitCode = 1;
} else {
  console.log(`Translation audit passed: ${namespaces.length} namespace files across ${languages.join(', ')}.`);
}
