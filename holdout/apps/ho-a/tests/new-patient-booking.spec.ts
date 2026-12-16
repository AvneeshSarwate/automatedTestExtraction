import { test, expect } from './t2a-capture';
import { grid, SECRETS, signIn, bookAppointment } from './helpers';

test.describe('new patient registration and booking', () => {
  for (const row of grid) {
    test(`register and book — ${row.id}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRETS });
      await signIn(page, cap, row);

      await cap.step('register patient', async () => {
        await page.getByRole('link', { name: 'New patient' }).click();
        await cap.fill('firstName', page.getByLabel('First name'), row.firstName);
        await cap.fill('lastName', page.getByLabel('Last name'), row.lastName);
        await cap.fill('dob', page.getByLabel('Date of birth'), row.dob);
        await cap.select('sex', page.getByLabel('Sex'), row.sex);
        await cap.fill('phone', page.getByLabel('Mobile phone'), row.phone);
        if (row.email) await cap.fill('email', page.getByLabel('Email (optional)'), row.email);
        await cap.choose('coverage', row.coverage, page.getByLabel(row.coverage, { exact: true }));
        if (row.coverage === 'Insurance') {
          await cap.select('planName', page.getByLabel('Insurance plan'), row.planName);
          await cap.fill('memberId', page.getByLabel('Member ID'), row.memberId);
        }
        await page.getByRole('button', { name: 'Register patient' }).click();
        await expect(page.getByTestId('patient-name')).toHaveText(`${row.firstName} ${row.lastName}`);
      });
      await cap.outcome('patientMrn', page.getByTestId('patient-mrn'), /^HC\d{7}$/);

      await page.getByRole('button', { name: 'Book appointment' }).click();
      await bookAppointment(page, cap, row);

      await cap.outcome('appointmentStatus', page.getByTestId('appointment-status'), row.expectedStatus);
      await cap.outcome('amountDue', page.getByTestId('amount-due'), row.expectedAmountDue);
      await cap.outcome('confirmationCode', page.getByTestId('confirmation-code'), /^HC-[A-Z2-9]{6}$/);
    });
  }
});
