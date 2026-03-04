import { Component, OnInit, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { PipelineService } from '../../services/pipeline.service';
import { ThemeService } from '../../services/theme.service';
import { Pipeline } from '../../models/pipeline';
import { Subject, interval, of } from 'rxjs';
import { takeUntil, switchMap, delay, take, filter } from 'rxjs/operators';
import { AuthService } from '../../services/auth.service';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterLinkActive],
  templateUrl: './dashboard.component.html',
  styleUrls: ['./dashboard.component.scss']
})
export class DashboardComponent implements OnInit, OnDestroy {
  pipelines: Pipeline[] = [];
  filteredPipelines: Pipeline[] = [];
  loading = true;
  error: string | null = null;
  searchTerm = '';
  statusFilter = 'ALL';
  sortBy: 'date' | 'name' | 'status' = 'date';
  selectedPipeline: Pipeline | null = null;
  showLogs = false;
  logs: string[] = [];
  private destroy$ = new Subject<void>();

  // Auto-refresh
  lastUpdated = new Date();
  autoRefresh = false; // ✅ Default false untuk mencegah conflict
  refreshInterval = 30;

  // Computed signals
  isDemoMode = computed(() => this.authService.isDemoMode());
  currentUser = computed(() => this.authService.currentUser());

  constructor(
    private pipelineService: PipelineService,
    public themeService: ThemeService,
    public authService: AuthService,
    private router: Router
  ) { }

  logout(): void {
    this.authService.logout();
    this.router.navigate(['/login']);
  }

  ngOnInit(): void {
    console.log('🚀 Dashboard ngOnInit');
    
    // ✅ Subscribe ke pipelines$ untuk real-time updates
    this.pipelineService.pipelines$
      .pipe(takeUntil(this.destroy$))
      .subscribe(pipelines => {
        console.log('📥 Pipelines updated:', pipelines.length);
        this.pipelines = pipelines;
        this.applyFilters();
        this.loading = false;
        this.lastUpdated = new Date();
      });

    // ✅ Initial load dengan delay kecil untuk memastikan auth ready
    of(null).pipe(delay(0), take(1)).subscribe(() => {
      this.loadPipelines();
    });
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  setupAutoRefresh(): void {
    if (!this.autoRefresh) return;
    
    interval(this.refreshInterval * 1000)
      .pipe(
        takeUntil(this.destroy$),
        filter(() => this.autoRefresh), // ✅ Check lagi sebelum execute
        switchMap(() => this.pipelineService.getAllPipelines())
      )
      .subscribe({
        error: (err) => console.error('❌ Auto refresh error:', err)
      });
  }

  toggleAutoRefresh(): void {
    this.autoRefresh = !this.autoRefresh;
    if (this.autoRefresh) {
      this.setupAutoRefresh();
    }
  }

  loadPipelines(): void {
    this.loading = true;
    this.error = null;

    console.log('📊 Loading pipelines... isDemoMode:', this.isDemoMode());

    this.pipelineService.getAllPipelines().subscribe({
      error: (err) => {
        console.error('❌ Failed to load pipelines:', err);
        this.error = 'Failed to load pipelines';
        this.loading = false;
      }
    });
  }

  // Search & Filter
  applyFilters(): void {
    let result = [...this.pipelines];

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(p => 
        p.name.toLowerCase().includes(term) ||
        p.branch.toLowerCase().includes(term)
      );
    }

    if (this.statusFilter !== 'ALL') {
      result = result.filter(p => p.status === this.statusFilter);
    }

    result = this.sortPipelines(result);
    this.filteredPipelines = result;
  }

  sortPipelines(pipelines: Pipeline[]): Pipeline[] {
    switch (this.sortBy) {
      case 'name':
        return pipelines.sort((a, b) => a.name.localeCompare(b.name));
      case 'status':
        return pipelines.sort((a, b) => a.status.localeCompare(b.status));
      case 'date':
      default:
        return pipelines.sort((a, b) => 
          new Date(b.startedAt).getTime() - new Date(a.startedAt).getTime()
        );
    }
  }

  onSearch(): void { this.applyFilters(); }
  onFilterChange(): void { this.applyFilters(); }
  onSortChange(): void { this.applyFilters(); }

  viewDetails(pipeline: Pipeline): void {
    this.selectedPipeline = pipeline;
  }

  closeDetails(): void {
    this.selectedPipeline = null;
  }

  viewLogs(pipeline: Pipeline, event: Event): void {
    event.stopPropagation();
    this.pipelineService.getPipelineLogs(pipeline.id).subscribe({
      next: (logs) => {
        this.logs = logs;
        this.showLogs = true;
      }
    });
  }

  closeLogs(): void {
    this.showLogs = false;
    this.logs = [];
  }

  triggerPipeline(): void {
    const name = prompt('Enter pipeline name:');
    if (name) {
      this.pipelineService.triggerPipeline(name).subscribe({
        next: (response) => {
          alert(`Pipeline triggered! ID: ${response.id}`);
          // ✅ Tidak perlu reload, data akan update via BehaviorSubject
        }
      });
    }
  }

  getStatusColor(status: string): string {
    switch (status) {
      case 'SUCCESS': return 'var(--success)';
      case 'FAILED': return 'var(--failed)';
      case 'RUNNING': return 'var(--running)';
      case 'PENDING': return 'var(--pending)';
      default: return 'var(--pending)';
    }
  }

  getSecurityColor(status: string): string {
    return status === 'PASSED' ? 'var(--success)' : 
           status === 'FAILED' ? 'var(--failed)' : '#f59e0b';
  }

  refreshData(): void {
    this.loadPipelines();
  }

  // Getters for stats
  get successCount(): number {
    return this.pipelines.filter(p => p.status === 'SUCCESS').length;
  }

  get failedCount(): number {
    return this.pipelines.filter(p => p.status === 'FAILED').length;
  }

  get runningCount(): number {
    return this.pipelines.filter(p => p.status === 'RUNNING').length;
  }

  get pendingCount(): number {
    return this.pipelines.filter(p => p.status === 'PENDING').length;
  }

  // Empty state untuk user real yang belum punya data
  get isEmptyState(): boolean {
    return !this.loading && this.pipelines.length === 0 && !this.isDemoMode();
  }
}