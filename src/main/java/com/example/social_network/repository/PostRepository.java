package com.example.social_network.repository;

import com.example.social_network.model.Post;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface PostRepository extends JpaRepository<Post, Long> {
    
    @Query("SELECT DISTINCT p FROM Post p LEFT JOIN FETCH p.hashtags WHERE p.user.id = :userId ORDER BY p.createdAt DESC")
    List<Post> findByUserIdOrderByCreatedAtDesc(@Param("userId") Long userId);
    
    @Query("SELECT DISTINCT p FROM Post p LEFT JOIN FETCH p.hashtags ORDER BY p.createdAt DESC")
    List<Post> findAllByOrderByCreatedAtDesc();
    
    @Query("SELECT DISTINCT p FROM Post p LEFT JOIN FETCH p.hashtags WHERE p.user.username = :username ORDER BY p.createdAt DESC")
    List<Post> findByUserUsernameOrderByCreatedAtDesc(@Param("username") String username);
    
    @Query("SELECT DISTINCT p FROM Post p LEFT JOIN FETCH p.hashtags WHERE p.user.id IN :userIds ORDER BY p.createdAt DESC")
    List<Post> findByUserIdInOrderByCreatedAtDesc(@Param("userIds") List<Long> userIds);
    
    @Query("SELECT DISTINCT p FROM Post p LEFT JOIN FETCH p.hashtags WHERE " +
           "LOWER(p.title) LIKE LOWER(CONCAT('%', :query, '%')) OR " +
           "LOWER(p.content) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Post> searchPosts(@Param("query") String query);

    @Query("SELECT DISTINCT p FROM Post p JOIN FETCH p.hashtags h WHERE LOWER(h.name) = LOWER(:hashtagName) ORDER BY p.createdAt DESC")
    List<Post> findByHashtagName(@Param("hashtagName") String hashtagName);
}
