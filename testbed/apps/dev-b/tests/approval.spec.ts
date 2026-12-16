import { test, expect } from './t2a-capture';
import { grid, SECRETS, login, createPayment, authorise } from './flows';

test.describe('dual authorisation', () => {
  for (const row of grid) {
    test(`${row.id} ${row.scenario}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRETS });
      await cap.step('maker login', () => login(page, cap, row, { user: 'username', pass: 'password', totp: 'totpSecret', otpName: 'otp' }));
      const ref = await createPayment(page, cap, row, 'submit');
      if (!ref) return;
      await cap.outcome('paymentStatus', page.getByTestId('payment-status'), 'Awaiting authorisation');
      await authorise(page, cap, row, ref);
      expect(ref).toMatch(/^NGP-/);
    });
  }
});
