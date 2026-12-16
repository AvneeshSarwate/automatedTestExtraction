import { test, expect } from './t2a-capture';
import { grid, login } from './helpers';

const STATUS_LABEL: Record<string, string> = {
  CONFIRMED: 'Confirmed',
  ON_HOLD: 'On hold',
  PENDING_CREDIT_REVIEW: 'Pending credit review',
};

for (const row of grid) {
  test(`quote and book shipment ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password', 'cardNumber', 'cardCvc'] });
    await login(page, cap, row, '/portal/quotes/new');
    await expect(page.getByRole('heading', { name: 'New quote' })).toBeVisible();
    await page.waitForLoadState('load');
    await expect(page.getByLabel('Cargo ready date')).not.toHaveValue('');

    await cap.step('request rates', async () => {
      await cap.select('mode', page.getByLabel('Transport mode'), row.mode);
      await cap.fill('originQuery', page.getByRole('combobox', { name: 'Origin' }), row.originQuery);
      await cap.choose('originLocode', row.originLocode, page.getByRole('listbox', { name: 'Origin suggestions' }).getByRole('option', { name: `(${row.originLocode})` }));
      await cap.fill('destQuery', page.getByRole('combobox', { name: 'Destination' }), row.destQuery);
      await cap.choose('destLocode', row.destLocode, page.getByRole('listbox', { name: 'Destination suggestions' }).getByRole('option', { name: `(${row.destLocode})` }));
      if (row.mode === 'FCL') {
        await cap.select('containerType', page.getByLabel('Container type'), row.containerType);
        await cap.fill('containerCount', page.getByLabel('Number of containers'), row.containerCount);
      } else {
        await cap.fill('weightKg', page.getByLabel('Gross weight (kg)'), row.weightKg);
        await cap.fill('volumeCbm', page.getByLabel('Volume (m³)'), row.volumeCbm);
      }
      if (row.hazmat === 'yes') {
        await cap.choose('hazmat', row.hazmat, page.getByLabel('Dangerous goods (hazmat)'));
        await cap.fill('unNumber', page.getByLabel('UN number'), row.unNumber);
      }
      await cap.select('incoterm', page.getByLabel('Incoterm'), row.incoterm);
      await page.getByRole('button', { name: 'Get rates' }).click();
      await expect(page.locator('article.offer').first()).toBeVisible();
    });

    await cap.step('select offer', async () => {
      const offer = page.locator(`article.offer[data-service="${row.service}"]`);
      await cap.outcome('offerTotal', offer.locator('.offer-total'));
      await cap.outcome('offerCarrier', offer.locator('.carrier'));
      await cap.choose('service', row.service, offer.getByRole('button', { name: /^Select / }));
      await expect(page.getByRole('heading', { name: 'Book shipment' })).toBeVisible();
      await page.waitForLoadState('load');
      await expect(page.locator('#client-tz')).not.toHaveValue('');
    });

    await cap.step('booking details', async () => {
      await cap.fill('poNumber', page.getByLabel('Customer reference (PO)'), row.poNumber);
      await cap.fill('consigneeName', page.getByLabel('Consignee name'), row.consigneeName);
      await cap.fill('goodsDescription', page.getByLabel('Goods description'), row.goodsDescription);
      if (row.insurance === 'yes') {
        await cap.choose('insurance', row.insurance, page.getByLabel('Add all-risk cargo insurance'));
        await cap.fill('cargoValue', page.getByLabel('Insured cargo value (USD)'), row.cargoValue);
        await expect(page.getByTestId('premium')).toHaveText(/^\$[\d,]+\.\d{2}$/);
        await cap.outcome('insurancePremium', page.getByTestId('premium'));
      }
      await cap.outcome('grandTotal', page.getByTestId('grand-total'));
      await page.getByLabel('I accept the FreightPoint standard trading conditions').check();
    });

    const prepaid = !!row.cardNumber;
    await cap.step(prepaid ? 'pay and book' : 'confirm booking', async () => {
      if (prepaid) {
        const card = page.frameLocator('#card-frame');
        await cap.fill('cardNumber', card.getByLabel('Card number'), row.cardNumber);
        await cap.fill('cardExpiry', card.getByLabel('Expiry (MM/YY)'), row.cardExpiry);
        await cap.fill('cardCvc', card.getByLabel('CVC'), row.cardCvc);
        await page.getByRole('button', { name: 'Pay and book' }).click();
      } else {
        await page.getByRole('button', { name: 'Confirm booking' }).click();
      }
    });

    if (row.expectBooking === 'DECLINED') {
      await cap.outcome('bookingError', page.getByTestId('booking-error'), 'Payment failed: Your card was declined.');
      return;
    }
    if (row.expectBooking === 'CARD_INVALID') {
      await cap.outcome('paymentError', page.locator('#payment-error'), 'Your card number is incorrect.');
      return;
    }
    await cap.step('booking confirmation', async () => {
      await expect(page).toHaveURL(/\/portal\/bookings\/FBK-/);
      await cap.outcome('bookingRef', page.getByTestId('booking-ref'), /^FBK-\d{6}-[0-9A-Z]{5}$/);
      await cap.outcome('bookingStatus', page.getByTestId('booking-status'), STATUS_LABEL[row.expectBooking]);
      await cap.outcome('bookingTotal', page.getByTestId('booking-total'));
      await cap.outcome('bookingPo', page.getByTestId('booking-po'), row.poNumber.toUpperCase());
      if (row.expectBooking === 'CONFIRMED') {
        await cap.outcome('carrierRef', page.getByTestId('carrier-ref'), /^[A-Z]{3}\d{8}$/);
      }
    });
  });
}
