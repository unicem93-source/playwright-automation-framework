import { test, expect } from '../../fixtures/test';
import data from '../../test-data/bookings.json';

test.describe('API: health and auth', () => {
  test('health check responds', { tag: '@smoke' }, async ({ bookingApi }) => {
    const response = await bookingApi.ping();

    // Restful Booker answers /ping with 201 Created (not 200).
    expect(response.status()).toBe(201);
  });

  test('valid credentials return a token', { tag: '@smoke' }, async ({ bookingApi }) => {
    const response = await bookingApi.createToken(data.admin.username, data.admin.password);

    expect(response.status()).toBe(200);
    const body = await response.json();
    expect(body.token).toEqual(expect.any(String));
    expect(body.token.length).toBeGreaterThan(0);
  });

  test('invalid credentials do not return a token', async ({ bookingApi }) => {
    const response = await bookingApi.createToken(data.admin.username, 'wrong-password');
    const body = await response.json();

    // Known API quirk: this returns 200 with a "reason", not 401 Unauthorized.
    // We assert the real behaviour and document it, as a tester would report it.
    expect(response.status()).toBe(200);
    expect(body).toEqual({ reason: 'Bad credentials' });
    expect(body.token).toBeUndefined();
  });
});
