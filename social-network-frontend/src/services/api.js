import axios from 'axios';

const API_BASE_URL = 'http://localhost:8080/api';

const api = axios.create({
    baseURL: API_BASE_URL,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Интерцептор для добавления токена к запросам
api.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem('token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Интерцептор для обработки ошибок авторизации
api.interceptors.response.use(
    (response) => response,
    (error) => {
        if (error.response?.status === 401) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            window.location.href = '/login';
        }
        return Promise.reject(error);
    }
);

export const authAPI = {
    login: (credentials) => api.post('/auth/login', credentials),
    register: (userData) => api.post('/auth/register', userData),
};

export const userAPI = {
    // Получить текущего пользователя
    getCurrentUser: () => api.get('/users/me'),

    getAllUsers: (search) => {
        if (search) {
            return api.get('/users', { params: { search } });
        }
        return api.get('/users');
    },

    getUserById: (id) => api.get(`/users/${id}`),

    createUser: (userData) => api.post('/users', userData),

    updateUser: (id, userData) => api.put(`/users/${id}`, userData),

    deleteUser: (id) => api.delete(`/users/${id}`),
};

export const postAPI = {
    // Получить все посты
    getAllPosts: (search) => {
        if (search) {
            return api.get('/posts', { params: { search } });
        }
        return api.get('/posts');
    },

    // Получить ленту постов от подписок
    getFeed: () => api.get('/posts/feed'),

    getPostsByUser: (userId) => api.get(`/posts/user/${userId}`),

    getPostById: (id) => api.get(`/posts/${id}`),

    createPost: (postData) => api.post('/posts', postData),

    updatePost: (id, postData) => api.put(`/posts/${id}`, postData),

    deletePost: (id) => api.delete(`/posts/${id}`),

    getMyPosts: () => api.get('/posts/my-posts'),
};

export const notificationAPI = {
    // Получить все уведомления пользователя
    getNotifications: () => api.get('/notifications'),

    // Получить непрочитанные уведомления
    getUnreadNotifications: () => api.get('/notifications/unread'),

    // Получить количество непрочитанных уведомлений
    getUnreadCount: () => api.get('/notifications/unread-count'),

    // Пометить уведомление как прочитанное
    markAsRead: (notificationId) => api.post(`/notifications/${notificationId}/read`),

    // Пометить все уведомления как прочитанные
    markAllAsRead: () => api.post('/notifications/read-all'),
};

export const reactionAPI = {
    // Добавить или обновить реакцию на пост
    addOrUpdateReaction: (postId, reactionType) => 
        api.post(`/reactions/post/${postId}`, { reactionType }),

    // Удалить реакцию с поста
    removeReaction: (postId) => api.delete(`/reactions/post/${postId}`),

    // Получить все реакции на пост
    getPostReactions: (postId) => api.get(`/reactions/post/${postId}`),

    // Получить список всех реакций на пост (детальная информация)
    getAllReactionsByPost: (postId) => api.get(`/reactions/post/${postId}/all`),
};

export const commentAPI = {
    // Создать комментарий к посту
    createComment: (postId, content) => 
        api.post(`/comments/post/${postId}`, { content }),

    // Получить все комментарии к посту
    getCommentsByPostId: (postId) => api.get(`/comments/post/${postId}`),

    // Получить комментарий по ID
    getCommentById: (id) => api.get(`/comments/${id}`),

    // Обновить комментарий
    updateComment: (id, content) => 
        api.put(`/comments/${id}`, { content }),

    // Удалить комментарий
    deleteComment: (id) => api.delete(`/comments/${id}`),

    // Получить количество комментариев к посту
    getCommentCount: (postId) => api.get(`/comments/post/${postId}/count`),
};

export const hashtagAPI = {
    // Получить популярные хештеги
    getPopularHashtags: (limit = 10) => api.get(`/hashtags/popular?limit=${limit}`),

    // Поиск хештегов
    searchHashtags: (query) => api.get(`/hashtags/search?q=${encodeURIComponent(query)}`),

    // Получить посты по хештегу
    getPostsByHashtag: (hashtag) => api.get(`/hashtags/${encodeURIComponent(hashtag)}/posts`),
};

export const subscriptionAPI = {
    // Подписаться на пользователя
    subscribe: (userId) => api.post(`/subscriptions/${userId}`),

    // Отписаться от пользователя
    unsubscribe: (userId) => api.delete(`/subscriptions/${userId}`),

    // Получить информацию о подписках пользователя
    getUserSubscriptionInfo: (userId) => api.get(`/subscriptions/user/${userId}`),

    // Получить список подписчиков пользователя
    getFollowers: (userId) => api.get(`/subscriptions/user/${userId}/followers`),

    // Получить список подписок пользователя
    getFollowing: (userId) => api.get(`/subscriptions/user/${userId}/following`),

    // Проверить, подписан ли текущий пользователь на другого пользователя
    checkSubscription: (userId) => api.get(`/subscriptions/check/${userId}`),
};

export default api;