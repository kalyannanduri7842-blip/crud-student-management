package com.staffora.repository;

import com.staffora.domain.entity.LeaveBalance;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.EntityGraph;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaveBalanceRepository extends JpaRepository<LeaveBalance, Long> {
    @EntityGraph(attributePaths = {"leaveType", "employee", "employee.department"})
    List<LeaveBalance> findAllByEmployeeIdAndLeaveYearOrderByLeaveTypeIdAsc(Long employeeId, int leaveYear);

    Optional<LeaveBalance> findByEmployeeIdAndLeaveTypeIdAndLeaveYear(Long employeeId, Long leaveTypeId, int leaveYear);

    @EntityGraph(attributePaths = {"leaveType", "employee", "employee.department"})
    List<LeaveBalance> findAllByLeaveYearOrderByEmployeeFullNameAscLeaveTypeIdAsc(int leaveYear);
}
