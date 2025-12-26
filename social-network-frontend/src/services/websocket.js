import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

class WebSocketService {
    constructor() {
        this.client = null;
        this.subscriptions = new Map();
        this.isConnected = false;
    }

    connect(onConnect, onError) {
        if (this.isConnected) return;

        const socket = new SockJS('http://localhost:8080/ws');
        this.client = new Client({
            webSocketFactory: () => socket,
            debug: (str) => {
                console.log('STOMP: ' + str);
            },
            reconnectDelay: 5000,
            heartbeatIncoming: 4000,
            heartbeatOutgoing: 4000,
        });

        this.client.onConnect = (frame) => {
            console.log('Connected: ' + frame);
            this.isConnected = true;
            if (onConnect) onConnect();
        };

        this.client.onStompError = (frame) => {
            console.error('Broker reported error: ' + frame.headers['message']);
            console.error('Additional details: ' + frame.body);
            if (onError) onError(frame);
        };

        this.client.onWebSocketError = (error) => {
            console.error('WebSocket error:', error);
            if (onError) onError(error);
        };

        this.client.activate();
    }

    subscribeToUserNotifications(username, callback) {
        if (!this.client || !this.isConnected) {
            console.error('WebSocket not connected');
            return;
        }

        const subscription = this.client.subscribe(
            `/user/queue/notifications`,
            (message) => {
                const notification = JSON.parse(message.body);
                console.log('Received notification:', notification);
                if (callback) callback(notification);
            }
        );

        this.subscriptions.set(`notifications-${username}`, subscription);
        return subscription;
    }

    disconnect() {
        if (this.client) {
            this.subscriptions.forEach((subscription) => {
                subscription.unsubscribe();
            });
            this.subscriptions.clear();
            this.client.deactivate();
            this.isConnected = false;
            console.log('WebSocket disconnected');
        }
    }

    getConnectionStatus() {
        return this.isConnected;
    }
}

export default new WebSocketService();