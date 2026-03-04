export interface SecurityScan {
  id: string;
  name: string;
  status: 'PASSED' | 'FAILED' | 'PENDING';
  scannedAt: string; // ISO date string
  totalVulnerabilities: number;
  critical: number;
  high: number;
  medium: number;
  low: number;
}

export interface Vulnerability {
  id: string;
  severity: 'CRITICAL' | 'HIGH' | 'MEDIUM' | 'LOW';
  package: string;
  version: string;
  description: string;
  cve: string;
  fixedIn: string;
}