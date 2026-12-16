import { test, expect } from './t2a-capture';
import { grid, SECRETS, login, createPayment } from './flows';

test.describe('make a payment', () => {
  for (const row of grid) {
    test(`${row.id} ${row.scenario}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRETS });
      await cap.step('login', () => login(page, cap, row, { user: 'username', pass: 'password', totp: 'totpSecret', otpName: 'otp' }));
      const action = row.expectedStatus === 'Awaiting authorisation' ? 'submit' : 'send';
      const ref = await createPayment(page, cap, row, action);
      if (!ref) return;
      await cap.step('payment status', async () => {
        await cap.outcome('paymentStatus', page.getByTestId('payment-status'), row.expectedStatus);
      });
      expect(ref).toMatch(/^NGP-/);
    });
  }
});
