import { Component, OnInit, OnDestroy, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subject } from 'rxjs';
import { takeUntil } from 'rxjs/operators';
import { SecurityService } from '../../services/security.service';
import { AuthService } from '../../services/auth.service';
import { SecurityScan, Vulnerability } from '../../models/security.model';

@Component({
  selector: 'app-security-dashboard',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './security-dashboard.component.html',
  styleUrls: ['./security-dashboard.component.scss']
})
export class SecurityDashboardComponent implements OnInit, OnDestroy {
  scans: SecurityScan[] = [];
  selectedScan: SecurityScan | null = null;
  vulnerabilities: Vulnerability[] = [];
  loading = true;
  error: string | null = null;

  // Filter & Sort
  severityFilter = 'ALL';
  searchTerm = '';

  private destroy$ = new Subject<void>();

  // Computed
  isDemoMode = computed(() => this.authService.isDemoMode());

  constructor(
    private securityService: SecurityService,
    private authService: AuthService
  ) {}

  ngOnInit(): void {
    console.log('🔐 SecurityDashboard: ngOnInit');

    // Subscribe ke updates
    this.securityService.scans$
      .pipe(takeUntil(this.destroy$))
      .subscribe(scans => {
        console.log('🔐 SecurityDashboard: Received scans:', scans.length, scans);
        this.scans = scans;
      });

    this.securityService.vulnerabilities$
      .pipe(takeUntil(this.destroy$))
      .subscribe(vulns => {
        console.log('🔐 SecurityDashboard: Received vulnerabilities:', vulns.length);
        this.vulnerabilities = vulns;
      });

    // Delay sedikit untuk memastikan effect sudah jalan
    setTimeout(() => this.loadData(), 100);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
  }

  loadData(): void {
    console.log('🔐 SecurityDashboard: loadData called, isDemo:', this.authService.isDemoMode());
    this.loading = true;
    this.error = null;

    let completed = 0;
    const checkDone = () => {
      completed++;
      if (completed >= 2) {
        console.log('🔐 SecurityDashboard: All loaded, scans:', this.scans.length);
        this.loading = false;
      }
    };

    this.securityService.getAllScans().subscribe({
      next: (data) => {
        console.log('🔐 SecurityDashboard: getAllScans returned:', data.length);
        checkDone();
      },
      error: (err) => {
        console.error('🔐 SecurityDashboard: getAllScans error:', err);
        this.error = 'Failed to load scans';
        checkDone();
      }
    });

    this.securityService.getAllVulnerabilities().subscribe({
      next: (data) => {
        console.log('🔐 SecurityDashboard: getAllVulnerabilities returned:', data.length);
        checkDone();
      },
      error: (err) => {
        console.error('🔐 SecurityDashboard: getAllVulnerabilities error:', err);
        checkDone();
      }
    });
  }

  // Method untuk menjalankan scan baru
  runNewScan(): void {
    const confirmed = confirm('Start a new security scan?');
    if (confirmed) {
      this.loading = true;
      // Call service untuk trigger scan
      this.securityService.getAllScans().subscribe({
        next: () => {
          this.loading = false;
          this.loadData();
        },
        error: () => {
          this.loading = false;
          this.error = 'Failed to start scan';
        }
      });
    }
  }

  selectScan(scan: SecurityScan): void {
    this.selectedScan = scan;
  }

  getSeverityColor(severity: string): string {
    switch (severity) {
      case 'CRITICAL': return '#dc2626';
      case 'HIGH': return '#ea580c';
      case 'MEDIUM': return '#ca8a04';
      case 'LOW': return '#16a34a';
      default: return '#6b7280';
    }
  }

  getStatusColor(status: string): string {
    return status === 'PASSED' ? '#10b981' : 
           status === 'FAILED' ? '#ef4444' : '#f59e0b';
  }

  get filteredVulnerabilities(): Vulnerability[] {
    let result = [...this.vulnerabilities];

    if (this.severityFilter !== 'ALL') {
      result = result.filter(v => v.severity === this.severityFilter);
    }

    if (this.searchTerm) {
      const term = this.searchTerm.toLowerCase();
      result = result.filter(v => 
        v.package.toLowerCase().includes(term) ||
        v.description.toLowerCase().includes(term) ||
        v.cve.toLowerCase().includes(term)
      );
    }

    const severityOrder = { 'CRITICAL': 0, 'HIGH': 1, 'MEDIUM': 2, 'LOW': 3 };
    return result.sort((a, b) => severityOrder[a.severity] - severityOrder[b.severity]);
  }

  get totalCritical(): number {
    return this.scans.reduce((sum, s) => sum + s.critical, 0);
  }

  get totalHigh(): number {
    return this.scans.reduce((sum, s) => sum + s.high, 0);
  }

  get totalMedium(): number {
    return this.scans.reduce((sum, s) => sum + s.medium, 0);
  }

  get totalLow(): number {
    return this.scans.reduce((sum, s) => sum + s.low, 0);
  }
}