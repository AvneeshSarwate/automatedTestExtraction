import { test, expect } from './t2a-capture';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const grid = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));
type Row = Record<string, string>;

for (const row of grid.contact as Row[]) {
  test(`contact: ${row.id}`, async ({ page, cap }) => {
    cap.row(row);

    await cap.step('open contact form', async () => {
      await page.goto('/');
      await page.getByTestId('nav-contact').click();
      await expect(page.getByTestId('contact-submit')).toBeVisible();
    });

    await cap.step('fill message', async () => {
      await cap.fill('first_name', page.getByTestId('first-name'), row.first_name);
      await cap.fill('last_name', page.getByTestId('last-name'), row.last_name);
      await cap.fill('email', page.getByTestId('email'), row.email);
      await cap.select('subject', page.getByTestId('subject'), row.subject);
      await cap.fill('message', page.getByTestId('message'), row.message);
    });

    await cap.step('send', async () => {
      await page.getByTestId('contact-submit').click();
      if (row.expect === 'too_short') {
        await cap.outcome('messageError', page.getByTestId('message-error'), 'Message must be minimal 50 characters');
        await expect(page.getByRole('alert').filter({ hasText: /thanks for your message/i })).toHaveCount(0);
      } else {
        await cap.outcome('contactConfirmation', page.getByRole('alert').filter({ hasText: /thanks/i }), 'Thanks for your message! We will contact you shortly.');
      }
    });
  });
}
