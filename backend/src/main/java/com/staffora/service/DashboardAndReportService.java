package com.staffora.service;

import com.staffora.domain.entity.Attendance;
import com.staffora.domain.entity.Department;
import com.staffora.domain.entity.Employee;
import com.staffora.domain.entity.LeaveRequest;
import com.staffora.domain.enums.AttendanceStatus;
import com.staffora.domain.enums.EmploymentStatus;
import com.staffora.domain.enums.LeaveStatus;
import com.staffora.dto.DashboardDtos.*;
import com.staffora.dto.EmployeeDtos.EmployeeResponse;
import com.staffora.repository.AttendanceRepository;
import com.staffora.repository.DepartmentRepository;
import com.staffora.repository.EmployeeRepository;
import com.staffora.repository.LeaveRequestRepository;
import java.math.BigDecimal;
import java.math.RoundingMode;
import java.time.LocalDate;
import java.time.format.DateTimeFormatter;
import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DashboardAndReportService {

    private final EmployeeRepository employeeRepository;
    private final DepartmentRepository departmentRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final EmployeeService employeeService;
    private final AttendanceService attendanceService;
    private final LeaveService leaveService;
    private final NotificationService notificationService;

    public DashboardAndReportService(
        EmployeeRepository employeeRepository,
        DepartmentRepository departmentRepository,
        AttendanceRepository attendanceRepository,
        LeaveRequestRepository leaveRequestRepository,
        EmployeeService employeeService,
        AttendanceService attendanceService,
        LeaveService leaveService,
        NotificationService notificationService
    ) {
        this.employeeRepository = employeeRepository;
        this.departmentRepository = departmentRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.employeeService = employeeService;
        this.attendanceService = attendanceService;
        this.leaveService = leaveService;
        this.notificationService = notificationService;
    }

    @Transactional(readOnly = true)
    public AdminDashboardResponse getAdminDashboard() {
        LocalDate today = LocalDate.now(attendanceService.getServerZone());
        long totalEmployees = employeeRepository.count();
        long activeEmployees = employeeRepository.countByEmploymentStatus(EmploymentStatus.ACTIVE);
        long onLeave = employeeRepository.countByEmploymentStatus(EmploymentStatus.ON_LEAVE);
        long pendingLeaves = leaveRequestRepository.countByStatus(LeaveStatus.PENDING);

        long presentToday = attendanceRepository.countByAttendanceDateAndStatusIn(
            today, List.of(AttendanceStatus.PRESENT, AttendanceStatus.HALF_DAY));
        long lateToday = attendanceRepository.countByAttendanceDateAndStatus(today, AttendanceStatus.LATE);
        long checkedInToday = presentToday + lateToday;
        long absentToday = Math.max(0L, activeEmployees - checkedInToday);

        DateTimeFormatter labelFmt = DateTimeFormatter.ofPattern("MMM dd");
        List<AttendanceTrendPoint> trend = new ArrayList<>();
        for (int i = 6; i >= 0; i--) {
            LocalDate day = today.minusDays(i);
            long p = attendanceRepository.countByAttendanceDateAndStatusIn(
                day, List.of(AttendanceStatus.PRESENT, AttendanceStatus.HALF_DAY));
            long l = attendanceRepository.countByAttendanceDateAndStatus(day, AttendanceStatus.LATE);
            long a = Math.max(0L, activeEmployees - (p + l));
            trend.add(new AttendanceTrendPoint(day.format(labelFmt), p, l, a));
        }

        List<DepartmentCountPoint> deptCounts = departmentRepository.findAllByOrderByNameAsc().stream()
            .map(d -> new DepartmentCountPoint(d.getId(), d.getName(), employeeRepository.countByDepartmentId(d.getId())))
            .toList();

        var recentEmployees = employeeRepository.findTop5ByOrderByCreatedAtDesc().stream()
            .map(employeeService::toDto)
            .toList();
        var recentLeaves = leaveRequestRepository.findTop6ByOrderByCreatedAtDesc().stream()
            .map(leaveService::toRequestDto)
            .toList();
        var todayAttendance = attendanceService.searchAll(today, null, null, null, null, null, null);

        return new AdminDashboardResponse(
            totalEmployees,
            activeEmployees,
            onLeave,
            presentToday,
            lateToday,
            absentToday,
            pendingLeaves,
            trend,
            deptCounts,
            recentEmployees,
            recentLeaves,
            todayAttendance
        );
    }

    @Transactional(readOnly = true)
    public EmployeeDashboardResponse getEmployeeDashboard(Long userId) {
        EmployeeResponse profile = employeeService.getOwnProfile(userId);
        var todayAttendance = attendanceService.getMyTodayAttendance(userId);

        LocalDate today = LocalDate.now(attendanceService.getServerZone());
        LocalDate monthStart = today.withDayOfMonth(1);
        var monthRecords = attendanceService.getMyAttendance(userId, monthStart, today);

        long presentDays = monthRecords.stream()
            .filter(r -> r.status() == AttendanceStatus.PRESENT || r.status() == AttendanceStatus.HALF_DAY)
            .count();
        long lateDays = monthRecords.stream()
            .filter(r -> r.status() == AttendanceStatus.LATE)
            .count();
        BigDecimal totalHours = monthRecords.stream()
            .map(r -> r.workingHours() != null ? r.workingHours() : BigDecimal.ZERO)
            .reduce(BigDecimal.ZERO, BigDecimal::add);

        long pendingLeaves = leaveRequestRepository.countByEmployeeIdAndStatus(profile.id(), LeaveStatus.PENDING);
        var balances = leaveService.getMyBalances(userId);
        var recentLeaves = leaveService.getMyLeaves(userId).stream().limit(5).toList();
        var recentNotifications = notificationService.getRecentNotifications(userId);

        return new EmployeeDashboardResponse(
            profile,
            todayAttendance,
            presentDays,
            lateDays,
            totalHours,
            pendingLeaves,
            balances,
            recentLeaves,
            recentNotifications
        );
    }

    @Transactional(readOnly = true)
    public List<MonthlyAttendanceSummaryRow> getMonthlyAttendanceReport(LocalDate fromDate, LocalDate toDate, Long departmentId, Long employeeId) {
        List<Employee> employees = employeeRepository.findAllByOrderByFullNameAsc().stream()
            .filter(e -> departmentId == null || e.getDepartment().getId().equals(departmentId))
            .filter(e -> employeeId == null || e.getId().equals(employeeId))
            .toList();

        List<MonthlyAttendanceSummaryRow> rows = new ArrayList<>();
        for (Employee emp : employees) {
            List<Attendance> recs = attendanceRepository.searchAttendance(
                null, fromDate, toDate, null, emp.getId(), null, null);
            long present = recs.stream().filter(a -> a.getStatus() == AttendanceStatus.PRESENT || a.getStatus() == AttendanceStatus.HALF_DAY).count();
            long late = recs.stream().filter(a -> a.getStatus() == AttendanceStatus.LATE).count();
            BigDecimal hours = recs.stream().map(Attendance::getWorkingHours).reduce(BigDecimal.ZERO, BigDecimal::add);
            LocalDate lastDate = recs.stream().map(Attendance::getAttendanceDate).max(Comparator.naturalOrder()).orElse(null);
            rows.add(new MonthlyAttendanceSummaryRow(
                emp.getEmployeeCode(), emp.getFullName(), emp.getDepartment().getName(),
                present, late, hours, lastDate
            ));
        }
        return rows;
    }

    @Transactional(readOnly = true)
    public List<DepartmentReportRow> getDepartmentReport() {
        List<Department> departments = departmentRepository.findAllByOrderByNameAsc();
        List<Employee> allEmployees = employeeRepository.findAllByOrderByFullNameAsc();

        return departments.stream().map(d -> {
            List<Employee> members = allEmployees.stream().filter(e -> e.getDepartment().getId().equals(d.getId())).toList();
            long activeCount = members.stream().filter(e -> e.getEmploymentStatus() == EmploymentStatus.ACTIVE).count();
            BigDecimal avgSalary = BigDecimal.ZERO;
            if (!members.isEmpty()) {
                BigDecimal sum = members.stream().map(Employee::getSalary).reduce(BigDecimal.ZERO, BigDecimal::add);
                avgSalary = sum.divide(BigDecimal.valueOf(members.size()), 2, RoundingMode.HALF_UP);
            }
            return new DepartmentReportRow(
                d.getId(), d.getCode(), d.getName(), d.getManagerName(),
                d.isActive(), members.size(), activeCount, avgSalary
            );
        }).toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveSummaryReportRow> getLeaveSummaryReport(LocalDate fromDate, LocalDate toDate, Long departmentId, Long employeeId) {
        List<Employee> employees = employeeRepository.findAllByOrderByFullNameAsc().stream()
            .filter(e -> departmentId == null || e.getDepartment().getId().equals(departmentId))
            .filter(e -> employeeId == null || e.getId().equals(employeeId))
            .toList();

        List<LeaveSummaryReportRow> rows = new ArrayList<>();
        for (Employee emp : employees) {
            List<LeaveRequest> reqs = leaveRequestRepository.searchLeaveRequests(null, null, emp.getId(), fromDate, toDate);
            long total = reqs.size();
            long approved = reqs.stream().filter(r -> r.getStatus() == LeaveStatus.APPROVED).count();
            long pending = reqs.stream().filter(r -> r.getStatus() == LeaveStatus.PENDING).count();
            long rejected = reqs.stream().filter(r -> r.getStatus() == LeaveStatus.REJECTED).count();
            long days = reqs.stream().filter(r -> r.getStatus() == LeaveStatus.APPROVED).mapToLong(LeaveRequest::getTotalDays).sum();
            rows.add(new LeaveSummaryReportRow(
                emp.getEmployeeCode(), emp.getFullName(), emp.getDepartment().getName(),
                total, approved, pending, rejected, days
            ));
        }
        return rows;
    }
}
