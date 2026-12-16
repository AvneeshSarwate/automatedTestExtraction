import { test, expect } from './t2a-capture';
import {
  loadGrid,
  makeUsername,
  escapeRe,
  openHome,
  registerViaUi,
  userMenu,
  waitForLoader,
} from './aos-helpers';

/**
 * Flow 1 — new customer purchase:
 * register -> search -> product details (colour, quantity) -> add to cart -> cart -> checkout
 * -> pay (SafePay or MasterCredit, fake data) -> confirmation -> My orders -> sign out.
 */
const rows = loadGrid('purchase');

for (const row of rows) {
  test(`purchase ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password', 'safepayPassword', 'cardNumber', 'cvv'] });
    const username = makeUsername(row.usernamePrefix);
    const email = `${username}@${row.emailDomain}`;
    cap.note('generated', { username, email, from: 'usernamePrefix + time-based suffix (test-generated)' });

    await cap.step('open store', async () => {
      await openHome(page);
    });

    await cap.step('register', async () => {
      await registerViaUi(page, cap, {
        username,
        email,
        password: row.password,
        firstName: row.firstName,
        lastName: row.lastName,
        phone: row.phone,
        country: row.country,
        city: row.city,
        address: row.address,
        state: row.state,
        postalCode: row.postalCode,
      });
      await cap.outcome('loggedInUser', page.locator('#menuUserLink .hi-user'), username);
    });

    await cap.step('search', async () => {
      const searchIcon = page.locator('#menuSearch').first();
      await searchIcon.click();
      const input = page.locator('#autoComplete');
      await expect(input).toBeVisible();
      // the search box expands with an animation before it is usable
      await page.waitForTimeout(1500);
      await cap.fill('searchTerm', input, row.searchTerm);
      // clicking the magnifier while the box is open runs the search (no Enter key: avoids app keydown handlers)
      await searchIcon.click();
      await expect(page).toHaveURL(new RegExp(`#/search/\\?viewAll=${escapeRe(encodeURIComponent(row.searchTerm)).replace(/%20/g, '(%20| )')}`));
      await expect(page.locator('a.productName').first()).toBeVisible();
    });

    await cap.step('open product', async () => {
      const link = page.locator('a.productName').filter({ hasText: new RegExp(`^\\s*${escapeRe(row.productName)}\\s*$`) });
      await expect(link).toHaveCount(1);
      await cap.choose('productName', row.productName, link);
      await expect(page).toHaveURL(/#\/product\/\d+/);
      await cap.outcome('productTitle', page.locator('#Description h1'), row.productName.toUpperCase());
      await cap.outcome('productPrice', page.locator('#Description h2').first());
    });

    await cap.step('configure product', async () => {
      const swatch = page.locator(`#productProperties span.productColor[title="${row.color}"]:visible`);
      await expect(swatch).toHaveCount(1);
      await cap.choose('color', row.color, swatch);
      await expect(swatch).toHaveClass(/colorSelected/);
      await cap.fill('quantity', page.locator('#productProperties input[name=quantity]'), row.quantity);
    });

    await cap.step('add to cart', async () => {
      await page.locator('button[name=save_to_cart]').click();
      await expect(page.locator('#shoppingCartLink')).toContainText(row.quantity);
      await waitForLoader(page);
    });

    await cap.step('review cart', async () => {
      await page.locator('#menuCart').click();
      await expect(page).toHaveURL(/#\/shoppingCart/);
      await expect(page.locator('#shoppingCart .productName')).toHaveText(row.productName.toUpperCase());
      await cap.outcome('cartLineQuantity', page.locator('#shoppingCart tbody td.quantityMobile label, #shoppingCart tbody td label.ng-binding').filter({ hasText: /^\d+$/ }).first(), row.quantity);
      await cap.outcome('checkoutButton', page.locator('#checkOutButton'));
    });

    await cap.step('checkout - shipping details', async () => {
      await page.locator('#checkOutButton').click();
      await expect(page).toHaveURL(/#\/orderPayment/);
      const next = page.locator('[data-ng-click="shippingDetails_next()"]');
      await expect(next).toBeVisible({ timeout: 60_000 });
      await expect(page.locator('#shippingCost')).toHaveText(/\$\d/, { timeout: 60_000 });
      await waitForLoader(page);
      await cap.outcome('shippingCost', page.locator('#shippingCost'));
      await next.click();
      await expect(page.locator('img[alt="Safepay"]')).toBeVisible();
    });

    await cap.step('pay', async () => {
      if (row.paymentMethod === 'SafePay') {
        await cap.choose('paymentMethod', 'SafePay', page.locator('img[alt="Safepay"]'));
        const u = page.locator('input[name=safepay_username]');
        await expect(u).toBeVisible();
        await cap.fill('safepayUsername', u, row.safepayUsername);
        await cap.fill('safepayPassword', page.locator('input[name=safepay_password]'), row.safepayPassword);
        await page.locator('input[name=safepay_password]').press('Tab');
        const save = page.locator('input[name=save_safepay]');
        if ((await save.isChecked()) !== (row.saveSafePay === 'yes')) {
          await cap.choose('saveSafePay', row.saveSafePay, save);
        }
        const pay = page.locator('#pay_now_btn_SAFEPAY');
        await expect(pay).toBeEnabled();
        await pay.click();
      } else {
        await cap.choose('paymentMethod', 'MasterCredit', page.locator('img[alt="Master credit"]'));
        const card = page.locator('input[name=card_number]');
        await expect(card).toBeVisible();
        // the card/CVV inputs are "secret fields": the app wipes the model on the first edit while another card
        // value is present, so re-enter the value if it did not stick
        await page.waitForTimeout(1500);
        const fillSecret = async (name: string, loc: typeof card, value: string) => {
          await cap.fill(name, loc, value);
          for (let i = 0; i < 3 && (await loc.inputValue()).replace(/\s/g, '') !== value; i++) {
            await loc.fill(value);
          }
          await expect(loc).toHaveValue(value);
          await loc.press('Tab');
        };
        await fillSecret('cardNumber', card, row.cardNumber);
        await fillSecret('cvv', page.locator('input[name=cvv_number]'), row.cvv);
        await cap.select('expMonth', page.locator('select[name=mmListbox]'), row.expMonth);
        await cap.select('expYear', page.locator('select[name=yyyyListbox]'), row.expYear);
        await cap.fill('cardholder', page.locator('input[name=cardholder_name]'), row.cardholder);
        await page.locator('input[name=cardholder_name]').press('Tab');
        const pay = page.locator('#pay_now_btn_ManualPayment');
        await expect(pay).toBeEnabled();
        await pay.click();
      }
    });

    let orderNumber = '';
    await cap.step('order confirmation', async () => {
      const orderLabel = page.locator('#orderNumberLabel');
      await expect(orderLabel).toHaveText(/^\d{6,}$/, { timeout: 90_000 });
      await cap.outcome('orderNumber', orderLabel, /^\d{6,}$/);
      await cap.outcome('trackingNumber', page.locator('#trackingNumberLabel'), /^\d{6,}$/);
      orderNumber = (await orderLabel.innerText()).trim();
      const success = page.locator('#orderPaymentSuccess');
      await cap.outcome('paidWith', success.locator('.seccion').nth(1).locator('.innerSeccion label').first(), new RegExp(`^\\s*${row.paymentMethod}\\b`));
      const floaters = success.locator('a.floater');
      await cap.outcome('orderSubtotal', floaters.nth(-3), /^\s*\$[\d,]+\.\d\d\s*$/);
      await cap.outcome('orderShipping', floaters.nth(-2), /^\s*\$[\d,]+\.\d\d\s*$/);
      await cap.outcome('orderTotal', floaters.nth(-1), /^\s*\$[\d,]+\.\d\d\s*$/);
      await expect(page.locator('#shoppingCartLink')).not.toContainText(/[1-9]/);
    });

    await cap.step('order history', async () => {
      await userMenu(page, 'My orders');
      await expect(page).toHaveURL(/#\/MyOrders/);
      const orderCell = page.locator('#myAccountContainer, .cover, body').locator('label', { hasText: orderNumber }).first();
      await cap.outcome('historyOrderNumber', orderCell, orderNumber);
      await cap.outcome('historyProduct', page.getByText(row.productName, { exact: true }).first(), row.productName);
    });

    await cap.step('sign out', async () => {
      // The Sign out link lives in a dropdown (#loginMiniTitle) that must be opened via the
      // user icon, and the icon/link may be briefly covered by a loader or overlay.
      const menu = page.locator('#loginMiniTitle');
      const signOut = menu.getByText('Sign out', { exact: true });
      const hiUser = page.locator('#menuUserLink .hi-user');
      for (let i = 0; i < 5; i++) {
        await waitForLoader(page);
        if ((await hiUser.textContent().catch(() => ''))?.trim() === '') break;
        if (!(await menu.isVisible().catch(() => false))) {
          await page.locator('#menuUserLink').click({ timeout: 10_000 }).catch(async () => {
            await page.locator('#menuUserLink').click({ force: true, timeout: 10_000 }).catch(() => {});
          });
        }
        try {
          await expect(menu).toBeVisible({ timeout: 5_000 });
          // On My orders, <div id="orderSearch"> overlays the dropdown and intercepts pointer events,
          // and the dropdown then fades out; fall back to firing the click on the link itself.
          await signOut.click({ timeout: 2_000 }).catch(() => signOut.dispatchEvent('click'));
          await expect(hiUser).toHaveText('', { timeout: 15_000 });
          break;
        } catch {
          /* menu faded/closed or overlay intercepted the click; retry */
        }
      }
      await expect(hiUser).toHaveText('', { timeout: 60_000 });
    });
  });
}
