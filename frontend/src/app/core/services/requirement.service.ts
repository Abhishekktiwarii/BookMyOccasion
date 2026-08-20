import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { ApiResponse, CreateRequirement, EventRequirement, RecommendationPage } from '../models/models';

@Injectable({ providedIn: 'root' })
export class RequirementService {
  constructor(private http: HttpClient) {}

  create(body: CreateRequirement): Observable<ApiResponse<EventRequirement>> {
    return this.http.post<ApiResponse<EventRequirement>>('/api/event-requirements', body);
  }

  get(id: number): Observable<ApiResponse<EventRequirement>> {
    return this.http.get<ApiResponse<EventRequirement>>(`/api/event-requirements/${id}`);
  }

  mine(): Observable<ApiResponse<EventRequirement[]>> {
    return this.http.get<ApiResponse<EventRequirement[]>>('/api/event-requirements');
  }

  recommendations(requirementId: number, page = 0, size = 6): Observable<ApiResponse<RecommendationPage>> {
    return this.http.get<ApiResponse<RecommendationPage>>(
      `/api/event-requirements/${requirementId}/recommendations?page=${page}&size=${size}`
    );
  }

  parse(text: string): Observable<ApiResponse<CreateRequirement>> {
    return this.http.post<ApiResponse<CreateRequirement>>('/api/event-requirements/parse', { text });
  }

  aiStatus(): Observable<ApiResponse<{ available: boolean }>> {
    return this.http.get<ApiResponse<{ available: boolean }>>('/api/event-requirements/ai-status');
  }

  remember(id: number): void {
    sessionStorage.setItem('bmo.requirementId', String(id));
  }

  rememberedId(): number | null {
    const value = sessionStorage.getItem('bmo.requirementId');
    return value ? Number(value) : null;
  }
}
