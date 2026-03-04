import { Injectable, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError } from 'rxjs';
import { catchError, tap } from 'rxjs/operators';

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  avatar?: string;
  isDemo?: boolean;
}

export interface AuthResponse {
  token: string;
  user: User;
}

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private apiUrl = 'http://localhost:8080/api/v1/auth';

  currentUser = signal<User | null>(null);
  isLoggedIn = signal<boolean>(false);
  token = signal<string | null>(null);
  isDemoMode = signal<boolean>(false);

  // Demo accounts
  private readonly demoAccounts = [
    { email: 'john@flowatch.dev', password: 'password123', name: 'John Developer', role: 'developer', id: 'demo-1', avatar: '👨‍💻' },
    { email: 'jane@flowatch.dev', password: 'password123', name: 'Jane Admin', role: 'admin', id: 'demo-2', avatar: '👩‍💼' }
  ];

  constructor(private http: HttpClient) {
    this.loadFromStorage();
  }

  // ============ LOGIN ============
  login(email: string, password: string): Observable<AuthResponse> {
    const normalizedEmail = email.trim().toLowerCase();
    const normalizedPassword = password.trim();
    
    console.log('🔍 Login attempt:', normalizedEmail);
    
    // CEK: Apakah ini demo account?
    const demoAccount = this.demoAccounts.find(a => 
      a.email === normalizedEmail && a.password === normalizedPassword
    );
    
    if (demoAccount) {
      console.log('🎭 DEMO LOGIN detected');
      return this.loginDemo(demoAccount);
    } else {
      console.log('🔌 REAL BACKEND LOGIN');
      return this.loginReal(normalizedEmail, normalizedPassword);
    }
  }

  private loginDemo(demoAccount: any): Observable<AuthResponse> {
    const demoUser: User = {
      id: demoAccount.id,        // "demo-1" atau "demo-2"
      name: demoAccount.name,
      email: demoAccount.email,
      role: demoAccount.role,
      avatar: demoAccount.avatar,
      isDemo: true
    };

    // Generate token sederhana untuk demo (bisa di-parse BE)
    const demoToken = 'demo-token-' + demoAccount.id + '-' + Date.now();
    
    this.setSession(demoToken, demoUser, true);

    return of({ token: demoToken, user: demoUser });
  }

  private loginReal(email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/login`, { email, password })
      .pipe(
        tap(response => {
          console.log('✅ Backend response:', response);
          
          const user: User = {
            ...response.user,
            isDemo: false,
            avatar: '👤'
          };
          
          this.setSession(response.token, user, false);
        }),
        catchError(error => {
          console.error('❌ Backend error:', error);
          const message = error.error?.message || error.message || 'Login failed';
          return throwError(() => new Error(message));
        })
      );
  }

  // ============ REGISTER ============
  register(name: string, email: string, password: string): Observable<AuthResponse> {
    return this.http.post<AuthResponse>(`${this.apiUrl}/register`, { 
      name, 
      email: email.trim().toLowerCase(), 
      password 
    }).pipe(
      tap(response => {
        const user: User = {
          ...response.user,
          isDemo: false,
          avatar: '👤'
        };
        this.setSession(response.token, user, false);
      }),
      catchError(error => {
        const message = error.error?.message || error.message || 'Registration failed';
        return throwError(() => new Error(message));
      })
    );
  }

  // ============ LOGOUT ============
  logout(): void {
    this.clearSession();
  }

  // ============ HELPERS ============
  private setSession(token: string, user: User, isDemo: boolean): void {
    console.log('💾 Setting session:', { 
      user: user.email, 
      userId: user.id,
      isDemo: isDemo 
    });
    
    this.token.set(token);
    this.currentUser.set(user);
    this.isLoggedIn.set(true);
    this.isDemoMode.set(isDemo);
    
    sessionStorage.setItem('flowatch_token', token);
    sessionStorage.setItem('flowatch_user', JSON.stringify(user));
    sessionStorage.setItem('flowatch_demo', isDemo ? 'true' : 'false');
  }

  private clearSession(): void {
    this.token.set(null);
    this.currentUser.set(null);
    this.isLoggedIn.set(false);
    this.isDemoMode.set(false);
    sessionStorage.removeItem('flowatch_token');
    sessionStorage.removeItem('flowatch_user');
    sessionStorage.removeItem('flowatch_demo');
  }

  private loadFromStorage(): void {
    const token = sessionStorage.getItem('flowatch_token');
    const userStr = sessionStorage.getItem('flowatch_user');
    const isDemo = sessionStorage.getItem('flowatch_demo') === 'true';
    
    if (token && userStr) {
      try {
        const user = JSON.parse(userStr);
        this.token.set(token);
        this.currentUser.set(user);
        this.isLoggedIn.set(true);
        this.isDemoMode.set(isDemo);
        
        console.log('📂 Loaded from storage:', user.email, '| isDemo:', isDemo);
      } catch (e) {
        this.clearSession();
      }
    }
  }

  // ============ HTTP HEADERS ============
  
  /**
   * Get auth headers untuk HTTP requests
   * TAMBAH header demo jika mode demo
   */
  getAuthHeaders(): { [header: string]: string } {
    const headers: { [header: string]: string } = {};
    
    const token = this.token();
    if (token) {
      headers['Authorization'] = `Bearer ${token}`;
    }
    
    // TAMBAH: Header khusus untuk demo mode
    if (this.isDemoMode()) {
      const user = this.currentUser();
      headers['X-Demo-Mode'] = 'true';
      headers['X-Demo-User-Id'] = user?.id || '';
      headers['X-Demo-User-Email'] = user?.email || '';
      console.log('🎭 Adding demo headers:', { id: user?.id, email: user?.email });
    }
    
    return headers;
  }

  // Backward compatibility
  getAuthHeader(): { [header: string]: string } {
    return this.getAuthHeaders();
  }

  canTriggerPipeline(): boolean {
    const user = this.currentUser();
    return user?.role === 'admin' || user?.role === 'developer';
  }
}