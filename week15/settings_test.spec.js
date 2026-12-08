
import { test, expect } from '@playwright/test';
import path from 'path';
import { pathToFileURL } from 'url';

const FILE_PATH = pathToFileURL(
    path.resolve(__dirname, 'index.html')
).href;

const STORAGE_KEY = 'batteryCareSettings';

// 테스트 환경 초기화
test.beforeEach(async ({ page }) => {

    await page.addInitScript(() => {

        window.alert = () => {};

        Object.defineProperty(navigator, 'getBattery', {
            configurable: true,
            value: async () => ({
                level: 1,
                charging: false,
                addEventListener() {}
            })
        });
    });

    await page.goto(FILE_PATH);

    await page.evaluate(() => {
        localStorage.clear();
    });

    await page.reload();

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText('100%');
});

// 테스트 1: 기본값 적용
test('기본 경고 설정 적용', async ({ page }) => {

    await expect(
        page.locator('#alertToggle')
    ).toBeChecked();

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('30');

    await expect(
        page.locator('#threshold2')
    ).toHaveValue('20');

    await expect(
        page.locator('#threshold3')
    ).toHaveValue('10');
});

// 테스트 2: 경고 ON/OFF 저장 및 복원
test('경고 ON/OFF 저장 및 복원', async ({ page }) => {

    await page.locator('.switch .slider').click();

    await expect(
        page.locator('#alertToggle')
    ).not.toBeChecked();

    const saved = await page.evaluate(key => {
        return JSON.parse(localStorage.getItem(key));
    }, STORAGE_KEY);

    expect(saved.alertEnabled).toBe(false);

    await page.reload();

    await expect(
        page.locator('#alertToggle')
    ).not.toBeChecked();
});

// 테스트 3: 사용자 지정 경고 수치 저장
test('사용자 지정 경고 수치 저장 및 복원', async ({ page }) => {

    const values = ['40', '25', '15'];

    for (let i = 0; i < values.length; i++) {
        const input = page.locator(`#threshold${i + 1}`);

        await input.fill(values[i]);
        await input.press('Tab');
    }

    const saved = await page.evaluate(key => {
        return JSON.parse(localStorage.getItem(key));
    }, STORAGE_KEY);

    expect(saved.threshold1).toBe(40);
    expect(saved.threshold2).toBe(25);
    expect(saved.threshold3).toBe(15);

    await page.reload();

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('40');

    await expect(
        page.locator('#threshold2')
    ).toHaveValue('25');

    await expect(
        page.locator('#threshold3')
    ).toHaveValue('15');
});

// 테스트 4: 잘못된 저장 데이터 처리
test('잘못된 저장 데이터 기본값 복원', async ({ page }) => {

    await page.evaluate(key => {

        localStorage.setItem(key, JSON.stringify({
            alertEnabled: 'wrong',
            threshold1: 150,
            threshold2: -10,
            threshold3: null
        }));

    }, STORAGE_KEY);

    await page.reload();

    await expect(
        page.locator('#alertToggle')
    ).toBeChecked();

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('30');

    await expect(
        page.locator('#threshold2')
    ).toHaveValue('20');

    await expect(
        page.locator('#threshold3')
    ).toHaveValue('10');
});

// 테스트 5: 손상된 JSON 데이터 처리
test('손상된 JSON 데이터 기본값 복원', async ({ page }) => {

    await page.evaluate(key => {
        localStorage.setItem(key, '{invalid-json');
    }, STORAGE_KEY);

    await page.reload();

    await expect(
        page.locator('#alertToggle')
    ).toBeChecked();

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('30');

    await expect(
        page.locator('#threshold2')
    ).toHaveValue('20');

    await expect(
        page.locator('#threshold3')
    ).toHaveValue('10');

    const saved = await page.evaluate(key => {
        return JSON.parse(localStorage.getItem(key));
    }, STORAGE_KEY);

    expect(saved).toEqual({
        alertEnabled: true,
        threshold1: 30,
        threshold2: 20,
        threshold3: 10
    });
});

// 테스트 6: 잘못된 경고 수치 입력
test('잘못된 경고 수치 입력 방지', async ({ page }) => {

    await page.locator('#threshold1').fill('150');
    await page.locator('#threshold1').press('Tab');

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('30');

    await page.reload();

    await expect(
        page.locator('#threshold1')
    ).toHaveValue('30');
});
