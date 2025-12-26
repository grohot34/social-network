package com.example.social_network.dto;

import com.example.social_network.model.Reaction.ReactionType;
import lombok.Data;
import java.time.LocalDateTime;

@Data
public class ReactionDTO {
    private Long id;
    private Long postId;
    private Long userId;
    private String username;
    private ReactionType reactionType;
    private LocalDateTime createdAt;

    public ReactionDTO() {}
}

