package com.tixgo.api.controller;

import com.tixgo.api.dto.request.ForgotPasswordRequest;
import com.tixgo.api.dto.request.LoginRequest;
import com.tixgo.api.dto.request.ResetPasswordRequest;
import com.tixgo.api.dto.request.SignupRequest;
import com.tixgo.api.dto.response.JwtResponse;
import com.tixgo.api.dto.response.MessageResponse;
import com.tixgo.api.model.Role;
import com.tixgo.api.model.User;
import com.tixgo.api.repository.UserRepository;
import com.tixgo.api.security.JwtUtils;
import com.tixgo.api.service.EmailService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.Authentication;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.stream.Collectors;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/auth")
public class AuthController {
    @Autowired
    AuthenticationManager authenticationManager;

    @Autowired
    UserRepository userRepository;

    @Autowired
    PasswordEncoder encoder;

    @Autowired
    JwtUtils jwtUtils;

    @Autowired
    EmailService emailService;

    @PostMapping("/signin")
    public ResponseEntity<?> authenticateUser(@RequestBody LoginRequest loginRequest) {
        System.out.println("Login attempt for: " + loginRequest.getUsername());
        try {
            Authentication authentication = authenticationManager.authenticate(
                    new UsernamePasswordAuthenticationToken(loginRequest.getUsername(), loginRequest.getPassword()));

            SecurityContextHolder.getContext().setAuthentication(authentication);
            String jwt = jwtUtils.generateJwtToken(authentication);

            User userDetails = (User) authentication.getPrincipal();
            List<String> roles = userDetails.getAuthorities().stream()
                    .map(item -> item.getAuthority())
                    .collect(Collectors.toList());

            System.out.println("Login successful for: " + loginRequest.getUsername());
            return ResponseEntity.ok(new JwtResponse(jwt,
                    userDetails.getId(),
                    userDetails.getUsername(),
                    userDetails.getEmail(),
                    roles));
        } catch (BadCredentialsException e) {
            System.out.println("Login failed (Bad Credentials) for: " + loginRequest.getUsername());
            return ResponseEntity.status(401).body(new MessageResponse("Username atau Password salah!"));
        } catch (Exception e) {
            System.out.println(
                    "Login failed (Internal Error) for: " + loginRequest.getUsername() + " - " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(new MessageResponse("Terjadi kesalahan internal: " + e.getMessage()));
        }
    }

    @PostMapping("/signup")
    public ResponseEntity<?> registerUser(@RequestBody SignupRequest signUpRequest) {
        if (userRepository.existsByUsername(signUpRequest.getUsername())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Username sudah digunakan. Silakan pilih username lain."));
        }

        if (userRepository.existsByEmail(signUpRequest.getEmail())) {
            return ResponseEntity
                    .badRequest()
                    .body(new MessageResponse("Error: Email sudah terdaftar. Silakan gunakan email lain atau login."));
        }

        try {
            // Determine role case-insensitively
            Role role = Role.CUSTOMER;
            if (signUpRequest.getRole() != null && signUpRequest.getRole().trim().equalsIgnoreCase("admin")) {
                role = Role.ADMIN;
            }

            // Create new user's account
            User user = User.builder()
                    .username(signUpRequest.getUsername())
                    .email(signUpRequest.getEmail())
                    .password(encoder.encode(signUpRequest.getPassword()))
                    .role(role)
                    .enabled(true)
                    .build();

            userRepository.save(user);

            return ResponseEntity.ok(new MessageResponse("Registrasi berhasil! Silakan login."));
        } catch (Exception e) {
            e.printStackTrace();
            return ResponseEntity.status(500)
                    .body(new MessageResponse("Error: Gagal mendaftarkan user. " + e.getMessage()));
        }
    }

    @PostMapping("/forgot-password")
    public ResponseEntity<?> forgotPassword(@RequestBody ForgotPasswordRequest request) {
        return userRepository.findByEmail(request.getEmail())
                .map(user -> {
                    try {
                        String token = java.util.UUID.randomUUID().toString();
                        user.setResetToken(token);
                        userRepository.save(user);
                        emailService.sendResetPasswordEmail(user.getEmail(), token);
                        return ResponseEntity
                                .ok(new MessageResponse("Email reset password telah dikirim. Cek inbox/spam Anda."));
                    } catch (Exception e) {
                        e.printStackTrace();
                        return ResponseEntity.status(500).body(
                                new MessageResponse("Error: Gagal mengirim email. Pastikan konfigurasi SMTP benar."));
                    }
                })
                .orElse(ResponseEntity.badRequest().body(new MessageResponse("Error: Email tidak ditemukan!")));
    }

    @PostMapping("/reset-password")
    public ResponseEntity<?> resetPassword(@RequestBody ResetPasswordRequest request) {
        return userRepository.findByResetToken(request.getToken())
                .map(user -> {
                    user.setPassword(encoder.encode(request.getNewPassword()));
                    user.setResetToken(null);
                    userRepository.save(user);
                    return ResponseEntity
                            .ok(new MessageResponse("Password berhasil diubah. Silakan login dengan password baru."));
                })
                .orElse(ResponseEntity.badRequest().body(new MessageResponse("Error: Token invalid atau kadaluarsa!")));
    }
}
