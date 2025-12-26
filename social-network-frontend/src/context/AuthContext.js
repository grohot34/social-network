import React, { createContext, useState, useContext, useEffect } from 'react';
import { authAPI } from '../services/api';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const loadUser = async () => {
            const token = localStorage.getItem('token');
            const user = localStorage.getItem('user');

            if (token && user) {
                const parsedUser = JSON.parse(user);
                // Если у пользователя нет id, значит это старые данные - нужно получить актуальные
                if (!parsedUser.id && token) {
                    try {
                        // Получаем актуальную информацию о пользователе из API
                        const { userAPI } = await import('../services/api');
                        const response = await userAPI.getCurrentUser();
                        const updatedUser = response.data;
                        localStorage.setItem('user', JSON.stringify(updatedUser));
                        setCurrentUser(updatedUser);
                    } catch (err) {
                        console.error('Error loading user:', err);
                        // Если не удалось получить данные - очищаем и просим перелогиниться
                        localStorage.removeItem('token');
                        localStorage.removeItem('user');
                        setCurrentUser(null);
                    }
                } else {
                    setCurrentUser(parsedUser);
                }
            }
            setLoading(false);
        };
        
        loadUser();
    }, []);

    const login = async (credentials) => {
        try {
            const response = await authAPI.login(credentials);
            const { token, ...user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setCurrentUser(user);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Login failed'
            };
        }
    };

    const register = async (userData) => {
        try {
            const response = await authAPI.register(userData);
            const { token, ...user } = response.data;

            localStorage.setItem('token', token);
            localStorage.setItem('user', JSON.stringify(user));
            setCurrentUser(user);

            return { success: true };
        } catch (error) {
            return {
                success: false,
                error: error.response?.data?.error || 'Registration failed'
            };
        }
    };

    const logout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
        setCurrentUser(null);
    };

    const updateUser = (userData) => {
        localStorage.setItem('user', JSON.stringify(userData));
        setCurrentUser(userData);
    };

    const value = {
        currentUser,
        login,
        register,
        logout,
        updateUser,
        isAuthenticated: !!currentUser
    };

    return (
        <AuthContext.Provider value={value}>
            {!loading && children}
        </AuthContext.Provider>
    );
};