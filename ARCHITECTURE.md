# 🏗️ Архитектура Мама Messenger

## Общий обзор

Мама Messenger построена на архитектуре **клиент-сервер** с использованием:

```
┌─────────────────┐
│ React Native    │
│  Mobile App     │ (iOS/Android)
│  [Expo]         │
└────────┬────────┘
         │ HTTP/WebSocket
         ▼
┌─────────────────────────────────┐
│  NestJS Backend                 │
│  ├─ REST API                    │
│  ├─ WebSocket Gateway           │
│  ├─ JWT Authentication          │
│  └─ Message Encryption          │
└────────┬────────┬──────┬────────┘
         │        │      │
    PostgreSQL Redis Docker
         │        │      │
        [БД]   [Cache] [TURN]
```

## Компоненты системы

### 1. Mobile Application (React Native + Expo)

**Технологии:**
- React Native 0.72
- Expo для быстрой разработки
- Zustand для управления состоянием
- Socket.io-client для WebSocket
- React Navigation для маршрутизации

**Структура:**
```
mobile/
├── screens/
│   ├── Login.tsx           # Аутентификация
│   ├── Register.tsx        # Регистрация
│   ├── ChatsList.tsx       # Список чатов
│   ├── Chat.tsx            # Экран чата
│   └── Call.tsx            # Экран звонка
├── components/
│   └── MessageBubble.tsx   # Компонент сообщения
├── store/
│   ├── authStore.ts        # Store аутентификации
│   └── chatStore.ts        # Store чатов
├── hooks/
│   └── useWebSocket.ts     # WebSocket хук
└── App.tsx                 # Главный компонент
```

**Поток данных:**
1. User введет пароль → Login Screen
2. Отправляется запрос → PUT /auth/login
3. Получается JWT токен → сохраняется в AsyncStorage
4. Подключение WebSocket с user ID
5. Загрузка списка чатов → ChatsList Screen

### 2. Backend (NestJS)

**Технологии:**
- NestJS 10.x - фреймворк
- PostgreSQL - основная БД
- Redis - кэширование и очереди
- Socket.io - WebSocket соединение
- JWT - безопасная аутентификация
- CryptoJS - шифрование сообщений

**Модули:**
```
server/src/
├── auth/
│   ├── auth.service.ts       # Логика аутентификации
│   ├── auth.controller.ts    # REST endpoints
│   ├── jwt.strategy.ts       # JWT стратегия
│   └── jwt-auth.guard.ts     # Guard для маршрутов
│
├── users/
│   ├── user.entity.ts        # Сущность пользователя
│   ├── users.service.ts      # Сервис пользователей
│   └── users.module.ts
│
├── chats/
│   ├── chat.entity.ts        # Сущность чата
│   ├── chats.service.ts      # Логика чатов
│   ├── chats.controller.ts   # REST endpoints
│   └── chats.module.ts
│
├── messages/
│   ├── message.entity.ts     # Сущность сообщения
│   ├── messages.service.ts   # Логика сообщений
│   ├── messages.controller.ts
│   └── messages.module.ts
│
├── calls/
│   ├── call.entity.ts        # Сущность звонка
│   ├── calls.service.ts      # Логика звонков
│   ├── calls.controller.ts
│   └── calls.module.ts
│
├── services/
│   └── encryption.service.ts # Шифрование
│
├── gateways/
│   └── websocket.gateway.ts  # WebSocket обработчик
│
├── app.module.ts             # Главный модуль
└── main.ts                   # Точка входа
```

### 3. Database (PostgreSQL)

**Таблицы:**

```sql
users (пользователи)
├── id (Primary Key)
├── phone_number (Unique)
├── password_hash
├── display_name
├── avatar_url
├── is_online
├── last_seen
└── timestamps

chats (четы)
├── id (Primary Key)
├── user1_id (FK → users)
├── user2_id (FK → users)
└── timestamps

messages (сообщения)
├── id (Primary Key)
├── chat_id (FK → chats)
├── sender_id (FK → users)
├── content (plain text)
├── encrypted_content (encrypted)
├── message_type (text|image|video|audio)
├── media_url
├── is_encrypted
├── is_delivered
├── is_read
└── timestamps

calls (звонки)
├── id (Primary Key)
├── chat_id (FK → chats)
├── initiator_id (FK → users)
├── recipient_id (FK → users)
├── call_type (audio|video)
├── call_status (pending|accepted|declined|ended)
├── duration_seconds
└── timestamps
```

### 4. WebSocket Gateway

**События (Client → Server):**
```javascript
send_message           // Отправить сообщение
typing                 // Пользователь печатает
stop_typing            // Пользователь перестал печатать
call_initiate          // Начать звонок
call_accept            // Принять звонок
call_decline           // Отклонить звонок
ice_candidate          // WebRTC ICE кандидат
message_read           // Сообщение прочитано
user_status            // Изменить статус
```

**Событие (Server → Client):**
```javascript
connected              // Соединение установлено
chat:*:message         // Новое сообщение
chat:*:typing          // Пользователь печатает
chat:*:stop_typing     // Пользователь перестал печатать
call_incoming          // Входящий звонок
call_accepted          // Звонок принят
call_declined          // Звонок отклонен
ice_candidate          // WebRTC ICE кандидат
user_status_changed    // Статус пользователя изменился
```

### 5. Security (Безопасность)

**Authentication:**
- JWT токены с 24-часовым сроком
- Пароли хешируются с bcryptjs
- Token хранится в AsyncStorage (мобильное приложение)

**Encryption:**
- AES шифрование для сообщений
- Применяется при сохранении в БД
- Декриптируется при отправке клиенту

**Network:**
- CORS включен для разработки
- В продакшене нужно ограничить домены
- WebSocket с авторизацией через query параметры

## Поток обслуживания сообщения

```
1. Пользователь печатает сообщение в Chat Screen
   ↓
2. Нажимает кнопку "Отправить"
   ↓
3. Сообщение отправляется через WebSocket:
   socket.emit('send_message', { chatId, content })
   ↓
4. Backend получает в websocket.gateway:
   handleSendMessage() → создает Message в БД
   ↓
5. Message шифруется (EncryptionService)
   ↓
6. Сохраняется в PostgreSQL
   ↓
7. Отправляется всем клиентам в чате:
   server.emit('chat:*:message', message)
   ↓
8. Мобильное приложение получает сообщение
   ↓
9. Обновляет UI (добавляет пузырь сообщения)
```

## Поток звонка (Call Flow)

```
1. Инициатор открывает Chat Screen
   ↓
2. Нажимает кнопку "Звонок" (audio/video)
   ↓
3. Отправляет WebSocket событие:
   socket.emit('call_initiate', { callType, recipientId })
   ↓
4. Backend создает Call запись в БД со статусом "pending"
   ↓
5. Отправляет событие получателю:
   socket.emit('call_incoming', { initiatorId, callType })
   ↓
6. На получателе появляется экран входящего звонка
   ↓
7. Получатель нажимает "Принять"
   ↓
8. Отправляется:
   socket.emit('call_accept', { initiatorId })
   ↓
9. Update статуса Call на "accepted"
   ↓
10. Оба устройства начинают WebRTC соединение:
    - Обмен SDP offers/answers
    - Обмен ICE кандидатами
    - Установление P2P соединения
   ↓
11. Воздговение медиапотока (audio/video)
   ↓
12. Когда одна сторона завершает звонок:
    Обновляется статус на "ended"
    Вычисляется длительность
```

## Масштабируемость

### Для небольших групп (< 1000 пользователей):

Текущая архитектура подходит идеально:
- Один сервер NestJS
- One PostgreSQL инстанс
- Redis для сессий

### Для больших групп (> 1000 пользователей):

Нужны улучшения:
```
Load Balancer (nginx)
    ↓
├── NestJS Server 1
├── NestJS Server 2
├── NestJS Server 3
    ↓
[PostgreSQL с репликацией]
    ↓
Redis Cluster (или Redis Sentinel)
    ↓
Message Queue (RabbitMQ/Kafka)
```

## Развертывание

### Development:
```bash
docker-compose up -d  # Все сервисы локально
```

### Production:
- Использовать управляемые сервисы (AWS RDS, Azure Redis)
- HTTPS/TLS для всех соединений
- Максимизировать CORS
- Rate limiting
- Логирование и мониторинг

## Диаграмма запроса

```
GET /chats
├─ JwtAuthGuard проверяет token
├─ Если валидный → передает { sub: userId }
├─ ChatsController.getUserChats(userId)
├─ ChatsService.getUserChats(userId)
├─ TypeORM query к PostgreSQL
└─ Возвращает массив с чатами пользователя
```

---

**Вопросы?** Посмотрите QUICKSTART.md для быстрого старта или документацию API.
