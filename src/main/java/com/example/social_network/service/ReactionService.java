package com.example.social_network.service;

import com.example.social_network.dto.PostReactionsDTO;
import com.example.social_network.dto.ReactionDTO;
import com.example.social_network.dto.ReactionRequest;
import com.example.social_network.kafka.KafkaProducerService;
import com.example.social_network.kafka.NotificationEvent;
import com.example.social_network.model.Post;
import com.example.social_network.model.Reaction;
import com.example.social_network.model.Reaction.ReactionType;
import com.example.social_network.model.User;
import com.example.social_network.repository.PostRepository;
import com.example.social_network.repository.ReactionRepository;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
public class ReactionService {

    @Autowired
    private ReactionRepository reactionRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Transactional
    public ReactionDTO addOrUpdateReaction(Long postId, ReactionRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));

        // Проверяем, не пытается ли пользователь поставить реакцию на свой пост
        if (post.getUser().getId().equals(user.getId())) {
            throw new RuntimeException("You cannot react to your own post");
        }

        // Ищем существующую реакцию
        Reaction existingReaction = reactionRepository.findByPostIdAndUserId(postId, user.getId())
                .orElse(null);

        Reaction reaction;
        boolean isNewReaction = false;

        if (existingReaction != null) {
            // Если реакция уже существует и это тот же тип - удаляем её
            if (existingReaction.getReactionType() == request.getReactionType()) {
                reactionRepository.delete(existingReaction);
                return null; // Реакция удалена
            } else {
                // Если другой тип - обновляем
                existingReaction.setReactionType(request.getReactionType());
                reaction = reactionRepository.save(existingReaction);
            }
        } else {
            // Создаем новую реакцию
            reaction = new Reaction();
            reaction.setPost(post);
            reaction.setUser(user);
            reaction.setReactionType(request.getReactionType());
            reaction = reactionRepository.save(reaction);
            isNewReaction = true;
        }

        // Отправляем уведомление автору поста (только для новых реакций)
        if (isNewReaction && kafkaProducerService != null) {
            String reactionEmoji = getReactionEmoji(request.getReactionType());
            NotificationEvent notificationEvent = new NotificationEvent(
                    "POST_REACTED",
                    post.getUser().getId(),
                    "Новая реакция на ваш пост",
                    user.getUsername() + " поставил(а) реакцию " + reactionEmoji + " на ваш пост '" + post.getTitle() + "'",
                    postId
            );
            kafkaProducerService.sendNotificationEvent(notificationEvent);
        }

        return convertToDTO(reaction);
    }

    @Transactional
    public void removeReaction(Long postId, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        reactionRepository.deleteByPostIdAndUserId(postId, user.getId());
    }

    public PostReactionsDTO getPostReactions(Long postId, Long currentUserId) {
        Map<ReactionType, Long> reactionsByType = new HashMap<>();
        for (ReactionType type : ReactionType.values()) {
            reactionsByType.put(type, reactionRepository.countByPostIdAndReactionType(postId, type));
        }

        PostReactionsDTO dto = new PostReactionsDTO();
        dto.setPostId(postId);
        dto.setTotalReactions(reactionRepository.countByPostId(postId));
        dto.setReactionsByType(reactionsByType);

        // Определяем реакцию текущего пользователя
        if (currentUserId != null) {
            Reaction userReaction = reactionRepository.findByPostIdAndUserId(postId, currentUserId)
                    .orElse(null);
            if (userReaction != null) {
                dto.setCurrentUserReaction(userReaction.getReactionType());
                dto.setHasUserReaction(true);
            } else {
                dto.setHasUserReaction(false);
            }
        } else {
            dto.setHasUserReaction(false);
        }

        return dto;
    }

    public List<ReactionDTO> getReactionsByPostId(Long postId) {
        return reactionRepository.findByPostId(postId).stream()
                .map(this::convertToDTO)
                .collect(Collectors.toList());
    }

    private ReactionDTO convertToDTO(Reaction reaction) {
        ReactionDTO dto = new ReactionDTO();
        dto.setId(reaction.getId());
        dto.setPostId(reaction.getPost().getId());
        dto.setUserId(reaction.getUser().getId());
        dto.setUsername(reaction.getUser().getUsername());
        dto.setReactionType(reaction.getReactionType());
        dto.setCreatedAt(reaction.getCreatedAt());
        return dto;
    }

    public Long getCurrentUserId(String username) {
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
    }

    private String getReactionEmoji(ReactionType type) {
        switch (type) {
            case LIKE: return "👍";
            case LOVE: return "❤️";
            case LAUGH: return "😂";
            case WOW: return "😮";
            case SAD: return "😢";
            case ANGRY: return "😠";
            default: return "👍";
        }
    }
}

