package com.example.social_network.dto;

import com.example.social_network.model.Reaction.ReactionType;
import lombok.Data;
import java.util.Map;

@Data
public class PostReactionsDTO {
    private Long postId;
    private long totalReactions;
    private Map<ReactionType, Long> reactionsByType;
    private ReactionType currentUserReaction; // Реакция текущего пользователя (если есть)
    private boolean hasUserReaction; // Есть ли реакция от текущего пользователя

    public PostReactionsDTO() {}
}

