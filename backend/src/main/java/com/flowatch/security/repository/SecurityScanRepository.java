package com.flowatch.security.repository;

import com.flowatch.security.entity.SecurityScanEntity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface SecurityScanRepository extends JpaRepository<SecurityScanEntity, String> {
    List<SecurityScanEntity> findByUserId(String userId);
}