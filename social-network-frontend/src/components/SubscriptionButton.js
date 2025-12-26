import React, { useState, useEffect } from 'react';
import { Button, Spinner } from 'react-bootstrap';
import { subscriptionAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';

function SubscriptionButton({ userId, onSubscriptionChange }) {
    const [isSubscribed, setIsSubscribed] = useState(false);
    const [loading, setLoading] = useState(true);
    const [subscribing, setSubscribing] = useState(false);
    const { currentUser } = useAuth();

    useEffect(() => {
        if (userId && currentUser && currentUser.id !== userId) {
            loadSubscriptionStatus();
        } else {
            setLoading(false);
        }
    }, [userId, currentUser]);

    const loadSubscriptionStatus = async () => {
        try {
            const response = await subscriptionAPI.checkSubscription(userId);
            setIsSubscribed(response.data);
        } catch (err) {
            console.error('Error checking subscription:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleSubscribe = async () => {
        try {
            setSubscribing(true);
            await subscriptionAPI.subscribe(userId);
            setIsSubscribed(true);
            if (onSubscriptionChange) {
                onSubscriptionChange(true);
            }
        } catch (err) {
            console.error('Error subscribing:', err);
            alert('Ошибка при подписке. Попробуйте еще раз.');
        } finally {
            setSubscribing(false);
        }
    };

    const handleUnsubscribe = async () => {
        try {
            setSubscribing(true);
            await subscriptionAPI.unsubscribe(userId);
            setIsSubscribed(false);
            if (onSubscriptionChange) {
                onSubscriptionChange(false);
            }
        } catch (err) {
            console.error('Error unsubscribing:', err);
            alert('Ошибка при отписке. Попробуйте еще раз.');
        } finally {
            setSubscribing(false);
        }
    };

    if (loading) {
        return <Spinner animation="border" size="sm" />;
    }

    if (!currentUser || currentUser.id === userId) {
        return null;
    }

    return (
        <Button
            variant={isSubscribed ? "outline-secondary" : "primary"}
            size="sm"
            onClick={isSubscribed ? handleUnsubscribe : handleSubscribe}
            disabled={subscribing}
        >
            {subscribing ? (
                <>
                    <Spinner animation="border" size="sm" className="me-1" />
                    {isSubscribed ? 'Отписка...' : 'Подписка...'}
                </>
            ) : (
                isSubscribed ? '✓ Подписка' : '+ Подписаться'
            )}
        </Button>
    );
}

export default SubscriptionButton;

