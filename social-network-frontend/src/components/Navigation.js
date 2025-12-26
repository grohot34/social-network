import React from 'react';
import { Navbar, Nav, Container, NavDropdown } from 'react-bootstrap';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import NotificationIndicator from './NotificationIndicator';
function Navigation() {
    const navigate = useNavigate();
    const { currentUser, logout, isAuthenticated } = useAuth();

    const handleLogout = () => {
        logout();
        navigate('/');
    };

    return (
        <Navbar bg="dark" variant="dark" expand="lg">
            <Container>
                <Navbar.Brand
                    style={{ cursor: 'pointer' }}
                    onClick={() => navigate('/')}
                >
                    Social Network
                </Navbar.Brand>
                <Navbar.Toggle aria-controls="basic-navbar-nav" />
                <Navbar.Collapse id="basic-navbar-nav">
                    <Nav className="me-auto">
                        <Nav.Link onClick={() => navigate('/')}>Главная</Nav.Link>
                        {isAuthenticated && (
                            <>
                                <Nav.Link onClick={() => navigate('/posts')}>Все посты</Nav.Link>
                                <Nav.Link onClick={() => navigate('/feed')}>Лента</Nav.Link>
                                <Nav.Link onClick={() => navigate('/my-posts')}>Мои посты</Nav.Link>
                                <Nav.Link onClick={() => navigate('/create-post')}>Создать пост</Nav.Link>
                                <Nav.Link onClick={() => navigate('/users')}>Пользователи</Nav.Link>
                                <Nav.Link onClick={() => navigate('/search')}>Поиск</Nav.Link>
                                <Nav.Link onClick={() => navigate('/hashtags')}>Хештеги</Nav.Link>
                                <Nav.Link onClick={() => navigate('/notifications')}>
                                    Уведомления
                                </Nav.Link>
                            </>
                        )}
                    </Nav>

                    <Nav>
                        {isAuthenticated ? (
                            <NavDropdown
                                title={`${currentUser?.firstName || currentUser?.username}`}
                                id="user-dropdown"
                            >
                                <NavDropdown.Item onClick={() => navigate('/profile')}>
                                    Профиль
                                </NavDropdown.Item>
                                <NavDropdown.Item onClick={() => navigate('/feed')}>
                                    Моя лента
                                </NavDropdown.Item>
                                <NavDropdown.Item onClick={() => navigate('/my-posts')}>
                                    Мои посты
                                </NavDropdown.Item>
                                {currentUser && currentUser.id && (
                                    <NavDropdown.Item onClick={() => navigate(`/user/${currentUser.id}/subscriptions`)}>
                                        Мои подписки
                                    </NavDropdown.Item>
                                )}
                                <NavDropdown.Item onClick={() => navigate('/notifications')}>
                                    Уведомления
                                </NavDropdown.Item>
                                <NavDropdown.Divider />
                                <NavDropdown.Item onClick={handleLogout}>
                                    Выйти
                                </NavDropdown.Item>
                            </NavDropdown>
                        ) : (
                            <>
                                <Nav.Link onClick={() => navigate('/login')}>Войти</Nav.Link>
                                <Nav.Link onClick={() => navigate('/register')}>Регистрация</Nav.Link>
                            </>
                        )}
                    </Nav>
                </Navbar.Collapse>
            </Container>
        </Navbar>
    );
}

export default Navigation;