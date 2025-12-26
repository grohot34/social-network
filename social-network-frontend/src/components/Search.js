import React, { useState } from 'react';
import { Container, Form, InputGroup, Tabs, Tab, Card, ListGroup, Badge, Spinner, Alert } from 'react-bootstrap';
import { userAPI, postAPI, hashtagAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import SubscriptionButton from './SubscriptionButton';

function Search() {
    const [searchQuery, setSearchQuery] = useState('');
    const [users, setUsers] = useState([]);
    const [posts, setPosts] = useState([]);
    const [hashtags, setHashtags] = useState([]);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [activeTab, setActiveTab] = useState('users');
    const { currentUser } = useAuth();
    const navigate = useNavigate();

    const handleSearch = async (query) => {
        if (!query || query.trim().length < 2) {
            setUsers([]);
            setPosts([]);
            setHashtags([]);
            return;
        }

        setLoading(true);
        setError('');

        try {
            const [usersResponse, postsResponse, hashtagsResponse] = await Promise.all([
                userAPI.getAllUsers(query),
                postAPI.getAllPosts(query),
                hashtagAPI.searchHashtags(query).catch(() => ({ data: [] })) // Если ошибка - пустой массив
            ]);

            setUsers(usersResponse.data);
            setPosts(postsResponse.data);
            setHashtags(hashtagsResponse.data || []);
        } catch (err) {
            setError('Ошибка при поиске');
            console.error('Error searching:', err);
        } finally {
            setLoading(false);
        }
    };

    const handleInputChange = (e) => {
        const value = e.target.value;
        setSearchQuery(value);
        handleSearch(value);
    };

    const handleUserClick = (userId) => {
        navigate(`/user/${userId}`);
    };

    const handlePostClick = (postId) => {
        navigate(`/posts`);
    };

    return (
        <Container className="mt-4">
            <Card>
                <Card.Header>
                    <h3>🔍 Поиск</h3>
                </Card.Header>
                <Card.Body>
                    <InputGroup className="mb-4">
                        <Form.Control
                            type="text"
                            placeholder="Введите запрос для поиска пользователей или постов..."
                            value={searchQuery}
                            onChange={handleInputChange}
                            onKeyPress={(e) => {
                                if (e.key === 'Enter') {
                                    handleSearch(searchQuery);
                                }
                            }}
                        />
                        <InputGroup.Text>🔍</InputGroup.Text>
                    </InputGroup>

                    {error && <Alert variant="danger">{error}</Alert>}

                    {loading && (
                        <div className="text-center">
                            <Spinner animation="border" role="status">
                                <span className="visually-hidden">Поиск...</span>
                            </Spinner>
                        </div>
                    )}

                    {!loading && searchQuery.length >= 2 && (
                        <Tabs
                            activeKey={activeTab}
                            onSelect={(k) => setActiveTab(k)}
                            className="mb-3"
                        >
                            <Tab eventKey="users" title={`Пользователи (${users.length})`}>
                                {users.length === 0 ? (
                                    <Alert variant="info">Пользователи не найдены</Alert>
                                ) : (
                                    <ListGroup>
                                        {users.map(user => (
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
                                                    <div className="text-muted small">
                                                        {user.email}
                                                    </div>
                                                </div>
                                                {currentUser && currentUser.id !== user.id && (
                                                    <SubscriptionButton 
                                                        userId={user.id}
                                                        onSubscriptionChange={() => {}}
                                                    />
                                                )}
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </Tab>

                            <Tab eventKey="posts" title={`Посты (${posts.length})`}>
                                {posts.length === 0 ? (
                                    <Alert variant="info">Посты не найдены</Alert>
                                ) : (
                                    <div>
                                        {posts.map(post => (
                                            <Card key={post.id} className="mb-3" style={{ cursor: 'pointer' }}>
                                                <Card.Body onClick={() => handlePostClick(post.id)}>
                                                    <Card.Title>{post.title}</Card.Title>
                                                    <Card.Text>{post.content}</Card.Text>
                                                    <div className="d-flex justify-content-between align-items-center mt-2">
                                                        <small className="text-muted">
                                                            Автор: <strong>{post.username}</strong> |
                                                            Дата: {new Date(post.createdAt).toLocaleString()}
                                                        </small>
                                                        <div>
                                                            {post.totalReactions > 0 && (
                                                                <Badge bg="primary" className="me-2">
                                                                    👍 {post.totalReactions}
                                                                </Badge>
                                                            )}
                                                            {post.commentCount > 0 && (
                                                                <Badge bg="secondary">
                                                                    💬 {post.commentCount}
                                                                </Badge>
                                                            )}
                                                        </div>
                                                    </div>
                                                </Card.Body>
                                            </Card>
                                        ))}
                                    </div>
                                )}
                            </Tab>

                            <Tab eventKey="hashtags" title={`Хештеги (${hashtags.length})`}>
                                {hashtags.length === 0 ? (
                                    <Alert variant="info">Хештеги не найдены</Alert>
                                ) : (
                                    <ListGroup>
                                        {hashtags.map(hashtag => (
                                            <ListGroup.Item
                                                key={hashtag.id}
                                                action
                                                onClick={() => navigate(`/hashtag/${hashtag.name}`)}
                                                className="d-flex justify-content-between align-items-center"
                                                style={{ cursor: 'pointer' }}
                                            >
                                                <Badge bg="primary" className="me-2">
                                                    #{hashtag.name}
                                                </Badge>
                                                <Badge bg="secondary">
                                                    {hashtag.postCount} {hashtag.postCount === 1 ? 'пост' : 
                                                    hashtag.postCount < 5 ? 'поста' : 'постов'}
                                                </Badge>
                                            </ListGroup.Item>
                                        ))}
                                    </ListGroup>
                                )}
                            </Tab>
                        </Tabs>
                    )}

                    {!loading && searchQuery.length < 2 && searchQuery.length > 0 && (
                        <Alert variant="warning">
                            Введите минимум 2 символа для поиска
                        </Alert>
                    )}
                </Card.Body>
            </Card>
        </Container>
    );
}

export default Search;

