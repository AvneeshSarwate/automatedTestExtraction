import { test, expect } from '../shared/t2a-capture';
test('smoke', async ({ page, cap }) => {
  cap.row({ id: 'r1', name: 'zed', password: 'pw' }, { secret: ['password'] });
  await page.goto('http://localhost:4599/');
  await cap.step('go', async () => {
    await cap.fill('name', page.locator('#name'), 'zed');
    await page.click('#go');
  });
  await cap.outcome('echo', page.locator('#out'), 'zed');
});
