package com.example.social_network.kafka;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.SendResult;
import org.springframework.stereotype.Service;

import java.util.concurrent.CompletableFuture;
import java.util.logging.Logger;

@Service
public class KafkaProducerService {

    private static final Logger logger = Logger.getLogger(KafkaProducerService.class.getName());

    @Autowired
    private KafkaTemplate<String, Object> kafkaTemplate;

    public void sendUserEvent(UserEvent userEvent) {
        try {
            CompletableFuture<SendResult<String, Object>> future = kafkaTemplate.send("user-events", userEvent);
            future.whenComplete((result, ex) -> {
                if (ex == null) {
                    logger.info("Sent User Event successfully: " + userEvent);
                } else {
                    logger.severe("Failed to send User Event: " + ex.getMessage());
                    ex.printStackTrace();
                }
            });
        } catch (Exception e) {
            logger.severe("Error sending User Event: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public void sendPostEvent(PostEvent postEvent) {
        try {
            CompletableFuture<SendResult<String, Object>> future = kafkaTemplate.send("post-events", postEvent);
            future.whenComplete((result, ex) -> {
                if (ex == null) {
                    logger.info("Sent Post Event successfully: " + postEvent);
                } else {
                    logger.severe("Failed to send Post Event: " + ex.getMessage());
                    ex.printStackTrace();
                }
            });
        } catch (Exception e) {
            logger.severe("Error sending Post Event: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public void sendNotificationEvent(NotificationEvent event) {
        try {
            CompletableFuture<SendResult<String, Object>> future = kafkaTemplate.send("notification-events", event);
            future.whenComplete((result, ex) -> {
                if (ex == null) {
                    logger.info("Sent Notification Event successfully: " + event);
                } else {
                    logger.severe("Failed to send Notification Event: " + ex.getMessage());
                    ex.printStackTrace();
                }
            });
        } catch (Exception e) {
            logger.severe("Error sending Notification Event: " + e.getMessage());
            e.printStackTrace();
        }
    }
}