import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';
import { ApiResponse, Role, User } from '../models/models';

const STORAGE_KEY = 'bmo.user';

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(this.readStored());

  constructor(private http: HttpClient) {}

  bootstrap(): Observable<ApiResponse<User>> {
    const current = this.user();
    if (current) {
      return this.login({ role: current.role });
    }
    return this.login({ role: 'CUSTOMER' });
  }

  login(body: { role?: Role; email?: string }): Observable<ApiResponse<User>> {
    return this.http.post<ApiResponse<User>>('/api/auth/demo-login', body).pipe(
      tap(response => this.setUser(response.data))
    );
  }

  setUser(user: User): void {
    this.user.set(user);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(user));
  }

  private readStored(): User | null {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as User;
    } catch {
      return null;
    }
  }
}
