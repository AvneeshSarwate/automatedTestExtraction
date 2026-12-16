import { test, expect } from './t2a-capture';
import type { Page, Locator } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const grid = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));
type Row = Record<string, string>;

/** The address form looks the address up once country + postcode + house number are set. Let it settle. */
async function waitForPostcodeLookup(page: Page, street: Locator) {
  await expect(street).not.toHaveValue('', { timeout: 15_000 }).catch(() => {});
  await page.waitForLoadState('networkidle').catch(() => {});
  await page.waitForTimeout(800);
}

/**
 * The shared demo backend occasionally answers a write with a transient 5xx/422. Click, wait for the
 * API answer, and click once more (at most twice) when it was not a success.
 */
async function clickUntilAccepted(page: Page, button: Locator, method: string, url: RegExp, label: string, cap: any) {
  for (let attempt = 1; attempt <= 3; attempt++) {
    const [res] = await Promise.all([
      page.waitForResponse((r) => r.request().method() === method && url.test(r.url()), { timeout: 30_000 }),
      button.click(),
    ]);
    if (res.ok()) return res;
    cap.note('retry', { action: label, attempt, status: res.status() });
    await page.waitForTimeout(1500 * attempt);
  }
  throw new Error(`${label} kept failing`);
}

for (const row of grid.checkout as Row[]) {
  test(`checkout: ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password'] });
    // a fresh shopper account per run: unique e-mail built from the row's name + current time
    const email = `t2a.${row.first_name}.${row.last_name}.${Date.now()}@example.com`.toLowerCase().replace(/\s+/g, '');
    cap.note('generated', { name: 'email', value: email, how: 'first_name.last_name.<Date.now()>@example.com' });

    await cap.step('register', async () => {
      await page.goto('/auth/register');
      await cap.fill('first_name', page.getByTestId('first-name'), row.first_name);
      await cap.fill('last_name', page.getByTestId('last-name'), row.last_name);
      await cap.fill('dob', page.getByTestId('dob'), row.dob);
      await cap.select('country', page.getByTestId('country'), row.country);
      await cap.fill('postal_code', page.getByTestId('postal_code'), row.postal_code);
      await cap.fill('house_number', page.getByTestId('house_number'), row.house_number);
      await waitForPostcodeLookup(page, page.getByTestId('street'));
      for (const f of ['street', 'city', 'state']) {
        if (row[f]) await cap.fill(f, page.getByTestId(f), row[f]);
      }
      await cap.fill('phone', page.getByTestId('phone'), row.phone);
      await cap.fill('email', page.getByTestId('email'), email);
      await cap.fill('password', page.getByTestId('password'), row.password);
      await clickUntilAccepted(page, page.getByTestId('register-submit'), 'POST', /\/users\/register$/, 'register', cap);
      await expect(page).toHaveURL(/\/auth\/login/);
    });

    await cap.step('login', async () => {
      await cap.fill('email', page.getByTestId('email'), email);
      await cap.fill('password', page.getByTestId('password'), row.password);
      await page.getByTestId('login-submit').click();
      await expect(page).toHaveURL(/\/account/);
      await cap.outcome('accountHolder', page.getByTestId('nav-menu'), `${row.first_name} ${row.last_name}`);
    });

    await cap.step('search', async () => {
      await page.getByTestId('nav-home').click();
      await expect(page.getByTestId('product-name').first()).toBeVisible();
      await cap.fill('search_query', page.getByTestId('search-query'), row.search_query);
      await page.getByTestId('search-submit').click();
      await expect(page.getByTestId('search-term')).toContainText(row.search_query);
      await cap.choose('product', row.product, page.getByTestId('product-name').getByText(row.product, { exact: true }));
      await expect(page.getByTestId('product-name')).toContainText(row.product);
    });

    if (row.expect === 'out_of_stock') {
      await cap.step('check availability', async () => {
        await cap.outcome('stockStatus', page.getByTestId('out-of-stock'), /out of stock/i);
        await expect(page.getByTestId('add-to-cart')).toBeDisabled();
      });
      return;
    }

    let unitPrice = 0;
    await cap.step('add to cart', async () => {
      unitPrice = parseFloat((await page.getByTestId('unit-price').innerText()).replace(/[^0-9.]/g, ''));
      await cap.fill('quantity', page.getByTestId('quantity'), row.quantity);
      await clickUntilAccepted(page, page.getByTestId('add-to-cart'), 'POST', /\/carts\/[^/]+$/, 'add-to-cart', cap);
      await expect(page.getByRole('alert').filter({ hasText: /added to shopping cart/i })).toBeVisible();
      await cap.outcome('cartBadge', page.getByTestId('cart-quantity'), row.quantity);
    });

    await cap.step('review cart', async () => {
      await page.getByTestId('nav-cart').click();
      await expect(page.getByTestId('product-title')).toContainText(row.product);
      const expectedLine = `$${(unitPrice * Number(row.quantity)).toFixed(2)}`;
      await cap.outcome('cartLineTotal', page.getByTestId('line-price').first(), expectedLine);
      await cap.outcome('cartTotal', page.getByTestId('cart-total'), /^\$\d+\.\d{2}$/);
      await page.getByTestId('proceed-1').click();
      await expect(page.getByText(/you are already logged in/i)).toBeVisible();
      await page.getByTestId('proceed-2').click();
    });

    await cap.step('billing address', async () => {
      const street = page.getByTestId('street');
      // the form is pre-filled from the shopper's profile (async); wait for it before typing
      await expect(page.getByTestId('country')).toHaveValue(row.country);
      await expect(page.getByTestId('postal_code')).toHaveValue(row.postal_code);
      await expect(street).not.toHaveValue('');
      await page.waitForLoadState('networkidle').catch(() => {});
      await cap.fill('billing_house_number', page.getByTestId('house_number'), row.billing_house_number);
      await waitForPostcodeLookup(page, street);
      if (row.billing_street) await cap.fill('billing_street', street, row.billing_street);
      if (row.billing_city) await cap.fill('billing_city', page.getByTestId('city'), row.billing_city);
      if (row.billing_state) await cap.fill('billing_state', page.getByTestId('state'), row.billing_state);
      await expect(page.getByTestId('proceed-3')).toBeEnabled();
      await page.getByTestId('proceed-3').click();
    });

    await cap.step('payment', async () => {
      await cap.select('payment_method', page.getByTestId('payment-method'), row.payment_method);
      switch (row.payment_method) {
        case 'bank-transfer':
          await cap.fill('bank_name', page.getByTestId('bank_name'), row.bank_name);
          await cap.fill('account_name', page.getByTestId('account_name'), row.account_name);
          await cap.fill('account_number', page.getByTestId('account_number'), row.account_number);
          break;
        case 'credit-card':
          await cap.fill('credit_card_number', page.getByTestId('credit_card_number'), row.credit_card_number);
          await cap.fill('expiration_date', page.getByTestId('expiration_date'), row.expiration_date);
          await cap.fill('cvv', page.getByTestId('cvv'), row.cvv);
          await cap.fill('card_holder_name', page.getByTestId('card_holder_name'), row.card_holder_name);
          break;
        case 'buy-now-pay-later':
          await cap.select('monthly_installments', page.getByTestId('monthly_installments'), row.monthly_installments);
          break;
        case 'gift-card':
          await cap.fill('gift_card_number', page.getByTestId('gift_card_number'), row.gift_card_number);
          await cap.fill('validation_code', page.getByTestId('validation_code'), row.validation_code);
          break;
      }
      await page.getByTestId('finish').click();
      await cap.outcome('paymentStatus', page.getByTestId('payment-success-message'), 'Payment was successful');
    });

    if (row.expect === 'invoice_rejected') {
      await cap.step('confirm order (rejected)', async () => {
        await page.getByTestId('finish').click();
        await page.waitForLoadState('networkidle').catch(() => {});
        await page.waitForTimeout(1500);
        await expect(page.locator('#order-confirmation')).toHaveCount(0);
        await cap.outcome('confirmButton', page.getByTestId('finish'), /Confirm/);
      });
      return;
    }

    let invoiceNumber = '';
    await cap.step('confirm order', async () => {
      await page.getByTestId('finish').click();
      const conf = page.locator('#order-confirmation');
      await expect(conf).toContainText(/INV-\d+/);
      await cap.outcome('orderConfirmation', conf, /Thanks for your order!.*INV-\d+/s);
      invoiceNumber = ((await conf.innerText()).match(/INV-\d+/) ?? [''])[0];
    });

    await cap.step('view invoice', async () => {
      await page.getByTestId('nav-menu').click();
      await page.getByTestId('nav-my-invoices').click();
      const invoiceRow = page.getByRole('row').filter({ hasText: invoiceNumber });
      await expect(invoiceRow).toBeVisible();
      await cap.outcome('invoiceListRow', invoiceRow, new RegExp(`${invoiceNumber}[\\s\\S]*\\$\\d+\\.\\d{2}`));
      await invoiceRow.getByRole('link', { name: /details/i }).click();
      await expect(page.getByTestId('invoice-number')).toHaveValue(invoiceNumber);
      const line = page.getByRole('row').filter({ hasText: row.product });
      const lineTotal = (unitPrice * Number(row.quantity)).toFixed(2);
      await cap.outcome('invoiceLine', line, new RegExp(`^${row.quantity}\\s*${row.product}[\\s\\S]*\\$${lineTotal.replace('.', '\\.')}$`));
    });
  });
}
