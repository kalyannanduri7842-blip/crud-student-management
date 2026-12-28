package com.staffora.repository;

import com.staffora.domain.entity.Employee;
import com.staffora.domain.enums.EmploymentStatus;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface EmployeeRepository extends JpaRepository<Employee, Long> {
    Optional<Employee> findByUserId(Long userId);
    Optional<Employee> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    boolean existsByEmployeeCodeIgnoreCase(String employeeCode);
    long countByDepartmentId(Long departmentId);
    long countByEmploymentStatus(EmploymentStatus status);
    List<Employee> findTop5ByOrderByCreatedAtDesc();

    @EntityGraph(attributePaths = {"department", "user"})
    @Query("""
        SELECT e FROM Employee e
        WHERE (:q IS NULL OR :q = '' OR
               LOWER(e.fullName) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(e.email) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(e.employeeCode) LIKE LOWER(CONCAT('%', :q, '%')) OR
               LOWER(e.designation) LIKE LOWER(CONCAT('%', :q, '%')))
          AND (:departmentId IS NULL OR e.department.id = :departmentId)
          AND (:designation IS NULL OR :designation = '' OR LOWER(e.designation) = LOWER(:designation))
          AND (:status IS NULL OR e.employmentStatus = :status)
        """)
    Page<Employee> searchEmployees(
        @Param("q") String q,
        @Param("departmentId") Long departmentId,
        @Param("designation") String designation,
        @Param("status") EmploymentStatus status,
        Pageable pageable
    );

    @EntityGraph(attributePaths = {"department"})
    List<Employee> findAllByOrderByFullNameAsc();
}
