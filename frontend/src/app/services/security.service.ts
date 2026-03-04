import { Injectable, inject, computed, effect } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { delay, tap, catchError, timeout } from 'rxjs/operators';
import { SecurityScan, Vulnerability } from '../models/security.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class SecurityService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  
  private apiUrl = 'http://localhost:8080/api/v1/security';
  
  // Track mode untuk detect change
  private currentMode = computed(() => this.authService.isDemoMode());
  
  // Static mock data (persist antar session)
  private static mockScans: SecurityScan[] = [
    {
      id: '1',
      name: 'flowatch-backend',
      status: 'PASSED',
      scannedAt: new Date(Date.now() - 3600000).toISOString(),
      totalVulnerabilities: 0,
      critical: 0,
      high: 0,
      medium: 0,
      low: 0
    },
    {
      id: '2',
      name: 'flowatch-frontend',
      status: 'PASSED',
      scannedAt: new Date(Date.now() - 7200000).toISOString(),
      totalVulnerabilities: 2,
      critical: 0,
      high: 0,
      medium: 1,
      low: 1
    },
    {
      id: '3',
      name: 'legacy-api',
      status: 'FAILED',
      scannedAt: new Date(Date.now() - 86400000).toISOString(),
      totalVulnerabilities: 15,
      critical: 2,
      high: 5,
      medium: 6,
      low: 2
    }
  ];

  private static mockVulnerabilities: Vulnerability[] = [
    {
      id: 'CVE-2024-1234',
      severity: 'CRITICAL',
      package: 'log4j-core',
      version: '2.14.0',
      description: 'Remote code execution vulnerability in Log4j',
      cve: 'CVE-2021-44228',
      fixedIn: '2.17.0'
    },
    {
      id: 'CVE-2024-5678',
      severity: 'HIGH',
      package: 'spring-security',
      version: '5.6.0',
      description: 'Authentication bypass in Spring Security',
      cve: 'CVE-2022-22978',
      fixedIn: '5.6.4'
    },
    {
      id: 'CVE-2024-9012',
      severity: 'MEDIUM',
      package: 'lodash',
      version: '4.17.20',
      description: 'Prototype pollution in lodash',
      cve: 'CVE-2021-23337',
      fixedIn: '4.17.21'
    },
    {
      id: 'CVE-2024-3456',
      severity: 'LOW',
      package: 'moment',
      version: '2.29.1',
      description: 'Path traversal in moment.js',
      cve: 'CVE-2022-31129',
      fixedIn: '2.29.4'
    }
  ];

  // Subjects - SELALU start dengan EMPTY array
  private scansSubject = new BehaviorSubject<SecurityScan[]>([]);
  public scans$ = this.scansSubject.asObservable();

  private vulnerabilitiesSubject = new BehaviorSubject<Vulnerability[]>([]);
  public vulnerabilities$ = this.vulnerabilitiesSubject.asObservable();

  constructor() {
    // Effect: Clear data ketika mode berubah
    effect(() => {
      const mode = this.currentMode();
      console.log('🔄 SecurityService: Mode changed to', mode ? 'DEMO' : 'REAL');
      // Clear data saat mode berubah untuk mencegah stale data
      this.scansSubject.next([]);
      this.vulnerabilitiesSubject.next([]);
    });
  }

  getAllScans(): Observable<SecurityScan[]> {
    const isDemo = this.currentMode();
    console.log('🔒 getAllScans - isDemoMode:', isDemo, '| Current scans in subject:', this.scansSubject.value.length);

    if (isDemo) {
      console.log('🎭 DEMO: Loading mock scans');
      const data = [...SecurityService.mockScans];
      console.log('🎭 DEMO: Mock scans data:', data);
      this.scansSubject.next(data);
      return of(data).pipe(delay(300)); // Tambah delay untuk simulasi network
    }

    console.log('🔌 REAL: Fetching from backend:', `${this.apiUrl}/scans`);
    return this.http.get<SecurityScan[]>(`${this.apiUrl}/scans`).pipe(
      timeout(5000),
      tap(data => {
        console.log('🔌 REAL: Received data from backend:', data);
        this.scansSubject.next(data);
      }),
      catchError(err => {
        console.error('❌ REAL: Failed to fetch:', err);
        this.scansSubject.next([]);
        return of([]);
      })
    );
  }

  getScanById(id: string): Observable<SecurityScan | null> {
    if (this.currentMode()) {
      const scan = SecurityService.mockScans.find(s => s.id === id);
      return of(scan || null).pipe(delay(150));
    }

    return this.http.get<SecurityScan>(`${this.apiUrl}/scans/${id}`).pipe(
      timeout(5000),
      catchError(() => of(null))
    );
  }

  getAllVulnerabilities(): Observable<Vulnerability[]> {
    const isDemo = this.currentMode();
    console.log('🐛 getAllVulnerabilities - isDemoMode:', isDemo);

    if (isDemo) {
      console.log('🎭 DEMO: Loading mock vulnerabilities');
      const data = [...SecurityService.mockVulnerabilities];
      this.vulnerabilitiesSubject.next(data);
      return of(data).pipe(delay(300));
    }

    console.log('🔌 REAL: Fetching from backend:', `${this.apiUrl}/vulnerabilities`);
    return this.http.get<Vulnerability[]>(`${this.apiUrl}/vulnerabilities`).pipe(
      timeout(5000),
      tap(data => {
        console.log('🔌 REAL: Received vulnerabilities:', data);
        this.vulnerabilitiesSubject.next(data);
      }),
      catchError(err => {
        console.error('❌ REAL: Failed to fetch vulnerabilities:', err);
        this.vulnerabilitiesSubject.next([]);
        return of([]);
      })
    );
  }

  getSecuritySummary(): Observable<{ critical: number; high: number; medium: number; low: number }> {
    if (this.currentMode()) {
      const summary = {
        critical: SecurityService.mockScans.reduce((sum, s) => sum + s.critical, 0),
        high: SecurityService.mockScans.reduce((sum, s) => sum + s.high, 0),
        medium: SecurityService.mockScans.reduce((sum, s) => sum + s.medium, 0),
        low: SecurityService.mockScans.reduce((sum, s) => sum + s.low, 0)
      };
      return of(summary).pipe(delay(200));
    }

    return this.http.get<{ critical: number; high: number; medium: number; low: number }>(`${this.apiUrl}/summary`).pipe(
      timeout(5000),
      catchError(() => of({ critical: 0, high: 0, medium: 0, low: 0 }))
    );
  }

  triggerSecurityScan(target: string): Observable<{ id: string; status: string; target: string; message: string }> {
    if (this.currentMode()) {
      const newScan: SecurityScan = {
        id: 'scan-' + Date.now(),
        name: target,
        status: 'PENDING',
        scannedAt: new Date().toISOString(),
        totalVulnerabilities: 0,
        critical: 0,
        high: 0,
        medium: 0,
        low: 0
      };
      SecurityService.mockScans.unshift(newScan);
      this.scansSubject.next([...SecurityService.mockScans]);
      
      return of({
        id: newScan.id,
        status: 'TRIGGERED',
        target: target,
        message: `Security scan triggered for ${target}`
      }).pipe(delay(500));
    }

    return this.http.post<{ id: string; status: string; target: string; message: string }>(
      `${this.apiUrl}/scan/trigger`,
      { target }
    ).pipe(timeout(5000));
  }
}