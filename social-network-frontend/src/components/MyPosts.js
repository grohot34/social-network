import React, { useState, useEffect } from 'react';
import { Container, Alert, Spinner, Card, Button, Badge } from 'react-bootstrap';
import { postAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function getReactionEmoji(type) {
    const emojis = {
        'LIKE': '👍',
        'LOVE': '❤️',
        'LAUGH': '😂',
        'WOW': '😮',
        'SAD': '😢',
        'ANGRY': '😠'
    };
    return emojis[type] || '👍';
}

function MyPosts() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { currentUser } = useAuth();

    const loadMyPosts = async () => {
        try {
            setLoading(true);
            const response = await postAPI.getMyPosts();
            setPosts(response.data);
            setError('');
        } catch (err) {
            setError('Ошибка при загрузке ваших постов');
            console.error('Error loading my posts:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadMyPosts();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить этот пост?')) {
            try {
                await postAPI.deletePost(id);
                loadMyPosts(); // Перезагружаем список
            } catch (err) {
                setError('Ошибка при удалении поста');
                console.error('Error deleting post:', err);
            }
        }
    };

    if (loading) {
        return (
            <Container className="mt-4 text-center">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Загрузка...</span>
                </Spinner>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <div className="d-flex justify-content-between align-items-center mb-4">
                <h2>Мои посты</h2>
                <span className="text-muted">
          Всего постов: {posts.length}
        </span>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {posts.map(post => (
                <Card key={post.id} className="mb-4">
                    <Card.Body>
                        <Card.Title>{post.title}</Card.Title>
                        <Card.Text className="mb-3" style={{ whiteSpace: 'pre-wrap' }}>
                            {post.content}
                        </Card.Text>
                        
                        {/* Статистика реакций */}
                        {(post.totalReactions > 0 || (post.reactionsByType && Object.values(post.reactionsByType).some(count => count > 0))) && (
                            <div className="mb-3">
                                <small className="text-muted d-flex align-items-center flex-wrap">
                                    <span className="me-2">Реакции:</span>
                                    {post.reactionsByType && Object.entries(post.reactionsByType).map(([type, count]) => 
                                        count > 0 ? (
                                            <Badge key={type} bg="secondary" className="me-2 mb-1">
                                                {getReactionEmoji(type)} {count}
                                            </Badge>
                                        ) : null
                                    )}
                                    {post.totalReactions > 0 && (
                                        <Badge bg="info" className="mb-1">
                                            Всего: {post.totalReactions}
                                        </Badge>
                                    )}
                                </small>
                            </div>
                        )}
                        
                        <Card.Footer className="text-muted d-flex justify-content-between align-items-center">
                            <small>
                                Дата создания: {new Date(post.createdAt).toLocaleString('ru-RU')}
                                {post.updatedAt && (
                                    <span> | Обновлен: {new Date(post.updatedAt).toLocaleString('ru-RU')}</span>
                                )}
                            </small>
                            <Button
                                variant="outline-danger"
                                size="sm"
                                onClick={() => handleDelete(post.id)}
                            >
                                Удалить
                            </Button>
                        </Card.Footer>
                    </Card.Body>
                </Card>
            ))}

            {posts.length === 0 && !loading && (
                <Alert variant="info">
                    <h5>У вас пока нет постов</h5>
                    <p>Создайте свой первый пост, чтобы он появился здесь!</p>
                </Alert>
            )}
        </Container>
    );
}

export default MyPosts;