package com.example.social_network.kafka;

import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class PostEvent {
    private String eventType;
    private Long postId;
    private String title;
    private Long userId;
    private LocalDateTime timestamp;

    public PostEvent(String eventType, Long postId, String title, Long userId) {
        this.eventType = eventType;
        this.postId = postId;
        this.title = title;
        this.userId = userId;
        this.timestamp = LocalDateTime.now();
    }
}