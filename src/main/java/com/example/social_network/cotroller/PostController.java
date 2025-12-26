package com.example.social_network.cotroller;

import com.example.social_network.dto.PostDTO;
import com.example.social_network.dto.CreatePostRequest;
import com.example.social_network.service.PostService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.logging.Logger;

@RestController
@RequestMapping("/api/posts")
@CrossOrigin(origins = "http://localhost:3000")
public class PostController {

    private static final Logger logger = Logger.getLogger(PostController.class.getName());

    @Autowired
    private PostService postService;

    @PostMapping
    public ResponseEntity<PostDTO> createPost(@Valid @RequestBody CreatePostRequest request,
                                              Authentication authentication) {
        String username = authentication.getName();
        PostDTO post = postService.createPost(request, username);
        return ResponseEntity.ok(post);
    }

    @GetMapping("/{id}")
    public ResponseEntity<PostDTO> getPostById(@PathVariable Long id,
                                                 Authentication authentication) {
        Long currentUserId = null;
        if (authentication != null && authentication.isAuthenticated()) {
            currentUserId = postService.getUserIdByUsername(authentication.getName());
        }
        PostDTO post = postService.getPostById(id, currentUserId);
        return ResponseEntity.ok(post);
    }

    @GetMapping
    public ResponseEntity<List<PostDTO>> getAllPosts(
            @RequestParam(value = "search", required = false) String search,
            Authentication authentication) {
        System.out.println("=== PostController.getAllPosts CALLED ===");
        System.out.println("Search parameter: " + search);
        System.out.println("Authentication: " + (authentication != null ? authentication.getName() : "null"));
        logger.info("=== PostController.getAllPosts CALLED ===");
        logger.info("Search parameter: " + search);
        logger.info("Authentication: " + (authentication != null ? authentication.getName() : "null"));
        
        try {
            Long currentUserId = null;
            if (authentication != null && authentication.isAuthenticated()) {
                System.out.println("Getting user ID for: " + authentication.getName());
                currentUserId = postService.getUserIdByUsername(authentication.getName());
                System.out.println("Current user ID: " + currentUserId);
            }
            
            List<PostDTO> posts;
            if (search != null && !search.trim().isEmpty()) {
                System.out.println("Calling searchPosts");
                posts = postService.searchPosts(search.trim(), currentUserId);
            } else {
                System.out.println("Calling getAllPosts");
                posts = postService.getAllPosts(currentUserId);
            }
            System.out.println("Returning " + posts.size() + " posts");
            logger.info("Returning " + posts.size() + " posts");
            return ResponseEntity.ok(posts);
        } catch (Exception e) {
            System.err.println("=== ERROR in PostController.getAllPosts ===");
            System.err.println("Error: " + e.getMessage());
            logger.severe("ERROR in getAllPosts: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @GetMapping("/user/{userId}")
    public ResponseEntity<List<PostDTO>> getPostsByUserId(@PathVariable Long userId,
                                                          Authentication authentication) {
        Long currentUserId = null;
        if (authentication != null && authentication.isAuthenticated()) {
            currentUserId = postService.getUserIdByUsername(authentication.getName());
        }
        List<PostDTO> posts = postService.getPostsByUserId(userId, currentUserId);
        return ResponseEntity.ok(posts);
    }

    @PutMapping("/{id}")
    public ResponseEntity<PostDTO> updatePost(@PathVariable Long id,
                                              @Valid @RequestBody CreatePostRequest request,
                                              Authentication authentication) {
        String username = authentication.getName();
        // Здесь можно добавить проверку, что пользователь обновляет свой пост
        PostDTO post = postService.updatePost(id, request, username);
        return ResponseEntity.ok(post);
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<Void> deletePost(@PathVariable(value = "id") Long id,
                                           Authentication authentication) {
        String username = authentication.getName();
        // Здесь можно добавить проверку, что пользователь удаляет свой пост
        postService.deletePost(id, username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/my-posts")
    public ResponseEntity<List<PostDTO>> getMyPosts(Authentication authentication) {
        String username = authentication.getName();
        Long currentUserId = postService.getUserIdByUsername(username);
        List<PostDTO> posts = postService.getPostsByUsername(username, currentUserId);
        return ResponseEntity.ok(posts);
    }

    @GetMapping("/feed")
    public ResponseEntity<List<PostDTO>> getFeed(Authentication authentication) {
        String username = authentication.getName();
        Long currentUserId = postService.getUserIdByUsername(username);
        List<PostDTO> posts = postService.getFeedPosts(currentUserId);
        return ResponseEntity.ok(posts);
    }
}