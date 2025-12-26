package com.example.social_network.dto;

import com.example.social_network.model.Reaction.ReactionType;
import com.fasterxml.jackson.core.JsonParser;
import com.fasterxml.jackson.databind.DeserializationContext;
import com.fasterxml.jackson.databind.JsonDeserializer;

import java.io.IOException;

public class ReactionTypeDeserializer extends JsonDeserializer<ReactionType> {
    @Override
    public ReactionType deserialize(JsonParser p, DeserializationContext ctxt) throws IOException {
        String value = p.getText();
        if (value == null || value.trim().isEmpty()) {
            throw new IOException("Reaction type cannot be null or empty");
        }
        try {
            // Пробуем найти enum по точному совпадению или в верхнем регистре
            String upperValue = value.toUpperCase().trim();
            return ReactionType.valueOf(upperValue);
        } catch (IllegalArgumentException e) {
            throw new IOException("Invalid reaction type: '" + value + "'. Must be one of: LIKE, LOVE, LAUGH, WOW, SAD, ANGRY", e);
        }
    }
}

