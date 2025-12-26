import React, { useState } from 'react';
import { Form, Button, Alert } from 'react-bootstrap';
import { commentAPI } from '../services/api';

function CommentForm({ postId, onCommentAdded }) {
    const [content, setContent] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        
        if (!content.trim()) {
            setError('Комментарий не может быть пустым');
            return;
        }

        try {
            setLoading(true);
            setError('');
            const response = await commentAPI.createComment(postId, content.trim());
            setContent('');
            if (onCommentAdded) {
                onCommentAdded(response.data);
            }
        } catch (err) {
            console.error('Error creating comment:', err);
            setError('Ошибка при добавлении комментария. Попробуйте еще раз.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <Form onSubmit={handleSubmit} className="mt-3">
            {error && <Alert variant="danger" dismissible onClose={() => setError('')}>{error}</Alert>}
            
            <Form.Group className="mb-2">
                <Form.Control
                    as="textarea"
                    rows={3}
                    placeholder="Напишите комментарий..."
                    value={content}
                    onChange={(e) => setContent(e.target.value)}
                    maxLength={1000}
                    disabled={loading}
                />
                <Form.Text className="text-muted">
                    {content.length}/1000 символов
                </Form.Text>
            </Form.Group>
            
            <Button 
                variant="primary" 
                type="submit" 
                disabled={loading || !content.trim()}
                size="sm"
            >
                {loading ? 'Отправка...' : 'Отправить комментарий'}
            </Button>
        </Form>
    );
}

export default CommentForm;

