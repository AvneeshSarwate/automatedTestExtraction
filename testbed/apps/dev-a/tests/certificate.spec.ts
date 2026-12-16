import { test, expect } from './t2a-capture';
import { grid, signIn, SECRET_COLUMNS } from './support';

const CERT_STATUS_TEXT: Record<string, string> = { ISSUED: 'Issued', PENDING_REVIEW: 'Pending underwriter review' };

test.describe('certificate of insurance', () => {
  for (const row of grid) {
    test(`issue COI ${row.id}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRET_COLUMNS });
      await signIn(page, cap, row);

      await cap.step('find policy', async () => {
        await page.getByRole('link', { name: 'Policies', exact: true }).click();
        await cap.fill('policyNumber', page.getByLabel('Search policies'), row.policyNumber);
        const link = page.getByRole('link', { name: row.policyNumber, exact: true });
        await expect(link).toBeVisible();
        await cap.choose('policyNumber', row.policyNumber, link);
        await expect(page.getByRole('heading', { name: row.policyNumber })).toBeVisible();
        await expect(page.getByRole('button', { name: 'Issue certificate' })).toBeVisible();
      });

      await cap.step('issue certificate', async () => {
        await cap.fill('holderName', page.getByLabel('Certificate holder name'), row.holderName);
        await cap.fill('holderAddress', page.getByLabel('Holder street address'), row.holderAddress);
        await cap.fill('holderZip', page.getByLabel('Holder ZIP'), row.holderZip);
        if (row.holderEmail) await cap.fill('holderEmail', page.getByLabel('Holder email (optional)'), row.holderEmail);
        if (row.additionalInsured === 'yes') await cap.choose('additionalInsured', row.additionalInsured, page.getByLabel('Add holder as additional insured'));
        if (row.waiverOfSubrogation === 'yes') await cap.choose('waiverOfSubrogation', row.waiverOfSubrogation, page.getByLabel('Waiver of subrogation in favor of holder'));
        await page.getByRole('button', { name: 'Issue certificate' }).click();
        await expect(page.locator('#coi-result')).toHaveAttribute('data-loaded', 'true');
      });

      const certNo = page.getByTestId('cert-number');
      const seq = row.policyNumber.split('-').pop();
      await cap.outcome('certificateNumber', certNo, new RegExp(`^COI-${seq}-\\d{3}$`));
      await cap.outcome('certificateStatus', page.getByTestId('cert-status'), CERT_STATUS_TEXT[row.expectedCertStatus]);
      await cap.outcome('certificateValidThrough', page.getByTestId('cert-valid-through'), /^\d{4}-\d{2}-\d{2}$/);
      const number = (await certNo.innerText()).trim();
      await expect(page.locator('#cert-list')).toContainText(number);
    });
  }
});
