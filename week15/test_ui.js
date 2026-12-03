const { chromium } = require('playwright');
const path = require('path');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const filePath = `file://${path.resolve(__dirname, 'index.html')}`;
  
  try {
    await page.goto(filePath);

    // 1. Check Title
    const title = await page.title();
    console.log(`Title: ${title}`);

    // 2. Check Battery Display Elements
    const batteryLevel = await page.isVisible('#batteryLevel');
    const batteryStatus = await page.isVisible('#batteryStatus');
    console.log(`Battery Display Visible: ${batteryLevel && batteryStatus}`);

    // 3. Check Settings Elements
    const alertToggle = await page.isVisible('#alertToggle');
    const threshold1 = await page.isVisible('#threshold1');
    console.log(`Settings Elements Visible: ${alertToggle && threshold1}`);

    // 4. Check AI Section
    const aiBtn = await page.isVisible('#btnRecommend');
    const aiContent = await page.isVisible('#aiContent');
    console.log(`AI Section Visible: ${aiBtn && aiContent}`);

    if (title === '배터리 관리 도우미' && batteryLevel && alertToggle && aiBtn) {
      console.log('RESULT: PASS');
      process.exit(0);
    } else {
      console.log('RESULT: FAIL');
      process.exit(1);
    }

  } catch (error) {
    console.error('Test Error:', error);
    process.exit(1);
  } finally {
    await browser.close();
  }
})();
