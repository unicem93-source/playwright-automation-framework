/**
 * TypeScript shapes of the Restful Booker API data.
 * Docs: https://restful-booker.herokuapp.com/apidoc/index.html
 */
export interface BookingDates {
  checkin: string; // YYYY-MM-DD
  checkout: string; // YYYY-MM-DD
}

export interface Booking {
  firstname: string;
  lastname: string;
  totalprice: number;
  depositpaid: boolean;
  bookingdates: BookingDates;
  additionalneeds?: string;
}

/** Response of POST /booking */
export interface CreatedBooking {
  bookingid: number;
  booking: Booking;
}
