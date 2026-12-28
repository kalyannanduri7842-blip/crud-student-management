package com.staffora.repository;

import com.staffora.domain.entity.Attendance;
import com.staffora.domain.enums.AttendanceStatus;
import java.time.LocalDate;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface AttendanceRepository extends JpaRepository<Attendance, Long> {
    @EntityGraph(attributePaths = {"employee", "employee.department"})
    Optional<Attendance> findByEmployeeIdAndAttendanceDate(Long employeeId, LocalDate date);

    @EntityGraph(attributePaths = {"employee", "employee.department"})
    List<Attendance> findAllByEmployeeIdOrderByAttendanceDateDesc(Long employeeId);

    @EntityGraph(attributePaths = {"employee", "employee.department"})
    List<Attendance> findAllByEmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateDesc(
        Long employeeId, LocalDate from, LocalDate to);

    @EntityGraph(attributePaths = {"employee", "employee.department"})
    @Query("""
        SELECT a FROM Attendance a
        WHERE (:date IS NULL OR a.attendanceDate = :date)
          AND (:fromDate IS NULL OR a.attendanceDate >= :fromDate)
          AND (:toDate IS NULL OR a.attendanceDate <= :toDate)
          AND (:departmentId IS NULL OR a.employee.department.id = :departmentId)
          AND (:employeeId IS NULL OR a.employee.id = :employeeId)
          AND (:status IS NULL OR a.status = :status)
          AND (:q IS NULL OR :q = '' OR
               LOWER(a.employee.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(a.employee.employeeCode) LIKE LOWER(CONCAT('%', :q, '%')))
        ORDER BY a.attendanceDate DESC, a.checkInTime DESC
        """)
    List<Attendance> searchAttendance(
        @Param("date") LocalDate date,
        @Param("fromDate") LocalDate fromDate,
        @Param("toDate") LocalDate toDate,
        @Param("departmentId") Long departmentId,
        @Param("employeeId") Long employeeId,
        @Param("status") AttendanceStatus status,
        @Param("q") String q
    );

    long countByAttendanceDateAndStatusIn(LocalDate date, List<AttendanceStatus> statuses);
    long countByAttendanceDateAndStatus(LocalDate date, AttendanceStatus status);
}
