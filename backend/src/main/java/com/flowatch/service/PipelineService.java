package com.flowatch.service;

import java.util.ArrayList;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

import org.springframework.stereotype.Service;

import com.flowatch.model.PipelineStatus;

@Service
public class PipelineService {

    // Map: userId -> list of pipelines
    private final Map<String, List<PipelineStatus>> userPipelines = new ConcurrentHashMap<>();
    
    // Mock data template (HANYA untuk demo accounts)
    private final List<PipelineStatus> mockTemplate = Arrays.asList(
        createPipeline("1", "flowatch-ci", "SUCCESS", "main", "PASSED"),
        createPipeline("2", "security-scan", "SUCCESS", "main", "PASSED"),
        createPipeline("3", "deploy-staging", "RUNNING", "develop", "PENDING"),
        createPipeline("4", "integration-test", "PENDING", "feature/auth", "PENDING")
    );

    private PipelineStatus createPipeline(String id, String name, String status, String branch, String security) {
        PipelineStatus p = new PipelineStatus(id, name, status, branch);
        p.setSecurityScanStatus(security);
        p.setTestsPassed(45);
        p.setTestsFailed(0);
        p.setTriggeredBy("github-actions");
        return p;
    }

    // HANYA demo user IDs yang spesifik
    private final Set<String> demoUserIds = Set.of("demo-1", "demo-2");

    public List<PipelineStatus> getAllPipelines(String userId) {
        System.out.println("🔍 PipelineService.getAllPipelines for userId: " + userId);
        
        // Kalau demo user, return mock data (4 pipelines)
        if (isDemoUser(userId)) {
            System.out.println("🎭 DEMO USER detected, returning mock data");
            return getOrCreateMockData(userId);
        }
        
        // Kalau real user (UUID dari PostgreSQL), return data mereka (kosong kalau belum ada)
        System.out.println("🔌 REAL USER detected, returning user data");
        List<PipelineStatus> userData = userPipelines.getOrDefault(userId, new ArrayList<>());
        System.out.println("   Found " + userData.size() + " pipelines");
        return userData;
    }

    private boolean isDemoUser(String userId) {
        if (userId == null) return false;
        
        // Cek apakah userId adalah demo-1 atau demo-2
        boolean isDemo = demoUserIds.contains(userId);
        
        System.out.println("🧪 isDemoUser(" + userId + ") = " + isDemo);
        return isDemo;
    }

    private List<PipelineStatus> getOrCreateMockData(String userId) {
        return userPipelines.computeIfAbsent(userId, k -> {
            System.out.println("🎭 Creating mock data for: " + k);
            // Copy template untuk user ini
            List<PipelineStatus> copy = new ArrayList<>();
            for (PipelineStatus template : mockTemplate) {
                PipelineStatus p = createPipeline(
                    template.getId(),
                    template.getName(),
                    template.getStatus(),
                    template.getBranch(),
                    template.getSecurityScanStatus()
                );
                copy.add(p);
            }
            return copy;
        });
    }

    public PipelineStatus getPipelineById(String userId, String pipelineId) {
        return getAllPipelines(userId).stream()
                .filter(p -> p.getId().equals(pipelineId))
                .findFirst()
                .orElse(null);
    }

    public List<String> getPipelineLogs(String userId, String pipelineId) {
        if (isDemoUser(userId)) {
            return List.of(
                "[2024-01-20 10:00:00] INFO: Pipeline started",
                "[2024-01-20 10:00:05] INFO: Checkout repository",
                "[2024-01-20 10:00:10] INFO: Running tests...",
                "[2024-01-20 10:02:30] INFO: Tests completed: 45 passed, 0 failed",
                "[2024-01-20 10:02:35] INFO: Security scan: PASSED",
                "[2024-01-20 10:03:00] INFO: Deployment successful"
            );
        }
        return List.of("[INFO] Real pipeline logs for " + pipelineId);
    }

    public String triggerPipeline(String userId, String name) {
        String id = UUID.randomUUID().toString().substring(0, 8);
        PipelineStatus newPipeline = new PipelineStatus(id, name, "RUNNING", "main");
        newPipeline.setSecurityScanStatus("PENDING");
        
        userPipelines.computeIfAbsent(userId, k -> new ArrayList<>()).add(newPipeline);
        return id;
    }
}