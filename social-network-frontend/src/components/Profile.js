import React, { useState, useEffect } from 'react';
import { Container, Card, Row, Col, Button, Badge, Spinner } from 'react-bootstrap';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { subscriptionAPI } from '../services/api';

function Profile() {
    const { currentUser, logout } = useAuth();
    const navigate = useNavigate();
    const [subscriptionInfo, setSubscriptionInfo] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (currentUser) {
            loadSubscriptionInfo();
        }
    }, [currentUser]);

    const loadSubscriptionInfo = async () => {
        try {
            const response = await subscriptionAPI.getUserSubscriptionInfo(currentUser.id);
            setSubscriptionInfo(response.data);
        } catch (err) {
            console.error('Error loading subscription info:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleLogout = () => {
        logout();
        navigate('/');
    };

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
                                    {currentUser?.firstName?.charAt(0) || currentUser?.username?.charAt(0)}
                                </div>
                            </div>

                            <Row className="mb-2">
                                <Col sm={4}><strong>Имя пользователя:</strong></Col>
                                <Col sm={8}>
                                    {currentUser?.username}
                                    <Badge bg="secondary" className="ms-2">@{currentUser?.username}</Badge>
                                </Col>
                            </Row>

                            <Row className="mb-2">
                                <Col sm={4}><strong>Email:</strong></Col>
                                <Col sm={8}>{currentUser?.email}</Col>
                            </Row>

                            {currentUser?.firstName && (
                                <Row className="mb-2">
                                    <Col sm={4}><strong>Имя:</strong></Col>
                                    <Col sm={8}>{currentUser.firstName}</Col>
                                </Row>
                            )}

                            {currentUser?.lastName && (
                                <Row className="mb-2">
                                    <Col sm={4}><strong>Фамилия:</strong></Col>
                                    <Col sm={8}>{currentUser.lastName}</Col>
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
                                                onClick={() => navigate(`/user/${currentUser.id}/subscriptions?tab=followers`)}
                                            >
                                                <strong>{subscriptionInfo.followersCount || 0}</strong>
                                                <div className="text-muted small">Подписчиков</div>
                                            </div>
                                        </Col>
                                        <Col>
                                            <div 
                                                style={{ cursor: 'pointer' }}
                                                onClick={() => navigate(`/user/${currentUser.id}/subscriptions?tab=following`)}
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
                                            onClick={() => navigate(`/user/${currentUser.id}/subscriptions`)}
                                        >
                                            👥 Управление подписками
                                        </Button>
                                    </div>
                                </div>
                            )}

                            <div className="d-grid gap-2">
                                <Button variant="primary" onClick={() => navigate('/my-posts')}>
                                    📝 Мои посты
                                </Button>
                                <Button variant="info" onClick={() => navigate('/feed')}>
                                    📰 Моя лента
                                </Button>
                                <Button variant="success" onClick={() => navigate('/create-post')}>
                                    ✏️ Создать новый пост
                                </Button>
                                <Button variant="outline-primary" onClick={() => navigate('/posts')}>
                                    👁️ Посмотреть все посты
                                </Button>
                                <Button variant="outline-secondary" onClick={() => navigate('/users')}>
                                    👥 Пользователи
                                </Button>
                                <Button variant="outline-primary" onClick={() => navigate('/profile/edit')}>
                                    ✏️ Редактировать профиль
                                </Button>
                                <Button variant="outline-danger" onClick={handleLogout}>
                                    🚪 Выйти
                                </Button>
                            </div>
                        </Card.Body>
                    </Card>
                </Col>
            </Row>
        </Container>
    );
}

export default Profile;