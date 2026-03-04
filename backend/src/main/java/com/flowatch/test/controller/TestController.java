package com.flowatch.test.controller;

import com.flowatch.test.model.CoverageReport;
import com.flowatch.test.model.TestCase;
import com.flowatch.test.model.TestSuite;
import com.flowatch.test.service.TestService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/v1/tests")
@CrossOrigin(origins = "*")
public class TestController {

    private final TestService testService;

    public TestController(TestService testService) {
        this.testService = testService;
    }

    // Helper: extract userId dari header
    private String extractUserId(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId,
            @RequestHeader(value = "Authorization", required = false) String authHeader) {
        
        if ("true".equalsIgnoreCase(demoMode) && demoUserId != null) {
            return demoUserId; // "demo-1" atau "demo-2"
        }
        
        // Real user dari JWT (simplified)
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.replace("Bearer ", "");
            if (!token.startsWith("demo-token-")) {
                return "real-user"; // Extract dari JWT jika perlu
            }
        }
        
        return "anonymous";
    }

    @GetMapping("/suites")
    public ResponseEntity<List<TestSuite>> getAllTestSuites(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(demoMode, demoUserId, null);
        return ResponseEntity.ok(testService.getAllTestSuites(userId));
    }

    @GetMapping("/cases")
    public ResponseEntity<List<TestCase>> getAllTestCases(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(demoMode, demoUserId, null);
        return ResponseEntity.ok(testService.getAllTestCases(userId));
    }

    @GetMapping("/coverage")
    public ResponseEntity<CoverageReport> getCoverageReport(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(demoMode, demoUserId, null);
        return ResponseEntity.ok(testService.getCoverageReport(userId));
    }

    @GetMapping("/trend")
    public ResponseEntity<List<TestSuite>> getTestTrend(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(demoMode, demoUserId, null);
        return ResponseEntity.ok(testService.getTestTrend(userId));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Object>> getTestSummary(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(demoMode, demoUserId, null);
        List<TestSuite> suites = testService.getAllTestSuites(userId);

        int totalTests = suites.stream().mapToInt(TestSuite::getTotal).sum();
        int totalPassed = suites.stream().mapToInt(TestSuite::getPassed).sum();
        int totalFailed = suites.stream().mapToInt(TestSuite::getFailed).sum();
        double totalDuration = suites.stream().mapToDouble(TestSuite::getDuration).sum();

        double successRate = totalTests == 0 ? 0 : (double) totalPassed / totalTests * 100;

        Map<String, Object> summary = new HashMap<>();
        summary.put("totalTests", totalTests);
        summary.put("totalPassed", totalPassed);
        summary.put("totalFailed", totalFailed);
        summary.put("successRate", Math.round(successRate));
        summary.put("totalDuration", Math.round(totalDuration * 100.0) / 100.0);

        return ResponseEntity.ok(summary);
    }
}