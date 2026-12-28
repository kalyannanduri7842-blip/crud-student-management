package com.staffora.security;

import com.staffora.repository.UserRepository;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class StafforaUserDetailsService implements UserDetailsService {

    private final UserRepository userRepository;

    public StafforaUserDetailsService(UserRepository userRepository) {
        this.userRepository = userRepository;
    }

    @Override
    public UserDetails loadUserByUsername(String email) throws UsernameNotFoundException {
        return userRepository.findByEmailIgnoreCase(email)
            .map(StafforaUserDetails::new)
            .orElseThrow(() -> new UsernameNotFoundException("User not found: " + email));
    }
}
