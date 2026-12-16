import { test, expect } from './t2a-capture';
import { grid, signIn, SECRET_COLUMNS } from './support';

const EFFECTIVE_LABEL: Record<string, string> = {
  TODAY: 'Today',
  FIRST_OF_NEXT_MONTH: 'First of next month',
  IN_30_DAYS: '30 days from today',
};
const QUOTE_STATUS_TEXT: Record<string, string> = { QUOTED: 'Quoted', REFERRED: 'Referred to underwriting', DECLINED: 'Declined' };
const TIER_LABEL: Record<string, string> = { BASIC: 'Basic', STANDARD: 'Standard', PREMIUM: 'Premium' };
const BILLING_LABEL: Record<string, RegExp> = { AGENCY: /^Agency bill/, DIRECT: /^Direct bill/ };
const dollars = (n: string) => '$' + Number(n).toLocaleString('en-US');

test.describe('quote and bind', () => {
  for (const row of grid) {
    test(`new business ${row.id}`, async ({ page, cap }) => {
      cap.row(row, { secret: SECRET_COLUMNS });
      await signIn(page, cap, row);

      await cap.step('enter submission', async () => {
        await page.getByRole('link', { name: 'New quote', exact: true }).click();
        await expect(page.getByRole('heading', { name: 'New submission' })).toBeVisible();
        await cap.select('state', page.getByLabel('Risk state'), row.state);
        await expect(page.getByLabel('Product').locator(`option[value="${row.product}"]`)).toBeAttached();
        await cap.select('product', page.getByLabel('Product'), row.product);
        await expect(page.getByLabel('Class of business').locator(`option[value="${row.classCode}"]`)).toBeAttached();
        await cap.select('classCode', page.getByLabel('Class of business'), row.classCode);
        await cap.fill('insuredName', page.getByLabel('Insured legal name'), row.insuredName);
        await cap.fill('zip', page.getByLabel('Location ZIP'), row.zip);
        await expect(page.getByTestId('zip-info')).toHaveAttribute('data-status', 'ok');
        await cap.fill('yearsInBusiness', page.getByLabel('Years in business'), row.yearsInBusiness);
        await cap.fill('annualRevenue', page.getByLabel('Annual revenue'), row.annualRevenue);
        await cap.fill('priorClaims', page.getByLabel('Prior claims (5 years)'), row.priorClaims);
        if (row.product === 'BOP') await cap.fill('buildingLimit', page.getByLabel('Building limit'), row.buildingLimit);
        await cap.choose('effectiveOption', row.effectiveOption, page.getByRole('radio', { name: new RegExp(`^${EFFECTIVE_LABEL[row.effectiveOption]} \\(`) }));
      });

      await cap.step('rate submission', async () => {
        await page.getByRole('button', { name: 'Get quote' }).click();
        await expect(page.getByTestId('quote-status')).toBeVisible({ timeout: 20_000 });
      });
      await cap.outcome('quoteStatus', page.getByTestId('quote-status'), QUOTE_STATUS_TEXT[row.expectedQuoteStatus]);

      if (row.expectedQuoteStatus === 'REFERRED') {
        await cap.outcome('referralNumber', page.getByTestId('referral-number'), /^UW-\d{6}$/);
        return;
      }
      if (row.expectedQuoteStatus === 'DECLINED') {
        await cap.outcome('declineReason', page.getByTestId('decline-reason'), /Loss history outside appetite/);
        return;
      }

      await cap.step('select coverage', async () => {
        const summary = page.getByTestId('quote-summary');
        await cap.choose('tier', row.tier, page.getByRole('button', { name: `Select ${TIER_LABEL[row.tier]}` }));
        await expect(summary).toHaveAttribute('aria-busy', 'false');
        await expect(page.getByTestId('selected-option')).toHaveText(TIER_LABEL[row.tier]);
        await cap.select('deductible', page.getByLabel('Deductible'), row.deductible);
        await expect(summary).toHaveAttribute('aria-busy', 'false');
        await expect(page.getByTestId('summary-deductible')).toHaveText(dollars(row.deductible));
      });
      await cap.outcome('premium', page.getByTestId('quote-premium'), row.expectedPremium);
      await cap.outcome('quoteTotal', page.getByTestId('quote-total'), row.expectedTotal);
      await cap.outcome('commission', page.getByTestId('commission'), row.expectedCommission);

      await cap.step('bind policy', async () => {
        await page.getByRole('button', { name: 'Continue to bind' }).click();
        await expect(page.getByRole('heading', { name: /^Bind / })).toBeVisible();
        await cap.select('paymentPlan', page.getByLabel('Payment plan'), row.paymentPlan);
        await cap.choose('billingMethod', row.billingMethod, page.getByRole('radio', { name: BILLING_LABEL[row.billingMethod] }));
        if (row.billingMethod === 'DIRECT') {
          const card = page.frameLocator('iframe[title="Secure card payment input frame"]');
          await cap.fill('cardNumber', card.getByLabel('Card number'), row.cardNumber);
          await cap.fill('cardExpiry', card.getByLabel('Expiration (MM/YY)'), row.cardExpiry);
          await cap.fill('cardCvc', card.getByLabel('Security code'), row.cardCvc);
        }
        await cap.fill('signerName', page.getByLabel('Authorized signer name'), row.signerName);
        await page.getByLabel(/I confirm the insured/).check();
        await page.getByRole('button', { name: 'Bind policy' }).click();
        await expect(page.getByTestId('policy-status').or(page.getByTestId('bind-error').filter({ hasText: /\S/ }))).toBeVisible({ timeout: 20_000 });
      });

      if (row.expectedBindResult === 'PAYMENT_DECLINED') {
        await cap.outcome('bindError', page.getByTestId('bind-error'), 'Payment declined: The card was declined by the issuer.');
        return;
      }

      await cap.outcome('policyStatus', page.getByTestId('policy-status'), 'Bound');
      await cap.outcome('policyNumber', page.getByTestId('policy-number'), new RegExp(`^${row.product}-${row.state}-\\d{6}$`));
      await cap.outcome('policyTotal', page.getByTestId('policy-total'), row.expectedTotal);
      await cap.outcome('dueToday', page.getByTestId('due-today'), row.expectedDueToday);
      const policyNumber = (await page.getByTestId('policy-number').innerText()).trim();

      await cap.step('open declarations', async () => {
        await expect(page.getByTestId('docs-status')).toHaveText(/^Documents ready/, { timeout: 20_000 });
        await page.getByRole('button', { name: 'View declarations' }).click();
        await expect(page.getByTestId('dec-policy-number')).toBeVisible();
      });
      await cap.outcome('documentsStatus', page.getByTestId('docs-status'), 'Documents ready (3)');
      await cap.outcome('declarationsPolicyNumber', page.getByTestId('dec-policy-number'), policyNumber);
      await cap.outcome('declarationsTotal', page.getByTestId('dec-total'), row.expectedTotal);
    });
  }
});
