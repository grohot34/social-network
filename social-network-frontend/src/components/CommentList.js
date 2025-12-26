import React, { useState, useEffect } from 'react';
import { ListGroup, Card, Button, Badge, Spinner, Alert, Modal } from 'react-bootstrap';
import { commentAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import CommentForm from './CommentForm';

function CommentList({ postId, showForm = true }) {
    const [comments, setComments] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const [editingComment, setEditingComment] = useState(null);
    const [editContent, setEditContent] = useState('');
    const [showEditModal, setShowEditModal] = useState(false);
    const { currentUser } = useAuth();

    const loadComments = async () => {
        try {
            setLoading(true);
            const response = await commentAPI.getCommentsByPostId(postId);
            setComments(response.data);
            setError('');
        } catch (err) {
            setError('Ошибка при загрузке комментариев');
            console.error('Error loading comments:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (postId) {
            loadComments();
        }
    }, [postId]);

    const handleCommentAdded = (newComment) => {
        setComments(prev => [...prev, newComment]);
    };

    const handleDelete = async (commentId) => {
        if (!window.confirm('Вы уверены, что хотите удалить этот комментарий?')) {
            return;
        }

        try {
            await commentAPI.deleteComment(commentId);
            setComments(prev => prev.filter(comment => comment.id !== commentId));
        } catch (err) {
            console.error('Error deleting comment:', err);
            alert('Ошибка при удалении комментария');
        }
    };

    const handleEdit = (comment) => {
        setEditingComment(comment);
        setEditContent(comment.content);
        setShowEditModal(true);
    };

    const handleUpdate = async () => {
        if (!editContent.trim()) {
            alert('Комментарий не может быть пустым');
            return;
        }

        try {
            const response = await commentAPI.updateComment(editingComment.id, editContent.trim());
            setComments(prev =>
                prev.map(comment =>
                    comment.id === editingComment.id ? response.data : comment
                )
            );
            setShowEditModal(false);
            setEditingComment(null);
            setEditContent('');
        } catch (err) {
            console.error('Error updating comment:', err);
            alert('Ошибка при обновлении комментария');
        }
    };

    const formatDate = (dateString) => {
        return new Date(dateString).toLocaleString('ru-RU');
    };

    if (loading) {
        return (
            <div className="text-center my-3">
                <Spinner animation="border" size="sm" />
                <span className="ms-2">Загрузка комментариев...</span>
            </div>
        );
    }

    return (
        <div className="mt-3">
            {error && <Alert variant="danger">{error}</Alert>}

            {showForm && currentUser && (
                <CommentForm postId={postId} onCommentAdded={handleCommentAdded} />
            )}

            <div className="mt-3">
                <h6 className="mb-2">
                    Комментарии 
                    {comments.length > 0 && (
                        <Badge bg="secondary" className="ms-2">{comments.length}</Badge>
                    )}
                </h6>

                {comments.length === 0 ? (
                    <Alert variant="info" className="mb-0">
                        Пока нет комментариев. Будьте первым!
                    </Alert>
                ) : (
                    <ListGroup>
                        {comments.map(comment => (
                            <ListGroup.Item key={comment.id} className="px-0">
                                <Card className="border-0">
                                    <Card.Body className="py-2">
                                        <div className="d-flex justify-content-between align-items-start">
                                            <div className="flex-grow-1">
                                                <div className="d-flex align-items-center mb-1">
                                                    <strong className="me-2">{comment.username}</strong>
                                                    <small className="text-muted">
                                                        {formatDate(comment.createdAt)}
                                                        {comment.updatedAt && comment.updatedAt !== comment.createdAt && (
                                                            <span className="ms-1">(изменен)</span>
                                                        )}
                                                    </small>
                                                </div>
                                                <p className="mb-0" style={{ whiteSpace: 'pre-wrap' }}>
                                                    {comment.content}
                                                </p>
                                            </div>
                                            {comment.isOwnComment && (
                                                <div className="ms-2">
                                                    <Button
                                                        variant="link"
                                                        size="sm"
                                                        className="text-primary p-0 me-2"
                                                        onClick={() => handleEdit(comment)}
                                                    >
                                                        Редактировать
                                                    </Button>
                                                    <Button
                                                        variant="link"
                                                        size="sm"
                                                        className="text-danger p-0"
                                                        onClick={() => handleDelete(comment.id)}
                                                    >
                                                        Удалить
                                                    </Button>
                                                </div>
                                            )}
                                        </div>
                                    </Card.Body>
                                </Card>
                            </ListGroup.Item>
                        ))}
                    </ListGroup>
                )}
            </div>

            {/* Модальное окно для редактирования */}
            <Modal show={showEditModal} onHide={() => {
                setShowEditModal(false);
                setEditingComment(null);
                setEditContent('');
            }}>
                <Modal.Header closeButton>
                    <Modal.Title>Редактировать комментарий</Modal.Title>
                </Modal.Header>
                <Modal.Body>
                    <textarea
                        className="form-control"
                        rows={4}
                        value={editContent}
                        onChange={(e) => setEditContent(e.target.value)}
                        maxLength={1000}
                    />
                    <small className="text-muted">{editContent.length}/1000 символов</small>
                </Modal.Body>
                <Modal.Footer>
                    <Button variant="secondary" onClick={() => {
                        setShowEditModal(false);
                        setEditingComment(null);
                        setEditContent('');
                    }}>
                        Отмена
                    </Button>
                    <Button variant="primary" onClick={handleUpdate}>
                        Сохранить
                    </Button>
                </Modal.Footer>
            </Modal>
        </div>
    );
}

export default CommentList;

