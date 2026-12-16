import * as fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect, Capture } from './t2a-capture';

export type Row = Record<string, any> & { id: string };

export const grid: Row[] = JSON.parse(fs.readFileSync(fileURLToPath(new URL('../grid.json', import.meta.url)), 'utf8'));

export const SECRETS = ['staffPassword'];

export async function signIn(page: Page, cap: Capture, row: Row) {
  await cap.step('sign in', async () => {
    await page.goto('/login');
    await cap.fill('staffEmail', page.getByLabel('Email'), row.staffEmail);
    await cap.fill('staffPassword', page.getByLabel('Password'), row.staffPassword);
    await page.getByRole('button', { name: 'Sign in' }).click();
    await expect(page.getByRole('heading', { name: 'Find a patient' })).toBeVisible();
  });
}

/**
 * Picks the day (by position in the clinic-day strip) and then the earliest open time
 * in the requested part of the day. If someone else grabs that time in the meantime
 * the app shows an error and refreshes the list, so we pick again.
 */
export async function pickDayAndTime(
  page: Page,
  cap: Capture,
  opts: { dayCol: string; dayIndex: number; todCol: string; timeOfDay: string },
) {
  await cap.choose(opts.dayCol, opts.dayIndex, page.getByTestId(`day-${opts.dayIndex}`));
  const section = page.getByTestId(`slots-${opts.timeOfDay}`);
  await expect(section.locator('button').first()).toBeVisible();
  await cap.choose(opts.todCol, opts.timeOfDay, section.locator('button:not([disabled])').first());
}

export async function bookAppointment(page: Page, cap: Capture, row: Row) {
  await cap.step('choose practitioner and visit type', async () => {
    await cap.select('practitioner', page.getByLabel('Practitioner'), row.practitioner);
    await cap.select('visitType', page.getByLabel('Visit type'), row.visitType);
  });
  await cap.step('pick time', async () => {
    for (let attempt = 0; attempt < 4; attempt++) {
      await pickDayAndTime(page, cap, { dayCol: 'dayIndex', dayIndex: row.dayIndex, todCol: 'timeOfDay', timeOfDay: row.timeOfDay });
      const held = page.getByTestId('hold-status');
      const err = page.getByTestId('slot-error');
      await expect(held.or(err)).toBeVisible();
      if (await held.isVisible()) return;
    }
    throw new Error('could not hold a slot');
  });
  await cap.step('confirm booking', async () => {
    await cap.fill('reason', page.getByLabel('Reason for visit'), row.reason);
    await cap.choose('reminderChannel', row.reminderChannel, page.getByLabel(row.reminderChannel, { exact: true }));
    await page.getByRole('button', { name: 'Confirm booking' }).click();
    await expect(page.getByTestId('confirmation-code')).toHaveText(/^HC-[A-Z2-9]{6}$/);
  });
  await cap.step('wait for eligibility', async () => {
    await expect(page.getByTestId('appointment-status')).not.toHaveText('Verifying insurance', { timeout: 20_000 });
  });
}
