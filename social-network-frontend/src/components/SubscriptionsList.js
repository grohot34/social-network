import React, { useState, useEffect } from 'react';
import { Container, Card, ListGroup, Badge, Spinner, Alert, Tabs, Tab } from 'react-bootstrap';
import { subscriptionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate, useParams, useSearchParams } from 'react-router-dom';

function SubscriptionsList({ userId: propUserId }) {
    const { userId: urlUserId } = useParams();
    const [searchParams] = useSearchParams();
    const { currentUser } = useAuth();
    const navigate = useNavigate();
    
    // Преобразуем userId в число, если он передан как строка
    const getUserId = () => {
        if (propUserId) return typeof propUserId === 'string' ? parseInt(propUserId, 10) : propUserId;
        if (urlUserId) return typeof urlUserId === 'string' ? parseInt(urlUserId, 10) : urlUserId;
        if (currentUser?.id) return typeof currentUser.id === 'string' ? parseInt(currentUser.id, 10) : currentUser.id;
        return null;
    };
    
    const userId = getUserId();
    const [followers, setFollowers] = useState([]);
    const [following, setFollowing] = useState([]);
    const [subscriptionInfo, setSubscriptionInfo] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState(searchParams.get('tab') || 'followers');

    useEffect(() => {
        console.log('SubscriptionsList useEffect:', { userId, currentUser, propUserId, urlUserId });
        if (userId) {
            loadData();
        } else if (!currentUser) {
            navigate('/login');
        }
    }, [userId, currentUser]);

    const loadData = async () => {
        try {
            setLoading(true);
            setError('');
            
            console.log('Loading subscriptions for userId:', userId);
            
            if (!userId) {
                setError('ID пользователя не указан');
                return;
            }

            const [infoResponse, followersResponse, followingResponse] = await Promise.all([
                subscriptionAPI.getUserSubscriptionInfo(userId),
                subscriptionAPI.getFollowers(userId),
                subscriptionAPI.getFollowing(userId)
            ]);

            console.log('Subscriptions data loaded:', {
                info: infoResponse.data,
                followers: followersResponse.data,
                following: followingResponse.data
            });

            setSubscriptionInfo(infoResponse.data);
            setFollowers(followersResponse.data || []);
            setFollowing(followingResponse.data || []);
        } catch (err) {
            const errorMessage = err.response?.data?.error || err.message || 'Ошибка при загрузке данных';
            setError(errorMessage);
            console.error('Error loading subscriptions:', err);
            console.error('Error response:', err.response);
            console.error('Error details:', err.response?.data);
            console.error('Error status:', err.response?.status);
        } finally {
            setLoading(false);
        }
    };

    const handleUserClick = (userId) => {
        navigate(`/user/${userId}`);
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
            <Card>
                <Card.Header>
                    <h4>Подписки</h4>
                    {subscriptionInfo && (
                        <div className="d-flex gap-3 mt-2">
                            <Badge bg="info">
                                Подписчиков: {subscriptionInfo.followersCount}
                            </Badge>
                            <Badge bg="secondary">
                                Подписок: {subscriptionInfo.followingCount}
                            </Badge>
                        </div>
                    )}
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Tabs
                        activeKey={activeTab}
                        onSelect={(k) => setActiveTab(k)}
                        className="mb-3"
                    >
                        <Tab eventKey="followers" title={`Подписчики (${followers.length})`}>
                            {followers.length === 0 ? (
                                <Alert variant="info">Нет подписчиков</Alert>
                            ) : (
                                <ListGroup>
                                    {followers.map(user => (
                                        <ListGroup.Item
                                            key={user.id}
                                            action
                                            onClick={() => handleUserClick(user.id)}
                                            className="d-flex justify-content-between align-items-center"
                                        >
                                            <div>
                                                <strong>{user.username}</strong>
                                                {user.firstName && (
                                                    <span className="text-muted ms-2">
                                                        {user.firstName} {user.lastName}
                                                    </span>
                                                )}
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
                        </Tab>

                        <Tab eventKey="following" title={`Подписки (${following.length})`}>
                            {following.length === 0 ? (
                                <Alert variant="info">Нет подписок</Alert>
                            ) : (
                                <ListGroup>
                                    {following.map(user => (
                                        <ListGroup.Item
                                            key={user.id}
                                            action
                                            onClick={() => handleUserClick(user.id)}
                                            className="d-flex justify-content-between align-items-center"
                                        >
                                            <div>
                                                <strong>{user.username}</strong>
                                                {user.firstName && (
                                                    <span className="text-muted ms-2">
                                                        {user.firstName} {user.lastName}
                                                    </span>
                                                )}
                                            </div>
                                        </ListGroup.Item>
                                    ))}
                                </ListGroup>
                            )}
                        </Tab>
                    </Tabs>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default SubscriptionsList;

