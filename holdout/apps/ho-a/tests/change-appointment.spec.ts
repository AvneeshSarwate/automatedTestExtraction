import { test, expect } from './t2a-capture';
import { grid, SECRETS, signIn, bookAppointment, pickDayAndTime } from './helpers';

test.describe('existing patient: book then reschedule or cancel', () => {
  for (const row of grid) {
    test(`${row.changeAction} — ${row.id}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRETS });
      await signIn(page, cap, row);

      await cap.step('find patient', async () => {
        await cap.fill('searchLastName', page.getByLabel('Search by name or MRN'), row.searchLastName);
        const results = page.getByTestId('patient-results');
        await expect(results).toBeVisible();
        await cap.choose('searchDob', row.searchDob, results.getByRole('row').filter({ hasText: row.searchDob }).getByRole('link'));
        await expect(page.getByTestId('patient-mrn')).toBeVisible();
      });

      await page.getByRole('button', { name: 'Book appointment' }).click();
      await bookAppointment(page, cap, row);
      await cap.outcome('bookingStatus', page.getByTestId('appointment-status'), /^(Confirmed|Insurance review)$/);

      if (row.changeAction === 'reschedule') {
        const before = (await page.getByTestId('appointment-time').innerText()).trim();
        await cap.step('reschedule', async () => {
          await page.getByRole('button', { name: 'Reschedule' }).click();
          await cap.select('changeReason', page.getByLabel('Reason for change'), row.changeReason);
          for (let attempt = 0; attempt < 4; attempt++) {
            await pickDayAndTime(page, cap, { dayCol: 'newDayIndex', dayIndex: row.newDayIndex, todCol: 'newTimeOfDay', timeOfDay: row.newTimeOfDay });
            await page.getByRole('button', { name: 'Confirm new time' }).click();
            const ok = page.getByTestId('change-result');
            const err = page.getByTestId('change-error');
            await expect(ok.or(err)).toBeVisible();
            if (await ok.isVisible()) break;
          }
        });
        await cap.outcome('changeResult', page.getByTestId('change-result'), /^Appointment moved to \w{3}, \w{3} \d{1,2} · \d{1,2}:\d{2} [AP]M$/);
        await cap.outcome('rescheduledBadge', page.getByTestId('rescheduled-badge'), 'Rescheduled');
        await expect(page.getByTestId('appointment-time')).not.toHaveText(before);
      } else {
        await cap.step('cancel', async () => {
          await page.getByRole('button', { name: 'Cancel appointment' }).click();
          await cap.select('changeReason', page.getByLabel('Cancellation reason'), row.changeReason);
          await page.getByRole('button', { name: 'Confirm cancellation' }).click();
          await expect(page.getByTestId('change-result')).toBeVisible();
        });
        await cap.outcome('appointmentStatus', page.getByTestId('appointment-status'), 'Cancelled');
        await cap.outcome('cancellationFee', page.getByTestId('cancellation-fee'), row.expectedChangeFee);
      }
    });
  }
});
