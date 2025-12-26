package com.example.social_network.cotroller;

import com.example.social_network.dto.PostReactionsDTO;
import com.example.social_network.dto.ReactionDTO;
import com.example.social_network.dto.ReactionRequest;
import com.example.social_network.service.ReactionService;
import jakarta.validation.Valid;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/reactions")
@CrossOrigin(origins = "http://localhost:3000")
public class ReactionController {

    @Autowired
    private ReactionService reactionService;

    @PostMapping("/post/{postId}")
    public ResponseEntity<ReactionDTO> addOrUpdateReaction(
            @PathVariable("postId") Long postId,
            @Valid @RequestBody ReactionRequest request,
            Authentication authentication) {
        try {
            System.out.println("Received request for postId: " + postId);
            System.out.println("Request object: " + request);
            System.out.println("ReactionType: " + (request != null ? request.getReactionType() : "null"));
            
            if (request == null) {
                System.err.println("Request is null");
                return ResponseEntity.badRequest().build();
            }
            
            if (request.getReactionType() == null) {
                System.err.println("ReactionType is null");
                return ResponseEntity.badRequest().build();
            }
            
            String username = authentication.getName();
            System.out.println("Username: " + username);
            ReactionDTO reaction = reactionService.addOrUpdateReaction(postId, request, username);
            
            if (reaction == null) {
                // Реакция была удалена (пользователь убрал свою реакцию)
                return ResponseEntity.noContent().build();
            }
            
            return ResponseEntity.ok(reaction);
        } catch (Exception e) {
            System.err.println("Error in addOrUpdateReaction: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @DeleteMapping("/post/{postId}")
    public ResponseEntity<Void> removeReaction(
            @PathVariable("postId") Long postId,
            Authentication authentication) {
        String username = authentication.getName();
        reactionService.removeReaction(postId, username);
        return ResponseEntity.noContent().build();
    }

    @GetMapping("/post/{postId}")
    public ResponseEntity<PostReactionsDTO> getPostReactions(
            @PathVariable("postId") Long postId,
            Authentication authentication) {
        Long currentUserId = null;
        if (authentication != null && authentication.isAuthenticated()) {
            // Получаем ID текущего пользователя из базы данных
            currentUserId = reactionService.getCurrentUserId(authentication.getName());
        }
        PostReactionsDTO reactions = reactionService.getPostReactions(postId, currentUserId);
        return ResponseEntity.ok(reactions);
    }

    @GetMapping("/post/{postId}/all")
    public ResponseEntity<List<ReactionDTO>> getAllReactionsByPost(@PathVariable("postId") Long postId) {
        List<ReactionDTO> reactions = reactionService.getReactionsByPostId(postId);
        return ResponseEntity.ok(reactions);
    }
}

