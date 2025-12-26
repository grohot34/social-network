import React, { useState } from 'react';
import { Form, Button, Container, Alert, Card } from 'react-bootstrap';
import { postAPI } from '../services/api';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

function PostForm() {
    const [formData, setFormData] = useState({
        title: '',
        content: ''
    });
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const navigate = useNavigate();
    const { currentUser } = useAuth();

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        console.log('Submitting post form:', formData);
        console.log('Current user:', currentUser);

        try {
            const response = await postAPI.createPost(formData);
            console.log('Post creation response:', response);
            navigate('/posts');
        } catch (err) {
            console.error('Full error object:', err);
            console.error('Error response data:', err.response?.data);

            // Показываем полную информацию об ошибке
            let errorMessage = 'Ошибка при создании поста';
            if (err.response?.data) {
                errorMessage = JSON.stringify(err.response.data, null, 2);
            } else if (err.message) {
                errorMessage = err.message;
            }

            setError(errorMessage);
        } finally {
            setLoading(false);
        }
    };

    return (
        <Container className="mt-4">
            <Card>
                <Card.Header>
                    <h3>Создать новый пост</h3>
                    <small className="text-muted">
                        Автор: {currentUser?.firstName} {currentUser?.lastName} (@{currentUser?.username})
                    </small>
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    <Form onSubmit={handleSubmit}>
                        <Form.Group className="mb-3">
                            <Form.Label>Заголовок *</Form.Label>
                            <Form.Control
                                type="text"
                                name="title"
                                value={formData.title}
                                onChange={handleChange}
                                required
                                placeholder="Введите заголовок поста"
                            />
                        </Form.Group>

                        <Form.Group className="mb-3">
                            <Form.Label>Содержание *</Form.Label>
                            <Form.Control
                                as="textarea"
                                rows={4}
                                name="content"
                                value={formData.content}
                                onChange={handleChange}
                                required
                                placeholder="Введите содержание поста"
                            />
                        </Form.Group>

                        <div className="d-flex gap-2">
                            <Button
                                variant="primary"
                                type="submit"
                                disabled={loading}
                            >
                                {loading ? 'Создание...' : 'Создать пост'}
                            </Button>
                            <Button
                                variant="secondary"
                                onClick={() => navigate('/posts')}
                            >
                                Отмена
                            </Button>
                        </div>
                    </Form>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default PostForm;