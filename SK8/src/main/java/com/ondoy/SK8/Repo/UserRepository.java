package com.ondoy.SK8.Repo;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

import com.ondoy.SK8.Model.AppUser;

public interface UserRepository extends JpaRepository<AppUser, Long> {
    Optional<AppUser> findByUsername(String username);
    Optional<AppUser> findByEmail(String email);
    boolean existsByUsername(String username);
    boolean existsByEmail(String email);
}