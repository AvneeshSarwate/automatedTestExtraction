import { test, expect } from './t2a-capture';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const grid = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));
type Row = Record<string, string>;

for (const row of grid.login as Row[]) {
  test(`login: ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password'] });

    await cap.step('submit credentials', async () => {
      await page.goto('/');
      await cap.fill('username', page.getByTestId('username'), row.username);
      await cap.fill('password', page.getByTestId('password'), row.password);
      await page.getByTestId('login-button').click();
    });

    if (row.expect.startsWith('Epic sadface')) {
      await cap.step('rejected', async () => {
        await cap.outcome('loginError', page.getByTestId('error'), row.expect);
        await expect(page).toHaveURL(/saucedemo\.com\/$/);
      });
      return;
    }

    await cap.step('logged in', async () => {
      await expect(page).toHaveURL(/inventory\.html/);
      await cap.outcome('pageTitle', page.getByTestId('title'), row.expect);
    });

    await cap.step('logout', async () => {
      await page.getByRole('button', { name: 'Open Menu' }).click();
      await page.getByTestId('logout-sidebar-link').click();
      await expect(page).toHaveURL(/saucedemo\.com\/$/);
      await expect(page.getByTestId('login-button')).toBeVisible();
      // the session is gone: protected pages bounce back to the login form with an error
      await page.goto('/inventory.html');
      await cap.outcome('protectedPageError', page.getByTestId('error'), /You can only access '\/inventory\.html' when you are logged in/);
    });
  });
}
