package com.tixgo.api.repository;

import com.tixgo.api.model.User;
import org.springframework.data.jpa.repository.JpaRepository;
import java.util.Optional;

public interface UserRepository extends JpaRepository<User, Long> {
    Optional<User> findByUsername(String username);

    java.util.List<User> findAllByUsername(String username);

    Optional<User> findByEmail(String email);

    Optional<User> findByResetToken(String resetToken);

    Optional<User> findByUsernameOrEmail(String username, String email);

    Optional<User> findFirstByUsernameOrEmail(String username, String email);

    java.util.List<User> findAllByUsernameOrEmail(String username, String email);

    boolean existsByUsername(String username);

    boolean existsByEmail(String email);
}
