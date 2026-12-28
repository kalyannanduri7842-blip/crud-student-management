package com.staffora.config;

import com.staffora.domain.entity.*;
import com.staffora.domain.enums.*;
import com.staffora.repository.*;
import com.staffora.service.AttendanceService;
import com.staffora.service.EmployeeService;
import java.math.BigDecimal;
import java.time.Instant;
import java.time.LocalDate;
import java.time.LocalTime;
import java.time.Year;
import java.time.ZoneId;
import java.util.List;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

@Component
public class StafforaDataInitializer implements CommandLineRunner {

    private final UserRepository userRepository;
    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final LeaveTypeRepository leaveTypeRepository;
    private final AttendanceRepository attendanceRepository;
    private final LeaveRequestRepository leaveRequestRepository;
    private final LeaveBalanceRepository leaveBalanceRepository;
    private final NotificationRepository notificationRepository;
    private final AuditLogRepository auditLogRepository;
    private final EmployeeService employeeService;
    private final AttendanceService attendanceService;
    private final PasswordEncoder passwordEncoder;

    private final String adminEmail;
    private final String adminPassword;
    private final String demoEmployeeEmail;
    private final String demoEmployeePassword;
    private final boolean seedDemo;

    public StafforaDataInitializer(
        UserRepository userRepository,
        DepartmentRepository departmentRepository,
        EmployeeRepository employeeRepository,
        LeaveTypeRepository leaveTypeRepository,
        AttendanceRepository attendanceRepository,
        LeaveRequestRepository leaveRequestRepository,
        LeaveBalanceRepository leaveBalanceRepository,
        NotificationRepository notificationRepository,
        AuditLogRepository auditLogRepository,
        EmployeeService employeeService,
        AttendanceService attendanceService,
        PasswordEncoder passwordEncoder,
        @Value("${staffora.admin.email:admin@gmail.com}") String adminEmail,
        @Value("${staffora.admin.password:}") String adminPassword,
        @Value("${staffora.admin.demo-employee-email:employee@gmail.com}") String demoEmployeeEmail,
        @Value("${staffora.admin.demo-employee-password:}") String demoEmployeePassword,
        @Value("${staffora.admin.seed-demo:true}") boolean seedDemo
    ) {
        this.userRepository = userRepository;
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.leaveTypeRepository = leaveTypeRepository;
        this.attendanceRepository = attendanceRepository;
        this.leaveRequestRepository = leaveRequestRepository;
        this.leaveBalanceRepository = leaveBalanceRepository;
        this.notificationRepository = notificationRepository;
        this.auditLogRepository = auditLogRepository;
        this.employeeService = employeeService;
        this.attendanceService = attendanceService;
        this.passwordEncoder = passwordEncoder;
        this.adminEmail = adminEmail;
        this.adminPassword = adminPassword;
        this.demoEmployeeEmail = demoEmployeeEmail;
        this.demoEmployeePassword = demoEmployeePassword;
        this.seedDemo = seedDemo;
    }

    @Override
    @Transactional
    public void run(String... args) {
        seedLeaveTypes();
        seedDepartments();
        User admin = ensureAdminAccount();

        if (seedDemo && employeeRepository.count() == 0) {
            seedDemoWorkforce(admin);
        }
    }

    private void seedLeaveTypes() {
        if (leaveTypeRepository.count() > 0) {
            return;
        }
        leaveTypeRepository.saveAll(List.of(
            createLeaveType("CL", "Casual Leave", 12, "Personal errands, urgent household matters, and short breaks."),
            createLeaveType("SL", "Sick Leave", 10, "Medical recovery, clinic visits, and health rest days."),
            createLeaveType("EL", "Earned Leave", 18, "Planned annual vacation and accrued paid time off."),
            createLeaveType("PL", "Personal Leave", 5, "Family events, relocation, or discretionary time off.")
        ));
    }

    private LeaveType createLeaveType(String code, String name, int days, String desc) {
        LeaveType lt = new LeaveType();
        lt.setCode(code);
        lt.setName(name);
        lt.setDefaultAnnualDays(days);
        lt.setDescription(desc);
        lt.setActive(true);
        return lt;
    }

    private void seedDepartments() {
        if (departmentRepository.count() > 0) {
            return;
        }
        departmentRepository.saveAll(List.of(
            createDept("IT", "Information Technology", "Software engineering, cloud infrastructure, and enterprise systems.", "Vikram Malhotra"),
            createDept("HR", "Human Resources", "Talent operations, employee relations, payroll coordination, and compliance.", "Nandini Rao"),
            createDept("FIN", "Finance", "Corporate accounting, financial planning, treasury, and vendor billing.", "Suresh Iyer"),
            createDept("MKT", "Marketing", "Brand communications, digital campaigns, and product marketing.", "Ananya Sharma"),
            createDept("SLS", "Sales", "Enterprise client acquisition, account management, and revenue growth.", "Rohan Deshmukh"),
            createDept("OPS", "Operations", "Business process delivery, facilities management, and logistics.", "Meera Nair")
        ));
    }

    private Department createDept(String code, String name, String desc, String manager) {
        Department d = new Department();
        d.setCode(code);
        d.setName(name);
        d.setDescription(desc);
        d.setManagerName(manager);
        d.setActive(true);
        return d;
    }

    private User ensureAdminAccount() {
        return userRepository.findByEmailIgnoreCase(adminEmail).orElseGet(() -> {
            String effectivePwd = (adminPassword != null && !adminPassword.isBlank()) ? adminPassword : "Admin@123";
            User admin = new User();
            admin.setEmail(adminEmail.toLowerCase());
            admin.setPasswordHash(passwordEncoder.encode(effectivePwd));
            admin.setFullName("Nandini Rao (HR Admin)");
            admin.setRole(Role.ADMIN);
            admin.setActive(true);
            return userRepository.save(admin);
        });
    }

    private void seedDemoWorkforce(User admin) {
        Department it = departmentRepository.findByCodeIgnoreCase("IT").orElseThrow();
        Department hr = departmentRepository.findByCodeIgnoreCase("HR").orElseThrow();
        Department fin = departmentRepository.findByCodeIgnoreCase("FIN").orElseThrow();
        Department mkt = departmentRepository.findByCodeIgnoreCase("MKT").orElseThrow();
        Department sls = departmentRepository.findByCodeIgnoreCase("SLS").orElseThrow();
        Department ops = departmentRepository.findByCodeIgnoreCase("OPS").orElseThrow();

        String empPwd = (demoEmployeePassword != null && !demoEmployeePassword.isBlank()) ? demoEmployeePassword : "Employee@123";

        Employee primary = createEmployee(
            "EMP-2025-0001", "Rajesh Kumar", demoEmployeeEmail, empPwd,
            "+91 98450 11223", "Male", LocalDate.of(1997, 5, 14),
            "42 Indiranagar 2nd Stage, Bengaluru 560038",
            it, "Senior Software Engineer", LocalDate.of(2023, 3, 15),
            EmploymentType.FULL_TIME, new BigDecimal("92000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp2 = createEmployee(
            "EMP-2025-0002", "Priya Menon", "priya.menon@staffora.com", empPwd,
            "+91 98450 22334", "Female", LocalDate.of(1995, 9, 21),
            "18 Koramangala 4th Block, Bengaluru 560034",
            hr, "HR Operations Specialist", LocalDate.of(2022, 8, 1),
            EmploymentType.FULL_TIME, new BigDecimal("68000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp3 = createEmployee(
            "EMP-2025-0003", "Amitabh Verma", "amitabh.verma@staffora.com", empPwd,
            "+91 98450 33445", "Male", LocalDate.of(1993, 11, 4),
            "77 Jayanagar 3rd Block, Bengaluru 560011",
            fin, "Senior Financial Analyst", LocalDate.of(2021, 6, 10),
            EmploymentType.FULL_TIME, new BigDecimal("84000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp4 = createEmployee(
            "EMP-2025-0004", "Sneha Kulkarni", "sneha.kulkarni@staffora.com", empPwd,
            "+91 98450 44556", "Female", LocalDate.of(1998, 2, 18),
            "14 HSR Layout Sector 2, Bengaluru 560102",
            mkt, "Product Marketing Lead", LocalDate.of(2024, 1, 8),
            EmploymentType.FULL_TIME, new BigDecimal("74000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp5 = createEmployee(
            "EMP-2025-0005", "Karthik Nair", "karthik.nair@staffora.com", empPwd,
            "+91 98450 55667", "Male", LocalDate.of(1996, 7, 29),
            "9 Whitefield Main Road, Bengaluru 560066",
            sls, "Enterprise Account Executive", LocalDate.of(2023, 10, 12),
            EmploymentType.FULL_TIME, new BigDecimal("78000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp6 = createEmployee(
            "EMP-2025-0006", "Divya Krishnan", "divya.krishnan@staffora.com", empPwd,
            "+91 98450 66778", "Female", LocalDate.of(1994, 12, 6),
            "51 Malleshwaram West, Bengaluru 560003",
            ops, "Operations Coordinator", LocalDate.of(2022, 4, 20),
            EmploymentType.FULL_TIME, new BigDecimal("64000.00"), EmploymentStatus.ON_LEAVE
        );
        Employee emp7 = createEmployee(
            "EMP-2025-0007", "Siddharth Joshi", "siddharth.joshi@staffora.com", empPwd,
            "+91 98450 77889", "Male", LocalDate.of(1999, 4, 9),
            "26 BTM Layout 1st Stage, Bengaluru 560068",
            it, "Backend Java Developer", LocalDate.of(2025, 2, 3),
            EmploymentType.FULL_TIME, new BigDecimal("72000.00"), EmploymentStatus.ACTIVE
        );
        Employee emp8 = createEmployee(
            "EMP-2025-0008", "Kavya Reddy", "kavya.reddy@staffora.com", empPwd,
            "+91 98450 88990", "Female", LocalDate.of(2000, 8, 25),
            "11 Banashankari 2nd Stage, Bengaluru 560070",
            it, "QA Automation Engineer", LocalDate.of(2025, 5, 19),
            EmploymentType.CONTRACT, new BigDecimal("58000.00"), EmploymentStatus.ACTIVE
        );

        ZoneId zone = attendanceService.getServerZone();
        LocalDate today = LocalDate.now(zone);
        List<Employee> activeCohort = List.of(primary, emp2, emp3, emp4, emp5, emp7, emp8);

        for (int offset = 6; offset >= 1; offset--) {
            LocalDate day = today.minusDays(offset);
            for (int idx = 0; idx < activeCohort.size(); idx++) {
                Employee emp = activeCohort.get(idx);
                if (idx == 6 && offset % 2 == 0) {
                    continue; // realistic occasional absence
                }
                boolean isLate = (idx == 4 && offset % 3 == 0);
                LocalTime checkInLocal = isLate ? LocalTime.of(9, 48) : LocalTime.of(9, 5 + idx * 3);
                LocalTime checkOutLocal = LocalTime.of(18, 10 + idx * 4);
                Instant inTime = day.atTime(checkInLocal).atZone(zone).toInstant();
                Instant outTime = day.atTime(checkOutLocal).atZone(zone).toInstant();

                Attendance att = new Attendance();
                att.setEmployee(emp);
                att.setAttendanceDate(day);
                att.setCheckInTime(inTime);
                att.setCheckOutTime(outTime);
                att.setWorkingHours(new BigDecimal("8.92"));
                att.setStatus(isLate ? AttendanceStatus.LATE : AttendanceStatus.PRESENT);
                att.setRemarks("Regular shift");
                attendanceRepository.save(att);
            }
        }

        // Seed today's attendance for colleagues while keeping primary demo employee unchecked-in so Check In works immediately
        seedTodayAttendance(emp2, today, LocalTime.of(9, 2), AttendanceStatus.PRESENT, zone);
        seedTodayAttendance(emp3, today, LocalTime.of(9, 12), AttendanceStatus.PRESENT, zone);
        seedTodayAttendance(emp4, today, LocalTime.of(9, 18), AttendanceStatus.PRESENT, zone);
        seedTodayAttendance(emp5, today, LocalTime.of(9, 44), AttendanceStatus.LATE, zone);
        seedTodayAttendance(emp7, today, LocalTime.of(9, 9), AttendanceStatus.PRESENT, zone);

        LeaveType casual = leaveTypeRepository.findByCodeIgnoreCase("CL").orElseThrow();
        LeaveType sick = leaveTypeRepository.findByCodeIgnoreCase("SL").orElseThrow();
        LeaveType earned = leaveTypeRepository.findByCodeIgnoreCase("EL").orElseThrow();

        // Pending request from Rajesh Kumar (primary employee)
        LeaveRequest lr1 = new LeaveRequest();
        lr1.setEmployee(primary);
        lr1.setLeaveType(earned);
        lr1.setStartDate(today.plusDays(6));
        lr1.setEndDate(today.plusDays(8));
        lr1.setTotalDays(3);
        lr1.setReason("Scheduled family travel out of station.");
        lr1.setStatus(LeaveStatus.PENDING);
        leaveRequestRepository.save(lr1);

        // Pending request from Sneha Kulkarni
        LeaveRequest lr2 = new LeaveRequest();
        lr2.setEmployee(emp4);
        lr2.setLeaveType(casual);
        lr2.setStartDate(today.plusDays(3));
        lr2.setEndDate(today.plusDays(4));
        lr2.setTotalDays(2);
        lr2.setReason("Attending sibling convocation ceremony.");
        lr2.setStatus(LeaveStatus.PENDING);
        leaveRequestRepository.save(lr2);

        // Approved request from Divya Krishnan (currently ON_LEAVE)
        LeaveRequest lr3 = new LeaveRequest();
        lr3.setEmployee(emp6);
        lr3.setLeaveType(earned);
        lr3.setStartDate(today.minusDays(1));
        lr3.setEndDate(today.plusDays(1));
        lr3.setTotalDays(3);
        lr3.setReason("Annual family vacation.");
        lr3.setStatus(LeaveStatus.APPROVED);
        lr3.setDecisionReason("Approved with project handover completed.");
        lr3.setReviewedBy(admin);
        lr3.setReviewedAt(Instant.now().minusSeconds(86400));
        leaveRequestRepository.save(lr3);
        deductBalance(emp6, earned, today.getYear(), 3);

        // Approved historical leave for primary employee
        LeaveRequest lr4 = new LeaveRequest();
        lr4.setEmployee(primary);
        lr4.setLeaveType(sick);
        lr4.setStartDate(today.minusDays(14));
        lr4.setEndDate(today.minusDays(13));
        lr4.setTotalDays(2);
        lr4.setReason("Seasonal viral fever and medical rest.");
        lr4.setStatus(LeaveStatus.APPROVED);
        lr4.setDecisionReason("Approved by HR Administration.");
        lr4.setReviewedBy(admin);
        lr4.setReviewedAt(Instant.now().minusSeconds(86400L * 14));
        leaveRequestRepository.save(lr4);
        deductBalance(primary, sick, today.getYear(), 2);

        // Rejected historical leave for Karthik Nair
        LeaveRequest lr5 = new LeaveRequest();
        lr5.setEmployee(emp5);
        lr5.setLeaveType(casual);
        lr5.setStartDate(today.minusDays(9));
        lr5.setEndDate(today.minusDays(8));
        lr5.setTotalDays(2);
        lr5.setReason("Short personal break during quarter-end closing.");
        lr5.setStatus(LeaveStatus.REJECTED);
        lr5.setDecisionReason("Quarter-end client renewal presentations scheduled on those dates.");
        lr5.setReviewedBy(admin);
        lr5.setReviewedAt(Instant.now().minusSeconds(86400L * 10));
        leaveRequestRepository.save(lr5);

        saveNotification(admin, "Pending Leave Approvals",
            "2 leave requests from Rajesh Kumar and Sneha Kulkarni are awaiting review.", "LEAVE", "/admin/leaves");
        saveNotification(admin, "Late Check-In Alert",
            "Karthik Nair (EMP-2025-0005) checked in at 09:44 AM today.", "ATTENDANCE", "/admin/attendance");

        saveNotification(primary.getUser(), "Leave Request Approved",
            "Your Sick Leave request (2 days) was approved by HR Administration.", "LEAVE", "/employee/leaves");
        saveNotification(primary.getUser(), "Q4 HR Policy Reminder",
            "Please review your updated leave balances and record daily check-in before 09:30 AM.", "ANNOUNCEMENT", "/employee/dashboard");

        AuditLog seedLog = new AuditLog();
        seedLog.setActorUser(admin);
        seedLog.setActorEmail(admin.getEmail());
        seedLog.setAction("SYSTEM_SEED");
        seedLog.setEntityType("SYSTEM");
        seedLog.setEntityId("STAFFORA");
        seedLog.setDetails("Initialized Staffora corporate departments, 8 employees, attendance logs, and leave workflows.");
        auditLogRepository.save(seedLog);
    }

    private Employee createEmployee(
        String code, String name, String email, String rawPassword,
        String phone, String gender, LocalDate dob, String address,
        Department dept, String designation, LocalDate joiningDate,
        EmploymentType type, BigDecimal salary, EmploymentStatus status
    ) {
        User user = new User();
        user.setEmail(email.toLowerCase());
        user.setPasswordHash(passwordEncoder.encode(rawPassword));
        user.setFullName(name);
        user.setRole(Role.EMPLOYEE);
        user.setActive(status != EmploymentStatus.INACTIVE);
        userRepository.save(user);

        Employee emp = new Employee();
        emp.setEmployeeCode(code);
        emp.setUser(user);
        emp.setDepartment(dept);
        emp.setFullName(name);
        emp.setEmail(email.toLowerCase());
        emp.setPhone(phone);
        emp.setGender(gender);
        emp.setDateOfBirth(dob);
        emp.setAddress(address);
        emp.setDesignation(designation);
        emp.setJoiningDate(joiningDate);
        emp.setEmploymentType(type);
        emp.setSalary(salary);
        emp.setEmploymentStatus(status);
        employeeRepository.save(emp);

        employeeService.initializeLeaveBalances(emp, Year.now().getValue());
        return emp;
    }

    private void seedTodayAttendance(Employee emp, LocalDate today, LocalTime time, AttendanceStatus status, ZoneId zone) {
        Attendance att = new Attendance();
        att.setEmployee(emp);
        att.setAttendanceDate(today);
        att.setCheckInTime(today.atTime(time).atZone(zone).toInstant());
        att.setWorkingHours(BigDecimal.ZERO);
        att.setStatus(status);
        att.setRemarks("Checked in");
        attendanceRepository.save(att);
    }

    private void deductBalance(Employee emp, LeaveType type, int year, int days) {
        leaveBalanceRepository.findByEmployeeIdAndLeaveTypeIdAndLeaveYear(emp.getId(), type.getId(), year)
            .ifPresent(bal -> {
                bal.setUsedDays(bal.getUsedDays() + days);
                bal.setRemainingDays(Math.max(0, bal.getAllocatedDays() - bal.getUsedDays()));
                leaveBalanceRepository.save(bal);
            });
    }

    private void saveNotification(User recipient, String title, String message, String category, String route) {
        Notification n = new Notification();
        n.setRecipient(recipient);
        n.setTitle(title);
        n.setMessage(message);
        n.setCategory(category);
        n.setTargetRoute(route);
        notificationRepository.save(n);
    }
}
