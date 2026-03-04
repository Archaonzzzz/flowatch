package com.flowatch.security.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowatch.security.model.SecurityScan;
import com.flowatch.security.model.Vulnerability;
import com.flowatch.security.service.SecurityService;

@RestController
@RequestMapping("/api/v1/security")
@CrossOrigin(origins = "*")
public class SecurityController {

    private final SecurityService securityService;

    public SecurityController(SecurityService securityService) {
        this.securityService = securityService;
    }

    @GetMapping("/scans")
    public ResponseEntity<List<SecurityScan>> getAllScans(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoModeHeader) {
        
        boolean isDemoMode = "true".equalsIgnoreCase(demoModeHeader);
        System.out.println("🔒 GET /scans - X-Demo-Mode: " + demoModeHeader + " (isDemo: " + isDemoMode + ")");
        
        return ResponseEntity.ok(securityService.getAllScans(isDemoMode));
    }

    @GetMapping("/scans/{id}")
    public ResponseEntity<SecurityScan> getScanById(
            @PathVariable String id,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoModeHeader) {
        
        boolean isDemoMode = "true".equalsIgnoreCase(demoModeHeader);
        SecurityScan scan = securityService.getScanById(id, isDemoMode);
        
        if (scan == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(scan);
    }

    @GetMapping("/vulnerabilities")
    public ResponseEntity<List<Vulnerability>> getAllVulnerabilities(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoModeHeader) {
        
        boolean isDemoMode = "true".equalsIgnoreCase(demoModeHeader);
        System.out.println("🔒 GET /vulnerabilities - X-Demo-Mode: " + demoModeHeader + " (isDemo: " + isDemoMode + ")");
        
        return ResponseEntity.ok(securityService.getAllVulnerabilities(isDemoMode));
    }

    @GetMapping("/summary")
    public ResponseEntity<Map<String, Integer>> getSecuritySummary(
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoModeHeader) {
        
        boolean isDemoMode = "true".equalsIgnoreCase(demoModeHeader);
        List<SecurityScan> scans = securityService.getAllScans(isDemoMode);

        int totalCritical = scans.stream().mapToInt(SecurityScan::getCritical).sum();
        int totalHigh = scans.stream().mapToInt(SecurityScan::getHigh).sum();
        int totalMedium = scans.stream().mapToInt(SecurityScan::getMedium).sum();
        int totalLow = scans.stream().mapToInt(SecurityScan::getLow).sum();

        Map<String, Integer> summary = new HashMap<>();
        summary.put("critical", totalCritical);
        summary.put("high", totalHigh);
        summary.put("medium", totalMedium);
        summary.put("low", totalLow);

        return ResponseEntity.ok(summary);
    }

    @PostMapping("/scan/trigger")
    public ResponseEntity<Map<String, String>> triggerSecurityScan(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoModeHeader) {
        
        String target = request.getOrDefault("target", "default");
        boolean isDemoMode = "true".equalsIgnoreCase(demoModeHeader);

        Map<String, String> response = new HashMap<>();
        
        if (isDemoMode) {
            response.put("id", "scan-" + System.currentTimeMillis());
            response.put("status", "TRIGGERED");
            response.put("target", target);
            response.put("message", "Demo scan triggered for " + target);
        } else {
            response.put("id", "scan-" + System.currentTimeMillis());
            response.put("status", "QUEUED");
            response.put("target", target);
            response.put("message", "Real scan queued for " + target);
        }

        return ResponseEntity.ok(response);
    }
}