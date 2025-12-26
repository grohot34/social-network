import React, { useState, useEffect } from 'react';
import { Badge, Dropdown, ListGroup, Button } from 'react-bootstrap';
import { notificationAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import WebSocketService from '../services/websocket';

function NotificationIndicator() {
    const [unreadCount, setUnreadCount] = useState(0);
    const [recentNotifications, setRecentNotifications] = useState([]);
    const { currentUser } = useAuth();

    const loadUnreadCount = async () => {
        try {
            const response = await notificationAPI.getUnreadCount();
            setUnreadCount(response.data.count);
        } catch (err) {
            console.error('Error loading unread count:', err);
        }
    };

    const loadRecentNotifications = async () => {
        try {
            const response = await notificationAPI.getUnreadNotifications();
            setRecentNotifications(response.data.slice(0, 5)); // Последние 5
        } catch (err) {
            console.error('Error loading recent notifications:', err);
        }
    };

    const markAsRead = async (notificationId) => {
        try {
            await notificationAPI.markAsRead(notificationId);
            setUnreadCount(prev => Math.max(0, prev - 1));
            setRecentNotifications(prev =>
                prev.filter(notif => notif.id !== notificationId)
            );
        } catch (err) {
            console.error('Error marking notification as read:', err);
        }
    };

    const handleNewNotification = (notification) => {
        setUnreadCount(prev => prev + 1);
        setRecentNotifications(prev => [notification, ...prev.slice(0, 4)]);
    };

    useEffect(() => {
        if (currentUser) {
            loadUnreadCount();
            loadRecentNotifications();

            // Подключаемся к WebSocket
            WebSocketService.connect(
                () => {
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
            case 'NEW_FOLLOWER': return '👤';
            default: return '🔔';
        }
    };

    return (
        <Dropdown align="end">
            <Dropdown.Toggle
                variant="outline-light"
                className="position-relative"
                id="notification-dropdown"
            >
                🔔
                {unreadCount > 0 && (
                    <Badge
                        bg="danger"
                        className="position-absolute top-0 start-100 translate-middle"
                        style={{ fontSize: '0.6rem' }}
                    >
                        {unreadCount > 9 ? '9+' : unreadCount}
                    </Badge>
                )}
            </Dropdown.Toggle>

            <Dropdown.Menu style={{ minWidth: '300px' }}>
                <Dropdown.Header>
                    Уведомления {unreadCount > 0 && `(${unreadCount} новых)`}
                </Dropdown.Header>

                {recentNotifications.length === 0 ? (
                    <Dropdown.ItemText className="text-muted text-center">
                        Нет новых уведомлений
                    </Dropdown.ItemText>
                ) : (
                    <>
                        {recentNotifications.map(notification => (
                            <Dropdown.Item
                                key={notification.id}
                                className="d-flex align-items-start"
                                onClick={() => markAsRead(notification.id)}
                                style={{ whiteSpace: 'normal' }}
                            >
                                <span className="me-2">{getNotificationIcon(notification.type)}</span>
                                <div>
                                    <div className="fw-bold small">{notification.title}</div>
                                    <div className="small text-muted">{notification.message}</div>
                                </div>
                            </Dropdown.Item>
                        ))}
                        <Dropdown.Divider />
                        <Dropdown.Item
                            as="button"
                            className="text-center text-primary"
                            onClick={() => window.location.href = '/notifications'}
                        >
                            Все уведомления
                        </Dropdown.Item>
                    </>
                )}
            </Dropdown.Menu>
        </Dropdown>
    );
}

export default NotificationIndicator;