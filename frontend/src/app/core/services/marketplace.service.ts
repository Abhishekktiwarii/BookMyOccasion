import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import {
  AdminDashboard,
  ApiResponse,
  Booking,
  Lead,
  PartnerDashboard,
  Quote,
  QuoteRequestResult,
  User,
  VenueDetail,
  VenueSummary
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

  adminCustomers(): Observable<ApiResponse<User[]>> {
    return this.http.get<ApiResponse<User[]>>('/api/admin/customers');
  }

  adminLeads(): Observable<ApiResponse<Lead[]>> {
    return this.http.get<ApiResponse<Lead[]>>('/api/admin/leads');
  }

  adminQuotes(): Observable<ApiResponse<Quote[]>> {
    return this.http.get<ApiResponse<Quote[]>>('/api/admin/quotes');
  }

  adminBookings(): Observable<ApiResponse<Booking[]>> {
    return this.http.get<ApiResponse<Booking[]>>('/api/admin/bookings');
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
}
