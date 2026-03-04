package com.flowatch.test.model;

public class TestCase {
    private String id;
    private String name;
    private String status; // PASSED, FAILED, SKIPPED
    private double duration; // seconds
    private String suite;
    private String error;

    public TestCase() {}

    public TestCase(String id, String name, String status, double duration, String suite, String error) {
        this.id = id;
        this.name = name;
        this.status = status;
        this.duration = duration;
        this.suite = suite;
        this.error = error;
    }

    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }

    public String getName() { return name; }
    public void setName(String name) { this.name = name; }

    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }

    public double getDuration() { return duration; }
    public void setDuration(double duration) { this.duration = duration; }

    public String getSuite() { return suite; }
    public void setSuite(String suite) { this.suite = suite; }

    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
}
