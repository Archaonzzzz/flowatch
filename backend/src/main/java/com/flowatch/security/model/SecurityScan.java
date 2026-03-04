package com.flowatch.security.model;

import java.time.LocalDateTime;

public class SecurityScan {
    private String id;
    private String name;
    private String status; // PASSED, FAILED, PENDING
    private LocalDateTime scannedAt;
    private int totalVulnerabilities;
    private int critical;
    private int high;
    private int medium;
    private int low;

    public SecurityScan() {}

    public SecurityScan(String id, String name, String status, LocalDateTime scannedAt,
                        int totalVulnerabilities, int critical, int high, int medium, int low) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.scannedAt = scannedAt;
        this.totalVulnerabilities = totalVulnerabilities;
        this.critical = critical;
        this.high = high;
        this.medium = medium;
        this.low = low;
    }

    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public LocalDateTime getScannedAt() { return scannedAt; }
    public void setScannedAt(LocalDateTime scannedAt) { this.scannedAt = scannedAt; }

    public int getTotalVulnerabilities() { return totalVulnerabilities; }
    public void setTotalVulnerabilities(int totalVulnerabilities) { this.totalVulnerabilities = totalVulnerabilities; }

    public int getCritical() { return critical; }
    public void setCritical(int critical) { this.critical = critical; }

    public int getHigh() { return high; }
    public void setHigh(int high) { this.high = high; }

    public int getMedium() { return medium; }
    public void setMedium(int medium) { this.medium = medium; }

    public int getLow() { return low; }
    public void setLow(int low) { this.low = low; }
}
