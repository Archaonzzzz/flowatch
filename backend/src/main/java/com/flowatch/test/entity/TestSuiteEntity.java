package com.flowatch.test.entity;

import java.time.LocalDateTime;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "test_suites")
public class TestSuiteEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false)
    private Integer total = 0;
    
    @Column(nullable = false)
    private Integer passed = 0;
    
    @Column(nullable = false)
    private Integer failed = 0;
    
    @Column(nullable = false)
    private Integer skipped = 0;
    
    @Column(nullable = false)
    private Double duration = 0.0; // seconds
    
    @Column(nullable = false)
    private LocalDateTime timestamp;
    
    @Column(name = "user_id")
    private String userId;
    
    // Constructors
    public TestSuiteEntity() {}
    
    public TestSuiteEntity(String id, String name, Integer total, Integer passed, Integer failed, Integer skipped, Double duration) {
        this.id = id;
        this.name = name;
        this.total = total;
        this.passed = passed;
        this.failed = failed;
        this.skipped = skipped;
        this.duration = duration;
        this.timestamp = LocalDateTime.now();
    }
    
    // Getters & Setters
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public Integer getTotal() { return total; }
    public void setTotal(Integer total) { this.total = total; }
    
    public Integer getPassed() { return passed; }
    public void setPassed(Integer passed) { this.passed = passed; }
    
    public Integer getFailed() { return failed; }
    public void setFailed(Integer failed) { this.failed = failed; }
    
    public Integer getSkipped() { return skipped; }
    public void setSkipped(Integer skipped) { this.skipped = skipped; }
    
    public Double getDuration() { return duration; }
    public void setDuration(Double duration) { this.duration = duration; }
    
    public LocalDateTime getTimestamp() { return timestamp; }
    public void setTimestamp(LocalDateTime timestamp) { this.timestamp = timestamp; }
    
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
}