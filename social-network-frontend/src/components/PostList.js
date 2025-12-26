import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Alert, Spinner, Card, Badge, Collapse } from 'react-bootstrap';
import { postAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReactionButtons from './ReactionButtons';
import CommentList from './CommentList';
import SubscriptionButton from './SubscriptionButton';
import HashtagList from './HashtagList';

function PostList() {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedComments, setExpandedComments] = useState({});
    const { currentUser } = useAuth();

    const loadPosts = async () => {
        try {
            setLoading(true);
            const response = await postAPI.getAllPosts();
            setPosts(response.data);
            setError('');
        } catch (err) {
            setError('Ошибка при загрузке постов');
            console.error('Error loading posts:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadPosts();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить этот пост?')) {
            try {
                await postAPI.deletePost(id);
                loadPosts(); // Перезагружаем список
            } catch (err) {
                setError('Ошибка при удалении поста');
                console.error('Error deleting post:', err);
            }
        }
    };

    const handleReactionUpdate = (updatedPost) => {
        setPosts(prevPosts =>
            prevPosts.map(post =>
                post.id === updatedPost.id ? updatedPost : post
            )
        );
    };

    const isOwnPost = (post) => {
        return currentUser && post.userId === currentUser.id;
    };

    const toggleComments = (postId) => {
        setExpandedComments(prev => ({
            ...prev,
            [postId]: !prev[postId]
        }));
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
            <h2>Последние посты</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {posts.map(post => (
                <Card key={post.id} className="mb-3">
                    <Card.Body>
                        <Card.Title>{post.title}</Card.Title>
                        <Card.Text>{post.content}</Card.Text>
                        
                        {/* Хештеги */}
                        {post.hashtags && post.hashtags.length > 0 && (
                            <HashtagList hashtags={Array.from(post.hashtags)} />
                        )}
                        
                        {/* Компонент реакций */}
                        {currentUser && !isOwnPost(post) && (
                            <ReactionButtons 
                                post={post} 
                                onReactionUpdate={handleReactionUpdate}
                            />
                        )}
                        
                        {currentUser && isOwnPost(post) && (
                            <div className="mt-2">
                                <small className="text-muted">
                                    Реакции: {post.totalReactions || 0}
                                    {post.reactionsByType && Object.entries(post.reactionsByType).map(([type, count]) => 
                                        count > 0 ? (
                                            <span key={type} className="ms-2">
                                                {getReactionEmojiForType(type)} {count}
                                            </span>
                                        ) : null
                                    )}
                                </small>
                            </div>
                        )}
                        
                        <Card.Footer className="text-muted mt-2">
                            <div className="d-flex justify-content-between align-items-center">
                                <div className="d-flex align-items-center gap-2">
                                    <small>
                                        Автор: <strong>{post.username}</strong> |
                                        Дата: {new Date(post.createdAt).toLocaleString()}
                                    </small>
                                    {currentUser && !isOwnPost(post) && (
                                        <SubscriptionButton 
                                            userId={post.userId}
                                            onSubscriptionChange={() => {}}
                                        />
                                    )}
                                </div>
                                {currentUser && (
                                    <Button
                                        variant="link"
                                        size="sm"
                                        className="text-primary p-0"
                                        onClick={() => toggleComments(post.id)}
                                    >
                                        💬 Комментарии
                                        {post.commentCount > 0 && (
                                            <Badge bg="secondary" className="ms-1">
                                                {post.commentCount}
                                            </Badge>
                                        )}
                                    </Button>
                                )}
                            </div>
                        </Card.Footer>
                        
                        {/* Комментарии */}
                        <Collapse in={expandedComments[post.id]}>
                            <div className="px-3 pb-3">
                                <CommentList postId={post.id} showForm={currentUser !== null} />
                            </div>
                        </Collapse>
                    </Card.Body>
                </Card>
            ))}

            {posts.length === 0 && !loading && (
                <Alert variant="info">Посты не найдены</Alert>
            )}
        </Container>
    );
}

function getReactionEmojiForType(type) {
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

export default PostList;