package com.example.social_network.kafka;

import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.stereotype.Service;

import java.util.logging.Logger;

@Service
public class KafkaConsumerService {

    private static final Logger logger = Logger.getLogger(KafkaConsumerService.class.getName());

    @KafkaListener(topics = "user-events", groupId = "social-network-group")
    public void consumeUserEvent(UserEvent userEvent) {
        try {
            logger.info("Received User Event: " + userEvent);
            logger.info("Event Type: " + userEvent.getEventType() + 
                       ", User ID: " + userEvent.getUserId() + 
                       ", Username: " + userEvent.getUsername());
            
            // Здесь можно добавить дополнительную обработку:
            // - Логирование в БД для аналитики
            // - Обновление кэша
            // - Интеграция с внешними системами
            // - Аналитика и метрики
            
        } catch (Exception e) {
            logger.severe("Error processing User Event: " + e.getMessage());
            e.printStackTrace();
        }
    }

    @KafkaListener(topics = "post-events", groupId = "social-network-group")
    public void consumePostEvent(PostEvent postEvent) {
        try {
            logger.info("Received Post Event: " + postEvent);
            logger.info("Event Type: " + postEvent.getEventType() + 
                       ", Post ID: " + postEvent.getPostId() + 
                       ", Title: " + postEvent.getTitle() + 
                       ", User ID: " + postEvent.getUserId());
            
            // Здесь можно добавить дополнительную обработку:
            // - Логирование в БД для аналитики
            // - Обновление индексов поиска
            // - Интеграция с внешними системами
            // - Аналитика и метрики
            
        } catch (Exception e) {
            logger.severe("Error processing Post Event: " + e.getMessage());
            e.printStackTrace();
        }
    }
}