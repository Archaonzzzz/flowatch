package com.flowatch.test.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

import org.springframework.stereotype.Service;

import com.flowatch.test.model.CoverageReport;
import com.flowatch.test.model.TestCase;
import com.flowatch.test.model.TestSuite;

@Service
public class TestService {

    // Mock data untuk demo
    private List<TestSuite> getMockTestSuites() {
        List<TestSuite> suites = new ArrayList<>();
        suites.add(new TestSuite("1", "PipelineControllerTest", 6, 6, 0, 0, 2.34, LocalDateTime.now().minusHours(1)));
        suites.add(new TestSuite("2", "PipelineServiceTest", 8, 8, 0, 0, 1.87, LocalDateTime.now().minusHours(1)));
        suites.add(new TestSuite("3", "IntegrationTest", 12, 10, 2, 0, 15.6, LocalDateTime.now().minusDays(1)));
        return suites;
    }

    private List<TestCase> getMockTestCases() {
        List<TestCase> cases = new ArrayList<>();
        cases.add(new TestCase("1", "shouldReturnAllPipelines", "PASSED", 0.023, "PipelineControllerTest", null));
        cases.add(new TestCase("2", "shouldReturnPipelineById", "PASSED", 0.018, "PipelineControllerTest", null));
        cases.add(new TestCase("3", "shouldReturnNotFoundForInvalidId", "PASSED", 0.015, "PipelineControllerTest", null));
        cases.add(new TestCase("4", "shouldReturnHealthStatus", "PASSED", 0.012, "PipelineControllerTest", null));
        cases.add(new TestCase("5", "shouldTriggerNewPipeline", "PASSED", 0.031, "PipelineControllerTest", null));
        cases.add(new TestCase("6", "shouldReturnPipelineLogs", "PASSED", 0.019, "PipelineControllerTest", null));
        cases.add(new TestCase("7", "testDatabaseConnection", "FAILED", 5.2, "IntegrationTest", "Connection timeout"));
        cases.add(new TestCase("8", "testExternalAPI", "FAILED", 3.1, "IntegrationTest", "Expected 200 but got 503"));
        return cases;
    }

    private CoverageReport getMockCoverageReport() {
        return new CoverageReport(87.0, 82.0, 91.0, 85.0);
    }

    private List<TestSuite> getMockTestTrend() {
        List<TestSuite> trend = new ArrayList<>();
        trend.add(new TestSuite("t1", "Mon", 44, 42, 2, 0, 0, LocalDateTime.now().minusDays(6)));
        trend.add(new TestSuite("t2", "Tue", 45, 45, 0, 0, 0, LocalDateTime.now().minusDays(5)));
        trend.add(new TestSuite("t3", "Wed", 45, 44, 1, 0, 0, LocalDateTime.now().minusDays(4)));
        trend.add(new TestSuite("t4", "Thu", 45, 45, 0, 0, 0, LocalDateTime.now().minusDays(3)));
        trend.add(new TestSuite("t5", "Fri", 45, 43, 2, 0, 0, LocalDateTime.now().minusDays(2)));
        trend.add(new TestSuite("t6", "Sat", 45, 45, 0, 0, 0, LocalDateTime.now().minusDays(1)));
        trend.add(new TestSuite("t7", "Sun", 45, 45, 0, 0, 0, LocalDateTime.now()));
        return trend;
    }

    // Real user: return empty atau data dari DB (belum implementasi)
    private List<TestSuite> getRealTestSuites() {
        return new ArrayList<>(); // Kosong untuk user real baru
    }

    private List<TestCase> getRealTestCases() {
        return new ArrayList<>();
    }

    private CoverageReport getRealCoverageReport() {
        return new CoverageReport(0.0, 0.0, 0.0, 0.0); // Kosong
    }

    private List<TestSuite> getRealTestTrend() {
        return new ArrayList<>();
    }

    public List<TestSuite> getAllTestSuites(String userId) {
        return isDemoUser(userId) ? getMockTestSuites() : getRealTestSuites();
    }

    public List<TestCase> getAllTestCases(String userId) {
        return isDemoUser(userId) ? getMockTestCases() : getRealTestCases();
    }

    public CoverageReport getCoverageReport(String userId) {
        return isDemoUser(userId) ? getMockCoverageReport() : getRealCoverageReport();
    }

    public List<TestSuite> getTestTrend(String userId) {
        return isDemoUser(userId) ? getMockTestTrend() : getRealTestTrend();
    }

    private boolean isDemoUser(String userId) {
        return userId != null && (userId.equals("demo-1") || userId.equals("demo-2"));
    }
}