package com.flowatch.test.repository;

import com.flowatch.test.entity.TestSuiteEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TestSuiteRepository extends JpaRepository<TestSuiteEntity, String> {
    
    // Get all test suites by user ID
    List<TestSuiteEntity> findByUserId(String userId);
    
    // Get test suite by ID and user ID
    TestSuiteEntity findByIdAndUserId(String id, String userId);
    
    // Get recent test suites (limit 10)
    List<TestSuiteEntity> findTop10ByUserIdOrderByTimestampDesc(String userId);
    
    // Count by status (passed/failed)
    long countByUserIdAndFailed(String userId, Integer failed);
}