import * as fs from 'node:fs';
import * as path from 'node:path';
import { fileURLToPath } from 'node:url';
import type { Page } from '@playwright/test';
import { expect } from './t2a-capture';
import type { Capture } from './t2a-capture';

const here = path.dirname(fileURLToPath(import.meta.url));

export type Row = Record<string, string>;

export function loadGrid(flow: 'purchase' | 'account'): Row[] {
  const grid = JSON.parse(fs.readFileSync(path.join(here, '..', 'grid.json'), 'utf8'));
  return grid[flow] as Row[];
}

/** Unique login name for this run: grid prefix + short time-based suffix (max 15 chars, [a-z0-9]). */
export function makeUsername(prefix: string): string {
  const suffix = (Date.now().toString(36) + Math.floor(Math.random() * 1296).toString(36)).slice(-8);
  return (prefix + suffix).slice(0, 15);
}

export function escapeRe(s: string): string {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/** Open the storefront home page and wait for the category tiles (catalog loaded). */
export async function openHome(page: Page) {
  await page.goto('/#/');
  await expect(page.locator('#speakersImg')).toBeVisible({ timeout: 90_000 });
  // the app loads its configuration asynchronously; give the header controls a moment to bind
  await expect(page.locator('#menuUser')).toBeVisible();
  await page.waitForLoadState('networkidle', { timeout: 30_000 }).catch(() => {});
}

/** Wait for the global "loader" overlay the app shows during service calls to go away. */
export async function waitForLoader(page: Page) {
  await page
    .locator('div.loader')
    .first()
    .waitFor({ state: 'hidden', timeout: 60_000 })
    .catch(() => {});
}

/** Open the login popup from the header user icon. */
export async function openLoginPopup(page: Page) {
  const user = page.locator('input[name=username]');
  for (let i = 0; i < 4; i++) {
    if (!(await user.isVisible())) await page.locator('#menuUser').click();
    // popup slides in with an animation; make sure it is still open once it settled
    await page.waitForTimeout(1500);
    if (await user.isVisible()) return;
  }
  await expect(user).toBeVisible();
}

/** Open the user mini-menu (only exists when logged in) and click an entry. */
export async function userMenu(page: Page, entry: 'My account' | 'My orders' | 'Sign out') {
  const menu = page.locator('#loginMiniTitle');
  for (let i = 0; i < 3; i++) {
    await page.locator('#menuUserLink').click();
    try {
      await expect(menu).toBeVisible({ timeout: 5_000 });
      break;
    } catch {
      /* fade animation raced the click; retry */
    }
  }
  await menu.getByText(entry, { exact: true }).click();
}

export interface Profile {
  username: string;
  email: string;
  password: string;
  firstName: string;
  lastName: string;
  phone: string;
  country: string;
  city: string;
  address: string;
  state: string;
  postalCode: string;
  allowOffers?: string;
}

/** Register a new account through the UI (home -> user icon -> CREATE NEW ACCOUNT). Leaves the user logged in. */
export async function registerViaUi(page: Page, cap: Capture, p: Profile) {
  await openLoginPopup(page);
  await page.getByText('CREATE NEW ACCOUNT').click();
  await expect(page.locator('[name=usernameRegisterPage]')).toBeVisible();
  // wait until the country list (loaded from the account service) has been rendered
  await expect(page.locator('[name=countryListboxRegisterPage] option')).not.toHaveCount(1);
  await cap.fill('username', page.locator('[name=usernameRegisterPage]'), p.username);
  await cap.fill('email', page.locator('[name=emailRegisterPage]'), p.email);
  await cap.fill('password', page.locator('[name=passwordRegisterPage]'), p.password);
  await cap.fill('password', page.locator('[name=confirm_passwordRegisterPage]'), p.password);
  await cap.fill('firstName', page.locator('[name=first_nameRegisterPage]'), p.firstName);
  await cap.fill('lastName', page.locator('[name=last_nameRegisterPage]'), p.lastName);
  await cap.fill('phone', page.locator('[name=phone_numberRegisterPage]'), p.phone);
  await cap.select('country', page.locator('[name=countryListboxRegisterPage]'), p.country);
  await cap.fill('city', page.locator('[name=cityRegisterPage]'), p.city);
  await cap.fill('address', page.locator('[name=addressRegisterPage]'), p.address);
  await cap.fill('state', page.locator('[name="state_/_province_/_regionRegisterPage"]'), p.state);
  await cap.fill('postalCode', page.locator('[name=postal_codeRegisterPage]'), p.postalCode);
  if (p.allowOffers !== undefined) {
    const box = page.locator('[name=allowOffersPromotion]');
    const want = p.allowOffers === 'yes';
    if ((await box.isChecked()) !== want) await cap.choose('allowOffers', p.allowOffers, box);
  }
  await page.locator('[name=i_agree]').check();
  await expect(page.locator('#register_btn')).toBeEnabled();
  await page.locator('#register_btn').click();
  // success: the app signs the new user in and navigates back to the home page
  await expect(page.locator('#menuUserLink .hi-user')).toHaveText(p.username, { timeout: 60_000 });
  await waitForLoader(page);
}

/** My account -> Delete Account -> yes. The app reloads the page afterwards (user logged out). */
export async function deleteAccountViaUi(page: Page) {
  await userMenu(page, 'My account');
  await expect(page).toHaveURL(/#\/myAccount/);
  await waitForLoader(page);
  const del = page.getByRole('button', { name: 'Delete Account' });
  await expect(del).toBeVisible();
  await page.waitForTimeout(500);
  await del.click();
  const yes = page.locator('.deleteAccountPopup .deleteRed');
  await expect(yes).toBeVisible();
  await page.waitForTimeout(500);
  await yes.click();
  // success popup, then location.reload() after 2s -> anonymous home page
  await expect(page.locator('#menuUserLink .hi-user')).toHaveText('', { timeout: 60_000 });
  await expect(page).toHaveURL(/#\/$/, { timeout: 60_000 });
}
