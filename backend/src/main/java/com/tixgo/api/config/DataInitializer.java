package com.tixgo.api.config;

import com.tixgo.api.model.Role;
import com.tixgo.api.model.User;
import com.tixgo.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
public class DataInitializer implements CommandLineRunner {

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) throws Exception {
        String adminIdentifier = "admin";
        String adminEmail = "admin@tixgo.com";

        // Find all users that match 'admin' username OR 'admin@tixgo.com' email
        java.util.List<User> existingAdmins = userRepository.findAllByUsernameOrEmail(adminIdentifier, adminEmail);

        if (existingAdmins.isEmpty()) {
            User admin = User.builder()
                    .username(adminIdentifier)
                    .email(adminEmail)
                    .password(passwordEncoder.encode("admin"))
                    .role(Role.ADMIN)
                    .enabled(true)
                    .build();
            userRepository.save(admin);
            System.out.println("Admin user created.");
        } else {
            // Keep the first one, delete the rest
            User primeAdmin = existingAdmins.get(0);

            // Fix attributes of the prime admin just in case
            primeAdmin.setUsername(adminIdentifier);
            primeAdmin.setEmail(adminEmail);
            primeAdmin.setPassword(passwordEncoder.encode("admin"));
            primeAdmin.setRole(Role.ADMIN);
            primeAdmin.setEnabled(true);
            userRepository.save(primeAdmin);

            if (existingAdmins.size() > 1) {
                System.out.println("Found " + existingAdmins.size() + " duplicate admin accounts. Cleaning up...");
                for (int i = 1; i < existingAdmins.size(); i++) {
                    userRepository.delete(existingAdmins.get(i));
                }
            }
            System.out.println("Admin user synchronized.");
        }
    }
}
