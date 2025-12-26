package com.example.social_network.cotroller;

import com.example.social_network.dto.UserDTO;
import com.example.social_network.dto.CreateUserRequest;
import com.example.social_network.service.UserService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/users")
@CrossOrigin(origins = "http://localhost:3000")
public class UserController {

    private static final Logger logger = Logger.getLogger(UserController.class.getName());

    @Autowired
    private UserService userService;

    @PostMapping
    public ResponseEntity<UserDTO> createUser(@Valid @RequestBody CreateUserRequest request) {
        UserDTO user = userService.createUser(request);
        return ResponseEntity.ok(user);
    }

    @GetMapping("/{id}")
    public ResponseEntity<UserDTO> getUserById(@PathVariable(value = "id") Long id) {
        UserDTO user = userService.getUserById(id);
        return ResponseEntity.ok(user);
    }

    @GetMapping
    public ResponseEntity<List<UserDTO>> getAllUsers(@RequestParam(value = "search", required = false) String search) {
        logger.info("=== getAllUsers called ===");
        logger.info("Search parameter: " + search);
        
        try {
            List<UserDTO> users;
            // Если параметр search передан и не пустой - используем поиск
            if (search != null && !search.trim().isEmpty()) {
                logger.info("Calling searchUsers with query: " + search);
                users = userService.searchUsers(search.trim());
            } else {
                // Иначе возвращаем всех пользователей (как было раньше)
                logger.info("Calling getAllUsers (no search parameter)");
                users = userService.getAllUsers();
            }
            logger.info("Returning " + users.size() + " users");
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            logger.severe("=== ERROR in getAllUsers ===");
            logger.severe("Error: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }
    
    @GetMapping("/search")
    public ResponseEntity<List<UserDTO>> searchUsers(@RequestParam String q) {
        logger.info("=== searchUsers endpoint called with query: " + q + " ===");
        try {
            List<UserDTO> users = userService.searchUsers(q);
            return ResponseEntity.ok(users);
        } catch (Exception e) {
            logger.severe("=== ERROR in searchUsers ===");
            logger.severe("Error: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @PutMapping("/{id}")
    public ResponseEntity<UserDTO> updateUser(@PathVariable(value = "id") Long id, @Valid @RequestBody CreateUserRequest request) {
        UserDTO user = userService.updateUser(id, request);
        return ResponseEntity.ok(user);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deleteUser(@PathVariable(value = "id") Long id) {
        userService.deleteUser(id);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/me")
    public ResponseEntity<UserDTO> getCurrentUser(org.springframework.security.core.Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            throw new RuntimeException("User not authenticated");
        }
        String username = authentication.getName();
        UserDTO user = userService.getUserByUsername(username);
        return ResponseEntity.ok(user);
    }
}