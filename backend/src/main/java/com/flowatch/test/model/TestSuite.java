package com.flowatch.test.model;

import java.time.LocalDateTime;

public class TestSuite {
    private String id;
    private String name;
    private int total;
    private int passed;
    private int failed;
    private int skipped;
    private double duration; // seconds
    private LocalDateTime timestamp;

    public TestSuite() {}

    public TestSuite(String id, String name, int total, int passed, int failed, int skipped,
                     double duration, LocalDateTime timestamp) {
        this.id = id;
        this.name = name;
        this.total = total;
        this.passed = passed;
        this.failed = failed;
        this.skipped = skipped;
        this.duration = duration;
        this.timestamp = timestamp;
    }

    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public int getTotal() { return total; }
    public void setTotal(int total) { this.total = total; }

    public int getPassed() { return passed; }
    public void setPassed(int passed) { this.passed = passed; }

    public int getFailed() { return failed; }
    public void setFailed(int failed) { this.failed = failed; }

    public int getSkipped() { return skipped; }
    public void setSkipped(int skipped) { this.skipped = skipped; }

    public double getDuration() { return duration; }
    public void setDuration(double duration) { this.duration = duration; }

    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
}
