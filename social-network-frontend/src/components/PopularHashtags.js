import React, { useState, useEffect } from 'react';
import { Container, Card, Badge, Spinner, Alert, ListGroup } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { hashtagAPI } from '../services/api';

function PopularHashtags() {
    const navigate = useNavigate();
    const [hashtags, setHashtags] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        loadPopularHashtags();
    }, []);

    const loadPopularHashtags = async () => {
        try {
            setLoading(true);
            setError('');
            const response = await hashtagAPI.getPopularHashtags(20);
            setHashtags(response.data || []);
        } catch (err) {
            setError('Ошибка при загрузке популярных хештегов');
            console.error('Error loading popular hashtags:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleHashtagClick = (hashtagName) => {
        navigate(`/hashtag/${hashtagName}`);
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
                    <h3>Популярные хештеги</h3>
                    <p className="text-muted mb-0">
                        Кликните на хештег, чтобы увидеть все посты с этим тегом
                    </p>
                </Card.Header>
                <Card.Body>
                    {error && <Alert variant="danger">{error}</Alert>}

                    {hashtags.length === 0 ? (
                        <Alert variant="info">
                            Популярные хештеги пока отсутствуют. Создайте пост с хештегами!
                        </Alert>
                    ) : (
                        <ListGroup>
                            {hashtags.map((hashtag) => (
                                <ListGroup.Item
                                    key={hashtag.id}
                                    action
                                    onClick={() => handleHashtagClick(hashtag.name)}
                                    className="d-flex justify-content-between align-items-center"
                                    style={{ cursor: 'pointer' }}
                                >
                                    <div>
                                        <Badge bg="primary" className="me-2">
                                            #{hashtag.name}
                                        </Badge>
                                    </div>
                                    <Badge bg="secondary">
                                        {hashtag.postCount} {hashtag.postCount === 1 ? 'пост' : 
                                        hashtag.postCount < 5 ? 'поста' : 'постов'}
                                    </Badge>
                                </ListGroup.Item>
                            ))}
                        </ListGroup>
                    )}
                </Card.Body>
            </Card>

            <Card className="mt-4">
                <Card.Body>
                    <h5>Что такое хештеги?</h5>
                    <p>
                        <strong>Хештеги</strong> — это ключевые слова или фразы, начинающиеся с символа #, 
                        которые используются для категоризации и поиска постов по темам.
                    </p>
                    <h6>Как использовать:</h6>
                    <ul>
                        <li>При создании поста добавьте хештеги в текст (например: <code>#программирование #java</code>)</li>
                        <li>Хештеги автоматически извлекаются и отображаются под постом</li>
                        <li>Кликните на любой хештег, чтобы увидеть все посты с этим тегом</li>
                        <li>Используйте популярные хештеги, чтобы ваши посты увидело больше людей</li>
                    </ul>
                    <h6>Примеры:</h6>
                    <div className="d-flex flex-wrap gap-2">
                        <Badge bg="info" style={{ cursor: 'pointer' }} onClick={() => handleHashtagClick('программирование')}>
                            #программирование
                        </Badge>
                        <Badge bg="info" style={{ cursor: 'pointer' }} onClick={() => handleHashtagClick('java')}>
                            #java
                        </Badge>
                        <Badge bg="info" style={{ cursor: 'pointer' }} onClick={() => handleHashtagClick('react')}>
                            #react
                        </Badge>
                        <Badge bg="info" style={{ cursor: 'pointer' }} onClick={() => handleHashtagClick('новости')}>
                            #новости
                        </Badge>
                        <Badge bg="info" style={{ cursor: 'pointer' }} onClick={() => handleHashtagClick('советы')}>
                            #советы
                        </Badge>
                    </div>
                </Card.Body>
            </Card>
        </Container>
    );
}

export default PopularHashtags;

