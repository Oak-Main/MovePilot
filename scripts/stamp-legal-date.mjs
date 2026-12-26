// Sets the Privacy Policy and Terms effective date to today (Pacific time).
// Run on the day a change to either page is published, then commit and merge.
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const file = fileURLToPath(new URL('../src/lib/legal.ts', import.meta.url));
const today = new Intl.DateTimeFormat('en-US', {
  dateStyle: 'long',
  timeZone: 'America/Los_Angeles',
}).format(new Date());

const source = readFileSync(file, 'utf8');
const pattern = /(effectiveDate: ')[^']*(')/;
if (!pattern.test(source)) throw new Error('effectiveDate not found in src/lib/legal.ts');
writeFileSync(file, source.replace(pattern, `$1${today}$2`));
console.log(`Effective date: ${today}`);
