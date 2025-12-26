package com.example.social_network.cotroller;

import com.example.social_network.dto.SubscriptionDTO;
import com.example.social_network.dto.UserDTO;
import com.example.social_network.dto.UserSubscriptionDTO;
import com.example.social_network.service.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/subscriptions")
@CrossOrigin(origins = "http://localhost:3000")
public class SubscriptionController {

    @Autowired
    private SubscriptionService subscriptionService;

    @PostMapping("/{userId}")
    public ResponseEntity<SubscriptionDTO> subscribe(
            @PathVariable("userId") Long userId,
            Authentication authentication) {
        String username = authentication.getName();
        SubscriptionDTO subscription = subscriptionService.subscribe(userId, username);
        return ResponseEntity.ok(subscription);
    }

    @DeleteMapping("/{userId}")
    public ResponseEntity<Void> unsubscribe(
            @PathVariable("userId") Long userId,
            Authentication authentication) {
        String username = authentication.getName();
        subscriptionService.unsubscribe(userId, username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<UserSubscriptionDTO> getUserSubscriptionInfo(
            @PathVariable("userId") Long userId,
            Authentication authentication) {
        try {
            Long currentUserId = null;
            if (authentication != null && authentication.isAuthenticated()) {
                currentUserId = subscriptionService.getCurrentUserId(authentication.getName());
            }
            UserSubscriptionDTO info = subscriptionService.getUserSubscriptionInfo(userId, currentUserId);
            return ResponseEntity.ok(info);
        } catch (Exception e) {
            System.err.println("Error getting subscription info for user " + userId + ": " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/user/{userId}/followers")
    public ResponseEntity<List<UserDTO>> getFollowers(
            @PathVariable("userId") Long userId) {
        try {
            List<UserDTO> followers = subscriptionService.getFollowers(userId);
            return ResponseEntity.ok(followers);
        } catch (Exception e) {
            System.err.println("Error getting followers for user " + userId + ": " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/user/{userId}/following")
    public ResponseEntity<List<UserDTO>> getFollowing(
            @PathVariable("userId") Long userId) {
        try {
            List<UserDTO> following = subscriptionService.getFollowing(userId);
            return ResponseEntity.ok(following);
        } catch (Exception e) {
            System.err.println("Error getting following for user " + userId + ": " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/check/{userId}")
    public ResponseEntity<Boolean> checkSubscription(
            @PathVariable("userId") Long userId,
            Authentication authentication) {
        if (authentication == null || !authentication.isAuthenticated()) {
            return ResponseEntity.ok(false);
        }
        Long currentUserId = subscriptionService.getCurrentUserId(authentication.getName());
        if (currentUserId == null) {
            return ResponseEntity.ok(false);
        }
        boolean isSubscribed = subscriptionService.isSubscribed(currentUserId, userId);
        return ResponseEntity.ok(isSubscribed);
    }
}

