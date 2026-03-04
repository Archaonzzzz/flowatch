export interface TestSuite {
  id: string;
  name: string;
  total: number;
  passed: number;
  failed: number;
  skipped: number;
  duration: number; // seconds
  timestamp: string; // ISO date string
}

export interface TestCase {
  id: string;
  name: string;
  status: 'PASSED' | 'FAILED' | 'SKIPPED';
  duration: number;
  suite: string;
  error?: string;
}

export interface CoverageReport {
  lines: number;
  branches: number;
  functions: number;
  statements: number;
}

export interface TestTrend {
  date: string;
  passed: number;
  failed: number;
}