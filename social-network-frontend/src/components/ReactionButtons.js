import React, { useState } from 'react';
import { Button, ButtonGroup, OverlayTrigger, Tooltip, Badge } from 'react-bootstrap';
import { reactionAPI } from '../services/api';

const REACTION_TYPES = {
    LIKE: { emoji: '👍', label: 'Нравится' },
    LOVE: { emoji: '❤️', label: 'Любовь' },
    LAUGH: { emoji: '😂', label: 'Смех' },
    WOW: { emoji: '😮', label: 'Удивление' },
    SAD: { emoji: '😢', label: 'Грусть' },
    ANGRY: { emoji: '😠', label: 'Злость' }
};

function ReactionButtons({ post, onReactionUpdate }) {
    const [reactions, setReactions] = useState({
        totalReactions: post.totalReactions || 0,
        reactionsByType: post.reactionsByType || {},
        currentUserReaction: post.currentUserReaction || null,
        hasUserReaction: post.hasUserReaction || false
    });
    const [loading, setLoading] = useState(false);
    const [showAllReactions, setShowAllReactions] = useState(false);

    const handleReaction = async (reactionType) => {
        // Если пользователь уже поставил эту реакцию - убираем её
        if (reactions.currentUserReaction === reactionType) {
            try {
                setLoading(true);
                await reactionAPI.removeReaction(post.id);
                
                const updatedReactions = { ...reactions };
                const count = updatedReactions.reactionsByType[reactionType] || 0;
                updatedReactions.reactionsByType[reactionType] = Math.max(0, count - 1);
                updatedReactions.totalReactions = Math.max(0, updatedReactions.totalReactions - 1);
                updatedReactions.currentUserReaction = null;
                updatedReactions.hasUserReaction = false;
                
                setReactions(updatedReactions);
                if (onReactionUpdate) {
                    onReactionUpdate({ ...post, ...updatedReactions });
                }
            } catch (err) {
                console.error('Error removing reaction:', err);
            } finally {
                setLoading(false);
            }
        } else {
            // Добавляем или обновляем реакцию
            try {
                setLoading(true);
                console.log('Sending reaction:', { postId: post.id, reactionType });
                const response = await reactionAPI.addOrUpdateReaction(post.id, reactionType);
                console.log('Reaction response:', response);
                
                // Если реакция была удалена (response.status === 204)
                if (!response.data) {
                    const updatedReactions = { ...reactions };
                    const oldType = updatedReactions.currentUserReaction;
                    if (oldType) {
                        const oldCount = updatedReactions.reactionsByType[oldType] || 0;
                        updatedReactions.reactionsByType[oldType] = Math.max(0, oldCount - 1);
                        updatedReactions.totalReactions = Math.max(0, updatedReactions.totalReactions - 1);
                    }
                    updatedReactions.currentUserReaction = null;
                    updatedReactions.hasUserReaction = false;
                    setReactions(updatedReactions);
                    if (onReactionUpdate) {
                        onReactionUpdate({ ...post, ...updatedReactions });
                    }
                } else {
                   
                    const updatedReactions = { ...reactions };
                    const oldType = updatedReactions.currentUserReaction;
                    const newType = reactionType;
                    
                    
                    if (oldType) {
                        const oldCount = updatedReactions.reactionsByType[oldType] || 0;
                        updatedReactions.reactionsByType[oldType] = Math.max(0, oldCount - 1);
                    }
                    const newCount = updatedReactions.reactionsByType[newType] || 0;
                    updatedReactions.reactionsByType[newType] = newCount + 1;
                    if (!oldType) {
                        updatedReactions.totalReactions = (updatedReactions.totalReactions || 0) + 1;
                    }
                    
                    updatedReactions.currentUserReaction = newType;
                    updatedReactions.hasUserReaction = true;
                    
                    setReactions(updatedReactions);
                    if (onReactionUpdate) {
                        onReactionUpdate({ ...post, ...updatedReactions });
                    }
                }
            } catch (err) {
                console.error('Error adding reaction:', err);
                console.error('Error response:', err.response?.data);
                if (err.response?.status === 400) {
                    const errorData = err.response.data;
                    if (errorData?.message?.includes('own post')) {
                        alert('Вы не можете ставить реакции на свои посты');
                    } else {
                        const errorMessage = errorData?.message || errorData?.error || 'Ошибка при добавлении реакции';
                        alert(errorMessage);
                    }
                } else {
                    alert('Ошибка при добавлении реакции. Попробуйте еще раз.');
                }
            } finally {
                setLoading(false);
            }
        }
    };

    const getReactionCount = (type) => {
        return reactions.reactionsByType[type] || 0;
    };

    const getTotalReactions = () => {
        return reactions.totalReactions || 0;
    };

    const renderReactionButton = (type, config) => {
        const count = getReactionCount(type);
        const isActive = reactions.currentUserReaction === type;
        
        return (
            <OverlayTrigger
                key={type}
                placement="top"
                overlay={<Tooltip>{config.label}</Tooltip>}
            >
                <Button
                    variant={isActive ? "primary" : "outline-secondary"}
                    size="sm"
                    onClick={() => handleReaction(type)}
                    disabled={loading}
                    className="me-1"
                    style={{
                        opacity: loading ? 0.6 : 1,
                        cursor: loading ? 'not-allowed' : 'pointer'
                    }}
                >
                    <span style={{ fontSize: '1.2em' }}>{config.emoji}</span>
                    {count > 0 && (
                        <Badge bg={isActive ? "light" : "secondary"} className="ms-1">
                            {count}
                        </Badge>
                    )}
                </Button>
            </OverlayTrigger>
        );
    };

    return (
        <div className="mt-2">
            <div className="d-flex align-items-center flex-wrap">
                <ButtonGroup className="me-2">
                    {Object.entries(REACTION_TYPES).map(([type, config]) =>
                        renderReactionButton(type, config)
                    )}
                </ButtonGroup>
                
                {getTotalReactions() > 0 && (
                    <small className="text-muted ms-2">
                        Всего реакций: {getTotalReactions()}
                    </small>
                )}
            </div>
            
            {reactions.currentUserReaction && (
                <div className="mt-1">
                    <small className="text-primary">
                        Ваша реакция: {REACTION_TYPES[reactions.currentUserReaction]?.emoji}{' '}
                        {REACTION_TYPES[reactions.currentUserReaction]?.label}
                    </small>
                </div>
            )}
        </div>
    );
}

export default ReactionButtons;

