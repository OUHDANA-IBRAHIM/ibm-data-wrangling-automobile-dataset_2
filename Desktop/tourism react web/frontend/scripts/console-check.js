import { chromium } from 'playwright';

(async () => {
  try {
    const browser = await chromium.launch();
    const page = await browser.newPage();
    const errors = [];
    page.on('pageerror', (e) => errors.push(e.message || String(e)));
    page.on('console', (m) => {
      if (m.type() === 'error') {
        const loc = m.location ? `${m.location().url || ''}:${m.location().lineNumber || ''}` : ''
        errors.push(`${m.text()} ${loc}`)
      }
    });

    await page.goto('http://localhost:3001/', { waitUntil: 'networkidle' });
    await page.waitForTimeout(2500);
    await browser.close();

    if (errors.length) {
      console.error('Console errors found:\n' + errors.join('\n'));
      process.exit(1);
    } else {
      console.log('No console errors detected');
      process.exit(0);
    }
  } catch (err) {
    console.error('Script error:', err);
    process.exit(2);
  }
})();
