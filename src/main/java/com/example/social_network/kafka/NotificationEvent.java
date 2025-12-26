package com.example.social_network.kafka;



import lombok.Data;
import lombok.NoArgsConstructor;
import lombok.AllArgsConstructor;
import java.time.LocalDateTime;

@Data
@NoArgsConstructor
@AllArgsConstructor
public class NotificationEvent {
    private String type;
    private Long userId;
    private String title;
    private String message;
    private Long relatedEntityId;
    private LocalDateTime timestamp;

    public NotificationEvent(String type, Long userId, String title, String message, Long relatedEntityId) {
        this.type = type;
        this.userId = userId;
        this.title = title;
        this.message = message;
        this.relatedEntityId = relatedEntityId;
        this.timestamp = LocalDateTime.now();
    }
}