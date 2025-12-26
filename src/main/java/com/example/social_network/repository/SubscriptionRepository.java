package com.example.social_network.repository;

import com.example.social_network.model.Subscription;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface SubscriptionRepository extends JpaRepository<Subscription, Long> {
    Optional<Subscription> findByFollowerIdAndFollowingId(Long followerId, Long followingId);
    List<Subscription> findByFollowerId(Long followerId); // Подписки пользователя
    List<Subscription> findByFollowingId(Long followingId); // Подписчики пользователя
    long countByFollowerId(Long followerId); // Количество подписок
    long countByFollowingId(Long followingId); // Количество подписчиков
    boolean existsByFollowerIdAndFollowingId(Long followerId, Long followingId);
    void deleteByFollowerIdAndFollowingId(Long followerId, Long followingId);
}

