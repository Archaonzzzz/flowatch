package com.flowatch.test.repository;

import com.flowatch.test.entity.TestCaseEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface TestCaseRepository extends JpaRepository<TestCaseEntity, String> {
    
    // Get all test cases by user ID
    List<TestCaseEntity> findByUserId(String userId);
    
    // Get test cases by suite name
    List<TestCaseEntity> findByUserIdAndSuiteName(String userId, String suiteName);
    
    // Get failed test cases
    List<TestCaseEntity> findByUserIdAndStatus(String userId, String status);
}