import { Component, OnInit, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { TestService } from '../../services/test.service';
import { AuthService } from '../../services/auth.service';
import { TestSuite, TestCase, CoverageReport, TestTrend } from '../../models/test.model';

@Component({
  selector: 'app-test-reports',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './test-reports.component.html',
  styleUrls: ['./test-reports.component.scss']
})
export class TestReportsComponent implements OnInit, OnDestroy {
  suites: TestSuite[] = [];
  testCases: TestCase[] = [];
  selectedSuite: TestSuite | null = null;
  viewMode: 'suites' | 'cases' = 'suites';
  loading = true;
  error: string | null = null;

  // Coverage data
  coverage: CoverageReport = { lines: 0, branches: 0, functions: 0, statements: 0 };

  // Trend data
  trend: TestTrend[] = [];

  private destroy$ = new Subject<void>();

  // Computed
  isDemoMode = computed(() => this.authService.isDemoMode());

  constructor(
    private testService: TestService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    // Subscribe ke real-time updates
    this.testService.suites$
      .pipe(takeUntil(this.destroy$))
      .subscribe(suites => {
        this.suites = suites;
        this.loading = false;
      });

    this.testService.cases$
      .pipe(takeUntil(this.destroy$))
      .subscribe(cases => {
        this.testCases = cases;
      });

    // Initial load
    this.loadData();
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    this.loading = true;
    this.error = null;

    this.testService.getAllTestSuites().subscribe({
      error: (err) => {
        console.error('❌ Failed to load test suites:', err);
        this.error = 'Failed to load test suites';
        this.loading = false;
      }
    });

    this.testService.getAllTestCases().subscribe({
      error: (err) => {
        console.error('❌ Failed to load test cases:', err);
      }
    });

    this.testService.getCoverageReport().subscribe({
      next: (coverage) => this.coverage = coverage,
      error: (err) => console.error('❌ Failed to load coverage:', err)
    });

    this.testService.getTestTrend().subscribe({
      next: (trend) => this.trend = trend,
      error: (err) => console.error('❌ Failed to load trend:', err)
    });
  }

  selectSuite(suite: TestSuite): void {
    this.selectedSuite = suite;
    this.viewMode = 'cases';
  }

  backToSuites(): void {
    this.viewMode = 'suites';
    this.selectedSuite = null;
  }

  getSuiteCases(suiteName: string): TestCase[] {
    return this.testCases.filter(c => c.suite === suiteName);
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'PASSED': return '#10b981';
      case 'FAILED': return '#ef4444';
      case 'SKIPPED': return '#f59e0b';
      default: return '#6b7280';
    }
  }

  get successRate(): number {
    const total = this.suites.reduce((sum, s) => sum + s.total, 0);
    const passed = this.suites.reduce((sum, s) => sum + s.passed, 0);
    return total === 0 ? 0 : Math.round((passed / total) * 100);
  }

  get totalDuration(): number {
    return this.suites.reduce((sum, s) => sum + s.duration, 0);
  }
}