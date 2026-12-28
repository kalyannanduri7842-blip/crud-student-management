package com.staffora.repository;

import com.staffora.domain.entity.User;
import com.staffora.domain.enums.Role;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByEmailIgnoreCase(String email);
    boolean existsByEmailIgnoreCase(String email);
    List<User> findAllByRoleAndActiveTrue(Role role);
    List<User> findAllByActiveTrue();
}
