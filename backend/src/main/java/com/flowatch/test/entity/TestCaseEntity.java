package com.flowatch.test.entity;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;

@Entity
@Table(name = "test_cases")
public class TestCaseEntity {
    
    @Id
    @GeneratedValue(strategy = GenerationType.UUID)
    private String id;
    
    @Column(nullable = false)
    private String name;
    
    @Column(nullable = false)
    private String status; // PASSED, FAILED, SKIPPED
    
    @Column(nullable = false)
    private Double duration = 0.0;
    
    @Column(name = "suite_name")
    private String suiteName;
    
    @Column(length = 2000)
    private String error;
    
    @Column(name = "user_id")
    private String userId;
    
    // Constructors, Getters & Setters
    public TestCaseEntity() {}
    
    public String getId() { return id; }
    public void setId(String id) { this.id = id; }
    
    public String getName() { return name; }
    public void setName(String name) { this.name = name; }
    
    public String getStatus() { return status; }
    public void setStatus(String status) { this.status = status; }
    
    public Double getDuration() { return duration; }
    public void setDuration(Double duration) { this.duration = duration; }
    
    public String getSuiteName() { return suiteName; }
    public void setSuiteName(String suiteName) { this.suiteName = suiteName; }
    
    public String getError() { return error; }
    public void setError(String error) { this.error = error; }
    
    public String getUserId() { return userId; }
    public void setUserId(String userId) { this.userId = userId; }
}