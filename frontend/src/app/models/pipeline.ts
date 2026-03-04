export interface Pipeline {
  id: string;
  name: string;
  status: 'SUCCESS' | 'FAILED' | 'RUNNING' | 'PENDING';
  branch: string;
  startedAt: string;
  finishedAt?: string;
  triggeredBy: string;
  testsPassed: number;
  testsFailed: number;
  securityScanStatus: 'PASSED' | 'FAILED' | 'PENDING';
}