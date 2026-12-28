package com.staffora.service;

import com.staffora.domain.entity.Employee;
import com.staffora.domain.entity.LeaveBalance;
import com.staffora.domain.entity.LeaveRequest;
import com.staffora.domain.entity.LeaveType;
import com.staffora.domain.entity.User;
import com.staffora.domain.enums.LeaveStatus;
import com.staffora.dto.LeaveDtos.*;
import com.staffora.exception.ApiException;
import com.staffora.repository.EmployeeRepository;
import com.staffora.repository.LeaveBalanceRepository;
import com.staffora.repository.LeaveRequestRepository;
import com.staffora.repository.LeaveTypeRepository;
import com.staffora.repository.UserRepository;
import java.time.Instant;
import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class LeaveService {

    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public LeaveService(
        LeaveRequestRepository leaveRequestRepository,
        LeaveBalanceRepository leaveBalanceRepository,
        LeaveTypeRepository leaveTypeRepository,
        EmployeeRepository employeeRepository,
        UserRepository userRepository,
        NotificationService notificationService,
        AuditService auditService
    ) {
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<LeaveTypeResponse> getLeaveTypes() {
        return leaveTypeRepository.findAllByActiveTrueOrderByIdAsc().stream()
            .map(lt -> new LeaveTypeResponse(lt.getId(), lt.getCode(), lt.getName(), lt.getDefaultAnnualDays(), lt.getDescription()))
            .toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveBalanceResponse> getMyBalances(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));
        int year = LocalDate.now().getYear();
        return leaveBalanceRepository.findAllByEmployeeIdAndLeaveYearOrderByLeaveTypeIdAsc(employee.getId(), year).stream()
            .map(this::toBalanceDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveBalanceResponse> getAllBalances(Integer year) {
        int targetYear = year != null ? year : LocalDate.now().getYear();
        return leaveBalanceRepository.findAllByLeaveYearOrderByEmployeeFullNameAscLeaveTypeIdAsc(targetYear).stream()
            .map(this::toBalanceDto)
            .toList();
    }

    @Transactional
    public LeaveRequestResponse applyLeave(Long userId, ApplyLeaveRequest request) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));

        if (request.endDate().isBefore(request.startDate())) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "End date cannot be earlier than start date.");
        }
        if (request.startDate().getYear() != request.endDate().getYear()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Leave request cannot span across calendar years.");
        }

        if (leaveRequestRepository.existsOverlappingLeave(employee.getId(), request.startDate(), request.endDate())) {
            throw new ApiException(HttpStatus.CONFLICT, "You already have an active or pending leave overlapping these dates.");
        }

        LeaveType leaveType = leaveTypeRepository.findById(request.leaveTypeId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected leave type not found."));

        int totalDays = (int) ChronoUnit.DAYS.between(request.startDate(), request.endDate()) + 1;
        int leaveYear = request.startDate().getYear();

        LeaveBalance balance = leaveBalanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndLeaveYear(employee.getId(), leaveType.getId(), leaveYear)
            .orElseGet(() -> {
                LeaveBalance fresh = new LeaveBalance();
                fresh.setEmployee(employee);
                fresh.setLeaveType(leaveType);
                fresh.setLeaveYear(leaveYear);
                fresh.setAllocatedDays(leaveType.getDefaultAnnualDays());
                fresh.setUsedDays(0);
                fresh.setRemainingDays(leaveType.getDefaultAnnualDays());
                return leaveBalanceRepository.save(fresh);
            });

        if (balance.getRemainingDays() < totalDays) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Insufficient " + leaveType.getName() + " balance. Available: " + balance.getRemainingDays() + " day(s), requested: " + totalDays + ".");
        }

        LeaveRequest lr = new LeaveRequest();
        lr.setEmployee(employee);
        lr.setLeaveType(leaveType);
        lr.setStartDate(request.startDate());
        lr.setEndDate(request.endDate());
        lr.setTotalDays(totalDays);
        lr.setReason(request.reason().trim());
        lr.setStatus(LeaveStatus.PENDING);
        leaveRequestRepository.save(lr);

        notificationService.notifyUser(
            employee.getUser(),
            "Leave Request Submitted",
            "Your " + leaveType.getName() + " request (" + request.startDate() + " to " + request.endDate() + ") has been submitted for review.",
            "LEAVE",
            "/employee/leaves"
        );
        notificationService.notifyAdmins(
            "New Leave Request",
            employee.getFullName() + " (" + employee.getDepartment().getName() + ") requested " + totalDays + " day(s) of " + leaveType.getName() + ".",
            "LEAVE",
            "/admin/leaves"
        );
        auditService.log(employee.getUser(), "APPLY_LEAVE", "LEAVE_REQUEST", String.valueOf(lr.getId()),
            "Applied for " + totalDays + " day(s) " + leaveType.getName());

        return toRequestDto(lr);
    }

    @Transactional
    public LeaveRequestResponse approve(Long adminUserId, Long requestId, String decisionReason) {
        User admin = userRepository.findById(adminUserId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Admin user not found."));
        LeaveRequest lr = leaveRequestRepository.findById(requestId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leave request not found."));

        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PENDING leave requests can be approved.");
        }

        LeaveBalance balance = leaveBalanceRepository
            .findByEmployeeIdAndLeaveTypeIdAndLeaveYear(
                lr.getEmployee().getId(), lr.getLeaveType().getId(), lr.getStartDate().getYear())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Leave balance record missing."));

        if (balance.getRemainingDays() < lr.getTotalDays()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Employee no longer has sufficient leave balance.");
        }

        balance.setUsedDays(balance.getUsedDays() + lr.getTotalDays());
        balance.setRemainingDays(balance.getRemainingDays() - lr.getTotalDays());
        leaveBalanceRepository.save(balance);

        lr.setStatus(LeaveStatus.APPROVED);
        lr.setDecisionReason(decisionReason != null && !decisionReason.isBlank() ? decisionReason.trim() : "Approved by HR Administration");
        lr.setReviewedBy(admin);
        lr.setReviewedAt(Instant.now());
        leaveRequestRepository.save(lr);

        notificationService.notifyUser(
            lr.getEmployee().getUser(),
            "Leave Request Approved",
            "Your " + lr.getLeaveType().getName() + " request (" + lr.getStartDate() + " to " + lr.getEndDate() + ") has been approved.",
            "LEAVE",
            "/employee/leaves"
        );
        auditService.log(admin, "APPROVE_LEAVE", "LEAVE_REQUEST", String.valueOf(lr.getId()),
            "Approved " + lr.getTotalDays() + " day(s) for " + lr.getEmployee().getFullName());

        return toRequestDto(lr);
    }

    @Transactional
    public LeaveRequestResponse reject(Long adminUserId, Long requestId, String decisionReason) {
        if (decisionReason == null || decisionReason.isBlank()) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "A rejection reason is required.");
        }
        User admin = userRepository.findById(adminUserId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Admin user not found."));
        LeaveRequest lr = leaveRequestRepository.findById(requestId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leave request not found."));

        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PENDING leave requests can be rejected.");
        }

        lr.setStatus(LeaveStatus.REJECTED);
        lr.setDecisionReason(decisionReason.trim());
        lr.setReviewedBy(admin);
        lr.setReviewedAt(Instant.now());
        leaveRequestRepository.save(lr);

        notificationService.notifyUser(
            lr.getEmployee().getUser(),
            "Leave Request Rejected",
            "Your " + lr.getLeaveType().getName() + " request (" + lr.getStartDate() + " to " + lr.getEndDate() + ") was rejected: " + decisionReason.trim(),
            "LEAVE",
            "/employee/leaves"
        );
        auditService.log(admin, "REJECT_LEAVE", "LEAVE_REQUEST", String.valueOf(lr.getId()),
            "Rejected request for " + lr.getEmployee().getFullName() + ": " + decisionReason.trim());

        return toRequestDto(lr);
    }

    @Transactional
    public LeaveRequestResponse cancel(Long employeeUserId, Long requestId) {
        LeaveRequest lr = leaveRequestRepository.findById(requestId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Leave request not found."));

        if (!lr.getEmployee().getUser().getId().equals(employeeUserId)) {
            throw new ApiException(HttpStatus.FORBIDDEN, "You can only cancel your own leave requests.");
        }
        if (lr.getStatus() != LeaveStatus.PENDING) {
            throw new ApiException(HttpStatus.BAD_REQUEST, "Only PENDING leave requests can be cancelled.");
        }

        lr.setStatus(LeaveStatus.CANCELLED);
        lr.setDecisionReason("Cancelled by employee");
        leaveRequestRepository.save(lr);

        auditService.log(lr.getEmployee().getUser(), "CANCEL_LEAVE", "LEAVE_REQUEST", String.valueOf(lr.getId()),
            "Cancelled pending leave request");
        return toRequestDto(lr);
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> getMyLeaves(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));
        return leaveRequestRepository.findAllByEmployeeIdOrderByCreatedAtDesc(employee.getId()).stream()
            .map(this::toRequestDto)
            .toList();
    }

    @Transactional(readOnly = true)
    public List<LeaveRequestResponse> searchAll(
        LeaveStatus status, Long departmentId, Long employeeId, LocalDate fromDate, LocalDate toDate
    ) {
        return leaveRequestRepository.searchLeaveRequests(status, departmentId, employeeId, fromDate, toDate).stream()
            .map(this::toRequestDto)
            .toList();
    }

    public LeaveRequestResponse toRequestDto(LeaveRequest lr) {
        return new LeaveRequestResponse(
            lr.getId(),
            lr.getEmployee().getId(),
            lr.getEmployee().getEmployeeCode(),
            lr.getEmployee().getFullName(),
            lr.getEmployee().getDepartment().getName(),
            lr.getEmployee().getDesignation(),
            lr.getLeaveType().getId(),
            lr.getLeaveType().getName(),
            lr.getStartDate(),
            lr.getEndDate(),
            lr.getTotalDays(),
            lr.getReason(),
            lr.getStatus(),
            lr.getDecisionReason(),
            lr.getReviewedBy() != null ? lr.getReviewedBy().getFullName() : null,
            lr.getReviewedAt(),
            lr.getCreatedAt()
        );
    }

    private LeaveBalanceResponse toBalanceDto(LeaveBalance lb) {
        return new LeaveBalanceResponse(
            lb.getId(),
            lb.getEmployee().getId(),
            lb.getEmployee().getEmployeeCode(),
            lb.getEmployee().getFullName(),
            lb.getEmployee().getDepartment().getName(),
            lb.getLeaveType().getId(),
            lb.getLeaveType().getCode(),
            lb.getLeaveType().getName(),
            lb.getLeaveYear(),
            lb.getAllocatedDays(),
            lb.getUsedDays(),
            lb.getRemainingDays()
        );
    }
}
