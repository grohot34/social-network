package com.example.social_network.service;

import com.example.social_network.dto.CommentDTO;
import com.example.social_network.dto.CreateCommentRequest;
import com.example.social_network.kafka.KafkaProducerService;
import com.example.social_network.kafka.NotificationEvent;
import com.example.social_network.model.Comment;
import com.example.social_network.model.Post;
import com.example.social_network.model.User;
import com.example.social_network.repository.CommentRepository;
import com.example.social_network.repository.PostRepository;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.stream.Collectors;

@Service
public class CommentService {

    @Autowired
    private CommentRepository commentRepository;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Transactional
    public CommentDTO createComment(Long postId, CreateCommentRequest request, String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found: " + username));

        Post post = postRepository.findById(postId)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + postId));

        Comment comment = new Comment();
        comment.setContent(request.getContent());
        comment.setPost(post);
        comment.setUser(user);

        Comment savedComment = commentRepository.save(comment);

        // Отправляем уведомление автору поста (если это не его комментарий)
        if (!post.getUser().getId().equals(user.getId()) && kafkaProducerService != null) {
            NotificationEvent notificationEvent = new NotificationEvent(
                    "NEW_COMMENT",
                    post.getUser().getId(),
                    "Новый комментарий к вашему посту",
                    user.getUsername() + " прокомментировал(а) ваш пост '" + post.getTitle() + "'",
                    postId
            );
            kafkaProducerService.sendNotificationEvent(notificationEvent);
        }

        return convertToDTO(savedComment, user.getId());
    }

    public List<CommentDTO> getCommentsByPostId(Long postId, Long currentUserId) {
        return commentRepository.findByPostIdOrderByCreatedAtAsc(postId).stream()
                .map(comment -> convertToDTO(comment, currentUserId))
                .collect(Collectors.toList());
    }

    public CommentDTO getCommentById(Long id, Long currentUserId) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));
        return convertToDTO(comment, currentUserId);
    }

    @Transactional
    public CommentDTO updateComment(Long id, CreateCommentRequest request, String username) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));

        // Проверяем, что пользователь обновляет свой комментарий
        if (!comment.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only update your own comments");
        }

        comment.setContent(request.getContent());
        Comment updatedComment = commentRepository.save(comment);

        Long currentUserId = userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
        return convertToDTO(updatedComment, currentUserId);
    }

    @Transactional
    public void deleteComment(Long id, String username) {
        Comment comment = commentRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Comment not found with id: " + id));

        // Проверяем, что пользователь удаляет свой комментарий
        if (!comment.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only delete your own comments");
        }

        commentRepository.deleteById(id);
    }

    public long getCommentCountByPostId(Long postId) {
        return commentRepository.countByPostId(postId);
    }

    public Long getCurrentUserId(String username) {
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
    }

    private CommentDTO convertToDTO(Comment comment, Long currentUserId) {
        CommentDTO dto = new CommentDTO();
        dto.setId(comment.getId());
        dto.setContent(comment.getContent());
        dto.setPostId(comment.getPost().getId());
        dto.setUserId(comment.getUser().getId());
        dto.setUsername(comment.getUser().getUsername());
        dto.setCreatedAt(comment.getCreatedAt());
        dto.setUpdatedAt(comment.getUpdatedAt());
        dto.setOwnComment(currentUserId != null && comment.getUser().getId().equals(currentUserId));
        return dto;
    }
}

