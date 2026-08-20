# 🔌 API Документация - Мама Messenger

Полное описание всех REST API эндпоинтов и WebSocket событий.

## Базовая информация

- **Base URL:** http://localhost:3000 (development) или http://138.199.197.83 (production)
- **Authentication:** JWT in `Authorization: Bearer <token>` header
- **Content-Type:** application/json

## 🔐 Аутентификация

### POST /auth/register

Создание нового аккаунта.

**Request:**
```json
{
  "phone_number": "+79991234567",
  "password": "SecurePassword123",
  "display_name": "Мама"
}
```

**Response (201):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "phone_number": "+79991234567",
    "display_name": "Мама",
    "avatar_url": null
  }
}
```

**Error (400):**
```json
{
  "message": "User already exists",
  "statusCode": 400
}
```

### POST /auth/login

Вход в систему.

**Request:**
```json
{
  "phone_number": "+79991234567",
  "password": "SecurePassword123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIs...",
  "user": {
    "id": 1,
    "phone_number": "+79991234567",
    "display_name": "Мама",
    "avatar_url": null,
    "is_online": true,
    "last_seen": "2024-01-15T10:30:00Z"
  }
}
```

**Error (401):**
```json
{
  "message": "Invalid credentials",
  "statusCode": 401
}
```

### POST /auth/logout

Выход из системы.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
{
  "message": "Logged out successfully"
}
```

---

## 💬 Чаты (Chats)

### GET /chats

Получить все чаты текущего пользователя.

**Headers:**
```
Authorization: Bearer <token>
```

**Response (200):**
```json
[
  {
    "id": 1,
    "user1_id": 1,
    "user2_id": 2,
    "user1": { "id": 1, "display_name": "Сын" },
    "user2": { "id": 2, "display_name": "Мама" },
    "messages": [
      {
        "id": 1,
        "content": "Привет!",
        "sender_id": 1,
        "created_at": "2024-01-15T10:30:00Z"
      }
    ],
    "created_at": "2024-01-15T10:00:00Z",
    "updated_at": "2024-01-15T10:30:00Z"
  }
]
```

### POST /chats/:userId

Создать или получить существующий чат.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `userId` (integer) - ID второго пользователя

**Response (200|201):**
```json
{
  "id": 1,
  "user1_id": 1,
  "user2_id": 2,
  "user1": { "id": 1, "display_name": "Сын" },
  "user2": { "id": 2, "display_name": "Мама" },
  "messages": [],
  "created_at": "2024-01-15T10:00:00Z"
}
```

### GET /chats/:chatId/messages

Получить сообщения чата.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `chatId` (integer) - ID чата

**Query Parameters:**
- `limit` (integer, default: 50) - количество сообщений
- `offset` (integer, default: 0) - смещение

**Response (200):**
```json
{
  "id": 1,
  "messages": [
    {
      "id": 1,
      "chat_id": 1,
      "sender_id": 1,
      "content": "Hello!",
      "message_type": "text",
      "is_read": true,
      "created_at": "2024-01-15T10:30:00Z"
    }
  ]
}
```

---

## 💌 Сообщения (Messages)

### POST /messages

Отправить сообщение.

**Headers:**
```
Authorization: Bearer <token>
Content-Type: application/json
```

**Request:**
```json
{
  "chatId": 1,
  "content": "Привет, как дела?",
  "messageType": "text"
}
```

**Response (201):**
```json
{
  "id": 1,
  "chat_id": 1,
  "sender_id": 1,
  "content": "Привет, как дела?",
  "encrypted_content": "U2FsdGVkX1...",
  "message_type": "text",
  "is_encrypted": true,
  "is_delivered": true,
  "is_read": false,
  "created_at": "2024-01-15T10:30:00Z"
}
```

### PUT /messages/:messageId

Отредактировать сообщение.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `messageId` (integer) - ID сообщения

**Request:**
```json
{
  "content": "Привет, как дела? (отредактировано)"
}
```

**Response (200):**
```json
{
  "id": 1,
  "content": "Привет, как дела? (отредактировано)",
  "updated_at": "2024-01-15T10:35:00Z"
}
```

### PUT /messages/:messageId/read

Отметить сообщение как прочитанное.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `messageId` (integer) - ID сообщения

**Response (200):**
```json
{
  "id": 1,
  "is_read": true,
  "read_at": "2024-01-15T10:35:00Z"
}
```

### DELETE /messages/:messageId

Удалить сообщение.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `messageId` (integer) - ID сообщения

**Response (200):**
```json
{
  "message": "Message deleted successfully"
}
```

---

## 📞 Звонки (Calls)

### POST /calls

Инициировать звонок.

**Headers:**
```
Authorization: Bearer <token>
```

**Request:**
```json
{
  "chatId": 1,
  "initiatorId": 1,
  "recipientId": 2,
  "callType": "audio"
}
```

**Response (201):**
```json
{
  "id": 1,
  "chat_id": 1,
  "initiator_id": 1,
  "recipient_id": 2,
  "call_type": "audio",
  "call_status": "pending",
  "created_at": "2024-01-15T10:30:00Z"
}
```

### PUT /calls/:callId/accept

Принять звонок.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `callId` (integer) - ID звонка

**Response (200):**
```json
{
  "id": 1,
  "call_status": "accepted",
  "started_at": "2024-01-15T10:30:05Z"
}
```

### PUT /calls/:callId/decline

Отклонить звонок.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `callId` (integer) - ID звонка

**Response (200):**
```json
{
  "id": 1,
  "call_status": "declined"
}
```

### PUT /calls/:callId/end

Завершить звонок.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `callId` (integer) - ID звонка

**Response (200):**
```json
{
  "id": 1,
  "call_status": "ended",
  "ended_at": "2024-01-15T10:31:00Z",
  "duration_seconds": 55
}
```

### GET /calls/:chatId/history

Получить историю звонков в чате.

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `chatId` (integer) - ID чата

**Query Parameters:**
- `limit` (integer, default: 20) - количество звонков

**Response (200):**
```json
[
  {
    "id": 1,
    "chat_id": 1,
    "initiator_id": 1,
    "recipient_id": 2,
    "call_type": "audio",
    "call_status": "ended",
    "duration_seconds": 55,
    "created_at": "2024-01-15T10:30:00Z",
    "ended_at": "2024-01-15T10:31:00Z"
  }
]
```

---

## 🔌 WebSocket События

### Подключение

**Client:**
```javascript
import io from 'socket.io-client';

const socket = io('http://localhost:3000', {
  query: { userId: 1 }
});

socket.on('connected', (data) => {
  console.log(data); // { message: 'Connected to server' }
});
```

### Отправка сообщения

**Client → Server:**
```javascript
socket.emit('send_message', {
  chatId: 1,
  senderId: 1,
  content: 'Привет!'
});
```

**Server → Client:**
```javascript
socket.on('chat:1:message', (message) => {
  console.log('New message:', message);
});
```

### Индикатор печати

**Client → Server:**
```javascript
socket.emit('typing', {
  chatId: 1,
  userId: 1
});
```

**Server → Client:**
```javascript
socket.on('chat:1:typing', (data) => {
  console.log(`User ${data.userId} is typing`);
});
```

**Stop Typing:**
```javascript
socket.emit('stop_typing', {
  chatId: 1,
  userId: 1
});

socket.on('chat:1:stop_typing', (data) => {
  console.log(`User ${data.userId} stopped typing`);
});
```

### Звонки

**Iniate Call:**
```javascript
socket.emit('call_initiate', {
  chatId: 1,
  initiatorId: 1,
  recipientId: 2,
  callType: 'audio'
});
```

**Incoming Call:**
```javascript
socket.on('call_incoming', (data) => {
  console.log('Incoming call from:', data.initiatorId);
  // { initiatorId: 1, callType: 'audio', chatId: 1 }
});
```

**Accept Call:**
```javascript
socket.emit('call_accept', {
  callId: 1,
  recipientId: 2
});

socket.on('call_accepted', (data) => {
  console.log('Call accepted');
});
```

**Decline Call:**
```javascript
socket.emit('call_decline', {
  callId: 1,
  recipientId: 2
});

socket.on('call_declined', () => {
  console.log('Call was declined');
});
```

### WebRTC ICE Candidates

**Send ICE Candidate:**
```javascript
socket.emit('ice_candidate', {
  chatId: 1,
  candidate: iceCandidate,
  recipientId: 2
});
```

**Receive ICE Candidate:**
```javascript
socket.on('ice_candidate', (data) => {
  console.log('Received ICE candidate:', data.candidate);
});
```

### Статус пользователя

**User Online/Offline:**
```javascript
socket.on('user_status_changed', (data) => {
  console.log(`User ${data.userId} is ${data.isOnline ? 'online' : 'offline'}`);
});
```

### Прочитанные сообщения

**Mark as Read:**
```javascript
socket.emit('message_read', {
  messageId: 1,
  chatId: 1
});

socket.on('chat:1:message_read', (data) => {
  console.log(`Message ${data.messageId} was read`);
});
```

---

## 📊 Коды ошибок

| Код | Описание |
|-----|---------|
| 200 | OK - успешный запрос |
| 201 | Created - успешное создание ресурса |
| 400 | Bad Request - неверные параметры |
| 401 | Unauthorized - нет аутентификации |
| 403 | Forbidden - нет доступа |
| 404 | Not Found - ресурс не найден |
| 500 | Internal Server Error - ошибка сервера |

---

## 🔒 Безопасность

- Все запросы требуют JWT токен
- Токены имеют срок действия 24 часа
- Пароли хешируются bcrypt
- Сообщения шифруются AES
- CORS ограничен в продакшене

## 📝 Примеры использования

### cURL

```bash
# Регистрация
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+79991234567",
    "password": "SecurePassword123",
    "display_name": "Мама"
  }'

# Вход
curl -X POST http://localhost:3000/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "phone_number": "+79991234567",
    "password": "SecurePassword123"
  }'

# Получить чаты
curl -H "Authorization: Bearer <token>" \
  http://localhost:3000/chats
```

### JavaScript (Fetch)

```javascript
// Регистрация
const response = await fetch('http://localhost:3000/auth/register', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    phone_number: '+79991234567',
    password: 'SecurePassword123',
    display_name: 'Мама'
  })
});

const { access_token } = await response.json();

// Получить чаты
const chats = await fetch('http://localhost:3000/chats', {
  headers: { 'Authorization': `Bearer ${access_token}` }
}).then(r => r.json());
```

---

**Полная документация API готова!** Используйте эти эндпоинты для интеграции с мобильным приложением или другими клиентами.
