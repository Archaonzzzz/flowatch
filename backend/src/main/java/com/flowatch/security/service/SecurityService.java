package com.flowatch.security.service;

import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

import org.springframework.stereotype.Service;

import com.flowatch.security.entity.SecurityScanEntity;
import com.flowatch.security.entity.VulnerabilityEntity;
import com.flowatch.security.model.SecurityScan;
import com.flowatch.security.model.Severity;
import com.flowatch.security.model.Vulnerability;
import com.flowatch.security.repository.SecurityScanRepository;
import com.flowatch.security.repository.VulnerabilityRepository;

@Service
public class SecurityService {

    private final SecurityScanRepository scanRepository;
    private final VulnerabilityRepository vulnerabilityRepository;

    public SecurityService(SecurityScanRepository scanRepository, 
                          VulnerabilityRepository vulnerabilityRepository) {
        this.scanRepository = scanRepository;
        this.vulnerabilityRepository = vulnerabilityRepository;
    }

    // ==================== MOCK DATA (For Demo Mode) ====================
    
    private List<SecurityScan> getMockScans() {
        List<SecurityScan> scans = new ArrayList<>();
        scans.add(new SecurityScan(
            "1", "flowatch-backend", "PASSED", LocalDateTime.now().minusHours(1),
            0, 0, 0, 0, 0
        ));
        scans.add(new SecurityScan(
            "2", "flowatch-frontend", "PASSED", LocalDateTime.now().minusHours(2),
            2, 0, 0, 1, 1
        ));
        scans.add(new SecurityScan(
            "3", "legacy-api", "FAILED", LocalDateTime.now().minusDays(1),
            15, 2, 5, 6, 2
        ));
        return scans;
    }

    private List<Vulnerability> getMockVulnerabilities() {
        List<Vulnerability> vulnerabilities = new ArrayList<>();
        vulnerabilities.add(new Vulnerability(
            "CVE-2024-1234", Severity.CRITICAL, "log4j-core", "2.14.0",
            "Remote code execution vulnerability in Log4j",
            "CVE-2021-44228", "2.17.0"
        ));
        vulnerabilities.add(new Vulnerability(
            "CVE-2024-5678", Severity.HIGH, "spring-security", "5.6.0",
            "Authentication bypass in Spring Security",
            "CVE-2022-22978", "5.6.4"
        ));
        vulnerabilities.add(new Vulnerability(
            "CVE-2024-9012", Severity.MEDIUM, "lodash", "4.17.20",
            "Prototype pollution in lodash",
            "CVE-2021-23337", "4.17.21"
        ));
        vulnerabilities.add(new Vulnerability(
            "CVE-2024-3456", Severity.LOW, "moment", "2.29.1",
            "Path traversal in moment.js",
            "CVE-2022-31129", "2.29.4"
        ));
        return vulnerabilities;
    }

    // ==================== REAL DATA (From Database) ====================

    public List<SecurityScan> getAllScans(boolean isDemoMode) {
        if (isDemoMode) {
            System.out.println("🎭 DEMO MODE: Returning mock scans");
            return getMockScans();
        }
        
        System.out.println("🔌 REAL MODE: Fetching scans from database");
        List<SecurityScanEntity> entities = scanRepository.findAll();
        
        // Jika database kosong, return empty list (bukan mock!)
        if (entities.isEmpty()) {
            System.out.println("🔌 REAL MODE: No scans found in database");
            return new ArrayList<>();
        }
        
        return entities.stream().map(this::convertToScanModel).collect(Collectors.toList());
    }

    public List<Vulnerability> getAllVulnerabilities(boolean isDemoMode) {
        if (isDemoMode) {
            System.out.println("🎭 DEMO MODE: Returning mock vulnerabilities");
            return getMockVulnerabilities();
        }
        
        System.out.println("🔌 REAL MODE: Fetching vulnerabilities from database");
        List<VulnerabilityEntity> entities = vulnerabilityRepository.findAll();
        
        if (entities.isEmpty()) {
            System.out.println("🔌 REAL MODE: No vulnerabilities found in database");
            return new ArrayList<>();
        }
        
        return entities.stream().map(this::convertToVulnerabilityModel).collect(Collectors.toList());
    }

    public SecurityScan getScanById(String id, boolean isDemoMode) {
        if (isDemoMode) {
            return getMockScans().stream()
                .filter(s -> s.getId().equals(id))
                .findFirst()
                .orElse(null);
        }
        
        return scanRepository.findById(id)
            .map(this::convertToScanModel)
            .orElse(null);
    }

    // ==================== CONVERTERS ====================

    private SecurityScan convertToScanModel(SecurityScanEntity entity) {
        return new SecurityScan(
            entity.getId(),
            entity.getName(),
            entity.getStatus(),
            entity.getScannedAt(),
            entity.getTotalVulnerabilities(),
            entity.getCritical(),
            entity.getHigh(),
            entity.getMedium(),
            entity.getLow()
        );
    }

    private Vulnerability convertToVulnerabilityModel(VulnerabilityEntity entity) {
        return new Vulnerability(
            entity.getId(),
            Severity.valueOf(entity.getSeverity()),
            entity.getPackageName(),
            entity.getVersion(),
            entity.getDescription(),
            entity.getCve(),
            entity.getFixedIn()
        );
    }
}