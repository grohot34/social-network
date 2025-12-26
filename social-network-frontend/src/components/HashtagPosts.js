import React, { useState, useEffect } from 'react';
import { Container, Card, Badge, Spinner, Alert, Button } from 'react-bootstrap';
import { useParams, useNavigate } from 'react-router-dom';
import { hashtagAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import ReactionButtons from './ReactionButtons';
import CommentList from './CommentList';
import SubscriptionButton from './SubscriptionButton';
import HashtagList from './HashtagList';

function HashtagPosts() {
    const { hashtag } = useParams();
    const navigate = useNavigate();
    const { currentUser } = useAuth();
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [expandedComments, setExpandedComments] = useState({});

    useEffect(() => {
        console.log('HashtagPosts: hashtag from URL =', hashtag);
        if (hashtag) {
            loadPosts();
        } else {
            setError('Хештег не указан');
            setLoading(false);
        }
    }, [hashtag]);

    const loadPosts = async () => {
        try {
            setLoading(true);
            setError('');
            console.log('Loading posts for hashtag:', hashtag);
            const response = await hashtagAPI.getPostsByHashtag(hashtag);
            console.log('Posts loaded:', response.data?.length || 0);
            setPosts(response.data || []);
        } catch (err) {
            const errorMessage = err.response?.data?.message || err.message || 'Неизвестная ошибка';
            setError(`Ошибка при загрузке постов: ${errorMessage}`);
            console.error('Error loading posts by hashtag:', err);
        } finally {
            setLoading(false);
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
            <div className="d-flex justify-content-between align-items-center mb-3">
                <h2>Посты с хештегом #{hashtag}</h2>
                <Button variant="outline-secondary" onClick={() => navigate('/hashtags')}>
                    Популярные хештеги
                </Button>
            </div>

            {error && <Alert variant="danger">{error}</Alert>}

            {posts.length === 0 && !loading ? (
                <Alert variant="info">
                    <h5>Постов с хештегом #{hashtag} не найдено</h5>
                    <p>Попробуйте выбрать другой хештег или создать пост с этим хештегом.</p>
                </Alert>
            ) : (
                posts.map(post => (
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
                                            💬 Комментарии ({post.commentCount || 0})
                                        </Button>
                                    )}
                                </div>
                            </Card.Footer>

                            {/* Комментарии */}
                            {currentUser && (
                                <div className="mt-2">
                                    <CommentList postId={post.id} showForm={true} />
                                </div>
                            )}
                        </Card.Body>
                    </Card>
                ))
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

export default HashtagPosts;

