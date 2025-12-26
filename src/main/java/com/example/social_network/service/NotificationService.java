package com.example.social_network.service;

import com.example.social_network.model.Notification;
import com.example.social_network.model.User;
import com.example.social_network.dto.NotificationDTO;
import com.example.social_network.dto.WebSocketNotification;
import com.example.social_network.kafka.NotificationEvent;
import com.example.social_network.repository.NotificationRepository;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.messaging.simp.SimpMessagingTemplate;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class NotificationService {

    @Autowired
    private NotificationRepository notificationRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private SimpMessagingTemplate messagingTemplate;

    public void createAndSendNotification(NotificationEvent event) {
        try {
            // Фильтруем только нужные типы уведомлений
            String eventType = event.getType();
            if (!isValidNotificationType(eventType)) {
                System.out.println("Skipping notification with type: " + eventType);
                return;
            }

            User user = userRepository.findById(event.getUserId())
                    .orElseThrow(() -> new RuntimeException("User not found with id: " + event.getUserId()));

            Notification notification = new Notification();
            notification.setUser(user);
            notification.setType(event.getType());
            notification.setTitle(event.getTitle());
            notification.setMessage(event.getMessage());
            notification.setRelatedEntityId(event.getRelatedEntityId());

            Notification savedNotification = notificationRepository.save(notification);

            WebSocketNotification wsNotification = new WebSocketNotification(
                    savedNotification.getType(),
                    savedNotification.getTitle(),
                    savedNotification.getMessage(),
                    savedNotification.getRelatedEntityId(),
                    savedNotification.getCreatedAt(),
                    user.getUsername()
            );

            messagingTemplate.convertAndSendToUser(
                    user.getUsername(),
                    "/queue/notifications",
                    wsNotification
            );

            System.out.println("Notification sent to user: " + user.getUsername());

        } catch (Exception e) {
            System.err.println("Error sending notification: " + e.getMessage());
            e.printStackTrace();
        }
    }

    /**
     * Проверяет, является ли тип уведомления допустимым.
     * Разрешенные типы:
     * - NEW_FOLLOWER: когда подписались на меня
     * - POST_REACTED: когда поставили лайк моему посту
     * - NEW_COMMENT: когда оставили комментарий на мой пост
     * - NEW_POST: когда я создал пост
     */
    private boolean isValidNotificationType(String type) {
        return "NEW_FOLLOWER".equals(type) ||
               "POST_REACTED".equals(type) ||
               "NEW_COMMENT".equals(type) ||
               "NEW_POST".equals(type);
    }

    public List<NotificationDTO> getUserNotifications(Long userId) {
        return notificationRepository.findByUserIdOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public List<NotificationDTO> getUnreadNotifications(Long userId) {
        return notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId)
                .stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    public Long getUnreadCount(Long userId) {
        return notificationRepository.countByUserIdAndIsReadFalse(userId);
    }

    public void markAsRead(Long notificationId, Long userId) {
        Notification notification = notificationRepository.findById(notificationId)
                .orElseThrow(() -> new RuntimeException("Notification not found"));

        if (!notification.getUser().getId().equals(userId)) {
            throw new RuntimeException("Access denied");
        }

        notification.setIsRead(true);
        notificationRepository.save(notification);
    }

    public void markAllAsRead(Long userId) {
        List<Notification> unreadNotifications = notificationRepository.findByUserIdAndIsReadFalseOrderByCreatedAtDesc(userId);
        for (Notification notification : unreadNotifications) {
            notification.setIsRead(true);
        }
        notificationRepository.saveAll(unreadNotifications);
    }

    private NotificationDTO convertToDTO(Notification notification) {
        return new NotificationDTO(
                notification.getId(),
                notification.getType(),
                notification.getTitle(),
                notification.getMessage(),
                notification.getRelatedEntityId(),
                notification.getIsRead(),
                notification.getCreatedAt(),
                notification.getUser().getUsername()
        );
    }
}