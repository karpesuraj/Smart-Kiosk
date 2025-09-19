import { test, expect, request } from '@playwright/test';

const baseURL = 'http://localhost:3000';

test.describe('Smart Kiosk API Tests', () => {
  let apiContext: any;
  let sessionId: string;

  test.beforeAll(async ({ playwright }) => {
    apiContext = await request.newContext({ baseURL });
  });

  test.afterAll(async () => {
    await apiContext.dispose();
  });

  // ✅ Positive: Hardware status
  test('GET /kiosk/status should return healthy hardware state', async () => {
    const response = await apiContext.get('/kiosk/status');
    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.hardware.barcodeReader).toBe('ok');
    expect(body.hardware.printer).toBe('ok');
  });

  // ✅ Positive: Scan first product
  test('POST /kiosk/scan-product should return product details and create session', async () => {
    const response = await apiContext.post('/kiosk/scan-product', {
      data: { barcode: '123-APPLE' },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();

    expect(body.sessionId).toBeTruthy();
    expect(body.product.id).toBe('123-APPLE');
    expect(body.product.name).toBe('Apple');

    sessionId = body.sessionId; // Save session
  });

  // ✅ Positive: Scan another product in the same session
  test('POST /kiosk/scan-product with another item should keep same sessionId', async () => {
    const response = await apiContext.post('/kiosk/scan-product', {
      data: { barcode: '456-BANANA' },
    });

    expect(response.status()).toBe(201);
    const body = await response.json();

    expect(body.sessionId).toBe(sessionId);
    expect(body.product.id).toBe('456-BANANA');
  });

  // ✅ Positive: Checkout after multiple scans
  test('POST /kiosk/checkout should complete checkout with items', async () => {
    const response = await apiContext.post('/kiosk/checkout', {
      data: { sessionId },
    });

    expect(response.status()).toBe(200);
    const body = await response.json();

    expect(body.message).toBe('Checkout successful');
    expect(body.totalItems).toBeGreaterThanOrEqual(2);
  });

  // ❌ Negative: Empty barcode
  test('POST /kiosk/scan-product with empty barcode should return 400', async () => {
    const response = await apiContext.post('/kiosk/scan-product', {
      data: { barcode: '' },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Invalid barcode');
  });

  // ❌ Negative: Missing barcode field
  test('POST /kiosk/scan-product without barcode should return 400', async () => {
    const response = await apiContext.post('/kiosk/scan-product', {
      data: {},
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Invalid barcode');
  });

  // ❌ Negative: Unknown barcode
  test('POST /kiosk/scan-product with unknown barcode should return 404', async () => {
    const response = await apiContext.post('/kiosk/scan-product', {
      data: { barcode: '999-UNKNOWN' },
    });

    expect(response.status()).toBe(404);
    const body = await response.json();
    expect(body.error).toBe('Product not found');
  });

  // ❌ Negative: Checkout with no sessionId
  test('POST /kiosk/checkout without sessionId should return 400', async () => {
    const response = await apiContext.post('/kiosk/checkout', {
      data: {},
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('Session ID required');
  });

  // ❌ Negative: Checkout with invalid sessionId
  test('POST /kiosk/checkout with fake sessionId should return 400', async () => {
    const response = await apiContext.post('/kiosk/checkout', {
      data: { sessionId: 'fake-session-123' },
    });

    expect(response.status()).toBe(400);
    const body = await response.json();
    expect(body.error).toBe('No items in cart');
  });
});
