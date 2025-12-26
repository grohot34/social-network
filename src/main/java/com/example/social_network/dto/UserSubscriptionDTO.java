package com.example.social_network.dto;

import lombok.Data;
import java.util.List;

@Data
public class UserSubscriptionDTO {
    private Long userId;
    private String username;
    private long followersCount; // Количество подписчиков
    private long followingCount; // Количество подписок
    private boolean isFollowing; // Подписан ли текущий пользователь на этого пользователя
    private boolean isFollower; // Подписан ли этот пользователь на текущего
    private List<UserDTO> followers; // Список подписчиков (опционально)
    private List<UserDTO> following; // Список подписок (опционально)

    public UserSubscriptionDTO() {}
}

