import { test, expect } from '../../fixtures/test';
import { type Booking, type CreatedBooking } from '../../api/types';
import data from '../../test-data/bookings.json';

const newBooking: Booking = data.newBooking;
const updatedBooking: Booking = data.updatedBooking;

test.describe('API: bookings (CRUD)', () => {
  // Each test creates its own booking, so tests are independent:
  // they can run in parallel, in any order, and one failure does not break others.
  let bookingId: number;

  test.beforeEach(async ({ bookingApi }) => {
    const response = await bookingApi.createBooking(newBooking);
    expect(response.ok()).toBeTruthy();
    const body: CreatedBooking = await response.json();
    bookingId = body.bookingid;
  });

  test('create booking returns the id and the saved data', { tag: '@smoke' }, async ({ bookingApi }) => {
    const response = await bookingApi.createBooking(newBooking);

    expect(response.status()).toBe(200);
    const body: CreatedBooking = await response.json();
    expect(body.bookingid).toEqual(expect.any(Number));
    expect(body.booking).toEqual(newBooking);
  });

  test('get booking by id returns the booking', async ({ bookingApi }) => {
    const response = await bookingApi.getBooking(bookingId);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(newBooking);
  });

  test('booking list contains the new booking id', async ({ bookingApi }) => {
    const response = await bookingApi.getBookingIds();

    expect(response.status()).toBe(200);
    const ids: { bookingid: number }[] = await response.json();
    expect(ids).toContainEqual({ bookingid: bookingId });
  });

  test('update booking (PUT) replaces all fields', async ({ bookingApi }) => {
    const token = await bookingApi.getAdminToken();

    const response = await bookingApi.updateBooking(bookingId, updatedBooking, token);

    expect(response.status()).toBe(200);
    expect(await response.json()).toEqual(updatedBooking);
  });

  test('partial update (PATCH) changes only the sent fields', async ({ bookingApi }) => {
    const token = await bookingApi.getAdminToken();

    const response = await bookingApi.partialUpdateBooking(
      bookingId,
      { firstname: 'Janet', totalprice: 999 },
      token,
    );

    expect(response.status()).toBe(200);
    // Everything else must stay exactly as it was.
    expect(await response.json()).toEqual({ ...newBooking, firstname: 'Janet', totalprice: 999 });
  });

  test('delete booking removes it', async ({ bookingApi }) => {
    const token = await bookingApi.getAdminToken();

    const deleteResponse = await bookingApi.deleteBooking(bookingId, token);
    // Known API quirk: DELETE returns 201 Created instead of 200/204.
    expect(deleteResponse.status()).toBe(201);

    const getResponse = await bookingApi.getBooking(bookingId);
    expect(getResponse.status()).toBe(404);
  });

  test('update without a token is forbidden', async ({ bookingApi }) => {
    const response = await bookingApi.updateBooking(bookingId, updatedBooking);

    expect(response.status()).toBe(403);
  });

  test('delete without a token is forbidden', async ({ bookingApi }) => {
    const response = await bookingApi.deleteBooking(bookingId);

    expect(response.status()).toBe(403);
    // And the booking must still exist.
    expect((await bookingApi.getBooking(bookingId)).status()).toBe(200);
  });

  test('get a booking that does not exist returns 404', async ({ bookingApi }) => {
    const response = await bookingApi.getBooking(999_999_999);

    expect(response.status()).toBe(404);
  });
});
