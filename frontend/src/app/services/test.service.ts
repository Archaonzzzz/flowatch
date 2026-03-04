import { Injectable, inject, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, BehaviorSubject } from 'rxjs';
import { tap, catchError, timeout } from 'rxjs/operators';
import { TestSuite, TestCase, CoverageReport, TestTrend } from '../models/test.model';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class TestService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  
  private apiUrl = 'http://localhost:8080/api/v1/tests';
  
  private isDemoMode = computed(() => this.authService.isDemoMode());
  
  // Static mock data (persist antar session)
  private static mockSuites: TestSuite[] = [
    {
      id: '1',
      name: 'PipelineControllerTest',
      total: 6,
      passed: 6,
      failed: 0,
      skipped: 0,
      duration: 2.34,
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '2',
      name: 'PipelineServiceTest',
      total: 8,
      passed: 8,
      failed: 0,
      skipped: 0,
      duration: 1.87,
      timestamp: new Date(Date.now() - 3600000).toISOString()
    },
    {
      id: '3',
      name: 'IntegrationTest',
      total: 12,
      passed: 10,
      failed: 2,
      skipped: 0,
      duration: 15.6,
      timestamp: new Date(Date.now() - 86400000).toISOString()
    }
  ];

  private static mockCases: TestCase[] = [
    { id: '1', name: 'shouldReturnAllPipelines', status: 'PASSED', duration: 0.023, suite: 'PipelineControllerTest' },
    { id: '2', name: 'shouldReturnPipelineById', status: 'PASSED', duration: 0.018, suite: 'PipelineControllerTest' },
    { id: '3', name: 'shouldReturnNotFoundForInvalidId', status: 'PASSED', duration: 0.015, suite: 'PipelineControllerTest' },
    { id: '4', name: 'shouldReturnHealthStatus', status: 'PASSED', duration: 0.012, suite: 'PipelineControllerTest' },
    { id: '5', name: 'shouldTriggerNewPipeline', status: 'PASSED', duration: 0.031, suite: 'PipelineControllerTest' },
    { id: '6', name: 'shouldReturnPipelineLogs', status: 'PASSED', duration: 0.019, suite: 'PipelineControllerTest' },
    { id: '7', name: 'testDatabaseConnection', status: 'FAILED', duration: 5.2, suite: 'IntegrationTest', error: 'Connection timeout after 5000ms' },
    { id: '8', name: 'testExternalAPI', status: 'FAILED', duration: 3.1, suite: 'IntegrationTest', error: 'Expected 200 but got 503' }
  ];

  private static mockCoverage: CoverageReport = {
    lines: 87,
    branches: 82,
    functions: 91,
    statements: 85
  };

  private static mockTrend: TestTrend[] = [
    { date: 'Mon', passed: 42, failed: 2 },
    { date: 'Tue', passed: 45, failed: 0 },
    { date: 'Wed', passed: 44, failed: 1 },
    { date: 'Thu', passed: 45, failed: 0 },
    { date: 'Fri', passed: 43, failed: 2 },
    { date: 'Sat', passed: 45, failed: 0 },
    { date: 'Sun', passed: 45, failed: 0 }
  ];

  // Subjects - start EMPTY (tidak diisi di constructor)
  private suitesSubject = new BehaviorSubject<TestSuite[]>([]);
  public suites$ = this.suitesSubject.asObservable();

  private casesSubject = new BehaviorSubject<TestCase[]>([]);
  public cases$ = this.casesSubject.asObservable();

  // ❌ HAPUS constructor() yang mengisi mock data

  getAllTestSuites(): Observable<TestSuite[]> {
    const isDemo = this.isDemoMode();
    console.log('🧪 getAllTestSuites - isDemoMode:', isDemo);

    if (isDemo) {
      console.log('🎭 DEMO: Returning mock test suites');
      const data = [...TestService.mockSuites];
      this.suitesSubject.next(data);
      return of(data);
    }

    console.log('🔌 REAL: Fetching test suites from backend');
    return this.http.get<TestSuite[]>(`${this.apiUrl}/suites`).pipe(
      timeout(5000),
      tap(data => this.suitesSubject.next(data)),
      catchError(err => {
        console.error('❌ Failed to fetch test suites:', err);
        this.suitesSubject.next([]); // ❗ Clear subject on error
        return of([]);
      })
    );
  }

  getAllTestCases(): Observable<TestCase[]> {
    const isDemo = this.isDemoMode();
    console.log('🧪 getAllTestCases - isDemoMode:', isDemo);

    if (isDemo) {
      console.log('🎭 DEMO: Returning mock test cases');
      const data = [...TestService.mockCases];
      this.casesSubject.next(data);
      return of(data);
    }

    console.log('🔌 REAL: Fetching test cases from backend');
    return this.http.get<TestCase[]>(`${this.apiUrl}/cases`).pipe(
      timeout(5000),
      tap(data => this.casesSubject.next(data)),
      catchError(err => {
        console.error('❌ Failed to fetch test cases:', err);
        this.casesSubject.next([]); // ❗ Clear subject on error
        return of([]);
      })
    );
  }

  getCoverageReport(): Observable<CoverageReport> {
    if (this.isDemoMode()) {
      console.log('🎭 DEMO: Returning mock coverage');
      return of({ ...TestService.mockCoverage });
    }

    return this.http.get<CoverageReport>(`${this.apiUrl}/coverage`).pipe(
      timeout(5000),
      catchError(() => of({ lines: 0, branches: 0, functions: 0, statements: 0 }))
    );
  }

  getTestTrend(): Observable<TestTrend[]> {
    if (this.isDemoMode()) {
      console.log('🎭 DEMO: Returning mock trend');
      return of([...TestService.mockTrend]);
    }

    return this.http.get<TestTrend[]>(`${this.apiUrl}/trend`).pipe(
      timeout(5000),
      catchError(() => of([]))
    );
  }

  getTestSummary(): Observable<{ totalTests: number; totalPassed: number; totalFailed: number; successRate: number; totalDuration: number }> {
    if (this.isDemoMode()) {
      const totalTests = TestService.mockSuites.reduce((sum, s) => sum + s.total, 0);
      const totalPassed = TestService.mockSuites.reduce((sum, s) => sum + s.passed, 0);
      const totalFailed = TestService.mockSuites.reduce((sum, s) => sum + s.failed, 0);
      const totalDuration = TestService.mockSuites.reduce((sum, s) => sum + s.duration, 0);
      const successRate = totalTests === 0 ? 0 : Math.round((totalPassed / totalTests) * 100);

      return of({
        totalTests,
        totalPassed,
        totalFailed,
        successRate,
        totalDuration: Math.round(totalDuration * 100) / 100
      });
    }

    return this.http.get<{ totalTests: number; totalPassed: number; totalFailed: number; successRate: number; totalDuration: number }>(
      `${this.apiUrl}/summary`
    ).pipe(timeout(5000));
  }
}