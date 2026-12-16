import type { Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import { expect, Capture } from './t2a-capture';
import { totp, signChallenge } from './otp';

export type Row = Record<string, any>;
export const grid: Row[] = JSON.parse(fs.readFileSync(path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'grid.json'), 'utf8'));
export const SECRETS = ['password', 'totpSecret', 'approverPassword', 'approverTotpSecret'];

const localDate = (daysAhead: number) => {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export async function login(page: Page, cap: Capture, row: Row, cols: { user: string; pass: string; totp: string; otpName: string }) {
  await page.goto('/login');
  const consent = page.getByRole('button', { name: 'Accept all cookies' });
  if (await consent.isVisible()) await consent.click();
  await cap.fill(cols.user, page.getByLabel('User ID'), row[cols.user]);
  await cap.fill(cols.pass, page.getByLabel('Password'), row[cols.pass]);
  await page.getByRole('button', { name: 'Sign in' }).click();
  if (row[cols.totp]) {
    await expect(page.getByRole('heading', { name: 'Verify it’s you' })).toBeVisible();
    await cap.fill(cols.otpName, page.getByLabel('Security code'), totp(row[cols.totp]));
    await page.getByRole('button', { name: 'Verify' }).click();
  }
  await expect(page.getByRole('heading', { name: 'Accounts', exact: true })).toBeVisible();
}

/** Creates the payment as the maker. Returns the payment ID shown, or null if the journey stopped on a validation error. */
export async function createPayment(page: Page, cap: Capture, row: Row, action: 'send' | 'submit'): Promise<string | null> {
  if (row.payeeMode === 'new') {
    const stop = await cap.step('add payee', async () => {
      await page.getByRole('navigation').getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Pay someone new' }).first().click();
      await cap.choose('accountType', row.accountType, page.getByLabel(row.accountType === 'business' ? 'Business account' : 'Personal account'));
      await cap.fill('payeeName', page.getByLabel('Name on the account'), row.payeeName);
      await cap.fill('sortCode', page.getByLabel('Sort code'), row.sortCode);
      await cap.fill('accountNumber', page.getByLabel('Account number'), row.accountNumber);
      await page.getByRole('button', { name: 'Continue' }).click();
      if (row.errorAt === 'payee') {
        await cap.outcome('error', page.getByTestId('error-summary').locator('li').first(), row.expectedError);
        return true;
      }
      if (row.expectedCop !== 'Match') {
        await cap.outcome('copResult', page.getByTestId('cop-result'), row.expectedCop);
        if (row.expectedCop === 'No match') await page.getByLabel('I understand the risk and want to continue').check();
        await cap.choose('copAction', row.copAction, page.locator(`button[name="copAction"][value="${row.copAction}"]`));
      } else {
        await cap.outcome('copResult', page.getByTestId('cop-result'), 'Match');
      }
      await expect(page.getByRole('heading', { name: 'Make a payment' })).toBeVisible();
      return false;
    });
    if (stop) return null;
  }

  const stop = await cap.step('payment details', async () => {
    if (row.payeeMode !== 'new') {
      await page.getByRole('navigation').getByRole('link', { name: 'Payments' }).click();
      await page.getByRole('link', { name: 'Make a payment' }).click();
      await cap.select('payeeName', page.getByLabel('Pay to'), row.payeeName);
    }
    await cap.select('fromAccount', page.getByLabel('Pay from'), row.fromAccount);
    await cap.fill('amount', page.getByLabel('Amount (£)'), row.amount);
    await cap.fill('reference', page.getByLabel(/^Reference/), row.reference);
    if (Number(row.daysAhead) > 0) await cap.fill('daysAhead', page.getByLabel('Payment date'), localDate(Number(row.daysAhead)));
    await page.getByRole('button', { name: 'Continue' }).click();
    if (row.errorAt === 'payment') {
      await cap.outcome('error', page.getByTestId('error-summary').locator('li').first(), row.expectedError);
      return true;
    }
    await expect(page.getByRole('heading', { name: 'Check your payment' })).toBeVisible();
    return false;
  });
  if (stop) return null;

  return cap.step('confirm payment', async () => {
    await cap.outcome('reviewAmount', page.getByTestId('review-amount'), /^£[\d,]+\.\d{2}$/);
    await page.getByRole('button', { name: action === 'send' ? 'Send payment' : 'Submit for authorisation' }).click();
    await expect(page.getByRole('heading', { name: /^Payment NGP-/ })).toBeVisible();
    await cap.outcome('paymentRef', page.getByTestId('payment-ref'), /^NGP-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
    return (await page.getByTestId('payment-ref').innerText()).trim();
  });
}

export async function authorise(page: Page, cap: Capture, row: Row, paymentRef: string) {
  await cap.step('sign out maker', async () => {
    await page.getByRole('button', { name: 'Sign out' }).click();
    await expect(page.getByTestId('signed-out')).toBeVisible();
  });
  await cap.step('authoriser login', async () => {
    await login(page, cap, row, { user: 'approver', pass: 'approverPassword', totp: 'approverTotpSecret', otpName: 'approverOtp' });
  });
  await cap.step('open approval', async () => {
    await page.getByRole('navigation').getByRole('link', { name: /Approvals/ }).click();
    await page.locator(`tr[data-ref="${paymentRef}"]`).getByRole('link', { name: 'Review' }).click();
    await expect(page.getByRole('heading', { name: `Review payment ${paymentRef}` })).toBeVisible();
  });
  await cap.step('sign decision', async () => {
    await cap.choose('decision', row.decision, page.getByLabel(row.decision === 'approve' ? 'Authorise' : 'Reject', { exact: true }));
    if (row.decision === 'reject') await cap.fill('rejectReason', page.getByLabel('Reason for rejection'), row.rejectReason);
    const challenge = (await page.getByTestId('signing-challenge').innerText()).trim();
    await cap.fill('signingResponse', page.getByLabel('Response code from your token'), signChallenge(row.approverTotpSecret, challenge));
    await page.getByRole('button', { name: 'Confirm decision' }).click();
  });
  if (row.expectedApprovalError) {
    await cap.outcome('approvalError', page.getByTestId('error-summary').locator('li').first(), row.expectedApprovalError);
    return;
  }
  await cap.outcome('approvalMessage', page.getByTestId('flash'), `Payment ${paymentRef} has been ${row.decision === 'approve' ? 'authorised' : 'rejected'}.`);
  await cap.outcome('finalStatus', page.getByTestId('payment-status'), row.expectedFinalStatus);
}
