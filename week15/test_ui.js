
const { chromium } = require('playwright');
const path = require('path');
const { pathToFileURL } = require('url');

(async () => {
    const browser = await chromium.launch();

    try {
        const page = await browser.newPage({
            viewport: { width: 390, height: 844 }
        });

        const filePath = pathToFileURL(
            path.resolve(__dirname, 'index.html')
        ).href;

        await page.goto(filePath);

        const title = await page.title();
        console.log(`Title: ${title}`);

        const batteryLevel = await page.isVisible('#batteryLevel');
        const batteryStatus = await page.isVisible('#batteryStatus');
        const batteryOK = batteryLevel && batteryStatus;

        console.log(`Battery Display Visible: ${batteryOK}`);

        const alertToggle = await page.isVisible('.switch .slider');
        const toggleChecked = await page.isChecked('#alertToggle');

        const threshold1 = await page.isVisible('#threshold1');
        const threshold2 = await page.isVisible('#threshold2');
        const threshold3 = await page.isVisible('#threshold3');

        const settingsOK = alertToggle && toggleChecked &&
            threshold1 && threshold2 && threshold3;

        console.log(`Settings Elements Visible: ${settingsOK}`);

        const aiBtn = await page.isVisible('#btnRecommend');
        const aiContent = await page.isVisible('#aiContent');
        const aiOK = aiBtn && aiContent;

        console.log(`AI Section Visible: ${aiOK}`);

        const passed = title === '배터리 관리 도우미' &&
            batteryOK && settingsOK && aiOK;

        console.log(passed ? 'RESULT: PASS' : 'RESULT: FAIL');
        process.exitCode = passed ? 0 : 1;

    } catch (error) {
        console.error('Test Error:', error);
        process.exitCode = 1;
    } finally {
        await browser.close();
    }
})();
