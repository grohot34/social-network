package com.example.social_network.service;

import com.example.social_network.kafka.KafkaProducerService;
import com.example.social_network.kafka.UserEvent;
import com.example.social_network.model.User;
import com.example.social_network.dto.UserDTO;
import com.example.social_network.dto.CreateUserRequest;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.CachePut;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.logging.Logger;
import java.util.stream.Collectors;

@Service
public class UserService {

    private static final Logger logger = Logger.getLogger(UserService.class.getName());

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Autowired
    private UserRepository userRepository;

    public UserDTO createUser(CreateUserRequest request) {
        if (userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        User user = new User();
        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        User savedUser = userRepository.save(user);

        UserEvent userEvent = new UserEvent("CREATED", savedUser.getId(),
                savedUser.getUsername(), savedUser.getEmail());
        kafkaProducerService.sendUserEvent(userEvent);
        return convertToDTO(savedUser);
    }

    @Cacheable(value = "users", key = "#id")
    public UserDTO getUserById(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));
        return convertToDTO(user);
    }

    @Cacheable(value = "users", key = "'username:' + #username")
    public UserDTO getUserByUsername(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found with username: " + username));
        return convertToDTO(user);
    }

    public List<UserDTO> getAllUsers() {
        logger.info("UserService.getAllUsers called");
        try {
            List<User> allUsers = userRepository.findAll();
            logger.info("Found " + allUsers.size() + " users in repository");
            
            List<UserDTO> result = allUsers.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
            
            logger.info("Converted " + result.size() + " users to DTOs");
            return result;
        } catch (Exception e) {
            logger.severe("ERROR in getAllUsers: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    public List<UserDTO> searchUsers(String query) {
        logger.info("UserService.searchUsers called with query: " + query);
        try {
            if (query == null || query.trim().isEmpty()) {
                logger.info("Query is empty, returning all users");
                return getAllUsers();
            }
            
            List<User> foundUsers = userRepository.searchUsers(query.trim());
            logger.info("Found " + foundUsers.size() + " users matching query");
            
            return foundUsers.stream()
                    .map(this::convertToDTO)
                    .collect(Collectors.toList());
        } catch (Exception e) {
            logger.severe("ERROR in searchUsers: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @CachePut(value = "users", key = "#id")
    public UserDTO updateUser(Long id, CreateUserRequest request) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        if (!user.getUsername().equals(request.getUsername()) &&
                userRepository.existsByUsername(request.getUsername())) {
            throw new RuntimeException("Username already exists");
        }
        if (!user.getEmail().equals(request.getEmail()) &&
                userRepository.existsByEmail(request.getEmail())) {
            throw new RuntimeException("Email already exists");
        }

        user.setUsername(request.getUsername());
        user.setEmail(request.getEmail());
        user.setFirstName(request.getFirstName());
        user.setLastName(request.getLastName());

        User updatedUser = userRepository.save(user);

        UserEvent userEvent = new UserEvent("UPDATED", updatedUser.getId(),
                updatedUser.getUsername(), updatedUser.getEmail());
        kafkaProducerService.sendUserEvent(userEvent);
        return convertToDTO(updatedUser);
    }

    @CacheEvict(value = "users", key = "#id")
    public void deleteUser(Long id) {
        User user = userRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + id));

        userRepository.deleteById(id);

        UserEvent userEvent = new UserEvent("DELETED", user.getId(),
                user.getUsername(), user.getEmail());
        kafkaProducerService.sendUserEvent(userEvent);
    }

    private UserDTO convertToDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getCreatedAt()
        );
    }
}