package com.example.social_network.repository;

import com.example.social_network.model.Reaction;
import com.example.social_network.model.Reaction.ReactionType;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface ReactionRepository extends JpaRepository<Reaction, Long> {
    Optional<Reaction> findByPostIdAndUserId(Long postId, Long userId);
    List<Reaction> findByPostId(Long postId);
    long countByPostIdAndReactionType(Long postId, ReactionType reactionType);
    long countByPostId(Long postId);
    void deleteByPostIdAndUserId(Long postId, Long userId);
}

