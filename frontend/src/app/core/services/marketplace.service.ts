import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AdminCustomer,
  AdminCustomerDetail,
  AdminDashboard,
  AdminWalletOverview,
  ApiResponse,
  Booking,
  Lead,
  PartnerDashboard,
  Quote,
  QuoteRequestResult,
  Availability,
  BookingSummary,
  CheckoutResult,
  Invoice,
  Wallet,
  CustomerPhoto,
  Review,
  ReviewableBooking,
  VenueRating,
  VenueDetail,
  VenueSummary,
  WalletTransaction
} from '../models/models';

@Injectable({ providedIn: 'root' })
export class MarketplaceService {
  constructor(private http: HttpClient) {}

  requestLead(body: {
    customerId: number;
    eventRequirementId: number;
    preferredVenueId: number;
  }): Observable<ApiResponse<QuoteRequestResult>> {
    return this.http.post<ApiResponse<QuoteRequestResult>>('/api/leads/request', body);
  }

  requestQuotes(requirementId: number, venueIds?: number[]): Observable<ApiResponse<QuoteRequestResult>> {
    return this.http.post<ApiResponse<QuoteRequestResult>>('/api/leads/request-quotes', { requirementId, venueIds });
  }

  partnerLeads(): Observable<ApiResponse<Lead[]>> {
    return this.http.get<ApiResponse<Lead[]>>('/api/leads');
  }

  customerLeads(customerId?: number): Observable<ApiResponse<Lead[]>> {
    if (customerId) {
      return this.http.get<ApiResponse<Lead[]>>(`/api/leads/customer/${customerId}`);
    }
    return this.http.get<ApiResponse<Lead[]>>('/api/leads/mine');
  }

  venueLeads(venueId: number): Observable<ApiResponse<Lead[]>> {
    return this.http.get<ApiResponse<Lead[]>>(`/api/leads/venue/${venueId}`);
  }

  lead(id: number): Observable<ApiResponse<Lead>> {
    return this.http.get<ApiResponse<Lead>>(`/api/leads/${id}`);
  }

  markLeadViewed(id: number): Observable<ApiResponse<Lead>> {
    return this.http.patch<ApiResponse<Lead>>(`/api/leads/${id}/view`, {});
  }

  rejectLead(id: number): Observable<ApiResponse<Lead>> {
    return this.http.patch<ApiResponse<Lead>>(`/api/leads/${id}/reject`, {});
  }

  sendQuote(body: {
    leadId: number;
    totalAmount: number;
    cateringIncluded: boolean;
    decorationIncluded: boolean;
    parkingIncluded: boolean;
    notes?: string;
    validUntil?: string;
  }): Observable<ApiResponse<Quote>> {
    return this.http.post<ApiResponse<Quote>>('/api/quotes', body);
  }

  myQuotes(): Observable<ApiResponse<Quote[]>> {
    return this.http.get<ApiResponse<Quote[]>>('/api/quotes');
  }

  quotesForCustomer(customerId: number): Observable<ApiResponse<Quote[]>> {
    return this.http.get<ApiResponse<Quote[]>>(`/api/quotes/customer/${customerId}`);
  }

  quotesForRequirement(requirementId: number): Observable<ApiResponse<Quote[]>> {
    return this.http.get<ApiResponse<Quote[]>>(`/api/quotes/requirement/${requirementId}`);
  }

  quote(id: number): Observable<ApiResponse<Quote>> {
    return this.http.get<ApiResponse<Quote>>(`/api/quotes/${id}`);
  }

  selectQuote(quoteId: number): Observable<ApiResponse<Quote>> {
    return this.http.post<ApiResponse<Quote>>(`/api/quotes/${quoteId}/select`, {});
  }

  bookingSummary(quoteId: number): Observable<ApiResponse<BookingSummary>> {
    return this.http.get<ApiResponse<BookingSummary>>(`/api/quotes/${quoteId}/booking-summary`);
  }

  availability(venueId: number, eventDate: string): Observable<ApiResponse<Availability>> {
    return this.http.get<ApiResponse<Availability>>(
      `/api/bookings/availability?venueId=${venueId}&eventDate=${eventDate}`
    );
  }

  processPayment(quoteId: number, paymentType: 'BOOKING_AMOUNT' | 'FULL_PAYMENT'): Observable<ApiResponse<CheckoutResult>> {
    return this.http.post<ApiResponse<CheckoutResult>>('/api/payments/process', { quoteId, paymentType });
  }

  completeBooking(id: number): Observable<ApiResponse<Booking>> {
    return this.http.post<ApiResponse<Booking>>(`/api/bookings/${id}/complete`, {});
  }

  invoice(id: number): Observable<ApiResponse<Invoice>> {
    return this.http.get<ApiResponse<Invoice>>(`/api/invoices/${id}`);
  }

  invoiceForBooking(bookingId: number): Observable<ApiResponse<Invoice>> {
    return this.http.get<ApiResponse<Invoice>>(`/api/invoices/booking/${bookingId}`);
  }

  wallet(): Observable<ApiResponse<Wallet>> {
    return this.http.get<ApiResponse<Wallet>>('/api/wallet');
  }

  withdrawWallet(amount?: number, venueId?: number): Observable<ApiResponse<Wallet>> {
    return this.http.post<ApiResponse<Wallet>>('/api/wallet/withdraw', { amount, venueId });
  }

  acceptQuote(quoteId: number): Observable<ApiResponse<Booking>> {
    return this.http.post<ApiResponse<Booking>>('/api/bookings', { quoteId });
  }

  booking(id: number): Observable<ApiResponse<Booking>> {
    return this.http.get<ApiResponse<Booking>>(`/api/bookings/${id}`);
  }

  customerBookings(customerId: number): Observable<ApiResponse<Booking[]>> {
    return this.http.get<ApiResponse<Booking[]>>(`/api/bookings/customer/${customerId}`);
  }

  partnerBookings(): Observable<ApiResponse<Booking[]>> {
    return this.http.get<ApiResponse<Booking[]>>('/api/bookings/partner');
  }

  partnerDashboard(): Observable<ApiResponse<PartnerDashboard>> {
    return this.http.get<ApiResponse<PartnerDashboard>>('/api/partner/dashboard');
  }

  adminDashboard(): Observable<ApiResponse<AdminDashboard>> {
    return this.http.get<ApiResponse<AdminDashboard>>('/api/admin/dashboard');
  }

  adminVenues(): Observable<ApiResponse<VenueSummary[]>> {
    return this.http.get<ApiResponse<VenueSummary[]>>('/api/admin/venues');
  }

  adminVenue(id: number): Observable<ApiResponse<VenueDetail>> {
    return this.http.get<ApiResponse<VenueDetail>>(`/api/admin/venues/${id}`);
  }

  adminCustomers(): Observable<ApiResponse<AdminCustomer[]>> {
    return this.http.get<ApiResponse<AdminCustomer[]>>('/api/admin/customers');
  }

  adminCustomer(id: number): Observable<ApiResponse<AdminCustomerDetail>> {
    return this.http.get<ApiResponse<AdminCustomerDetail>>(`/api/admin/customers/${id}`);
  }

  adminLeads(): Observable<ApiResponse<Lead[]>> {
    return this.http.get<ApiResponse<Lead[]>>('/api/admin/leads');
  }

  adminLead(id: number): Observable<ApiResponse<Lead>> {
    return this.http.get<ApiResponse<Lead>>(`/api/admin/leads/${id}`);
  }

  adminQuotes(): Observable<ApiResponse<Quote[]>> {
    return this.http.get<ApiResponse<Quote[]>>('/api/admin/quotes');
  }

  adminQuote(id: number): Observable<ApiResponse<Quote>> {
    return this.http.get<ApiResponse<Quote>>(`/api/admin/quotes/${id}`);
  }

  adminBookings(): Observable<ApiResponse<Booking[]>> {
    return this.http.get<ApiResponse<Booking[]>>('/api/admin/bookings');
  }

  adminBooking(id: number): Observable<ApiResponse<Booking>> {
    return this.http.get<ApiResponse<Booking>>(`/api/admin/bookings/${id}`);
  }

  adminWallets(): Observable<ApiResponse<AdminWalletOverview>> {
    return this.http.get<ApiResponse<AdminWalletOverview>>('/api/admin/wallets');
  }

  adminTransactions(): Observable<ApiResponse<WalletTransaction[]>> {
    return this.http.get<ApiResponse<WalletTransaction[]>>('/api/admin/transactions');
  }

  adminTransaction(id: number): Observable<ApiResponse<WalletTransaction>> {
    return this.http.get<ApiResponse<WalletTransaction>>(`/api/admin/transactions/${id}`);
  }

  adminReviews(): Observable<ApiResponse<Review[]>> {
    return this.http.get<ApiResponse<Review[]>>('/api/admin/reviews');
  }

  adminReview(id: number): Observable<ApiResponse<Review>> {
    return this.http.get<ApiResponse<Review>>(`/api/admin/reviews/${id}`);
  }

  hideReview(id: number, hidden: boolean): Observable<ApiResponse<Review>> {
    return this.http.patch<ApiResponse<Review>>(`/api/admin/reviews/${id}`, { hidden });
  }

  createVenue(body: unknown): Observable<ApiResponse<VenueDetail>> {
    return this.http.post<ApiResponse<VenueDetail>>('/api/admin/venues', body);
  }

  updateVenue(id: number, body: unknown): Observable<ApiResponse<VenueDetail>> {
    return this.http.put<ApiResponse<VenueDetail>>(`/api/admin/venues/${id}`, body);
  }

  deleteVenue(id: number): Observable<ApiResponse<void>> {
    return this.http.delete<ApiResponse<void>>(`/api/admin/venues/${id}`);
  }

  setVenueVerified(id: number, verified: boolean): Observable<ApiResponse<VenueDetail>> {
    return this.http.patch<ApiResponse<VenueDetail>>(`/api/admin/venues/${id}/verification`, { verified });
  }

  updatePartnerVenue(id: number, body: unknown): Observable<ApiResponse<VenueDetail>> {
    return this.http.put<ApiResponse<VenueDetail>>(`/api/partner/venues/${id}`, body);
  }

  uploadPartnerImage(venueId: number, file: File): Observable<ApiResponse<VenueDetail>> {
    const data = new FormData();
    data.append('file', file);
    return this.http.post<ApiResponse<VenueDetail>>(`/api/partner/venues/${venueId}/images`, data);
  }

  venueReviews(venueId: number): Observable<ApiResponse<Review[]>> {
    return this.http.get<ApiResponse<Review[]>>(`/api/venues/${venueId}/reviews`);
  }

  venueRating(venueId: number): Observable<ApiResponse<VenueRating>> {
    return this.http.get<ApiResponse<VenueRating>>(`/api/venues/${venueId}/rating`);
  }

  venuePhotos(venueId: number): Observable<ApiResponse<CustomerPhoto[]>> {
    return this.http.get<ApiResponse<CustomerPhoto[]>>(`/api/venues/${venueId}/photos`);
  }

  createReview(body: { bookingId: number; rating: number; comment?: string }): Observable<ApiResponse<Review>> {
    return this.http.post<ApiResponse<Review>>('/api/reviews', body);
  }

  eligibleReviews(venueId?: number): Observable<ApiResponse<ReviewableBooking[]>> {
    const query = venueId ? `?venueId=${venueId}` : '';
    return this.http.get<ApiResponse<ReviewableBooking[]>>(`/api/reviews/eligible${query}`);
  }

  uploadCustomerPhoto(bookingId: number, file: File, caption?: string): Observable<ApiResponse<CustomerPhoto>> {
    const data = new FormData();
    data.append('bookingId', String(bookingId));
    data.append('file', file);
    if (caption) {
      data.append('caption', caption);
    }
    return this.http.post<ApiResponse<CustomerPhoto>>('/api/customer-photos', data);
  }
}
