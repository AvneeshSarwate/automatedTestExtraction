import { test, expect } from './t2a-capture';
import type { Page } from '@playwright/test';
import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';

const here = path.dirname(fileURLToPath(import.meta.url));
const grid = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));
type Row = Record<string, string>;

const money = (s: string) => parseFloat(s.replace(/[^0-9.]/g, ''));
const inventoryItem = (page: Page, name: string) =>
  page.getByTestId('inventory-item').filter({ has: page.getByTestId('inventory-item-name').getByText(name, { exact: true }) });

for (const row of grid.purchase as Row[]) {
  test(`purchase: ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password'] });
    const items = ['item_1', 'item_2', 'item_3'].filter((k) => row[k]);

    await cap.step('login', async () => {
      await page.goto('/');
      await cap.fill('username', page.getByTestId('username'), row.username);
      await cap.fill('password', page.getByTestId('password'), row.password);
      await page.getByTestId('login-button').click();
      await expect(page).toHaveURL(/inventory\.html/);
      await cap.outcome('pageTitle', page.getByTestId('title'), 'Products');
    });

    if (row.sort) {
      await cap.step('sort catalog', async () => {
        await cap.select('sort', page.getByTestId('product-sort-container'), row.sort);
        await expect(page.getByTestId('active-option')).not.toHaveText('');
      });
    }

    await cap.step('add items to cart', async () => {
      for (const [i, k] of items.entries()) {
        const card = inventoryItem(page, row[k]);
        await cap.choose(k, row[k], card.getByRole('button', { name: 'Add to cart' }));
        await expect(card.getByRole('button', { name: 'Remove' })).toBeVisible();
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText(String(i + 1));
      }
      await cap.outcome('cartBadge', page.getByTestId('shopping-cart-badge'), String(items.length));
    });

    const expectedNames = items.map((k) => row[k]).filter((n) => n !== row.remove_item);

    await cap.step('review cart', async () => {
      await page.getByTestId('shopping-cart-link').click();
      await expect(page).toHaveURL(/cart\.html/);
      if (row.remove_item) {
        const cartRow = page.getByTestId('inventory-item').filter({ hasText: row.remove_item });
        await cap.choose('remove_item', row.remove_item, cartRow.getByRole('button', { name: 'Remove' }));
        await expect(cartRow).toHaveCount(0);
      }
      await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedNames);
      await cap.outcome('cartItemCount', page.getByTestId('shopping-cart-badge'), String(expectedNames.length));
      await page.getByTestId('checkout').click();
    });

    await cap.step('checkout information', async () => {
      await cap.fill('first_name', page.getByTestId('firstName'), row.first_name);
      await cap.fill('last_name', page.getByTestId('lastName'), row.last_name);
      await cap.fill('postal_code', page.getByTestId('postalCode'), row.postal_code);
      await page.getByTestId('continue').click();
    });

    if (row.expect === 'info_error') {
      await cap.outcome('checkoutError', page.getByTestId('error'), 'Error: Postal Code is required');
      await expect(page).toHaveURL(/checkout-step-one\.html/);
      return;
    }

    await cap.step('order overview', async () => {
      await expect(page).toHaveURL(/checkout-step-two\.html/);
      await expect(page.getByTestId('inventory-item-name')).toHaveText(expectedNames);
      const prices = (await page.getByTestId('inventory-item-price').allInnerTexts()).map(money);
      const itemTotal = prices.reduce((a, b) => a + b, 0);
      const tax = Math.round(itemTotal * 0.08 * 100) / 100;
      await cap.outcome('paymentInfo', page.getByTestId('payment-info-value'), 'SauceCard #31337');
      await cap.outcome('itemTotal', page.getByTestId('subtotal-label'), `Item total: $${itemTotal.toFixed(2)}`);
      await cap.outcome('tax', page.getByTestId('tax-label'), `Tax: $${tax.toFixed(2)}`);
      await cap.outcome('orderTotal', page.getByTestId('total-label'), `Total: $${(itemTotal + tax).toFixed(2)}`);
    });

    await cap.step('finish order', async () => {
      await page.getByTestId('finish').click();
      if (row.expect === 'finish_broken') {
        await page.waitForTimeout(1000);
        await expect(page).toHaveURL(/checkout-step-two\.html/);
        await cap.outcome('stillOnOverview', page.getByTestId('title'), 'Checkout: Overview');
        return;
      }
      await expect(page).toHaveURL(/checkout-complete\.html/);
      await cap.outcome('completeHeader', page.getByTestId('complete-header'), 'Thank you for your order!');
      await expect(page.getByTestId('shopping-cart-badge')).toHaveCount(0);
      await page.getByTestId('back-to-products').click();
      await expect(page).toHaveURL(/inventory\.html/);
    });
  });
}
