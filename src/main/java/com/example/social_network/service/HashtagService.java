package com.example.social_network.service;

import com.example.social_network.model.Hashtag;
import com.example.social_network.model.Post;
import com.example.social_network.repository.HashtagRepository;
import com.example.social_network.repository.PostRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashSet;
import java.util.List;
import java.util.Optional;
import java.util.Set;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import java.util.stream.Collectors;

@Service
public class HashtagService {

    private static final Pattern HASHTAG_PATTERN = Pattern.compile("#(\\w+)");

    @Autowired
    private HashtagRepository hashtagRepository;

    @Autowired
    private PostRepository postRepository;

    /**
     * Извлекает хештеги из текста
     */
    public Set<String> extractHashtags(String text) {
        Set<String> hashtags = new HashSet<>();
        if (text == null || text.isEmpty()) {
            return hashtags;
        }

        Matcher matcher = HASHTAG_PATTERN.matcher(text);
        while (matcher.find()) {
            String hashtag = matcher.group(1).toLowerCase();
            if (!hashtag.isEmpty()) {
                hashtags.add(hashtag);
            }
        }
        return hashtags;
    }

    /**
     * Сохраняет или получает существующий хештег
     */
    @Transactional
    public Hashtag getOrCreateHashtag(String name) {
        String normalizedName = name.toLowerCase().trim();
        return hashtagRepository.findByName(normalizedName)
                .orElseGet(() -> {
                    Hashtag hashtag = new Hashtag();
                    hashtag.setName(normalizedName);
                    return hashtagRepository.save(hashtag);
                });
    }

    /**
     * Привязывает хештеги к посту
     */
    @Transactional
    public void attachHashtagsToPost(Post post, Set<String> hashtagNames) {
        Set<Hashtag> hashtags = hashtagNames.stream()
                .map(this::getOrCreateHashtag)
                .collect(Collectors.toSet());
        post.setHashtags(hashtags);
    }

    /**
     * Поиск хештегов по имени
     */
    public List<Hashtag> searchHashtags(String query) {
        return hashtagRepository.searchByName(query);
    }

    /**
     * Получить популярные хештеги
     */
    public List<Hashtag> getPopularHashtags(int limit) {
        return hashtagRepository.findPopularHashtags(PageRequest.of(0, limit));
    }

    /**
     * Получить посты по хештегу
     */
    public List<Post> getPostsByHashtag(String hashtagName) {
        try {
            // Убираем символ # если он есть в начале, приводим к нижнему регистру и убираем пробелы
            String normalizedName = hashtagName.toLowerCase().trim();
            if (normalizedName.startsWith("#")) {
                normalizedName = normalizedName.substring(1);
            }
            
            System.err.println("=== HashtagService.getPostsByHashtag ===");
            System.err.println("Input hashtag: '" + hashtagName + "'");
            System.err.println("Normalized hashtag: '" + normalizedName + "'");
            
            // Проверяем, существует ли такой хештег в базе
            Optional<Hashtag> hashtagOpt = hashtagRepository.findByName(normalizedName);
            if (hashtagOpt.isPresent()) {
                Hashtag hashtag = hashtagOpt.get();
                System.err.println("Hashtag found in DB: id=" + hashtag.getId() + ", name='" + hashtag.getName() + "'");
            } else {
                System.err.println("Hashtag '" + normalizedName + "' NOT found in database!");
                // Попробуем найти все хештеги для отладки
                List<Hashtag> allHashtags = hashtagRepository.findAll();
                System.err.println("All hashtags in DB: " + allHashtags.stream().map(Hashtag::getName).collect(Collectors.toList()));
            }
            
            // Используем прямой запрос через PostRepository
            List<Post> posts = postRepository.findByHashtagName(normalizedName);
            System.err.println("Found " + posts.size() + " posts for hashtag: '" + normalizedName + "'");
            
            return posts;
        } catch (Exception e) {
            System.err.println("Error getting posts for hashtag '" + hashtagName + "': " + e.getMessage());
            e.printStackTrace();
            return new java.util.ArrayList<>();
        }
    }
}

