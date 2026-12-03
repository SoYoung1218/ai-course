
import { test, expect } from '@playwright/test';
import path from 'path';
import { pathToFileURL } from 'url';

const FILE_PATH = pathToFileURL(
    path.resolve(__dirname, 'index.html')
).href;

// 테스트 환경 초기화
async function setup(page, manual = false) {

    const errors = [];

    page.on('pageerror', error => {
        errors.push(error.message);
    });

    await page.addInitScript(manual => {

        window._alerts = [];

        // 경고 팝업 기록
        window.alert = message => {
            window._alerts.push(String(message));
        };

        // 브라우저 알림 대신 alert 사용
        Object.defineProperty(window, 'Notification', {
            configurable: true,
            value: undefined
        });

        // 가상 배터리 생성
        class MockBattery extends EventTarget {

            constructor() {
                super();
                this.level = 1;
                this.charging = false;
            }

            _setLevel(level, charging = false) {

                this.level = level;
                this.charging = charging;

                this.dispatchEvent(
                    new Event('levelchange')
                );

                this.dispatchEvent(
                    new Event('chargingchange')
                );
            }
        }

        window._mockBattery = new MockBattery();

        Object.defineProperty(navigator, 'getBattery', {
            configurable: true,
            value: manual
                ? undefined
                : async () => window._mockBattery
        });

    }, manual);

    await page.goto(FILE_PATH);

    // HTML 화면 확인
    await expect(page).toHaveTitle('배터리 관리 도우미');

    await expect(
        page.locator('#batteryLevel')
    ).toBeVisible();

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText(manual ? '--%' : '100%');

    if (manual) {
        await expect(
            page.locator('#batteryStatus')
        ).toContainText('수동 입력 필요');
    }

    return errors;
}

// 가상 배터리 잔량 변경
async function level(page, value, charging = false) {

    await page.evaluate(([v, c]) => {
        window._mockBattery._setLevel(v, c);
    }, [value, charging]);
}

// 발생한 경고 목록 반환
async function alerts(page) {

    return page.evaluate(() => window._alerts);
}

// 테스트 1
test('JavaScript 오류 및 배터리 자동 갱신', async ({ page }) => {

    const errors = await setup(page);

    await level(page, 0.75, true);

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText('75%');

    await expect(
        page.locator('#batteryStatus')
    ).toContainText('충전 중');

    await level(page, 0.74, false);

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText('74%');

    await expect(
        page.locator('#batteryStatus')
    ).toContainText('배터리 사용 중');

    expect(errors).toEqual([]);
});

// 테스트 2
test('30%, 20%, 10% 경고 및 중복 방지', async ({ page }) => {

    const errors = await setup(page);

    const levels = [
        0.31,
        0.30,
        0.30,
        0.29,
        0.20,
        0.20,
        0.10,
        0.10
    ];

    for (const value of levels) {
        await level(page, value);
    }

    expect(await alerts(page)).toEqual([
        expect.stringContaining('30%'),
        expect.stringContaining('20%'),
        expect.stringContaining('10%')
    ]);

    expect(errors).toEqual([]);
});

// 테스트 3
test('경고 OFF 및 충전 중 비활성화', async ({ page }) => {

    const errors = await setup(page);

    // 경고 OFF
    await page.locator('.switch .slider').click();

    await expect(
        page.locator('#alertToggle')
    ).not.toBeChecked();

    await level(page, 0.30);

    expect(await alerts(page)).toEqual([]);

    // 충전 상태에서 경고 ON
    await level(page, 1, true);

    await page.locator('.switch .slider').click();

    await expect(
        page.locator('#alertToggle')
    ).toBeChecked();

    await level(page, 0.20, true);

    expect(await alerts(page)).toEqual([]);

    // 충전 해제
    await level(page, 0.20, false);

    expect(await alerts(page)).toEqual([
        expect.stringContaining('20%')
    ]);

    expect(errors).toEqual([]);
});

// 테스트 4
test('사용자 지정 경고 기준', async ({ page }) => {

    const errors = await setup(page);

    await page.locator('#threshold1').fill('40');
    await page.locator('#threshold1').press('Tab');

    await level(page, 0.41);

    expect(await alerts(page)).toEqual([]);

    await level(page, 0.40);

    expect(await alerts(page)).toEqual([
        expect.stringContaining('40%')
    ]);

    expect(errors).toEqual([]);
});

// 테스트 5
test('수동 입력 모드 경고 및 범위 검증', async ({ page }) => {

    const errors = await setup(page, true);

    // 정상 잔량 입력
    await page.evaluate(() => {
        window.prompt = () => '20';
    });

    await page.locator('#batteryLevel').click();

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText('20%');

    await expect(
        page.locator('#batteryStatus')
    ).toContainText('수동 입력');

    expect(await alerts(page)).toEqual([
        expect.stringContaining('20%')
    ]);

    // 잘못된 잔량 입력
    await page.evaluate(() => {
        window.prompt = () => '101';
    });

    await page.locator('#batteryLevel').click();

    await expect(
        page.locator('#batteryLevel')
    ).toHaveText('20%');

    expect(
        (await alerts(page))[1]
    ).toContain('0에서 100');

    expect(errors).toEqual([]);
});
