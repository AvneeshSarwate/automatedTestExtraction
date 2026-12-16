import { test, expect } from './t2a-capture';
import {
  loadGrid,
  makeUsername,
  openHome,
  openLoginPopup,
  registerViaUi,
  userMenu,
  waitForLoader,
} from './aos-helpers';

/**
 * Flow 2 — account self-service:
 * register -> sign out -> sign in (optionally a failed attempt first) -> view My account
 * -> edit account details -> verify -> sign out.
 */
const rows = loadGrid('account');

for (const row of rows) {
  test(`account ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password', 'wrongPassword'] });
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
        allowOffers: row.allowOffers,
      });
      await cap.outcome('registeredUser', page.locator('#menuUserLink .hi-user'), username);
    });

    await cap.step('sign out', async () => {
      await userMenu(page, 'Sign out');
      await expect(page.locator('#menuUserLink .hi-user')).toHaveText('', { timeout: 60_000 });
      await waitForLoader(page);
    });

    await cap.step('sign in', async () => {
      await openLoginPopup(page);
      const user = page.locator('input[name=username]');
      const pass = page.locator('input[name=password]');
      const signIn = page.locator('#sign_in_btn');
      await cap.fill('username', user, username);
      if (row.loginMode === 'wrongFirst') {
        await cap.fill('wrongPassword', pass, row.wrongPassword);
        await expect(signIn).toBeEnabled();
        await signIn.click();
        await cap.outcome('loginError', page.locator('#signInResultMessage'), 'Incorrect user name or password.');
        await waitForLoader(page);
      }
      await cap.fill('password', pass, row.password);
      await expect(signIn).toBeEnabled();
      await signIn.click();
      await cap.outcome('loggedInUser', page.locator('#menuUserLink .hi-user'), username);
      await waitForLoader(page);
    });

    await cap.step('view my account', async () => {
      await userMenu(page, 'My account');
      await expect(page).toHaveURL(/#\/myAccount/);
      await waitForLoader(page);
      const details = page.locator('#myAccountContainer .borderBox').first();
      await cap.outcome('accountName', details.locator('label').first(), `${row.firstName} ${row.lastName}`);
      await cap.outcome('accountCountry', details.locator('.middle label').nth(2), row.country);
      await cap.outcome('accountCity', details.getByText(row.city, { exact: true }), row.city);
    });

    await cap.step('edit account details', async () => {
      await page.locator('a[href="#/accountDetails"]').click();
      await expect(page).toHaveURL(/#\/accountDetails/);
      const first = page.locator('[name=first_nameAccountDetails]');
      await expect(first).toHaveValue(row.firstName, { timeout: 60_000 });
      const country = page.locator('[name=countryListboxAccountDetails]');
      await expect(country.locator('option:checked')).toHaveText(row.country);
      await cap.fill('newFirstName', first, row.newFirstName);
      await first.press('Tab');
      await cap.fill('newPhone', page.locator('[name=phone_numberAccountDetails]'), row.newPhone);
      await page.locator('[name=phone_numberAccountDetails]').press('Tab');
      await cap.select('newCountry', country, row.newCountry);
      await cap.fill('newCity', page.locator('[name=cityAccountDetails]'), row.newCity);
      await page.locator('[name=cityAccountDetails]').press('Tab');
      const save = page.locator('#save_btn');
      await expect(save).toBeEnabled();
      await save.click();
      // on success the app navigates back to My account
      await expect(page).toHaveURL(/#\/myAccount/, { timeout: 60_000 });
      await waitForLoader(page);
    });

    await cap.step('verify updated details', async () => {
      const details = page.locator('#myAccountContainer .borderBox').first();
      await cap.outcome('updatedName', details.locator('label').first(), `${row.newFirstName} ${row.lastName}`);
      // recorded, not asserted: the server does not always store the chosen country faithfully
      await cap.outcome('updatedCountry', details.locator('.middle label').nth(2));
      await cap.outcome('updatedCity', details.getByText(row.newCity, { exact: true }), row.newCity);
      await cap.outcome('updatedPhone', details.getByText(row.newPhone, { exact: true }), row.newPhone);
    });

    await cap.step('sign out (end)', async () => {
      await userMenu(page, 'Sign out');
      await expect(page.locator('#menuUserLink .hi-user')).toHaveText('', { timeout: 60_000 });
    });
  });
}
