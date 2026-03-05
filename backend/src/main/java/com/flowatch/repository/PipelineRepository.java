package com.flowatch.repository;

import com.flowatch.entity.PipelineEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PipelineRepository extends JpaRepository<PipelineEntity, String> {
    
    // Get all pipelines by user ID
    List<PipelineEntity> findByUserId(String userId);
    
    // Get pipeline by ID and user ID (for security)
    PipelineEntity findByIdAndUserId(String id, String userId);
    
    // Count pipelines by status
    long countByUserIdAndStatus(String userId, String status);
    
    // Get recent pipelines (limit 10)
    List<PipelineEntity> findTop10ByUserIdOrderByStartedAtDesc(String userId);
}