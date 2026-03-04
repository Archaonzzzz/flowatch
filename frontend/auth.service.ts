import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
}

export interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  // MODE SWITCH: 'mock' | 'real'
  private mode: 'mock' | 'real' = 'mock';
  private apiUrl = 'http://localhost:8080/api/v1/auth';

  currentUser = signal<User | null>(null);
  isLoggedIn = signal<boolean>(false);
  token = signal<string | null>(null);

  // Mock users database (for mock mode)
  private mockUsers: User[] = [];

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  // ============ MODE SWITCHER ============
  setMode(mode: 'mock' | 'real'): void {
    this.mode = mode;
    console.log(`Auth mode switched to: ${mode}`);
  }

  getMode(): string {
    return this.mode;
  }

  // ============ REGISTER ============
  register(name: string, email: string, password: string): Observable<AuthResponse> {
    if (this.mode === 'mock') {
      return this.registerMock(name, email, password);
    } else {
      return this.registerReal(name, email, password);
    }
  }

  private registerMock(name: string, email: string, password: string): Observable<AuthResponse> {
    // Check if email exists
    const exists = this.mockUsers.find(u => u.email === email);
    if (exists) {
      return throwError(() => new Error('Email already registered'));
    }

    // Create new user
    const newUser: User = {
      id: 'user-' + Date.now(),
      name: name,
      email: email,
      role: 'developer'
    };

    // Store in mock database
    this.mockUsers.push(newUser);
    localStorage.setItem('flowatch_mock_users', JSON.stringify(this.mockUsers));

    // Generate mock token
    const mockToken = 'mock-jwt-' + Date.now();

    // Auto login
    this.setSession(mockToken, newUser);

    return of({ token: mockToken, user: newUser }).pipe(
      tap(() => console.log('Mock register success:', newUser))
    );
  }

  private registerReal(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { name, email, password }).pipe(
      tap(response => this.setSession(response.token, response.user)),
      catchError(error => {
        const message = error.error?.message || 'Registration failed';
        return throwError(() => new Error(message));
      })
    );
  }

  // ============ LOGIN ============
  login(email: string, password: string): Observable<AuthResponse> {
    if (this.mode === 'mock') {
      return this.loginMock(email, password);
    } else {
      return this.loginReal(email, password);
    }
  }

  private loginMock(email: string, password: string): Observable<AuthResponse> {
    const stored = localStorage.getItem('flowatch_mock_users');
    if (stored) {
      this.mockUsers = JSON.parse(stored);
    }

    const user = this.mockUsers.find(u => u.email === email);

    if (!user) {
      return throwError(() => new Error('Invalid email or password'));
    }

    const mockToken = 'mock-jwt-' + Date.now();
    this.setSession(mockToken, user);

    return of({ token: mockToken, user }).pipe(
      tap(() => console.log('Mock login success:', user))
    );
  }

  private loginReal(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password }).pipe(
      tap(response => this.setSession(response.token, response.user)),
      catchError(error => {
        const message = error.error?.message || 'Login failed';
        return throwError(() => new Error(message));
      })
    );
  }

  // ============ LOGOUT ============
  logout(): void {
    this.clearSession();
  }

  // ============ HELPERS ============
  private setSession(token: string, user: User): void {
    this.token.set(token);
    this.currentUser.set(user);
    this.isLoggedIn.set(true);

    localStorage.setItem('flowatch_token', token);
    localStorage.setItem('flowatch_user', JSON.stringify(user));
    localStorage.setItem('flowatch_mode', this.mode);
  }

  private clearSession(): void {
    this.token.set(null);
    this.currentUser.set(null);
    this.isLoggedIn.set(false);

    localStorage.removeItem('flowatch_token');
    localStorage.removeItem('flowatch_user');
    localStorage.removeItem('flowatch_mode');
  }

  private loadFromStorage(): void {
    const token = localStorage.getItem('flowatch_token');
    const user = localStorage.getItem('flowatch_user');
    const mode = localStorage.getItem('flowatch_mode') as 'mock' | 'real';

    if (token && user) {
      this.token.set(token);
      this.currentUser.set(JSON.parse(user));
      this.isLoggedIn.set(true);
      if (mode) this.mode = mode;
    }
  }

  canTriggerPipeline(): boolean {
    const user = this.currentUser();
    return user?.role === 'admin' || user?.role === 'developer';
  }

  // ============ GET AUTH HEADER ============
  getAuthHeader(): { [header: string]: string } {
    const token = this.token();
    return token ? { 'Authorization': `Bearer ${token}` } : {};
  }
}
