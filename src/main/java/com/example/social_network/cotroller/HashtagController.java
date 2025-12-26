package com.example.social_network.cotroller;

import com.example.social_network.dto.PostDTO;
import com.example.social_network.model.Hashtag;
import com.example.social_network.model.Post;
import com.example.social_network.repository.HashtagRepository;
import com.example.social_network.service.HashtagService;
import com.example.social_network.service.PostService;
import com.example.social_network.service.SubscriptionService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.*;
import java.util.stream.Collectors;

@RestController
@RequestMapping("/api/hashtags")
@CrossOrigin(origins = "http://localhost:3000")
public class HashtagController {

    @Autowired
    private HashtagService hashtagService;

    @Autowired
    private PostService postService;

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private HashtagRepository hashtagRepository;

    @GetMapping("/popular")
    public ResponseEntity<List<Map<String, Object>>> getPopularHashtags(
            @RequestParam(value = "limit", defaultValue = "10") int limit) {
        try {
            List<Hashtag> hashtags = hashtagService.getPopularHashtags(limit);
            List<Map<String, Object>> result = hashtags.stream()
                    .map(h -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", h.getId());
                        map.put("name", h.getName());
                        // Используем отдельный запрос для подсчета, чтобы избежать ConcurrentModificationException
                        Long postCount = hashtagRepository.countPostsByHashtagId(h.getId());
                        map.put("postCount", postCount != null ? postCount : 0L);
                        return map;
                    })
                    .collect(Collectors.toList());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("Error getting popular hashtags: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/search")
    public ResponseEntity<List<Map<String, Object>>> searchHashtags(@RequestParam(value = "q") String q) {
        try {
            List<Hashtag> hashtags = hashtagService.searchHashtags(q);
            List<Map<String, Object>> result = hashtags.stream()
                    .map(h -> {
                        Map<String, Object> map = new HashMap<>();
                        map.put("id", h.getId());
                        map.put("name", h.getName());
                        // Используем отдельный запрос для подсчета, чтобы избежать ConcurrentModificationException
                        Long postCount = hashtagRepository.countPostsByHashtagId(h.getId());
                        map.put("postCount", postCount != null ? postCount : 0L);
                        return map;
                    })
                    .collect(Collectors.toList());
            return ResponseEntity.ok(result);
        } catch (Exception e) {
            System.err.println("Error searching hashtags: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).build();
        }
    }

    @GetMapping("/{hashtag}/posts")
    public ResponseEntity<List<PostDTO>> getPostsByHashtag(
            @PathVariable(value = "hashtag") String hashtag,
            Authentication authentication) {
        try {
            System.err.println("Getting posts for hashtag: " + hashtag);
            
            final Long currentUserId;
            if (authentication != null && authentication.isAuthenticated()) {
                currentUserId = subscriptionService.getCurrentUserId(authentication.getName());
                System.err.println("Current user ID: " + currentUserId);
            } else {
                currentUserId = null;
                System.err.println("No authenticated user");
            }
            
            List<Post> posts = hashtagService.getPostsByHashtag(hashtag);
            System.err.println("Found " + (posts != null ? posts.size() : 0) + " posts for hashtag: " + hashtag);
            
            if (posts == null || posts.isEmpty()) {
                return ResponseEntity.ok(new java.util.ArrayList<>());
            }
            
            List<PostDTO> postDTOs = posts.stream()
                    .map(post -> {
                        try {
                            return postService.getPostById(post.getId(), currentUserId);
                        } catch (Exception e) {
                            System.err.println("Error getting post " + post.getId() + ": " + e.getMessage());
                            e.printStackTrace();
                            return null;
                        }
                    })
                    .filter(dto -> dto != null)
                    .collect(Collectors.toList());
            
            System.err.println("Converted to " + postDTOs.size() + " DTOs");
            return ResponseEntity.ok(postDTOs);
        } catch (Exception e) {
            System.err.println("Error getting posts by hashtag '" + hashtag + "': " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.status(500).body(new java.util.ArrayList<>());
        }
    }
}

