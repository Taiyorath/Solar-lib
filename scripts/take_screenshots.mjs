import puppeteer from 'puppeteer-core';

async function run() {
  console.log('Launching browser...');
  const browser = await puppeteer.launch({
    executablePath: '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    headless: 'new',
    defaultViewport: { width: 1600, height: 1000, deviceScaleFactor: 2 },
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--use-gl=angle',
      '--use-angle=metal',
      '--enable-webgl',
      '--ignore-gpu-blocklist',
    ],
  });

  // Helper function to create fresh page
  async function createFreshPage(adminUnlocked = false) {
    const page = await browser.newPage();
    await page.setViewport({ width: 1600, height: 1000, deviceScaleFactor: 2 });
    if (adminUnlocked) {
      await page.evaluateOnNewDocument(() => {
        localStorage.setItem('vkg_admin_session', 'unlocked');
      });
    }
    await page.goto('http://localhost:3001', { waitUntil: 'networkidle0', timeout: 30000 });
    return page;
  }

  // 1. Galaxy 3D Overview
  console.log('Capturing 1: 01-galaxy-3d-overview.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 4500));
    await page.screenshot({ path: 'docs/screenshots/01-galaxy-3d-overview.png' });
    await page.close();
  }

  // 2. Filter System
  console.log('Capturing 2: 02-filter-system.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 3000));
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find((el) =>
        el.textContent.includes('Filters')
      );
      if (b) b.click();
    });
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'docs/screenshots/02-filter-system.png' });
    await page.close();
  }

  // 3. Admin Authentication Modal
  console.log('Capturing 3: 03-admin-auth-portal.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 3000));
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find((el) =>
        el.textContent.includes('VISITOR')
      );
      if (b) b.click();
    });
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'docs/screenshots/03-admin-auth-portal.png' });
    await page.close();
  }

  // 4. Add Resource Portal (Admin Authenticated)
  console.log('Capturing 4: 04-add-resource-portal.png...');
  {
    const page = await createFreshPage(true);
    await new Promise((r) => setTimeout(r, 3000));
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find((el) =>
        el.getAttribute('title')?.includes('Add Resource') || el.querySelector('svg.lucide-plus')
      );
      if (b) b.click();
    });
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'docs/screenshots/04-add-resource-portal.png' });
    await page.close();
  }

  // 5. 2D Schematic Mode
  console.log('Capturing 5: 05-2d-schematic-view.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 2000));
    await page.evaluate(() => {
      const b = Array.from(document.querySelectorAll('button')).find(
        (el) => el.textContent.trim() === '2D'
      );
      if (b) b.click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: 'docs/screenshots/05-2d-schematic-view.png' });
    await page.close();
  }

  // 6. Resource Inspector Drawer
  console.log('Capturing 6: 06-resource-inspector.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 2000));
    await page.evaluate(() => {
      const b2d = Array.from(document.querySelectorAll('button')).find(
        (el) => el.textContent.trim() === '2D'
      );
      if (b2d) b2d.click();
    });
    await new Promise((r) => setTimeout(r, 1500));
    await page.evaluate(() => {
      // Find cards in the static explorer
      const headings = Array.from(document.querySelectorAll('h3'));
      const shaderHeading = headings.find((h) => h.textContent.includes('The Book of Shaders') || h.textContent.includes('Spatial UI'));
      if (shaderHeading) {
        const card = shaderHeading.closest('div.group');
        if (card) card.click();
      }
    });
    await new Promise((r) => setTimeout(r, 1200));
    await page.screenshot({ path: 'docs/screenshots/06-resource-inspector.png' });
    await page.close();
  }

  // 7. Interactive Search
  console.log('Capturing 7: 07-search-interactive.png...');
  {
    const page = await createFreshPage();
    await new Promise((r) => setTimeout(r, 3500));
    const searchInput = await page.$('input');
    if (searchInput) {
      await searchInput.focus();
      await searchInput.type('Shader', { delay: 80 });
    }
    await new Promise((r) => setTimeout(r, 1500));
    await page.screenshot({ path: 'docs/screenshots/07-search-interactive.png' });
    await page.close();
  }

  console.log('All 7 high-resolution screenshots generated perfectly!');
  await browser.close();
}

run().catch((err) => {
  console.error('Capture error:', err);
  process.exit(1);
});
