// Run from the repository root: node scripts/build-home-locales.cjs
// The existing translation files remain the editable source of truth.
// Rebuild after editing those files; use --check to detect stale bundles.
// Bump the bundle query version in content-localization.js when releasing revised data.
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const globals = ['RiganExperienceLocales','RiganCompleteExperienceLocales','RiganPracticalLocales','RiganTranslationDefaults'];
function evaluate(files) {
  const window = {};
  const context = vm.createContext({window});
  for (const file of files) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
  return window;
}
for (const lang of ['ja','de','hi','es']) {
  const files = ['experience-locale-'+lang+'.js','experience-locale-'+lang+'-extra.js'];
  if (lang === 'ja' || lang === 'de') files.push('experience-locales-complete.js','experience-practical-locales.js','translation-defaults.js');
  const data = evaluate(files);
  if (!data.RiganExperienceLocales?.[lang]) throw Error('Missing experience translations: '+lang);
  const lines = ['/* Generated from existing locale files by scripts/build-home-locales.cjs. Do not hand-edit. */','(() => {'];
  for (const key of globals) {
    if (!data[key]?.[lang]) continue;
    lines.push('  window.'+key+' = window.'+key+' || {};');
    lines.push('  window.'+key+'['+JSON.stringify(lang)+'] = '+JSON.stringify(data[key][lang])+';');
  }
  lines.push('})();','');
  const out = path.join(root,'home-locale-'+lang+'.js');
  const expected = lines.join('\n');
  if (process.argv.includes('--check')) {
    if (!fs.existsSync(out) || fs.readFileSync(out,'utf8') !== expected) throw Error('Stale bundle: '+out);
  } else fs.writeFileSync(out,expected);
}
