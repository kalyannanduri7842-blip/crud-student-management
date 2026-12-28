package com.staffora.service;

import com.staffora.domain.entity.Department;
import com.staffora.domain.entity.Employee;
import com.staffora.domain.entity.LeaveBalance;
import com.staffora.domain.entity.LeaveType;
import com.staffora.domain.entity.User;
import com.staffora.domain.enums.EmploymentStatus;
import com.staffora.domain.enums.Role;
import com.staffora.dto.EmployeeDtos.*;
import com.staffora.exception.ApiException;
import com.staffora.repository.DepartmentRepository;
import com.staffora.repository.EmployeeRepository;
import com.staffora.repository.LeaveBalanceRepository;
import com.staffora.repository.LeaveTypeRepository;
import com.staffora.repository.UserRepository;
import java.time.Year;
import java.util.List;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.http.HttpStatus;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class EmployeeService {

    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final PasswordEncoder passwordEncoder;
    private final NotificationService notificationService;
    private final AuditService auditService;

    public EmployeeService(
        EmployeeRepository employeeRepository,
        UserRepository userRepository,
        DepartmentRepository departmentRepository,
        LeaveTypeRepository leaveTypeRepository,
        LeaveBalanceRepository leaveBalanceRepository,
        PasswordEncoder passwordEncoder,
        NotificationService notificationService,
        AuditService auditService
    ) {
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.passwordEncoder = passwordEncoder;
        this.notificationService = notificationService;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public Page<EmployeeResponse> search(
        String q, Long departmentId, String designation, EmploymentStatus status, int page, int size
    ) {
        PageRequest pageable = PageRequest.of(Math.max(page, 0), Math.min(Math.max(size, 1), 100),
            Sort.by(Sort.Direction.DESC, "createdAt"));
        return employeeRepository.searchEmployees(
            q != null ? q.trim() : null,
            departmentId,
            designation != null ? designation.trim() : null,
            status,
            pageable
        ).map(this::toDto);
    }

    @Transactional(readOnly = true)
    public List<EmployeeResponse> listAllDirectory() {
        return employeeRepository.findAllByOrderByFullNameAsc().stream().map(this::toDto).toList();
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getById(Long id) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));
        return toDto(employee);
    }

    @Transactional(readOnly = true)
    public EmployeeResponse getOwnProfile(Long userId) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found for this user."));
        return toDto(employee);
    }

    @Transactional
    public EmployeeResponse create(Long actorUserId, CreateEmployeeRequest request) {
        String email = request.email().trim().toLowerCase();
        if (userRepository.existsByEmailIgnoreCase(email) || employeeRepository.existsByEmailIgnoreCase(email)) {
            throw new ApiException(HttpStatus.CONFLICT, "An account with this email already exists: " + email);
        }
        Department dept = departmentRepository.findById(request.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected department does not exist."));

        EmploymentStatus empStatus = request.employmentStatus() != null ? request.employmentStatus() : EmploymentStatus.ACTIVE;

        User user = new User();
        user.setEmail(email);
        String rawPassword = (request.initialPassword() != null && !request.initialPassword().isBlank())
            ? request.initialPassword().trim()
            : "Employee@123";
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(request.fullName().trim());
        user.setRole(Role.EMPLOYEE);
        user.setActive(empStatus != EmploymentStatus.INACTIVE);
        userRepository.save(user);

        Employee employee = new Employee();
        employee.setEmployeeCode(generateNextEmployeeCode(request.joiningDate().getYear()));
        employee.setUser(user);
        employee.setDepartment(dept);
        employee.setFullName(request.fullName().trim());
        employee.setEmail(email);
        employee.setPhone(request.phone().trim());
        employee.setGender(request.gender() != null ? request.gender().trim() : null);
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setAddress(request.address() != null ? request.address().trim() : null);
        employee.setDesignation(request.designation().trim());
        employee.setJoiningDate(request.joiningDate());
        employee.setEmploymentType(request.employmentType());
        employee.setSalary(request.salary());
        employee.setEmploymentStatus(empStatus);
        employeeRepository.save(employee);

        initializeLeaveBalances(employee, Year.now().getValue());

        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "CREATE_EMPLOYEE", "EMPLOYEE", employee.getEmployeeCode(),
            "Created employee " + employee.getFullName() + " in " + dept.getName());
        notificationService.notifyAdmins(
            "New Employee Account Created",
            employee.getFullName() + " (" + employee.getEmployeeCode() + ") was added to " + dept.getName() + ".",
            "EMPLOYEE",
            "/admin/employees"
        );
        notificationService.notifyUser(
            user,
            "Welcome to Staffora",
            "Your employee profile (" + employee.getEmployeeCode() + ") is active under " + dept.getName() + ".",
            "ACCOUNT",
            "/employee/profile"
        );

        return toDto(employee);
    }

    @Transactional
    public EmployeeResponse update(Long actorUserId, Long id, UpdateEmployeeRequest request) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));

        String email = request.email().trim().toLowerCase();
        userRepository.findByEmailIgnoreCase(email).ifPresent(existing -> {
            if (!existing.getId().equals(employee.getUser().getId())) {
                throw new ApiException(HttpStatus.CONFLICT, "Email is already in use by another account.");
            }
        });
        Department dept = departmentRepository.findById(request.departmentId())
            .orElseThrow(() -> new ApiException(HttpStatus.BAD_REQUEST, "Selected department does not exist."));

        User user = employee.getUser();
        user.setEmail(email);
        user.setFullName(request.fullName().trim());
        user.setActive(request.employmentStatus() != EmploymentStatus.INACTIVE);
        userRepository.save(user);

        employee.setDepartment(dept);
        employee.setFullName(request.fullName().trim());
        employee.setEmail(email);
        employee.setPhone(request.phone().trim());
        employee.setGender(request.gender() != null ? request.gender().trim() : null);
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setAddress(request.address() != null ? request.address().trim() : null);
        employee.setDesignation(request.designation().trim());
        employee.setJoiningDate(request.joiningDate());
        employee.setEmploymentType(request.employmentType());
        employee.setSalary(request.salary());
        employee.setEmploymentStatus(request.employmentStatus());
        employeeRepository.save(employee);

        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "UPDATE_EMPLOYEE", "EMPLOYEE", employee.getEmployeeCode(),
            "Updated employee details for " + employee.getFullName());

        return toDto(employee);
    }

    @Transactional
    public EmployeeResponse updateOwnProfile(Long userId, UpdateOwnProfileRequest request) {
        Employee employee = employeeRepository.findByUserId(userId)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee profile not found."));

        employee.setFullName(request.fullName().trim());
        employee.setPhone(request.phone().trim());
        employee.setGender(request.gender() != null ? request.gender().trim() : null);
        employee.setDateOfBirth(request.dateOfBirth());
        employee.setAddress(request.address() != null ? request.address().trim() : null);
        employeeRepository.save(employee);

        User user = employee.getUser();
        user.setFullName(request.fullName().trim());
        userRepository.save(user);

        auditService.log(user, "UPDATE_OWN_PROFILE", "EMPLOYEE", employee.getEmployeeCode(), "Updated personal profile");
        return toDto(employee);
    }

    @Transactional
    public void deleteOrDeactivate(Long actorUserId, Long id, boolean permanent) {
        Employee employee = employeeRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Employee not found."));
        User actor = userRepository.findById(actorUserId).orElse(null);

        if (permanent) {
            User linkedUser = employee.getUser();
            String code = employee.getEmployeeCode();
            String name = employee.getFullName();
            employeeRepository.delete(employee);
            userRepository.delete(linkedUser);
            auditService.log(actor, "DELETE_EMPLOYEE", "EMPLOYEE", code, "Removed employee record for " + name);
        } else {
            employee.setEmploymentStatus(EmploymentStatus.INACTIVE);
            employee.getUser().setActive(false);
            employeeRepository.save(employee);
            userRepository.save(employee.getUser());
            auditService.log(actor, "DEACTIVATE_EMPLOYEE", "EMPLOYEE", employee.getEmployeeCode(),
                "Deactivated employee " + employee.getFullName());
        }
    }

    public void initializeLeaveBalances(Employee employee, int year) {
        List<LeaveType> leaveTypes = leaveTypeRepository.findAllByActiveTrueOrderByIdAsc();
        for (LeaveType lt : leaveTypes) {
            if (leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndLeaveYear(employee.getId(), lt.getId(), year).isEmpty()) {
                LeaveBalance bal = new LeaveBalance();
                bal.setEmployee(employee);
                bal.setLeaveType(lt);
                bal.setLeaveYear(year);
                bal.setAllocatedDays(lt.getDefaultAnnualDays());
                bal.setUsedDays(0);
                bal.setRemainingDays(lt.getDefaultAnnualDays());
                leaveBalanceRepository.save(bal);
            }
        }
    }

    public EmployeeResponse toDto(Employee e) {
        return new EmployeeResponse(
            e.getId(),
            e.getUser().getId(),
            e.getEmployeeCode(),
            e.getFullName(),
            e.getEmail(),
            e.getPhone(),
            e.getGender(),
            e.getDateOfBirth(),
            e.getAddress(),
            e.getDepartment().getId(),
            e.getDepartment().getCode(),
            e.getDepartment().getName(),
            e.getDesignation(),
            e.getJoiningDate(),
            e.getEmploymentType(),
            e.getSalary(),
            e.getEmploymentStatus(),
            e.getUser().isActive(),
            e.getCreatedAt()
        );
    }

    private String generateNextEmployeeCode(int year) {
        long seq = employeeRepository.count() + 1;
        String candidate = String.format("EMP-%d-%04d", year, seq);
        while (employeeRepository.existsByEmployeeCodeIgnoreCase(candidate)) {
            seq++;
            candidate = String.format("EMP-%d-%04d", year, seq);
        }
        return candidate;
    }
}
