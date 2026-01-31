package com.tixgo.api.controller;

import com.tixgo.api.model.User;
import com.tixgo.api.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

@CrossOrigin(origins = "*", maxAge = 3600)
@RestController
@RequestMapping("/api/users")
public class UserController {

    @Autowired
    private UserRepository userRepository;

    @GetMapping("/profile")
    public ResponseEntity<?> getProfile() {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        // Reload from DB to get latest
        User currentUser = userRepository.findById(user.getId()).orElseThrow();
        return ResponseEntity.ok(currentUser);
    }

    @PutMapping("/profile")
    public ResponseEntity<?> updateProfile(@RequestBody User userDetails) {
        User user = (User) SecurityContextHolder.getContext().getAuthentication().getPrincipal();
        User currentUser = userRepository.findById(user.getId()).orElseThrow();

        if (userDetails.getFullName() != null)
            currentUser.setFullName(userDetails.getFullName());
        if (userDetails.getPhoneNumber() != null)
            currentUser.setPhoneNumber(userDetails.getPhoneNumber());
        if (userDetails.getDomicile() != null)
            currentUser.setDomicile(userDetails.getDomicile());
        if (userDetails.getProfilePicture() != null)
            currentUser.setProfilePicture(userDetails.getProfilePicture());

        userRepository.save(currentUser);
        return ResponseEntity.ok(currentUser);
    }
}
