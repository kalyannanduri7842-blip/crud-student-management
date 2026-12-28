package com.staffora.controller;

import com.staffora.dto.ApiResponse;
import java.util.Map;
import javax.sql.DataSource;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
public class HealthController {

    private final DataSource dataSource;

    public HealthController(DataSource dataSource) {
        this.dataSource = dataSource;
    }

    @GetMapping("/api/health")
    public ApiResponse<Map<String, String>> health() {
        String dbStatus = "UP";
        try (var conn = dataSource.getConnection()) {
            if (!conn.isValid(2)) {
                dbStatus = "DEGRADED";
            }
        } catch (Exception ex) {
            dbStatus = "DOWN";
        }
        return ApiResponse.ok("Staffora API operational", Map.of("status", "UP", "database", dbStatus));
    }
}
