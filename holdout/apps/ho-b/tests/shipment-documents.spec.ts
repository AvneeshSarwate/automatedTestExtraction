import { test, expect } from './t2a-capture';
import { grid, login } from './helpers';

function fileFor(row: Record<string, string>) {
  if (row.docFileName.endsWith('.pdf')) {
    const text = `%PDF-1.4\n%âãÏÓ\n1 0 obj <</Type /Catalog /Pages 2 0 R>> endobj\n2 0 obj <</Type /Pages /Kids [] /Count 0>> endobj\n% ${row.docType} for ${row.shipmentRef} (${row.poNumber})\ntrailer <</Root 1 0 R>>\n%%EOF\n`;
    return { name: row.docFileName, mimeType: 'application/pdf', buffer: Buffer.from(text, 'latin1') };
  }
  const png = Buffer.concat([Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]), Buffer.from(`scan ${row.shipmentRef}`)]);
  return { name: row.docFileName, mimeType: 'image/png', buffer: png };
}

const DOC_LABEL: Record<string, string> = { ACCEPTED: 'Accepted', REJECTED: 'Rejected' };

for (const row of grid) {
  test(`track shipment and upload document ${row.id}`, async ({ page, cap }) => {
    cap.row(row, { secret: ['password', 'cardNumber', 'cardCvc'] });
    await login(page, cap, row, '/portal/shipments');
    await expect(page.getByRole('heading', { name: 'Shipments' })).toBeVisible();

    await cap.step('find shipment', async () => {
      await cap.fill('shipmentRef', page.getByLabel('Search shipments'), row.shipmentRef);
      await page.getByRole('button', { name: 'Search' }).click();
      await page.getByRole('link', { name: row.shipmentRef, exact: true }).click();
      await expect(page.getByTestId('shipment-ref')).toHaveText(row.shipmentRef);
      await page.waitForLoadState('load');
    });

    await cap.step('review tracking', async () => {
      await expect(page.getByTestId('last-milestone')).not.toHaveText('Loading…');
      await cap.outcome('shipmentStatus', page.getByTestId('shipment-status'));
      await cap.outcome('lastMilestone', page.getByTestId('last-milestone'));
    });

    await cap.step('upload document', async () => {
      await cap.select('docType', page.getByLabel('Document type'), row.docType);
      const file = fileFor(row);
      cap.note('file', { name: 'docFileName', value: row.docFileName, mimeType: file.mimeType, size: file.buffer.length });
      await page.getByLabel('File (PDF, max 10 MB)').setInputFiles(file);
      await page.getByRole('button', { name: 'Upload' }).click();
    });

    if (row.expectDoc === 'CLIENT_REJECTED') {
      await cap.outcome('documentError', page.locator('#doc-error'), 'Only PDF files are accepted.');
      return;
    }
    await cap.outcome('documentStatus', page.getByTestId('doc-status'), DOC_LABEL[row.expectDoc]);
    await cap.outcome('documentMessage', page.getByTestId('doc-message'));
  });
}
