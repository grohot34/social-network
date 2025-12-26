package com.example.social_network.kafka;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class UserEvent {
    private String eventType;
    private Long userId;
    private String username;
    private String email;
    private LocalDateTime timestamp;

    public UserEvent(String eventType, Long userId, String username, String email) {
        this.eventType = eventType;
        this.userId = userId;
        this.username = username;
        this.email = email;
        this.timestamp = LocalDateTime.now();
    }
}