package com.example.social_network.dto;

import lombok.Data;
import java.time.LocalDateTime;

@Data
public class CommentDTO {
    private Long id;
    private String content;
    private Long postId;
    private Long userId;
    private String username;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private boolean isOwnComment; // Является ли комментарий комментарием текущего пользователя

    public CommentDTO() {}
}

