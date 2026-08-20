import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, VenueDetail, VenueSummary } from '../models/models';

@Injectable({ providedIn: 'root' })
export class VenueService {
  constructor(private http: HttpClient) {}

  list(city?: string): Observable<ApiResponse<VenueSummary[]>> {
    const url = city ? `/api/venues?city=${encodeURIComponent(city)}` : '/api/venues';
    return this.http.get<ApiResponse<VenueSummary[]>>(url);
  }

  featured(): Observable<ApiResponse<VenueSummary[]>> {
    return this.http.get<ApiResponse<VenueSummary[]>>('/api/venues/featured');
  }

  get(id: number, requirementId?: number | null): Observable<ApiResponse<VenueDetail>> {
    const query = requirementId ? `?requirementId=${requirementId}` : '';
    return this.http.get<ApiResponse<VenueDetail>>(`/api/venues/${id}${query}`);
  }

  compare(ids: number[]): Observable<ApiResponse<VenueSummary[]>> {
    return this.http.get<ApiResponse<VenueSummary[]>>(`/api/venues/compare?ids=${ids.join(',')}`);
  }

  cities(): Observable<ApiResponse<string[]>> {
    return this.http.get<ApiResponse<string[]>>('/api/venues/cities');
  }

  partnerVenues(): Observable<ApiResponse<VenueSummary[]>> {
    return this.http.get<ApiResponse<VenueSummary[]>>('/api/partner/venues');
  }
}
