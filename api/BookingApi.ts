import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type Booking } from './types';

/**
 * A small API client for Restful Booker - the API version of a page object.
 *
 * It wraps Playwright's `request` fixture (APIRequestContext), which sends
 * HTTP calls without opening a browser. The base URL and JSON headers come
 * from the "api" project in playwright.config.ts, so paths here are short.
 *
 * Methods return the raw APIResponse, so each test decides what to assert
 * (status code, body, headers) - including negative cases like 403.
 */
export class BookingApi {
  constructor(private readonly request: APIRequestContext) {}

  async ping(): Promise<APIResponse> {
    return this.request.get('/ping');
  }

  /** POST /auth - returns { token } on success. */
  async createToken(username: string, password: string): Promise<APIResponse> {
    return this.request.post('/auth', { data: { username, password } });
  }

  /** Helper: log in as admin and return only the token string. */
  async getAdminToken(): Promise<string> {
    const response = await this.createToken('admin', 'password123');
    const body = await response.json();
    return body.token;
  }

  async getBookingIds(): Promise<APIResponse> {
    return this.request.get('/booking');
  }

  async getBooking(id: number): Promise<APIResponse> {
    return this.request.get(`/booking/${id}`);
  }

  async createBooking(booking: Booking): Promise<APIResponse> {
    return this.request.post('/booking', { data: booking });
  }

  /** PUT replaces the whole booking. Needs a token (sent as a cookie). */
  async updateBooking(id: number, booking: Booking, token?: string): Promise<APIResponse> {
    return this.request.put(`/booking/${id}`, {
      data: booking,
      headers: this.authHeader(token),
    });
  }

  /** PATCH changes only the fields you send. Needs a token. */
  async partialUpdateBooking(
    id: number,
    changes: Partial<Booking>,
    token?: string,
  ): Promise<APIResponse> {
    return this.request.patch(`/booking/${id}`, {
      data: changes,
      headers: this.authHeader(token),
    });
  }

  async deleteBooking(id: number, token?: string): Promise<APIResponse> {
    return this.request.delete(`/booking/${id}`, {
      headers: this.authHeader(token),
    });
  }

  /** Restful Booker expects the token as a cookie: "Cookie: token=abc123". */
  private authHeader(token?: string): Record<string, string> {
    return token ? { Cookie: `token=${token}` } : {};
  }
}
