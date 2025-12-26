import React from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import 'bootstrap/dist/css/bootstrap.min.css';
import { AuthProvider, useAuth } from './context/AuthContext';
import Navigation from './components/Navigation';
import Login from './components/Login';
import Register from './components/Register';
import PostList from './components/PostList';
import MyPosts from './components/MyPosts'; // Добавляем импорт
import PostForm from './components/PostForm';
import Profile from './components/Profile';
import ProtectedRoute from './components/ProtectedRoute';
import { Container } from 'react-bootstrap';
import Notifications from './components/Notifications';
import SubscriptionsList from './components/SubscriptionsList';
import Feed from './components/Feed';
import UserList from './components/UserList';
import Search from './components/Search';
import UserProfile from './components/UserProfile';
import EditProfile from './components/EditProfile';
import HashtagPosts from './components/HashtagPosts';
import PopularHashtags from './components/PopularHashtags';
// HomePage компонент
function HomePage() {
    const { isAuthenticated, currentUser } = useAuth();

    return (
        <Container className="mt-4">
            <div className="jumbotron">
                <h1>Добро пожаловать в Social Network!</h1>
                <p className="lead">
                    {isAuthenticated
                        ? `Привет, ${currentUser?.firstName || currentUser?.username}!`
                        : 'Присоединяйтесь к нашему сообществу'
                    }
                </p>
                <hr className="my-4" />
                <p>
                    {isAuthenticated
                        ? 'Создавайте посты, делитесь своими мыслями и читайте посты других пользователей.'
                        : 'Зарегистрируйтесь или войдите, чтобы начать создавать посты.'
                    }
                </p>
            </div>
        </Container>
    );
}

function App() {
    return (
        <AuthProvider>
            <Router>
                <div className="App">
                    <Navigation />
                    <Container fluid>
                        <Routes>
                            {/* Публичные маршруты */}
                            <Route path="/" element={<HomePage />} />
                            <Route path="/login" element={<Login />} />
                            <Route path="/register" element={<Register />} />

                            {/* Защищенные маршруты */}
                            <Route path="/posts" element={
                                <ProtectedRoute>
                                    <PostList />
                                </ProtectedRoute>
                            } />
                            <Route path="/my-posts" element={
                                <ProtectedRoute>
                                    <MyPosts />
                                </ProtectedRoute>
                            } />
                            <Route path="/create-post" element={
                                <ProtectedRoute>
                                    <PostForm />
                                </ProtectedRoute>
                            } />
                            <Route path="/profile" element={
                                <ProtectedRoute>
                                    <Profile />
                                </ProtectedRoute>
                            } />
                            <Route path="/profile/edit" element={
                                <ProtectedRoute>
                                    <EditProfile />
                                </ProtectedRoute>
                            } />
                            <Route path="/notifications" element={
                                <ProtectedRoute>
                                    <Notifications />
                                </ProtectedRoute>
                            } />
                            <Route path="/feed" element={
                                <ProtectedRoute>
                                    <Feed />
                                </ProtectedRoute>
                            } />
                            <Route path="/users" element={
                                <ProtectedRoute>
                                    <UserList />
                                </ProtectedRoute>
                            } />
                            <Route path="/user/:userId/subscriptions" element={
                                <ProtectedRoute>
                                    <SubscriptionsList />
                                </ProtectedRoute>
                            } />
                            <Route path="/search" element={
                                <ProtectedRoute>
                                    <Search />
                                </ProtectedRoute>
                            } />
                            <Route path="/user/:userId" element={
                                <ProtectedRoute>
                                    <UserProfile />
                                </ProtectedRoute>
                            } />
                            <Route path="/hashtag/:hashtag" element={
                                <ProtectedRoute>
                                    <HashtagPosts />
                                </ProtectedRoute>
                            } />
                            <Route path="/hashtags" element={
                                <ProtectedRoute>
                                    <PopularHashtags />
                                </ProtectedRoute>
                            } />
                        </Routes>
                    </Container>
                </div>
            </Router>
        </AuthProvider>
    );
}

export default App;