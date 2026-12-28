package com.staffora.repository;

import com.staffora.domain.entity.LeaveType;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LeaveTypeRepository extends JpaRepository<LeaveType, Long> {
    Optional<LeaveType> findByCodeIgnoreCase(String code);
    List<LeaveType> findAllByActiveTrueOrderByIdAsc();
}
