package com.flowatch.model;

import java.time.LocalDateTime;

public class PipelineStatus {
    private String id;
    private String name;
    private String status;
    private String branch;
    private LocalDateTime startedAt;
    private LocalDateTime finishedAt;
    private String triggeredBy;
    private int testsPassed;
    private int testsFailed;
    private String securityScanStatus;

    public PipelineStatus() {}

    public PipelineStatus(String id, String name, String status, String branch) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.branch = branch;
        this.startedAt = LocalDateTime.now();
    }

    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public String getBranch() { return branch; }
    public void setBranch(String branch) { this.branch = branch; }

    public LocalDateTime getStartedAt() { return startedAt; }
    public void setStartedAt(LocalDateTime startedAt) { this.startedAt = startedAt; }

    public LocalDateTime getFinishedAt() { return finishedAt; }
    public void setFinishedAt(LocalDateTime finishedAt) { this.finishedAt = finishedAt; }

    public String getTriggeredBy() { return triggeredBy; }
    public void setTriggeredBy(String triggeredBy) { this.triggeredBy = triggeredBy; }

    public int getTestsPassed() { return testsPassed; }
    public void setTestsPassed(int testsPassed) { this.testsPassed = testsPassed; }

    public int getTestsFailed() { return testsFailed; }
    public void setTestsFailed(int testsFailed) { this.testsFailed = testsFailed; }

    public String getSecurityScanStatus() { return securityScanStatus; }
    public void setSecurityScanStatus(String securityScanStatus) { this.securityScanStatus = securityScanStatus; }
}
