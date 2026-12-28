package com.staffora.service;

import com.staffora.domain.entity.Department;
import com.staffora.domain.entity.User;
import com.staffora.dto.DepartmentDtos.*;
import com.staffora.exception.ApiException;
import com.staffora.repository.DepartmentRepository;
import com.staffora.repository.EmployeeRepository;
import com.staffora.repository.UserRepository;
import java.util.List;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class DepartmentService {

    private final DepartmentRepository departmentRepository;
    private final EmployeeRepository employeeRepository;
    private final UserRepository userRepository;
    private final AuditService auditService;

    public DepartmentService(
        DepartmentRepository departmentRepository,
        EmployeeRepository employeeRepository,
        UserRepository userRepository,
        AuditService auditService
    ) {
        this.departmentRepository = departmentRepository;
        this.employeeRepository = employeeRepository;
        this.userRepository = userRepository;
        this.auditService = auditService;
    }

    @Transactional(readOnly = true)
    public List<DepartmentResponse> listAll() {
        return departmentRepository.findAllByOrderByNameAsc().stream()
            .map(this::toDto)
            .toList();
    }

    @Transactional
    public DepartmentResponse create(Long actorUserId, DepartmentRequest request) {
        String code = request.code().trim().toUpperCase();
        String name = request.name().trim();
        if (departmentRepository.existsByCodeIgnoreCase(code)) {
            throw new ApiException(HttpStatus.CONFLICT, "Department code already exists: " + code);
        }
        if (departmentRepository.existsByNameIgnoreCase(name)) {
            throw new ApiException(HttpStatus.CONFLICT, "Department name already exists: " + name);
        }

        Department dept = new Department();
        dept.setCode(code);
        dept.setName(name);
        dept.setDescription(request.description() != null ? request.description().trim() : null);
        dept.setManagerName(request.managerName() != null ? request.managerName().trim() : null);
        dept.setActive(request.active() == null || request.active());
        departmentRepository.save(dept);

        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "CREATE_DEPARTMENT", "DEPARTMENT", String.valueOf(dept.getId()), "Created department " + dept.getName());
        return toDto(dept);
    }

    @Transactional
    public DepartmentResponse update(Long actorUserId, Long id, DepartmentRequest request) {
        Department dept = departmentRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));

        String code = request.code().trim().toUpperCase();
        String name = request.name().trim();
        departmentRepository.findByCodeIgnoreCase(code).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Department code already exists: " + code);
            }
        });
        departmentRepository.findByNameIgnoreCase(name).ifPresent(existing -> {
            if (!existing.getId().equals(id)) {
                throw new ApiException(HttpStatus.CONFLICT, "Department name already exists: " + name);
            }
        });

        dept.setCode(code);
        dept.setName(name);
        dept.setDescription(request.description() != null ? request.description().trim() : null);
        dept.setManagerName(request.managerName() != null ? request.managerName().trim() : null);
        if (request.active() != null) {
            dept.setActive(request.active());
        }
        departmentRepository.save(dept);

        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "UPDATE_DEPARTMENT", "DEPARTMENT", String.valueOf(dept.getId()), "Updated department " + dept.getName());
        return toDto(dept);
    }

    @Transactional
    public DepartmentResponse toggleStatus(Long actorUserId, Long id, boolean active) {
        Department dept = departmentRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        dept.setActive(active);
        departmentRepository.save(dept);

        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "STATUS_DEPARTMENT", "DEPARTMENT", String.valueOf(dept.getId()),
            dept.getName() + " marked " + (active ? "ACTIVE" : "INACTIVE"));
        return toDto(dept);
    }

    @Transactional
    public void delete(Long actorUserId, Long id) {
        Department dept = departmentRepository.findById(id)
            .orElseThrow(() -> new ApiException(HttpStatus.NOT_FOUND, "Department not found."));
        long assigned = employeeRepository.countByDepartmentId(id);
        if (assigned > 0) {
            throw new ApiException(HttpStatus.BAD_REQUEST,
                "Cannot delete department with " + assigned + " assigned employee(s). Reassign or deactivate instead.");
        }
        departmentRepository.delete(dept);
        User actor = userRepository.findById(actorUserId).orElse(null);
        auditService.log(actor, "DELETE_DEPARTMENT", "DEPARTMENT", String.valueOf(id), "Deleted department " + dept.getName());
    }

    private DepartmentResponse toDto(Department dept) {
        long count = employeeRepository.countByDepartmentId(dept.getId());
        return new DepartmentResponse(
            dept.getId(), dept.getCode(), dept.getName(),
            dept.getDescription(), dept.getManagerName(), dept.isActive(),
            count, dept.getCreatedAt()
        );
    }
}
