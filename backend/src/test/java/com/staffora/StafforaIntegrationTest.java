package com.staffora;

import static org.hamcrest.Matchers.*;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.time.LocalDate;
import java.util.Map;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class StafforaIntegrationTest {

    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private ObjectMapper objectMapper;

    private String loginAndGetToken(String email, String password) throws Exception {
        String body = objectMapper.writeValueAsString(Map.of(
            "email", email,
            "password", password,
            "rememberMe", false
        ));
        MvcResult result = mockMvc.perform(post("/api/auth/login")
                .contentType(MediaType.APPLICATION_JSON)
                .content(body))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.success").value(true))
            .andExpect(jsonPath("$.data.accessToken").isNotEmpty())
            .andReturn();
        JsonNode root = objectMapper.readTree(result.getResponse().getContentAsString());
        return root.path("data").path("accessToken").asText();
    }

    @Test
    void healthAndDemoLoginsWorkWithRoleEnforcement() throws Exception {
        mockMvc.perform(get("/api/health"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("UP"));

        String adminToken = loginAndGetToken("admin@gmail.com", "Admin@123");
        String empToken = loginAndGetToken("employee@gmail.com", "Employee@123");

        // Admin accesses Admin dashboard
        mockMvc.perform(get("/api/dashboard/admin")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalEmployees", greaterThanOrEqualTo(8)));

        // Employee is strictly blocked from Admin APIs
        mockMvc.perform(get("/api/dashboard/admin")
                .header("Authorization", "Bearer " + empToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/employees")
                .header("Authorization", "Bearer " + empToken))
            .andExpect(status().isForbidden());

        mockMvc.perform(get("/api/reports/departments")
                .header("Authorization", "Bearer " + empToken))
            .andExpect(status().isForbidden());
    }

    @Test
    void endToEndEmployeeCreationAttendanceLeaveAndReportsWorkflow() throws Exception {
        String adminToken = loginAndGetToken("admin@gmail.com", "Admin@123");

        // 1. Admin creates new department
        String deptBody = objectMapper.writeValueAsString(Map.of(
            "code", "ENGQ",
            "name", "Platform Quality",
            "description", "Enterprise QA and Release Engineering",
            "managerName", "Aravind Sethi",
            "active", true
        ));
        MvcResult deptRes = mockMvc.perform(post("/api/departments")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(deptBody))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.code").value("ENGQ"))
            .andReturn();
        long deptId = objectMapper.readTree(deptRes.getResponse().getContentAsString())
            .path("data").path("id").asLong();

        // 2. Admin creates a new Employee
        String newEmail = "meera.test@staffora.com";
        String empBody = objectMapper.writeValueAsString(Map.ofEntries(
            Map.entry("fullName", "Meera Deshpande"),
            Map.entry("email", newEmail),
            Map.entry("phone", "+91 98000 12345"),
            Map.entry("gender", "Female"),
            Map.entry("dateOfBirth", "1998-06-15"),
            Map.entry("address", "12 MG Road, Pune"),
            Map.entry("departmentId", deptId),
            Map.entry("designation", "QA Lead"),
            Map.entry("joiningDate", LocalDate.now().toString()),
            Map.entry("employmentType", "FULL_TIME"),
            Map.entry("salary", 76000),
            Map.entry("initialPassword", "Staff@2026")
        ));
        mockMvc.perform(post("/api/employees")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(empBody))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.email").value(newEmail))
            .andExpect(jsonPath("$.data.employeeCode", startsWith("EMP-")));

        // 3. New Employee logs in
        String newEmpToken = loginAndGetToken(newEmail, "Staff@2026");

        // 4. Employee checks in & out (and duplicate check-in is prevented)
        mockMvc.perform(post("/api/attendance/check-in")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"remarks\":\"Morning desk check-in\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.employeeName").value("Meera Deshpande"));

        mockMvc.perform(post("/api/attendance/check-in")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{}"))
            .andExpect(status().isConflict());

        mockMvc.perform(post("/api/attendance/check-out")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"remarks\":\"Day complete\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.checkOutTime").isNotEmpty());

        // 5. Employee updates personal profile
        mockMvc.perform(put("/api/employees/me")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "fullName", "Meera Deshpande",
                    "phone", "+91 98111 99999",
                    "gender", "Female",
                    "address", "99 Baner Road, Pune"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.phone").value("+91 98111 99999"));

        // 6. Employee applies for Casual Leave (leaveTypeId = 1, 2 days)
        LocalDate start = LocalDate.now().plusDays(1);
        LocalDate end = start.plusDays(1);
        MvcResult leaveRes = mockMvc.perform(post("/api/leaves")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "leaveTypeId", 1,
                    "startDate", start.toString(),
                    "endDate", end.toString(),
                    "reason", "Family function in hometown"
                ))))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.totalDays").value(2))
            .andExpect(jsonPath("$.data.status").value("PENDING"))
            .andReturn();
        long leaveId = objectMapper.readTree(leaveRes.getResponse().getContentAsString())
            .path("data").path("id").asLong();

        // Overlapping leave request must fail with 409 Conflict
        mockMvc.perform(post("/api/leaves")
                .header("Authorization", "Bearer " + newEmpToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content(objectMapper.writeValueAsString(Map.of(
                    "leaveTypeId", 1,
                    "startDate", start.toString(),
                    "endDate", end.toString(),
                    "reason", "Duplicate overlap check"
                ))))
            .andExpect(status().isConflict());

        // 7. Admin approves leave & Employee balance updates (12 -> 10)
        mockMvc.perform(put("/api/leaves/" + leaveId + "/approve")
                .header("Authorization", "Bearer " + adminToken)
                .contentType(MediaType.APPLICATION_JSON)
                .content("{\"reason\":\"Approved by HR\"}"))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.status").value("APPROVED"));

        mockMvc.perform(get("/api/leaves/balances/my")
                .header("Authorization", "Bearer " + newEmpToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data[0].usedDays").value(2))
            .andExpect(jsonPath("$.data[0].remainingDays").value(10));

        // 8. Notifications exist for employee & can be marked read
        mockMvc.perform(get("/api/notifications/unread-count")
                .header("Authorization", "Bearer " + newEmpToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data.count", greaterThanOrEqualTo(2)));

        // 9. Admin reports work with DB records
        mockMvc.perform(get("/api/reports/monthly-attendance")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(9))));

        mockMvc.perform(get("/api/reports/leave-summary")
                .header("Authorization", "Bearer " + adminToken))
            .andExpect(status().isOk())
            .andExpect(jsonPath("$.data", hasSize(greaterThanOrEqualTo(9))));
    }
}
