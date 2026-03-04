package com.flowatch.controller;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestHeader;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.flowatch.auth.config.JwtUtil;
import com.flowatch.model.PipelineStatus;
import com.flowatch.service.PipelineService;

@RestController
@RequestMapping("/api/v1/pipelines")
@CrossOrigin(origins = "*")
public class PipelineController {

    private final PipelineService pipelineService;
    private final JwtUtil jwtUtil;

    public PipelineController(PipelineService pipelineService, JwtUtil jwtUtil) {
        this.pipelineService = pipelineService;
        this.jwtUtil = jwtUtil;
    }

    /**
     * Extract user ID dari token atau demo headers
     */
    private String extractUserId(
            String authHeader, 
            String demoMode, 
            String demoUserId) {
        
        // PRIORITAS 1: Cek demo header dari FE
        if ("true".equalsIgnoreCase(demoMode) && demoUserId != null && !demoUserId.isEmpty()) {
            System.out.println("🎭 DEMO MODE detected from header, userId: " + demoUserId);
            return demoUserId; // "demo-1" atau "demo-2"
        }
        
        // PRIORITAS 2: Cek JWT token (real user)
        if (authHeader != null && authHeader.startsWith("Bearer ")) {
            String token = authHeader.replace("Bearer ", "");
            
            // Cek apakah ini demo token (format: demo-token-demo-1-xxx)
            if (token.startsWith("demo-token-")) {
                String extractedId = token.replace("demo-token-", "").split("-")[0];
                System.out.println("🎭 DEMO TOKEN detected, userId: " + extractedId);
                return extractedId;
            }
            
            // Real JWT token
            if (jwtUtil.validateToken(token)) {
                String userId = jwtUtil.extractUserId(token);
                System.out.println("🔌 REAL TOKEN detected, userId: " + userId);
                return userId;
            }
        }
        
        System.out.println("⚠️ Anonymous user");
        return "anonymous";
    }

    @GetMapping
    public ResponseEntity<List<PipelineStatus>> getAllPipelines(
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(authHeader, demoMode, demoUserId);
        System.out.println("📊 GET /pipelines for userId: " + userId);
        
        return ResponseEntity.ok(pipelineService.getAllPipelines(userId));
    }

    @GetMapping("/{id}")
    public ResponseEntity<PipelineStatus> getPipelineById(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(authHeader, demoMode, demoUserId);
        PipelineStatus pipeline = pipelineService.getPipelineById(userId, id);
        
        if (pipeline == null) {
            return ResponseEntity.notFound().build();
        }
        return ResponseEntity.ok(pipeline);
    }

    @GetMapping("/{id}/logs")
    public ResponseEntity<List<String>> getPipelineLogs(
            @PathVariable String id,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(authHeader, demoMode, demoUserId);
        return ResponseEntity.ok(pipelineService.getPipelineLogs(userId, id));
    }

    @PostMapping("/trigger")
    public ResponseEntity<Map<String, String>> triggerPipeline(
            @RequestBody Map<String, String> request,
            @RequestHeader(value = "Authorization", required = false) String authHeader,
            @RequestHeader(value = "X-Demo-Mode", required = false) String demoMode,
            @RequestHeader(value = "X-Demo-User-Id", required = false) String demoUserId) {
        
        String userId = extractUserId(authHeader, demoMode, demoUserId);
        String pipelineName = request.getOrDefault("name", "manual-pipeline");
        String pipelineId = pipelineService.triggerPipeline(userId, pipelineName);

        Map<String, String> response = new HashMap<>();
        response.put("id", pipelineId);
        response.put("status", "TRIGGERED");
        response.put("message", "Pipeline '" + pipelineName + "' triggered successfully");

        return ResponseEntity.status(HttpStatus.CREATED).body(response);
    }

    @GetMapping("/health")
    public ResponseEntity<Map<String, Object>> healthCheck() {
        Map<String, Object> health = new HashMap<>();
        health.put("status", "UP");
        health.put("service", "flowatch-backend");
        health.put("version", "1.0.0");
        health.put("timestamp", java.time.Instant.now().toString());

        return ResponseEntity.ok(health);
    }
}