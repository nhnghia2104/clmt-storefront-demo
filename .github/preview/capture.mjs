import { chromium } from 'playwright';
import { mkdir, readFile } from 'node:fs/promises';

const pages = new Map([
  ['/', ['index.html', 'text/html']],
  ['/styles.css', ['styles.css', 'text/css']],
  ['/src/main.js', ['src/main.js', 'text/javascript']],
  ['/assets/angle-lamp.jpg', ['assets/angle-lamp.jpg', 'image/jpeg']],
  ['/assets/favicon.svg', ['assets/favicon.svg', 'image/svg+xml']],
]);

await mkdir('screenshots', { recursive: true });
const browser = await chromium.launch();
try {
  for (const [label, viewport] of Object.entries({
    desktop: { width: 1440, height: 1000 },
    mobile: { width: 390, height: 844 },
  })) {
    const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
    const errors = [];
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    await context.route('**/*', async route => {
      const url = new URL(route.request().url());
      const file = pages.get(url.pathname);
      if (url.origin !== 'http://storefront.test' || !file || route.request().method() !== 'GET') {
        return route.abort();
      }
      await route.fulfill({ body: await readFile('candidate/' + file[0]), contentType: file[1] });
    });
    await page.goto('http://storefront.test/');
    await page.getByRole('heading', { level: 1 }).waitFor();
    await page.screenshot({ path: `screenshots/${label}.png`, fullPage: true, animations: 'disabled' });
    await page.locator('#add-to-bag').click();
    await page.locator('#bag-dialog[open]').waitFor();
    await page.locator('#checkout').waitFor();
    await page.screenshot({ path: `screenshots/${label}-bag.png`, animations: 'disabled' });
    await page.locator('#checkout').click();
    await page.getByRole('button', { name: 'Back to the shop' }).waitFor();
    if (label === 'desktop') {
      await page.screenshot({ path: 'screenshots/checkout.png', animations: 'disabled' });
    }
    if (errors.length) throw new Error(errors.join('\n'));
    await context.close();
  }
} finally {
  await browser.close();
}
