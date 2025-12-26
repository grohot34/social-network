import React, { useState, useEffect } from 'react';
import { Table, Button, Container, Alert, Spinner, Card } from 'react-bootstrap';
import { userAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import SubscriptionButton from './SubscriptionButton';

function UserList() {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
    const { currentUser } = useAuth();

    const loadUsers = async () => {
        try {
            setLoading(true);
            const response = await userAPI.getAllUsers();
            setUsers(response.data);
            setError('');
        } catch (err) {
            setError('Ошибка при загрузке пользователей');
            console.error('Error loading users:', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadUsers();
    }, []);

    const handleDelete = async (id) => {
        if (window.confirm('Вы уверены, что хотите удалить этого пользователя?')) {
            try {
                await userAPI.deleteUser(id);
                loadUsers(); // Перезагружаем список
            } catch (err) {
                setError('Ошибка при удалении пользователя');
                console.error('Error deleting user:', err);
            }
        }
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
            <h2>Список пользователей</h2>

            {error && <Alert variant="danger">{error}</Alert>}

            {users.map(user => (
                <Card key={user.id} className="mb-3">
                    <Card.Body>
                        <div className="d-flex justify-content-between align-items-center">
                            <div>
                                <h5>{user.username}</h5>
                                <p className="mb-1">
                                    <strong>Email:</strong> {user.email}
                                </p>
                                {user.firstName && (
                                    <p className="mb-1">
                                        <strong>Имя:</strong> {user.firstName} {user.lastName}
                                    </p>
                                )}
                                <small className="text-muted">
                                    Зарегистрирован: {new Date(user.createdAt).toLocaleString()}
                                </small>
                            </div>
                            <div className="d-flex gap-2">
                                {currentUser && currentUser.id !== user.id && (
                                    <SubscriptionButton 
                                        userId={user.id}
                                        onSubscriptionChange={() => {}}
                                    />
                                )}
                                {currentUser && currentUser.id === user.id && (
                                    <Button variant="outline-secondary" size="sm" disabled>
                                        Это вы
                                    </Button>
                                )}
                            </div>
                        </div>
                    </Card.Body>
                </Card>
            ))}

            {users.length === 0 && !loading && (
                <Alert variant="info">Пользователи не найдены</Alert>
            )}
        </Container>
    );
}

export default UserList;