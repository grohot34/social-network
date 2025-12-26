package com.example.social_network.dto;

import lombok.Data;
import lombok.AllArgsConstructor;
import lombok.NoArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class WebSocketNotification {
    private String type;
    private String title;
    private String message;
    private Long relatedEntityId;
    private LocalDateTime timestamp;
    private String username;
}