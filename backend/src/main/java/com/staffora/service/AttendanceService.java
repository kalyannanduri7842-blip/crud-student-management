package com.staffora.service;

import com.staffora.domain.entity.Attendance;
import com.staffora.domain.entity.Employee;
import com.staffora.domain.enums.AttendanceStatus;
import com.staffora.domain.enums.EmploymentStatus;
import com.staffora.dto.AttendanceDtos.*;
import com.staffora.exception.ApiException;
import com.staffora.repository.AttendanceRepository;
import com.staffora.repository.EmployeeRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.Duration;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.ZoneId;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class AttendanceService {

    private final AttendanceRepository attendanceRepository;
    private final EmployeeRepository employeeRepository;
    private final NotificationService notificationService;
    private final ZoneId serverZone;
    private final LocalTime workStartCutoff;

    public AttendanceService(
        AttendanceRepository attendanceRepository,
        EmployeeRepository employeeRepository,
        NotificationService notificationService,
        @Value("${staffora.timezone:Asia/Kolkata}") String timezone,
        @Value("${staffora.work-start-time:09:30}") String workStartTime
    ) {
        this.attendanceRepository = attendanceRepository;
        this.employeeRepository = employeeRepository;
        this.notificationService = notificationService;
        this.serverZone = ZoneId.of(timezone);
        this.workStartCutoff = LocalTime.parse(workStartTime);
    }

    @Transactional
    public AttendanceRecordResponse checkIn(Long userId, String remarks) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));

        LocalDate today = LocalDate.now(serverZone);
        if (attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), today).isPresent()) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already checked in for today (" + today + ").");
        }

        Instant now = Instant.now();
        LocalTime localCheckIn = now.atZone(serverZone).toLocalTime();
        AttendanceStatus status = localCheckIn.isAfter(workStartCutoff) ? AttendanceStatus.LATE : AttendanceStatus.PRESENT;

        Attendance record = new Attendance();
        record.setEmployee(employee);
        record.setAttendanceDate(today);
        record.setCheckInTime(now);
        record.setWorkingHours(BigDecimal.ZERO.setScale(2, RoundingMode.HALF_UP));
        record.setStatus(status);
        record.setRemarks(remarks != null && !remarks.isBlank() ? remarks.trim() : null);
        attendanceRepository.save(record);

        if (status == AttendanceStatus.LATE) {
            notificationService.notifyAdmins(
                "Late Check-In Alert",
                employee.getFullName() + " (" + employee.getEmployeeCode() + ") checked in after " + workStartCutoff + ".",
                "ATTENDANCE",
                "/admin/attendance"
            );
        }
        return toDto(record);
    }

    @Transactional
    public AttendanceRecordResponse checkOut(Long userId, String remarks) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));

        LocalDate today = LocalDate.now(serverZone);
        Attendance record = attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), today)
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Cannot check out before checking in today."));

        if (record.getCheckInTime() == null) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Invalid attendance record: check-in time is missing.");
        }
        if (record.getCheckOutTime() != null) {
            throw new ApiException(HttpStatus.CONFLICT, "You have already checked out for today.");
        }

        Instant now = Instant.now();
        long minutes = Math.max(0L, Duration.between(record.getCheckInTime(), now).toMinutes());
        BigDecimal hours = BigDecimal.valueOf(minutes)
            .divide(BigDecimal.valueOf(60), 2, RoundingMode.HALF_UP);

        record.setCheckOutTime(now);
        record.setWorkingHours(hours);
        if (hours.compareTo(BigDecimal.valueOf(4.0)) < 0 && record.getStatus() != AttendanceStatus.LATE) {
            record.setStatus(AttendanceStatus.HALF_DAY);
        }
        if (remarks != null && !remarks.isBlank()) {
            record.setRemarks(remarks.trim());
        }
        attendanceRepository.save(record);
        return toDto(record);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordResponse> getMyAttendance(Long userId, LocalDate from, LocalDate to) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));
        List<Attendance> list = (from != null && to != null)
            ? attendanceRepository.findAllByEmployeeIdAndAttendanceDateBetweenOrderByAttendanceDateDesc(employee.getId(), from, to)
            : attendanceRepository.findAllByEmployeeIdOrderByAttendanceDateDesc(employee.getId());
        return list.stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public AttendanceRecordResponse getMyTodayAttendance(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));
        LocalDate today = LocalDate.now(serverZone);
        return attendanceRepository.findByEmployeeIdAndAttendanceDate(employee.getId(), today)
            .map(this::toDto)
            .orElse(null);
    }

    @Transactional(readOnly = true)
    public List<AttendanceRecordResponse> searchAll(
        LocalDate date, LocalDate fromDate, LocalDate toDate,
        Long departmentId, Long employeeId, AttendanceStatus status, String q
    ) {
        return attendanceRepository.searchAttendance(
            date, fromDate, toDate, departmentId, employeeId, status,
            q != null ? q.trim() : null
        ).stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public AttendanceSummaryResponse getSummaryForDate(LocalDate date) {
        LocalDate target = date != null ? date : LocalDate.now(serverZone);
        long activeTotal = employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE);
        List<Attendance> dayRecords = attendanceRepository.searchAttendance(target, null, null, null, null, null, null);

        long present = dayRecords.stream()
            .filter(a -> a.getStatus() == AttendanceStatus.PRESENT || a.getStatus() == AttendanceStatus.HALF_DAY)
            .count();
        long late = dayRecords.stream().filter(a -> a.getStatus() == AttendanceStatus.LATE).count();
        long checkedInTotal = dayRecords.stream()
            .filter(a -> a.getStatus() != AttendanceStatus.ABSENT)
            .count();
        long absent = Math.max(0L, activeTotal - checkedInTotal);

        BigDecimal avgHours = BigDecimal.ZERO;
        List<Attendance> completed = dayRecords.stream().filter(a -> a.getWorkingHours().compareTo(BigDecimal.ZERO) > 0).toList();
        if (!completed.isEmpty()) {
            BigDecimal sum = completed.stream().map(Attendance::getWorkingHours).reduce(BigDecimal.ZERO, BigDecimal::add);
            avgHours = sum.divide(BigDecimal.valueOf(completed.size()), 2, RoundingMode.HALF_UP);
        }
        return new AttendanceSummaryResponse(target, activeTotal, present, late, absent, avgHours);
    }

    public ZoneId getServerZone() {
        return serverZone;
    }

    public AttendanceRecordResponse toDto(Attendance a) {
        return new AttendanceRecordResponse(
            a.getId(),
            a.getEmployee().getId(),
            a.getEmployee().getEmployeeCode(),
            a.getEmployee().getFullName(),
            a.getEmployee().getDepartment().getName(),
            a.getEmployee().getDesignation(),
            a.getAttendanceDate(),
            a.getCheckInTime(),
            a.getCheckOutTime(),
            a.getWorkingHours(),
            a.getStatus(),
            a.getRemarks()
        );
    }
}
