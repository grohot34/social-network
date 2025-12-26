# Social Network

Социальная сеть на базе Spring Boot (Backend) и React (Frontend) с поддержкой реального времени через WebSocket.

## 🚀 Быстрый старт

### Предварительные требования

- Java 23+
- Node.js 16+
- Docker и Docker Compose

### Шаг 1: Запуск инфраструктуры

```bash
docker-compose up -d
```

Это запустит:
- PostgreSQL (порт 5433)
- Redis (порт 6379)
- Kafka (порт 9092)

### Шаг 2: Запуск Backend

```bash
# Windows
gradlew.bat bootRun

# Linux/macOS
./gradlew bootRun
```

Backend будет доступен на `http://localhost:8080`

### Шаг 3: Запуск Frontend

```bash
cd social-network-frontend
npm install
npm start
```

Frontend будет доступен на `http://localhost:3000`

## 📋 Технологии

### Backend
- Spring Boot 4.0.0
- Spring Security (JWT аутентификация)
- Spring Data JPA
- PostgreSQL
- Redis (кэширование)
- Apache Kafka (очереди сообщений)
- WebSocket (уведомления в реальном времени)

### Frontend
- React 19.2.0
- React Router
- Axios
- Bootstrap
- SockJS + STOMP (WebSocket)

## 📚 Документация

Подробное руководство по развертыванию находится в файле [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🔧 Структура проекта

```
social_network/
├── src/main/java/          # Backend код (Spring Boot)
│   ├── config/             # Конфигурации (Security, Redis, Kafka, WebSocket)
│   ├── controller/         # REST контроллеры
│   ├── service/            # Бизнес-логика
│   ├── repository/         # Репозитории JPA
│   ├── model/              # Модели данных
│   └── dto/                # Data Transfer Objects
├── social-network-frontend/ # Frontend код (React)
│   └── src/
│       ├── components/     # React компоненты
│       ├── services/       # API и WebSocket сервисы
│       └── context/        # React Context
├── docker-compose.yml      # Docker конфигурация
└── build.gradle            # Gradle конфигурация
```

## 🌟 Основные возможности

- ✅ Регистрация и аутентификация пользователей (JWT)
- ✅ Создание и управление постами
- ✅ Комментирование постов
- ✅ Реакции на посты (лайки, дизлайки и т.д.)
- ✅ Подписки на пользователей
- ✅ Хештеги
- ✅ Уведомления в реальном времени через WebSocket
- ✅ Поиск постов и пользователей
- ✅ Лента новостей от подписок

## 🔐 Безопасность

- JWT токены для аутентификации
- BCrypt для хеширования паролей
- CORS настройки
- Spring Security для защиты эндпоинтов

## 📝 API Endpoints

### Аутентификация
- `POST /api/auth/register` - Регистрация
- `POST /api/auth/login` - Вход

### Пользователи
- `GET /api/users` - Список пользователей
- `GET /api/users/{id}` - Профиль пользователя
- `GET /api/users/me` - Текущий пользователь

### Посты
- `GET /api/posts` - Все посты
- `GET /api/posts/feed` - Лента подписок
- `POST /api/posts` - Создать пост
- `GET /api/posts/{id}` - Получить пост

### Уведомления
- `GET /api/notifications` - Все уведомления
- `GET /api/notifications/unread` - Непрочитанные
- `POST /api/notifications/{id}/read` - Пометить как прочитанное

Полный список API endpoints см. в [DEPLOYMENT.md](./DEPLOYMENT.md)

## 🐛 Устранение неполадок

Если возникли проблемы при развертывании, см. раздел [Устранение неполадок](./DEPLOYMENT.md#устранение-неполадок) в DEPLOYMENT.md

## 📄 Лицензия

Этот проект создан в образовательных целях.

