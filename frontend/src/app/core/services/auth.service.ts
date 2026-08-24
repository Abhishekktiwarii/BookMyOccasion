import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { catchError, Observable, of, tap } from 'rxjs';
import { ApiResponse, AuthResponse, Role, ROLE_HOME, User, VenueTypeName } from '../models/models';

const TOKEN_KEY = 'manch.token';
const USER_KEY = 'manch.user';
const REMEMBER_KEY = 'manch.remember';

export interface LoginPayload {
  identifier: string;
  password: string;
  role: Role;
  rememberMe?: boolean;
}

export interface SignupPayload {
  role: Role;
  fullName?: string;
  ownerName?: string;
  venueName?: string;
  phone: string;
  email: string;
  password: string;
  confirmPassword: string;
  city?: string;
  venueType?: VenueTypeName;
  rememberMe?: boolean;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  readonly user = signal<User | null>(null);
  readonly token = signal<string | null>(null);

  constructor(private http: HttpClient) {
    this.hydrate();
  }

  isAuthenticated(): boolean {
    return !!this.user() && this.isTokenValid();
  }

  homePath(role = this.user()?.role): string {
    return role ? ROLE_HOME[role] : '/';
  }

  restoreSession(): Observable<ApiResponse<User> | null> {
    if (!this.token() || !this.isTokenValid()) {
      this.clearSession();
      return of(null);
    }
    return this.http.get<ApiResponse<User>>('/api/auth/me').pipe(
      tap(response => this.user.set(response.data)),
      catchError(() => {
        this.clearSession();
        return of(null);
      })
    );
  }

  login(body: LoginPayload): Observable<ApiResponse<AuthResponse>> {
    return this.http.post<ApiResponse<AuthResponse>>('/api/auth/login', {
      identifier: body.identifier,
      password: body.password,
      role: body.role
    }).pipe(
      tap(response => this.persist(response.data, !!body.rememberMe))
    );
  }

  signup(body: SignupPayload): Observable<ApiResponse<AuthResponse>> {
    const { rememberMe, ...payload } = body;
    return this.http.post<ApiResponse<AuthResponse>>('/api/auth/signup', payload).pipe(
      tap(response => this.persist(response.data, !!rememberMe))
    );
  }

  forgotPassword(identifier: string, role: Role): Observable<ApiResponse<void>> {
    return this.http.post<ApiResponse<void>>('/api/auth/forgot-password', { identifier, role });
  }

  updateProfile(body: { name: string; email: string; phone: string }): Observable<ApiResponse<User>> {
    return this.http.put<ApiResponse<User>>('/api/auth/me', body).pipe(
      tap(response => this.persistUser(response.data))
    );
  }

  logout(): void {
    this.clearSession();
  }

  clearSession(): void {
    this.user.set(null);
    this.token.set(null);
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    localStorage.removeItem(REMEMBER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }

  isTokenValid(token = this.token()): boolean {
    if (!token) {
      return false;
    }
    try {
      const payload = JSON.parse(atob(token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/')));
      return typeof payload.exp === 'number' && payload.exp * 1000 > Date.now() + 3000;
    } catch {
      return false;
    }
  }

  private persistUser(user: User): void {
    this.user.set(user);
    const raw = JSON.stringify(user);
    if (localStorage.getItem(TOKEN_KEY)) {
      localStorage.setItem(USER_KEY, raw);
    }
    if (sessionStorage.getItem(TOKEN_KEY)) {
      sessionStorage.setItem(USER_KEY, raw);
    }
  }

  private persist(data: AuthResponse, rememberMe: boolean): void {
    this.token.set(data.token);
    this.user.set(data.user);
    this.clearStores();
    const store = rememberMe ? localStorage : sessionStorage;
    store.setItem(TOKEN_KEY, data.token);
    store.setItem(USER_KEY, JSON.stringify(data.user));
    localStorage.setItem(REMEMBER_KEY, rememberMe ? '1' : '0');
  }

  private hydrate(): void {
    const token = localStorage.getItem(TOKEN_KEY) || sessionStorage.getItem(TOKEN_KEY);
    const rawUser = localStorage.getItem(USER_KEY) || sessionStorage.getItem(USER_KEY);
    if (!token || !this.isTokenValid(token)) {
      this.clearSession();
      return;
    }
    this.token.set(token);
    if (rawUser) {
      try {
        this.user.set(JSON.parse(rawUser) as User);
      } catch {
        this.user.set(null);
      }
    }
  }

  private clearStores(): void {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    sessionStorage.removeItem(TOKEN_KEY);
    sessionStorage.removeItem(USER_KEY);
  }
}
