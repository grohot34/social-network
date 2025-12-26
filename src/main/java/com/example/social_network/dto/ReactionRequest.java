package com.example.social_network.dto;

import com.example.social_network.model.Reaction.ReactionType;
import com.fasterxml.jackson.databind.annotation.JsonDeserialize;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

@Data
public class ReactionRequest {
    @NotNull(message = "Reaction type is required")
    @JsonDeserialize(using = ReactionTypeDeserializer.class)
    private ReactionType reactionType;
}

