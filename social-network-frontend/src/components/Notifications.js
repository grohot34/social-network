import React, { useState, useEffect } from 'react';
import {
    Container,
    Card,
    Badge,
    Button,
    ListGroup,
    Dropdown,
    Alert,
    Spinner
} from 'react-bootstrap';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import WebSocketService from '../services/websocket';

function Notifications() {
    const [notifications, setNotifications] = useState([]);
    const [unreadCount, setUnreadCount] = useState(0);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { currentUser } = useAuth();

    const loadNotifications = async () => {
        try {
            setLoading(true);
            const [notificationsResponse, countResponse] = await Promise.all([
                notificationAPI.getNotifications(),
                notificationAPI.getUnreadCount()
            ]);

            setNotifications(notificationsResponse.data);
            setUnreadCount(countResponse.data.count);
            setError('');
        } catch (err) {
            setError('Ошибка при загрузке уведомлений');
            console.error('Error loading notifications:', err);
        } finally {
            setLoading(false);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await notificationAPI.markAsRead(notificationId);
            setNotifications(prev =>
                prev.map(notif =>
                    notif.id === notificationId ? { ...notif, isRead: true } : notif
                )
            );
            setUnreadCount(prev => Math.max(0, prev - 1));
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    const markAllAsRead = async () => {
        try {
            await notificationAPI.markAllAsRead();
            setNotifications(prev =>
                prev.map(notif => ({ ...notif, isRead: true }))
            );
            setUnreadCount(0);
        } catch (err) {
            console.error('Error marking all as read:', err);
        }
    };

    const handleNewNotification = (notification) => {
        setNotifications(prev => [notification, ...prev]);
        setUnreadCount(prev => prev + 1);
        console.log('🔔 Новое уведомление:', notification);
        if (Notification.permission === 'granted') {
            new Notification(notification.title, {
                body: notification.message,
                icon: '/favicon.ico'
            });
        }
    };

    useEffect(() => {
        loadNotifications();

        if ('Notification' in window && Notification.permission === 'default') {
            Notification.requestPermission();
        }
    }, []);

    useEffect(() => {
        if (currentUser) {
            WebSocketService.connect(
                () => {
                    console.log('WebSocket connected for notifications');
                    WebSocketService.subscribeToUserNotifications(currentUser.username, handleNewNotification);
                },
                (error) => {
                    console.error('WebSocket connection failed:', error);
                }
            );
        }

        return () => {
            WebSocketService.disconnect();
        };
    }, [currentUser]);

    const getNotificationIcon = (type) => {
        switch (type) {
            case 'NEW_POST': return '📝';
            case 'NEW_POST_FROM_SUBSCRIPTION': return '👥';
            case 'POST_LIKED': return '❤️';
            case 'POST_REACTED': return '👍';
            case 'NEW_COMMENT': return '💬';
            case 'NEW_FOLLOWER': return '👤';
            default: return '🔔';
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('ru-RU');
    };

    if (loading) {
        return (
            <Container className="mt-4 text-center">
                <Spinner animation="border" role="status">
                    <span className="visually-hidden">Загрузка уведомлений...</span>
                </Spinner>
            </Container>
        );
    }

    return (
        <Container className="mt-4">
            <Card>
                <Card.Header className="d-flex justify-content-between align-items-center">
                    <h4 className="mb-0">
                        Уведомления
                        {unreadCount > 0 && (
                            <Badge bg="danger" className="ms-2">
                                {unreadCount} новых
                            </Badge>
                        )}
                    </h4>
                    {unreadCount > 0 && (
                        <Button variant="outline-primary" size="sm" onClick={markAllAsRead}>
                            Прочитать все
                        </Button>
                    )}
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    {notifications.length === 0 ? (
                        <div className="text-center text-muted py-4">
                            <h5>Уведомлений пока нет</h5>
                            <p>Здесь будут появляться уведомления о новых событиях</p>
                        </div>
                    ) : (
                        <ListGroup variant="flush">
                            {notifications.map(notification => (
                                <ListGroup.Item
                                    key={notification.id}
                                    className={`d-flex justify-content-between align-items-start ${
                                        !notification.isRead ? 'bg-light' : ''
                                    }`}
                                    style={{ cursor: 'pointer' }}
                                    onClick={() => !notification.isRead && markAsRead(notification.id)}
                                >
                                    <div className="ms-2 me-auto">
                                        <div className="fw-bold">
                                            {getNotificationIcon(notification.type)} {notification.title}
                                        </div>
                                        {notification.message}
                                        <div className="text-muted small mt-1">
                                            {formatDate(notification.createdAt)}
                                        </div>
                                    </div>
                                    {!notification.isRead && (
                                        <Badge bg="primary">Новое</Badge>
                                    )}
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
}

export default Notifications;