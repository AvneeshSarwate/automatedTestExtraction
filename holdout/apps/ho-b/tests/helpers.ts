import type { Page } from '@playwright/test';
import type { Capture } from './t2a-capture';
import { expect } from './t2a-capture';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

export type Row = Record<string, string>;
const here = path.dirname(fileURLToPath(import.meta.url));
export const grid: Row[] = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));

export async function login(page: Page, cap: Capture, row: Row, landing: string) {
  await cap.step('login', async () => {
    await page.goto(landing);
    await expect(page.getByRole('heading', { name: 'Sign in' })).toBeVisible();
    await cap.fill('username', page.getByLabel('Username'), row.username);
    await cap.fill('password', page.getByLabel('Password'), row.password);
    await page.getByRole('button', { name: 'Sign in' }).click();
    if (row.accountCode) {
      await expect(page.getByRole('heading', { name: 'Choose a customer account' })).toBeVisible();
      await cap.choose('accountCode', row.accountCode, page.getByRole('button', { name: new RegExp(`\\(${row.accountCode}\\)`) }));
    }
    await expect(page.getByTestId('account-name')).toBeVisible();
  });
}
