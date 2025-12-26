# Руководство по развертыванию Social Network

## Содержание
1. [Требования](#требования)
2. [Архитектура проекта](#архитектура-проекта)
3. [Развертывание инфраструктуры](#развертывание-инфраструктуры)
4. [Развертывание Backend](#развертывание-backend)
5. [Развертывание Frontend](#развертывание-frontend)
6. [Проверка работоспособности](#проверка-работоспособности)
7. [Устранение неполадок](#устранение-неполадок)

---

## Требования

### Системные требования
- **Java**: версия 23 или выше
- **Node.js**: версия 16.x или выше
- **npm**: версия 8.x или выше
- **Docker**: версия 20.x или выше
- **Docker Compose**: версия 2.x или выше
- **Gradle**: версия 8.x или выше (или используйте Gradle Wrapper)

### Операционная система
- Windows 10/11
- Linux (Ubuntu 20.04+)
- macOS 10.15+

---

## Архитектура проекта

Проект состоит из следующих компонентов:

### Backend (Spring Boot)
- **Порт**: 8080
- **Технологии**: Spring Boot 4.0.0, Spring Security, JPA, WebSocket
- **База данных**: PostgreSQL 15
- **Кэширование**: Redis 7
- **Очереди сообщений**: Apache Kafka 3.7.0

### Frontend (React)
- **Порт**: 3000
- **Технологии**: React 19.2.0, React Router, Axios, Bootstrap
- **WebSocket**: SockJS + STOMP для уведомлений в реальном времени

### Инфраструктура
- **PostgreSQL**: порт 5433 (внешний), порт 5432 (внутренний)
- **Redis**: порт 6379
- **Kafka**: порт 9092

---

## Развертывание инфраструктуры

### Шаг 1: Запуск Docker Compose

Откройте терминал в корневой директории проекта и выполните:

```bash
docker-compose up -d
```

Эта команда запустит все необходимые сервисы:
- PostgreSQL
- Redis
- Kafka

### Шаг 2: Проверка статуса контейнеров

```bash
docker-compose ps
```

Вы должны увидеть три запущенных контейнера:
- `social-network-db` (PostgreSQL)
- `social-network-redis` (Redis)
- `kafka` (Apache Kafka)

### Шаг 3: Проверка подключения к базам данных

#### PostgreSQL
```bash
docker exec -it social-network-db psql -U postgres -d social_network
```

#### Redis
```bash
docker exec -it social-network-redis redis-cli ping
```

Должен вернуться ответ: `PONG`

#### Kafka
```bash
docker exec -it kafka kafka-topics --bootstrap-server localhost:9092 --list
```

---

## Развертывание Backend

### Шаг 1: Настройка переменных окружения

Файл `src/main/resources/application.properties` уже содержит необходимые настройки:

```properties
spring.datasource.url=jdbc:postgresql://localhost:5433/social_network
spring.datasource.username=postgres
spring.datasource.password=postgres
spring.data.redis.host=localhost
spring.data.redis.port=6379
spring.kafka.bootstrap-servers=localhost:9092
```

**Важно**: Убедитесь, что порт PostgreSQL в `docker-compose.yml` соответствует порту в `application.properties`. 
В текущей конфигурации используется порт **5433** для внешнего доступа.

### Шаг 2: Сборка проекта

#### Использование Gradle Wrapper (рекомендуется)

**Windows:**
```bash
gradlew.bat build
```

**Linux/macOS:**
```bash
./gradlew build
```

#### Или используя установленный Gradle:
```bash
gradle build
```

### Шаг 3: Запуск приложения

#### Вариант 1: Через Gradle
```bash
gradlew.bat bootRun
```

или

```bash
./gradlew bootRun
```

#### Вариант 2: Запуск JAR файла
После сборки JAR файл будет находиться в `build/libs/`:

```bash
java -jar build/libs/social_network-0.0.1-SNAPSHOT.jar
```

### Шаг 4: Проверка запуска Backend

Откройте браузер и перейдите по адресу:
```
http://localhost:8080
```

Или проверьте логи приложения - должны быть сообщения об успешном подключении к:
- ✅ PostgreSQL
- ✅ Redis
- ✅ Kafka

---

## Развертывание Frontend

### Шаг 1: Установка зависимостей

Перейдите в директорию frontend:
```bash
cd social-network-frontend
```

Установите зависимости:
```bash
npm install
```

### Шаг 2: Настройка API URL

Файл `social-network-frontend/src/services/api.js` содержит базовый URL API:

```javascript
const API_BASE_URL = 'http://localhost:8080/api';
```

Если Backend запущен на другом хосте/порту, измените это значение.

### Шаг 3: Запуск в режиме разработки

```bash
npm start
```

Приложение откроется автоматически в браузере по адресу `http://localhost:3000`

### Шаг 4: Сборка для production

```bash
npm run build
```

Собранные файлы будут находиться в директории `build/`.

Для развертывания production сборки используйте веб-сервер (например, nginx):

```bash
# Установка nginx (пример для Ubuntu)
sudo apt-get install nginx

# Копирование файлов
sudo cp -r build/* /var/www/html/

# Перезапуск nginx
sudo systemctl restart nginx
```

---

## Проверка работоспособности

### 1. Проверка Backend API

#### Проверка здоровья приложения:
```bash
curl http://localhost:8080/api/posts
```

#### Регистрация нового пользователя:
```bash
curl -X POST http://localhost:8080/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "email": "test@example.com",
    "password": "password123"
  }'
```

#### Вход в систему:
```bash
curl -X POST http://localhost:8080/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "username": "testuser",
    "password": "password123"
  }'
```

### 2. Проверка Frontend

1. Откройте `http://localhost:3000`
2. Зарегистрируйте нового пользователя
3. Войдите в систему
4. Создайте пост
5. Проверьте работу уведомлений в реальном времени

### 3. Проверка WebSocket соединения

В консоли браузера (F12) должны быть сообщения:
```
Connected: ...
STOMP: ...
```

---

## Устранение неполадок

### Проблема: Backend не подключается к PostgreSQL

**Решение:**
1. Проверьте, что контейнер PostgreSQL запущен:
   ```bash
   docker ps | grep postgres
   ```

2. Проверьте порт в `application.properties` - должен быть `5433`:
   ```properties
   spring.datasource.url=jdbc:postgresql://localhost:5433/social_network
   ```

3. Если порт занят, измените порт в `docker-compose.yml`:
   ```yaml
   ports:
     - "5434:5432"  # Измените внешний порт
   ```
   И обновите `application.properties` соответственно.

### Проблема: Backend не подключается к Redis

**Решение:**
1. Проверьте статус контейнера:
   ```bash
   docker ps | grep redis
   ```

2. Проверьте подключение вручную:
   ```bash
   docker exec -it social-network-redis redis-cli ping
   ```

3. Убедитесь, что порт 6379 не занят другим приложением.

### Проблема: Kafka не запускается

**Решение:**
1. Проверьте логи Kafka:
   ```bash
   docker logs kafka
   ```

2. Убедитесь, что порт 9092 свободен:
   ```bash
   netstat -an | grep 9092
   ```

3. Перезапустите контейнер:
   ```bash
   docker-compose restart kafka
   ```

### Проблема: Frontend не подключается к Backend

**Решение:**
1. Проверьте, что Backend запущен на порту 8080:
   ```bash
   curl http://localhost:8080/api/posts
   ```

2. Проверьте CORS настройки в `SecurityConfig.java`:
   ```java
   configuration.setAllowedOriginPatterns(Arrays.asList("http://localhost:3000"));
   ```

3. Проверьте URL в `api.js` - должен быть `http://localhost:8080/api`

### Проблема: WebSocket не работает

**Решение:**
1. Проверьте настройки WebSocket в `WebSocketConfig.java`:
   ```java
   .setAllowedOriginPatterns("http://localhost:3000")
   ```

2. Проверьте URL в `websocket.js`:
   ```javascript
   const socket = new SockJS('http://localhost:8080/ws');
   ```

3. Откройте консоль браузера (F12) и проверьте ошибки WebSocket.

### Проблема: Ошибки при сборке Backend

**Решение:**
1. Убедитесь, что используется Java 23:
   ```bash
   java -version
   ```

2. Очистите кэш Gradle:
   ```bash
   gradlew clean
   ```

3. Пересоберите проект:
   ```bash
   gradlew build --refresh-dependencies
   ```

### Проблема: Ошибки при установке зависимостей Frontend

**Решение:**
1. Очистите кэш npm:
   ```bash
   npm cache clean --force
   ```

2. Удалите `node_modules` и `package-lock.json`:
   ```bash
   rm -rf node_modules package-lock.json
   ```

3. Переустановите зависимости:
   ```bash
   npm install
   ```

---

## Переменные окружения для Production

Для production развертывания рекомендуется использовать переменные окружения вместо жестко заданных значений в `application.properties`.

### Создание файла `.env` для Backend:

```properties
SPRING_DATASOURCE_URL=jdbc:postgresql://your-db-host:5432/social_network
SPRING_DATASOURCE_USERNAME=your_db_user
SPRING_DATASOURCE_PASSWORD=your_db_password
SPRING_DATA_REDIS_HOST=your_redis_host
SPRING_DATA_REDIS_PORT=6379
SPRING_KAFKA_BOOTSTRAP_SERVERS=your_kafka_host:9092
JWT_SECRET=your-secret-key-that-is-exactly-32-bytes-long!!
JWT_EXPIRATION=86400000
```

### Обновление `application.properties` для использования переменных окружения:

```properties
spring.datasource.url=${SPRING_DATASOURCE_URL:jdbc:postgresql://localhost:5433/social_network}
spring.datasource.username=${SPRING_DATASOURCE_USERNAME:postgres}
spring.datasource.password=${SPRING_DATASOURCE_PASSWORD:postgres}
spring.data.redis.host=${SPRING_DATA_REDIS_HOST:localhost}
spring.data.redis.port=${SPRING_DATA_REDIS_PORT:6379}
spring.kafka.bootstrap-servers=${SPRING_KAFKA_BOOTSTRAP_SERVERS:localhost:9092}
jwt.secret=${JWT_SECRET:mySuperSecretKeyThatIsExactly32BytesLongForHS256!!}
jwt.expiration=${JWT_EXPIRATION:86400000}
```

---

## Docker Compose для Production

Для production рекомендуется создать отдельный `docker-compose.prod.yml`:

```yaml
version: '3.8'

services:
  postgres:
    image: postgres:15
    container_name: social-network-db-prod
    environment:
      POSTGRES_DB: social_network
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - social-network-net
    restart: unless-stopped

  redis:
    image: redis:7-alpine
    container_name: social-network-redis-prod
    networks:
      - social-network-net
    restart: unless-stopped

  kafka:
    image: apache/kafka:3.7.0
    container_name: kafka-prod
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENERS: PLAINTEXT://kafka:9092,CONTROLLER://kafka:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://your-kafka-host:9092
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_INTER_BROKER_LISTENER_NAME: PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@kafka:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_LOG_DIRS: /tmp/kraft-combined-logs
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: 'true'
    networks:
      - social-network-net
    restart: unless-stopped

volumes:
  postgres_data:

networks:
  social-network-net:
    driver: bridge
```

---

## Безопасность

### Рекомендации для Production:

1. **Измените JWT секретный ключ** - используйте надежный случайный ключ длиной минимум 32 байта
2. **Используйте HTTPS** - настройте SSL/TLS сертификаты
3. **Ограничьте CORS** - укажите конкретные домены вместо `localhost:3000`
4. **Используйте переменные окружения** для чувствительных данных
5. **Настройте firewall** - откройте только необходимые порты
6. **Регулярно обновляйте зависимости** - проверяйте уязвимости
7. **Используйте сильные пароли** для баз данных
8. **Настройте резервное копирование** базы данных PostgreSQL

---

## Мониторинг

### Логи приложения

**Backend логи:**
```bash
# Если запущено через Gradle
# Логи отображаются в консоли

# Если запущено через JAR
java -jar social_network-0.0.1-SNAPSHOT.jar > app.log 2>&1
```

**Docker логи:**
```bash
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f kafka
```

### Проверка метрик

- **PostgreSQL**: подключитесь к базе и выполните `SELECT * FROM pg_stat_activity;`
- **Redis**: `docker exec -it social-network-redis redis-cli INFO`
- **Kafka**: `docker exec -it kafka kafka-consumer-groups --bootstrap-server localhost:9092 --list`

---

## Поддержка

При возникновении проблем:
1. Проверьте логи приложения
2. Проверьте логи Docker контейнеров
3. Убедитесь, что все порты свободны
4. Проверьте версии зависимостей
5. Обратитесь к документации Spring Boot, React и Docker

---

## Дополнительные ресурсы

- [Spring Boot Documentation](https://spring.io/projects/spring-boot)
- [React Documentation](https://react.dev/)
- [Docker Documentation](https://docs.docker.com/)
- [PostgreSQL Documentation](https://www.postgresql.org/docs/)
- [Redis Documentation](https://redis.io/docs/)
- [Apache Kafka Documentation](https://kafka.apache.org/documentation/)

