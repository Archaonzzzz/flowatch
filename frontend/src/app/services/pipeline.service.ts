import { Injectable, inject, computed } from '@angular/core';
import { HttpClient, HttpErrorResponse } from '@angular/common/http';
import { Observable, of, throwError, BehaviorSubject } from 'rxjs';
import { delay, catchError, timeout, map, tap } from 'rxjs/operators';
import { Pipeline } from '../models/pipeline';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class PipelineService {
  private http = inject(HttpClient);
  private authService = inject(AuthService);
  
  private apiUrl = 'http://localhost:8080/api/v1/pipelines';
  
  // ✅ COMPUTED: Selalu sync dengan authService
  private isDemoMode = computed(() => this.authService.isDemoMode());
  
  // ✅ PERSIST: Static mock data (tidak di-reset saat navigate)
  private static mockPipelines: Pipeline[] = [
    {
      id: '1',
      name: 'flowatch-ci',
      status: 'SUCCESS',
      branch: 'main',
      startedAt: new Date(Date.now() - 3600000).toISOString(),
      finishedAt: undefined,
      triggeredBy: 'github-actions',
      testsPassed: 45,
      testsFailed: 0,
      securityScanStatus: 'PASSED'
    },
    {
      id: '2',
      name: 'security-scan',
      status: 'SUCCESS',
      branch: 'main',
      startedAt: new Date(Date.now() - 7200000).toISOString(),
      finishedAt: undefined,
      triggeredBy: 'github-actions',
      testsPassed: 45,
      testsFailed: 0,
      securityScanStatus: 'PASSED'
    },
    {
      id: '3',
      name: 'deploy-staging',
      status: 'RUNNING',
      branch: 'develop',
      startedAt: new Date(Date.now() - 1800000).toISOString(),
      finishedAt: undefined,
      triggeredBy: 'github-actions',
      testsPassed: 45,
      testsFailed: 0,
      securityScanStatus: 'PENDING'
    },
    {
      id: '4',
      name: 'integration-test',
      status: 'PENDING',
      branch: 'feature/auth',
      startedAt: new Date(Date.now() - 60000).toISOString(),
      finishedAt: undefined,
      triggeredBy: 'github-actions',
      testsPassed: 0,
      testsFailed: 0,
      securityScanStatus: 'PENDING'
    }
  ];

  // ✅ Subject untuk real-time updates
  private pipelinesSubject = new BehaviorSubject<Pipeline[]>([]);
  public pipelines$ = this.pipelinesSubject.asObservable();

  constructor() {
    // Initial load jika demo mode
    if (this.isDemoMode()) {
      this.pipelinesSubject.next([...PipelineService.mockPipelines]);
    }
  }

  getAllPipelines(): Observable<Pipeline[]> {
    const isDemo = this.isDemoMode();
    console.log('📊 getAllPipelines - isDemoMode:', isDemo);
    
    if (isDemo) {
      console.log('🎭 DEMO MODE: Returning local mock data');
      // ✅ Langsung return tanpa delay, tapi tetap observable
      return of([...PipelineService.mockPipelines]).pipe(
        tap(data => this.pipelinesSubject.next(data))
      );
    }
    
    console.log('🔌 REAL MODE: Fetching from backend');
    return this.http.get<Pipeline[]>(this.apiUrl, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      timeout(5000),
      map(pipelines => pipelines.map(p => this.enrichPipeline(p))),
      tap(data => this.pipelinesSubject.next(data)),
      catchError(this.handleError<Pipeline[]>('getAllPipelines', []))
    );
  }

  getPipelineById(id: string): Observable<Pipeline | null> {
    if (this.isDemoMode()) {
      const pipeline = PipelineService.mockPipelines.find(p => p.id === id);
      return of(pipeline || null);
    }
    
    return this.http.get<Pipeline>(`${this.apiUrl}/${id}`, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      timeout(5000),
      map(p => this.enrichPipeline(p)),
      catchError(this.handleError<Pipeline | null>('getPipelineById', null))
    );
  }

  getPipelineLogs(id: string): Observable<string[]> {
    if (this.isDemoMode()) {
      const logs = [
        '[2024-01-20 10:00:00] INFO: Pipeline started',
        '[2024-01-20 10:00:05] INFO: Checkout repository',
        '[2024-01-20 10:00:10] INFO: Running tests...',
        '[2024-01-20 10:02:30] INFO: Tests completed: 45 passed, 0 failed',
        '[2024-01-20 10:02:35] INFO: Security scan: PASSED',
        '[2024-01-20 10:03:00] INFO: Deployment successful'
      ];
      return of(logs);
    }
    
    return this.http.get<string[]>(`${this.apiUrl}/${id}/logs`, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      timeout(5000),
      catchError(this.handleError<string[]>('getPipelineLogs', []))
    );
  }

  triggerPipeline(name: string): Observable<any> {
    if (this.isDemoMode()) {
      const newPipeline: Pipeline = {
        id: Math.random().toString(36).substr(2, 9),
        name: name,
        status: 'RUNNING',
        branch: 'main',
        startedAt: new Date().toISOString(),
        triggeredBy: 'manual',
        testsPassed: 0,
        testsFailed: 0,
        securityScanStatus: 'PENDING'
      };
      // ✅ Update static array
      PipelineService.mockPipelines.unshift(newPipeline);
      const updated = [...PipelineService.mockPipelines];
      this.pipelinesSubject.next(updated);
      return of({ id: newPipeline.id, status: 'TRIGGERED' });
    }
    
    return this.http.post(`${this.apiUrl}/trigger`, { name }, {
      headers: this.authService.getAuthHeaders()
    }).pipe(
      timeout(5000),
      catchError(this.handleError('triggerPipeline'))
    );
  }

  healthCheck(): Observable<any> {
    return this.http.get(`${this.apiUrl}/health`).pipe(
      timeout(3000),
      catchError(() => of({ status: 'DOWN', service: 'flowatch-backend' }))
    );
  }

  private enrichPipeline(pipeline: any): Pipeline {
    return {
      ...pipeline,
      startedAt: pipeline.startedAt || undefined,
      finishedAt: pipeline.finishedAt || undefined,
    };
  }

  private handleError<T>(operation = 'operation', fallback?: T) {
    return (error: HttpErrorResponse): Observable<T> => {
      console.error(`❌ ${operation} failed:`, error);
      
      let errorMessage = 'Terjadi kesalahan yang tidak diketahui';
      if (error.error instanceof ErrorEvent) {
        errorMessage = `Error: ${error.error.message}`;
      } else {
        errorMessage = `Kode ${error.status}: ${error.message}`;
      }

      return throwError(() => new Error(errorMessage));
    };
  }
}