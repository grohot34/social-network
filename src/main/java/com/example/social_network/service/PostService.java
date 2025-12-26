package com.example.social_network.service;

import com.example.social_network.kafka.KafkaProducerService;
import com.example.social_network.kafka.NotificationEvent;
import com.example.social_network.kafka.PostEvent;
import com.example.social_network.model.Post;
import com.example.social_network.model.User;
import com.example.social_network.dto.PostDTO;
import com.example.social_network.dto.CreatePostRequest;
import com.example.social_network.repository.PostRepository;
import com.example.social_network.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Set;
import java.util.stream.Collectors;

@Service
public class PostService {
    @Autowired
    private KafkaProducerService kafkaProducerService;

    @Autowired
    private PostRepository postRepository;

    @Autowired
    private UserRepository userRepository;

    @Autowired
    private ReactionService reactionService;

    @Autowired
    private CommentService commentService;

    @Autowired
    private SubscriptionService subscriptionService;

    @Autowired
    private HashtagService hashtagService;



    @Cacheable(value = "posts", key = "#root.args[0] != null ? #root.args[0] : 'null'")
    public PostDTO getPostById(Long id, Long currentUserId) {
        if (id == null) {
            throw new RuntimeException("Post ID cannot be null");
        }
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + id));
        if (post.getHashtags() != null) {
            post.getHashtags().size();
        }
        return convertToDTO(post, currentUserId);
    }

    @Cacheable(value = "posts", key = "'all:' + (#currentUserId != null ? #currentUserId : 'anonymous')")
    public List<PostDTO> getAllPosts(Long currentUserId) {
        try {
            System.out.println("PostService.getAllPosts called, currentUserId: " + currentUserId);
            List<Post> allPosts = postRepository.findAllByOrderByCreatedAtDesc();
            System.out.println("Found " + allPosts.size() + " posts in repository");
            
            List<PostDTO> result = allPosts.stream()
                    .map(post -> {
                        try {
                            return convertToDTO(post, currentUserId);
                        } catch (Exception e) {
                            System.err.println("Error converting post " + post.getId() + ": " + e.getMessage());
                            e.printStackTrace();
                            throw e;
                        }
                    })
                    .collect(Collectors.toList());
            
            System.out.println("Successfully converted " + result.size() + " posts to DTOs");
            return result;
        } catch (Exception e) {
            System.err.println("ERROR in PostService.getAllPosts: " + e.getMessage());
            e.printStackTrace();
            throw e;
        }
    }

    @Cacheable(value = "posts", key = "'user:' + #userId + ':' + (#currentUserId != null ? #currentUserId : 'anonymous')")
    public List<PostDTO> getPostsByUserId(Long userId, Long currentUserId) {
        return postRepository.findByUserIdOrderByCreatedAtDesc(userId).stream()
                .map(post -> convertToDTO(post, currentUserId))
                .collect(Collectors.toList());
    }

    @CacheEvict(value = "posts", allEntries = true)
    public PostDTO createPost(CreatePostRequest request, String username) {
        try {
            User user = userRepository.findByUsername(username)
                    .orElseThrow(() -> new RuntimeException("User not found: " + username));

            Post post = new Post();
            post.setTitle(request.getTitle());
            post.setContent(request.getContent());
            post.setUser(user);

            Set<String> hashtagNames = hashtagService.extractHashtags(
                    request.getTitle() + " " + request.getContent()
            );
            hashtagService.attachHashtagsToPost(post, hashtagNames);

            Post savedPost = postRepository.save(post);

            if (kafkaProducerService != null) {
                PostEvent postEvent = new PostEvent("CREATED", savedPost.getId(),
                        savedPost.getTitle(), user.getId());
                kafkaProducerService.sendPostEvent(postEvent);

                NotificationEvent notificationEvent = new NotificationEvent(
                        "NEW_POST",
                        user.getId(),
                        "Пост опубликован",
                        "Ваш пост '" + savedPost.getTitle() + "' успешно опубликован",
                        savedPost.getId()
                );
                kafkaProducerService.sendNotificationEvent(notificationEvent);

                if (subscriptionService != null) {
                    subscriptionService.notifySubscribersAboutNewPost(
                            user.getId(),
                            savedPost.getTitle(),
                            savedPost.getId()
                    );
                }
            }

            Long userId = user.getId();
            return convertToDTO(savedPost, userId);
        } catch (Exception e) {
            System.err.println("Error creating post: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Failed to create post: " + e.getMessage());
        }
    }

    @CacheEvict(value = "posts", allEntries = true)
    public PostDTO updatePost(Long id, CreatePostRequest request, String username) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + id));

        if (!post.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only update your own posts");
        }

        post.setTitle(request.getTitle());
        post.setContent(request.getContent());

        // Обновляем хештеги
        Set<String> hashtagNames = hashtagService.extractHashtags(
                request.getTitle() + " " + request.getContent()
        );
        hashtagService.attachHashtagsToPost(post, hashtagNames);

        Post updatedPost = postRepository.save(post);
        
        if (kafkaProducerService != null) {
            PostEvent postEvent = new PostEvent("UPDATED", updatedPost.getId(),
                    updatedPost.getTitle(), updatedPost.getUser().getId());
            kafkaProducerService.sendPostEvent(postEvent);
        }
        
        Long userId = userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
        return convertToDTO(updatedPost, userId);
    }

    @CacheEvict(value = "posts", allEntries = true)
    public void deletePost(Long id, String username) {
        Post post = postRepository.findById(id)
                .orElseThrow(() -> new RuntimeException("Post not found with id: " + id));

        if (!post.getUser().getUsername().equals(username)) {
            throw new RuntimeException("You can only delete your own posts");
        }

        postRepository.deleteById(id);

        if (kafkaProducerService != null) {
            PostEvent postEvent = new PostEvent("DELETED", post.getId(),
                    post.getTitle(), post.getUser().getId());
            kafkaProducerService.sendPostEvent(postEvent);
        }
    }

    public List<PostDTO> getPostsByUsername(String username, Long currentUserId) {
        return postRepository.findByUserUsernameOrderByCreatedAtDesc(username).stream()
                .map(post -> convertToDTO(post, currentUserId))
                .collect(Collectors.toList());
    }

    @Cacheable(value = "posts", key = "'feed:' + #currentUserId")
    public List<PostDTO> getFeedPosts(Long currentUserId) {
        if (currentUserId == null) {
            return List.of();
        }

        List<Long> followingIds = subscriptionService.getFollowingIds(currentUserId);
        
        if (followingIds.isEmpty()) {
            return List.of();
        }

        
        return postRepository.findByUserIdInOrderByCreatedAtDesc(followingIds).stream()
                .map(post -> convertToDTO(post, currentUserId))
                .collect(Collectors.toList());
    }

    public List<PostDTO> searchPosts(String query, Long currentUserId) {
        if (query == null || query.trim().isEmpty()) {
            return getAllPosts(currentUserId);
        }
        return postRepository.searchPosts(query.trim()).stream()
                .map(post -> convertToDTO(post, currentUserId))
                .collect(Collectors.toList());
    }

    public Long getUserIdByUsername(String username) {
        return userRepository.findByUsername(username)
                .map(User::getId)
                .orElse(null);
    }

    private PostDTO convertToDTO(Post post, Long currentUserId) {
        try {
            PostDTO dto = new PostDTO(
                    post.getId(),
                    post.getTitle(),
                    post.getContent(),
                    post.getUser().getId(),
                    post.getUser().getUsername(),
                    post.getCreatedAt()
            );

            // Добавляем информацию о реакциях
            try {
                if (reactionService != null) {
                    com.example.social_network.dto.PostReactionsDTO reactions = 
                            reactionService.getPostReactions(post.getId(), currentUserId);
                    dto.setTotalReactions(reactions.getTotalReactions());
                    dto.setReactionsByType(reactions.getReactionsByType());
                    dto.setCurrentUserReaction(reactions.getCurrentUserReaction());
                    dto.setHasUserReaction(reactions.isHasUserReaction());
                }
            } catch (Exception e) {
                System.err.println("Error getting reactions for post " + post.getId() + ": " + e.getMessage());
                dto.setTotalReactions(0);
                dto.setHasUserReaction(false);
            }

            try {
                if (commentService != null) {
                    long commentCount = commentService.getCommentCountByPostId(post.getId());
                    dto.setCommentCount(commentCount);
                }
            } catch (Exception e) {
                System.err.println("Error getting comment count for post " + post.getId() + ": " + e.getMessage());
                dto.setCommentCount(0);
            }

            try {
                Set<com.example.social_network.model.Hashtag> hashtags = post.getHashtags();
                if (hashtags != null && !hashtags.isEmpty()) {
                    Set<String> hashtagNames = new java.util.HashSet<>();
                    java.util.List<com.example.social_network.model.Hashtag> hashtagList = 
                            new java.util.ArrayList<>(hashtags);
                    for (com.example.social_network.model.Hashtag hashtag : hashtagList) {
                        if (hashtag != null && hashtag.getName() != null) {
                            hashtagNames.add(hashtag.getName());
                        }
                    }
                    dto.setHashtags(hashtagNames);
                } else {
                    dto.setHashtags(java.util.Collections.emptySet());
                }
            } catch (Exception e) {
                System.err.println("Error getting hashtags for post " + post.getId() + ": " + e.getMessage());
                e.printStackTrace();
                dto.setHashtags(java.util.Collections.emptySet());
            }

            return dto;
        } catch (Exception e) {
            System.err.println("Error converting post " + post.getId() + " to DTO: " + e.getMessage());
            e.printStackTrace();
            throw new RuntimeException("Error converting post to DTO: " + e.getMessage(), e);
        }
    }
}