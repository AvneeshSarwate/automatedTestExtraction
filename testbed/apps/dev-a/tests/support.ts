import * as fs from 'node:fs';
import * as path from 'node:path';
import type { Page } from '@playwright/test';
import { expect, Capture } from './t2a-capture';

export type Row = Record<string, string> & { id: string };

export const grid: Row[] = JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'grid.json'), 'utf8'));

export const SECRET_COLUMNS = ['password', 'cardCvc'];

/** Sign in and, for brokers appointed with several agencies, pick the agency for this row. */
export async function signIn(page: Page, cap: Capture, row: Row) {
  await page.goto('/');
  await cap.step('sign in', async () => {
    await cap.fill('username', page.getByLabel('Username'), row.username);
    await cap.fill('password', page.getByLabel('Password'), row.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    const picker = page.getByRole('heading', { name: 'Choose agency' });
    const dashboard = page.getByRole('heading', { name: 'Dashboard' });
    await expect(picker.or(dashboard)).toBeVisible();
    if (await picker.isVisible()) {
      await cap.choose('agency', row.agency, page.getByRole('button', { name: new RegExp(`\\(${row.agency}\\)$`) }));
    }
    await expect(dashboard).toBeVisible();
    await expect(page.locator('#whoami')).toContainText(`(${row.agency})`);
  });
}
