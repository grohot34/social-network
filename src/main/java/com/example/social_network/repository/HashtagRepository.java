package com.example.social_network.repository;

import com.example.social_network.model.Hashtag;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface HashtagRepository extends JpaRepository<Hashtag, Long> {
    Optional<Hashtag> findByName(String name);

    @Query("SELECT h FROM Hashtag h WHERE LOWER(h.name) LIKE LOWER(CONCAT('%', :query, '%'))")
    List<Hashtag> searchByName(@Param("query") String query);

    @Query("SELECT h FROM Hashtag h ORDER BY SIZE(h.posts) DESC")
    List<Hashtag> findPopularHashtags(org.springframework.data.domain.Pageable pageable);

    @Query("SELECT COUNT(p) FROM Post p JOIN p.hashtags h WHERE h.id = :hashtagId")
    Long countPostsByHashtagId(@Param("hashtagId") Long hashtagId);
}

