package com.example.social_network.dto;

import com.example.social_network.model.Reaction.ReactionType;
import lombok.Data;
import java.time.LocalDateTime;
import java.util.Map;

@Data
public class PostDTO {
    private Long id;
    private String title;
    private String content;
    private Long userId;
    private String username;
    private LocalDateTime createdAt;
    
    // Информация о реакциях
    private long totalReactions;
    private Map<ReactionType, Long> reactionsByType;
    private ReactionType currentUserReaction; // Реакция текущего пользователя (если есть)
    private boolean hasUserReaction; // Есть ли реакция от текущего пользователя
    
    // Информация о комментариях
    private long commentCount; // Количество комментариев к посту
    
    // Хештеги
    private java.util.Set<String> hashtags; // Список хештегов поста

    public PostDTO() {}

    public PostDTO(Long id, String title, String content, Long userId, String username, LocalDateTime createdAt) {
        this.id = id;
        this.title = title;
        this.content = content;
        this.userId = userId;
        this.username = username;
        this.createdAt = createdAt;
    }
}