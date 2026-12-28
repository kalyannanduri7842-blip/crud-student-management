package com.staffora.repository;

import com.staffora.domain.entity.LeaveRequest;
import com.staffora.domain.enums.LeaveStatus;
import java.time.LocalDate;
import java.util.List;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface LeaveRequestRepository extends JpaRepository<LeaveRequest, Long> {
    @EntityGraph(attributePaths = {"employee", "employee.department", "leaveType", "reviewedBy"})
    List<LeaveRequest> findAllByEmployeeIdOrderByCreatedAtDesc(Long employeeId);

    @EntityGraph(attributePaths = {"employee", "employee.department", "leaveType", "reviewedBy"})
    @Query("""
        SELECT lr FROM LeaveRequest lr
        WHERE (:status IS NULL OR lr.status = :status)
          AND (:departmentId IS NULL OR lr.employee.department.id = :departmentId)
          AND (:employeeId IS NULL OR lr.employee.id = :employeeId)
          AND (:fromDate IS NULL OR lr.endDate >= :fromDate)
          AND (:toDate IS NULL OR lr.startDate <= :toDate)
        ORDER BY lr.createdAt DESC
        """)
    List<LeaveRequest> searchLeaveRequests(
        @Param("status") LeaveStatus status,
        @Param("departmentId") Long departmentId,
        @Param("employeeId") Long employeeId,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate
    );

    long countByStatus(LeaveStatus status);
    long countByEmployeeIdAndStatus(Long employeeId, LeaveStatus status);

    @Query("""
        SELECT COUNT(lr) > 0 FROM LeaveRequest lr
        WHERE lr.employee.id = :employeeId
          AND lr.status IN (com.staffora.domain.enums.LeaveStatus.PENDING, com.staffora.domain.enums.LeaveStatus.APPROVED)
          AND lr.startDate <= :endDate
          AND lr.endDate >= :startDate
        """)
    boolean existsOverlappingLeave(
        @Param("employeeId") Long employeeId,
        @Param("startDate") LocalDate startDate,
        @Param("endDate") LocalDate endDate
    );

    @EntityGraph(attributePaths = {"employee", "employee.department", "leaveType"})
    List<LeaveRequest> findTop6ByOrderByCreatedAtDesc();
}
