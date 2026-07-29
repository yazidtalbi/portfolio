const puppeteer = require('puppeteer');

(async () => {
  const browser = await puppeteer.launch({ headless: 'new' });
  const page = await browser.newPage();
  
  page.on('console', msg => console.log('PAGE LOG:', msg.text()));
  page.on('pageerror', error => console.log('PAGE ERROR:', error.message));
  page.on('requestfailed', request => console.log('REQUEST FAILED:', request.url(), request.failure().errorText));

  await page.evaluateOnNewDocument(() => {
    // Mock the local storage to simulate the user's saved matrix
    localStorage.setItem('cardWarpSave_v1', JSON.stringify({
      localFrac: {tl:{x:0,y:0},tr:{x:1,y:0},bl:{x:0,y:1},br:{x:1,y:1}},
      matrix3d: "matrix3d(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)",
      savedAt: "12:00:00"
    }));
  });

  await page.goto('http://localhost:4321', { waitUntil: 'networkidle0' });
  
  console.log("Page loaded.");
  await new Promise(r => setTimeout(r, 2000));
  await browser.close();
})();
