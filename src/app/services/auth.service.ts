import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, finalize, shareReplay, tap, timeout } from 'rxjs';
import { apiUrl } from './api-endpoint';

export interface LoginPayload {
  email: string;
  password: string;
  recordar: boolean;
}

export interface RegisterPayload {
  nombre: string;
  email: string;
  password: string;
  recordar?: boolean;
}

export interface GoogleAuthPayload {
  idToken: string;
  recordar?: boolean;
}

export interface AuthResponse {
  token: string;
  email: string;
  rol: string;
  nombre?: string;
  provider?: 'LOCAL' | 'GOOGLE';
}

export interface SessionResponse {
  email: string;
  rol: string;
  nombre?: string;
  provider?: 'LOCAL' | 'GOOGLE';
  token?: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly http = inject(HttpClient);
  private readonly apiUrl = apiUrl('/api/auth');
  private readonly tokenKey = 'linguaflow_token';
  private readonly userKey = 'linguaflow_user';
  private sessionValidation?: { token: string; request: Observable<SessionResponse> };

  login(payload: LoginPayload): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, payload).pipe(
      tap((res) => this.saveSession(res, payload.recordar))
    );
  }

  register(payload: RegisterPayload): Observable<AuthResponse> {
    const body = {
      nombre: payload.nombre.trim(),
      email: payload.email.trim().toLowerCase(),
      password: payload.password,
      recordar: payload.recordar ?? true,
    };

    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, body).pipe(
      tap((res) => this.saveSession(res, payload.recordar ?? true))
    );
  }

  loginWithGoogle(payload: GoogleAuthPayload): Observable<AuthResponse> {
    return this.http
      .post<AuthResponse>(`${this.apiUrl}/google`, {
        idToken: payload.idToken,
        recordar: payload.recordar ?? true,
      })
      .pipe(tap((res) => this.saveSession(res, payload.recordar ?? true)));
  }

  validateSession(): Observable<SessionResponse> {
    const token = this.getToken();
    if (!token) throw new Error('No hay una sesión guardada.');
    if (this.sessionValidation?.token === token) return this.sessionValidation.request;

    let request!: Observable<SessionResponse>;
    request = this.http.get<SessionResponse>(`${this.apiUrl}/session`, {
      headers: { Authorization: `Bearer ${token}` },
    }).pipe(
      timeout({ first: 5000 }),
      tap((session) => {
        // Store the sliding JWT before any subscriber retries a protected request.
        if (session.token && this.getToken() === token) this.replaceToken(session.token);
      }),
      finalize(() => {
        if (this.sessionValidation?.request === request) this.sessionValidation = undefined;
      }),
      shareReplay({ bufferSize: 1, refCount: false }),
    );
    this.sessionValidation = { token, request };
    return request;
  }

  getToken(): string | null {
    return localStorage.getItem(this.tokenKey) ?? sessionStorage.getItem(this.tokenKey);
  }

  getUser(): AuthResponse | null {
    const raw = localStorage.getItem(this.userKey) ?? sessionStorage.getItem(this.userKey);
    if (!raw) {
      return null;
    }
    try {
      return JSON.parse(raw) as AuthResponse;
    } catch {
      return null;
    }
  }

  isAuthenticated(): boolean {
    return Boolean(this.getToken());
  }

  replaceToken(token: string): void {
    if (localStorage.getItem(this.tokenKey)) localStorage.setItem(this.tokenKey, token);
    else if (sessionStorage.getItem(this.tokenKey)) sessionStorage.setItem(this.tokenKey, token);
  }

  logout(): void {
    localStorage.removeItem(this.tokenKey);
    sessionStorage.removeItem(this.tokenKey);
    localStorage.removeItem(this.userKey);
    sessionStorage.removeItem(this.userKey);
  }

  private saveSession(res: AuthResponse, recordar: boolean): void {
    this.logout();
    const storage = recordar ? localStorage : sessionStorage;
    storage.setItem(this.tokenKey, res.token);
    storage.setItem(this.userKey, JSON.stringify(res));
  }
}
