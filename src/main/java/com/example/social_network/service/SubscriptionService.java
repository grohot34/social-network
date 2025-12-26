package com.example.social_network.service;

import com.example.social_network.dto.SubscriptionDTO;
import com.example.social_network.dto.UserDTO;
import com.example.social_network.dto.UserSubscriptionDTO;
import com.example.social_network.kafka.KafkaProducerService;
import com.example.social_network.kafka.NotificationEvent;
import com.example.social_network.model.Subscription;
import com.example.social_network.model.User;
import com.example.social_network.repository.SubscriptionRepository;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class SubscriptionService {

    @Autowired
    private SubscriptionRepository subscriptionRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Transactional
    public SubscriptionDTO subscribe(Long followingId, String followerUsername) {
        User follower = userRepository.findByUsername(followerUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + followerUsername));

        User following = userRepository.findById(followingId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + followingId));

        // Проверяем, что пользователь не подписывается на себя
        if (follower.getId().equals(followingId)) {
            throw new RuntimeException("You cannot subscribe to yourself");
        }

        // Проверяем, не подписан ли уже
        if (subscriptionRepository.existsByFollowerIdAndFollowingId(follower.getId(), followingId)) {
            throw new RuntimeException("You are already subscribed to this user");
        }

        Subscription subscription = new Subscription();
        subscription.setFollower(follower);
        subscription.setFollowing(following);
        Subscription savedSubscription = subscriptionRepository.save(subscription);

        // Отправляем уведомление пользователю, на которого подписались
        if (kafkaProducerService != null) {
            NotificationEvent notificationEvent = new NotificationEvent(
                    "NEW_FOLLOWER",
                    followingId,
                    "Новый подписчик",
                    follower.getUsername() + " подписался(ась) на вас",
                    follower.getId()
            );
            kafkaProducerService.sendNotificationEvent(notificationEvent);
        }

        return convertToDTO(savedSubscription);
    }

    @Transactional
    public void unsubscribe(Long followingId, String followerUsername) {
        User follower = userRepository.findByUsername(followerUsername)
                .orElseThrow(() -> new RuntimeException("User not found: " + followerUsername));

        if (!subscriptionRepository.existsByFollowerIdAndFollowingId(follower.getId(), followingId)) {
            throw new RuntimeException("You are not subscribed to this user");
        }

        subscriptionRepository.deleteByFollowerIdAndFollowingId(follower.getId(), followingId);
    }

    public boolean isSubscribed(Long followerId, Long followingId) {
        return subscriptionRepository.existsByFollowerIdAndFollowingId(followerId, followingId);
    }

    public UserSubscriptionDTO getUserSubscriptionInfo(Long userId, Long currentUserId) {
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new RuntimeException("User not found with id: " + userId));

        UserSubscriptionDTO dto = new UserSubscriptionDTO();
        dto.setUserId(user.getId());
        dto.setUsername(user.getUsername());
        dto.setFollowersCount(subscriptionRepository.countByFollowingId(userId));
        dto.setFollowingCount(subscriptionRepository.countByFollowerId(userId));

        if (currentUserId != null && !currentUserId.equals(userId)) {
            dto.setFollowing(isSubscribed(currentUserId, userId));
            dto.setFollower(isSubscribed(userId, currentUserId));
        }

        return dto;
    }

    public List<UserDTO> getFollowers(Long userId) {
        // Проверяем, что пользователь существует
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found with id: " + userId);
        }
        return subscriptionRepository.findByFollowingId(userId).stream()
                .map(subscription -> convertUserToDTO(subscription.getFollower()))
                .collect(Collectors.toList());
    }

    public List<UserDTO> getFollowing(Long userId) {
        // Проверяем, что пользователь существует
        if (!userRepository.existsById(userId)) {
            throw new RuntimeException("User not found with id: " + userId);
        }
        return subscriptionRepository.findByFollowerId(userId).stream()
                .map(subscription -> convertUserToDTO(subscription.getFollowing()))
                .collect(Collectors.toList());
    }

    public List<Long> getFollowingIds(Long userId) {
        return subscriptionRepository.findByFollowerId(userId).stream()
                .map(subscription -> subscription.getFollowing().getId())
                .collect(Collectors.toList());
    }

    public Long getCurrentUserId(String username) {
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
    }

    // Обновленный метод для уведомления подписчиков о новом посте
    public void notifySubscribersAboutNewPost(Long authorId, String postTitle, Long postId) {
        // Уведомления подписчикам о новом посте отключены по требованию пользователя
        // Пользователь хочет получать уведомления только о:
        // - подписках на него
        // - лайках на его посты
        // - комментариях на его посты
        // - своих собственных постах
        System.out.println("Skipping notifications to subscribers for post: " + postId);
    }

    private SubscriptionDTO convertToDTO(Subscription subscription) {
        SubscriptionDTO dto = new SubscriptionDTO();
        dto.setId(subscription.getId());
        dto.setFollowerId(subscription.getFollower().getId());
        dto.setFollowerUsername(subscription.getFollower().getUsername());
        dto.setFollowingId(subscription.getFollowing().getId());
        dto.setFollowingUsername(subscription.getFollowing().getUsername());
        dto.setCreatedAt(subscription.getCreatedAt());
        return dto;
    }

    private UserDTO convertUserToDTO(User user) {
        return new UserDTO(
                user.getId(),
                user.getUsername(),
                user.getEmail(),
                user.getFirstName(),
                user.getLastName(),
                user.getCreatedAt()
        );
    }
}
