import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Button, Badge, Spinner, Alert } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams } from 'react-router-dom';
import { userAPI, subscriptionAPI, postAPI } from '../services/api';
import SubscriptionButton from './SubscriptionButton';

function UserProfile() {
    const { userId } = useParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    const [user, setUser] = useState(null);
    const [subscriptionInfo, setSubscriptionInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [showPosts, setShowPosts] = useState(false);

    useEffect(() => {
        if (userId) {
            loadUserData();
        }
    }, [userId]);

    const loadUserData = async () => {
        try {
            setLoading(true);
            setError('');
            
            // Сначала загружаем данные пользователя
            const userResponse = await userAPI.getUserById(userId);
            setUser(userResponse.data);
            
            // Затем загружаем информацию о подписках (может не сработать, если пользователь не найден)
            try {
                const subscriptionResponse = await subscriptionAPI.getUserSubscriptionInfo(userId);
                setSubscriptionInfo(subscriptionResponse.data);
            } catch (subErr) {
                // Если ошибка при загрузке подписок, но пользователь найден - продолжаем
                console.warn('Error loading subscription info:', subErr);
                setSubscriptionInfo(null);
            }
        } catch (err) {
            if (err.response?.status === 404) {
                setError('Пользователь не найден');
            } else {
                setError('Ошибка при загрузке профиля пользователя');
            }
            console.error('Error loading user profile:', err);
        } finally {
            setLoading(false);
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

    if (error || !user) {
        return (
            <Container className="mt-4">
                <Alert variant="danger">
                    {error || 'Пользователь не найден'}
                </Alert>
                <Button variant="primary" onClick={() => navigate('/users')}>
                    Вернуться к списку пользователей
                </Button>
            </Container>
        );
    }

    const isOwnProfile = currentUser && currentUser.id === parseInt(userId);

    return (
        <Container className="mt-4">
            <Row className="justify-content-center">
                <Col md={8} lg={6}>
                    <Card>
                        <Card.Header className="text-center">
                            <h3>Профиль пользователя</h3>
                        </Card.Header>
                        <Card.Body>
                            <div className="text-center mb-4">
                                <div
                                    className="bg-primary rounded-circle d-inline-flex align-items-center justify-content-center text-white"
                                    style={{ width: '80px', height: '80px', fontSize: '2rem' }}
                                >
                                    {user.firstName?.charAt(0) || user.username?.charAt(0)}
                                </div>
                            </div>

                            <Row className="mb-2">
                                <Col sm={4}><strong>Имя пользователя:</strong></Col>
                                <Col sm={8}>
                                    {user.username}
                                    <Badge bg="secondary" className="ms-2">@{user.username}</Badge>
                                </Col>
                            </Row>

                            <Row className="mb-2">
                                <Col sm={4}><strong>Email:</strong></Col>
                                <Col sm={8}>{user.email}</Col>
                            </Row>

                            {user.firstName && (
                                <Row className="mb-2">
                                    <Col sm={4}><strong>Имя:</strong></Col>
                                    <Col sm={8}>{user.firstName}</Col>
                                </Row>
                            )}

                            {user.lastName && (
                                <Row className="mb-2">
                                    <Col sm={4}><strong>Фамилия:</strong></Col>
                                    <Col sm={8}>{user.lastName}</Col>
                                </Row>
                            )}

                            <hr />

                            {/* Статистика подписок */}
                            {subscriptionInfo && (
                                <div className="mb-3">
                                    <Row className="text-center">
                                        <Col>
                                            <div 
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => navigate(`/user/${userId}/subscriptions?tab=followers`)}
                                            >
                                                <strong>{subscriptionInfo.followersCount || 0}</strong>
                                                <div className="text-muted small">Подписчиков</div>
                                            </div>
                                        </Col>
                                        <Col>
                                            <div 
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => navigate(`/user/${userId}/subscriptions?tab=following`)}
                                            >
                                                <strong>{subscriptionInfo.followingCount || 0}</strong>
                                                <div className="text-muted small">Подписок</div>
                                            </div>
                                        </Col>
                                    </Row>
                                    <div className="text-center mt-2">
                                        <Button 
                                            variant="outline-info" 
                                            size="sm"
                                            onClick={() => navigate(`/user/${userId}/subscriptions`)}
                                        >
                                            👥 Подписки
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <div className="d-grid gap-2">
                                {!isOwnProfile && currentUser && (
                                    <SubscriptionButton 
                                        userId={parseInt(userId)}
                                        onSubscriptionChange={loadUserData}
                                    />
                                )}
                                <Button 
                                    variant="primary" 
                                    onClick={() => setShowPosts(!showPosts)}
                                >
                                    {showPosts ? '📝 Скрыть посты' : '📝 Показать посты'}
                                </Button>
                                <Button 
                                    variant="outline-secondary" 
                                    onClick={() => navigate('/users')}
                                >
                                    ← Вернуться к списку пользователей
                                </Button>
                                {isOwnProfile && (
                                    <Button 
                                        variant="outline-primary" 
                                        onClick={() => navigate('/profile/edit')}
                                    >
                                        ✏️ Редактировать профиль
                                    </Button>
                                )}
                            </div>
                        </Card.Body>
                    </Card>

                    {showPosts && (
                        <Card className="mt-4">
                            <Card.Header>
                                <h4>Посты пользователя</h4>
                            </Card.Header>
                            <Card.Body>
                                <UserPosts userId={userId} />
                            </Card.Body>
                        </Card>
                    )}
                </Col>
            </Row>
        </Container>
    );
}

function UserPosts({ userId }) {
    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);
    const { currentUser } = useAuth();

    useEffect(() => {
        loadPosts();
    }, [userId]);

    const loadPosts = async () => {
        try {
            setLoading(true);
            const response = await postAPI.getPostsByUser(userId);
            setPosts(response.data);
        } catch (err) {
            console.error('Error loading user posts:', err);
        } finally {
            setLoading(false);
        }
    };

    if (loading) {
        return <Spinner animation="border" size="sm" />;
    }

    if (posts.length === 0) {
        return <Alert variant="info">У пользователя пока нет постов</Alert>;
    }

    return (
        <div>
            {posts.map(post => (
                <Card key={post.id} className="mb-3">
                    <Card.Body>
                        <Card.Title>{post.title}</Card.Title>
                        <Card.Text>{post.content}</Card.Text>
                        <small className="text-muted">
                            Дата: {new Date(post.createdAt).toLocaleString()}
                        </small>
                    </Card.Body>
                </Card>
            ))}
        </div>
    );
}

export default UserProfile;

