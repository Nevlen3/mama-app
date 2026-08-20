# Мама Messenger - Приватный мессенджер для семьи

Простое и безопасное приложение для обмена сообщениями между близкими людьми.

## 🎯 Возможности

- ✉️ **Текстовые сообщения** - отправка и получение сообщений в реальном времени
- 📸 **Медиафайлы** - отправка фото, видео и голосовые сообщения
- 📞 **Голосовые звонки** - качественные звонки через интернет
- 📹 **Видеозвонки** - видеовызовы с использованием WebRTC
- 👁️ **Статус присутствия** - видеть когда друзья онлайн
- 🔒 **Шифрование** - все сообщения защищены шифрованием AES
- 🗂️ **История переписки** - сохранение всех сообщений
- 🚀 **Доставка сообщений** - надежная доставка через собственный сервер

## 📋 Требования

- Docker и Docker Compose
- Node.js 18+ (для разработки)
- npm или yarn

## 🚀 Быстрый старт

### 1. Клонировать репозиторий
```bash
git clone <repository>
cd mama-app
```

### 2. Настроить переменные окружения
```bash
cp .env.example .env
```

### 3. Запустить с Docker Compose
```bash
docker-compose up -d
```

Это запустит:
- PostgreSQL базу данных
- NestJS backend сервер
- Redis для кэширования
- TURN сервер для WebRTC

### 4. Инициализировать базу данных

Схема будет автоматически загружена при запуске PostgreSQL.

### 5. Запустить мобильное приложение

```bash
cd mobile
npm install
npm start
```

## 📁 Структура проекта

```
mama-app/
├── server/                 # NestJS backend
│   ├── src/
│   │   ├── auth/          # Аутентификация и JWT
│   │   ├── users/         # Управление пользователями
│   │   ├── chats/         # Управление чатами
│   │   ├── messages/      # Сообщения и история
│   │   ├── calls/         # Управление звонками
│   │   ├── services/      # Сервисы (шифрование)
│   │   ├── gateways/      # WebSocket gateway
│   │   └── main.ts        # Входная точка
│   ├── Dockerfile
│   └── package.json
├── mobile/                # React Native приложение
│   ├── screens/           # Экраны приложения
│   │   ├── Login.tsx      # Экран входа
│   │   ├── Register.tsx   # Регистрация
│   │   ├── ChatsList.tsx  # Список чатов
│   │   └── Chat.tsx       # Экран чата
│   ├── components/        # UI компоненты
│   │   └── MessageBubble.tsx
│   ├── store/             # Zustand хранилище
│   ├── App.tsx
│   └── package.json
├── database/
│   └── schema.sql         # Схема БД PostgreSQL
├── webrtc/
│   └── coturn.conf        # TURN сервер конфиг
├── docker-compose.yml     # Docker Compose конфиг
└── README.md
```

## 🔧 Конфигурация

### Backend переменные окружения

```env
NODE_ENV=production
PORT=3000
DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=mama_user
DB_PASSWORD=mama_password_123
DB_NAME=mama_messenger
JWT_SECRET=your_jwt_secret
ENCRYPTION_KEY=your_encryption_key
```

### Database

PostgreSQL база данных с таблицами:
- `users` - пользователи
- `chats` - чаты между двумя пользователями
- `messages` - сообщения
- `calls` - История звонков
- `contacts` - Контакты
- `sessions` - Активные сессии

## 🔐 Безопасность

- **JWT Authentication** - безопасная аутентификация
- **AES Encryption** - все сообщения шифруются
- **PostgreSQL** - защищенное хранилище данных
- **HTTPS/WSS** - безопасное соединение (при настройке в продакшене)
- **TURN Server** - для безопасного обмена медиа через NAT

## 🌐 API Endpoints

### Аутентификация
- `POST /auth/register` - регистрация
- `POST /auth/login` - вход
- `POST /auth/logout` - выход

### Чаты
- `GET /chats` - получить все чаты пользователя
- `GET /chats/:chatId/messages` - получить сообщения чата
- `POST /chats/:userId` - создать или получить чат

### Сообщения
- `POST /messages` - отправить сообщение
- `PUT /messages/:messageId` - отредактировать сообщение
- `DELETE /messages/:messageId` - удалить сообщение
- `PUT /messages/:messageId/read` - отметить как прочитанное

### Звонки
- `POST /calls` - инициировать звонок
- `PUT /calls/:callId/accept` - принять звонок
- `PUT /calls/:callId/decline` - отклонить звонок
- `PUT /calls/:callId/end` - завершить звонок
- `GET /calls/:chatId/history` - история звонков

## 🔌 WebSocket События

### Клиент -> Сервер
- `send_message` - отправить сообщение
- `typing` - пользователь печатает
- `stop_typing` - пользователь перестал печатать
- `call_initiate` - инициировать звонок
- `call_accept` - принять звонок
- `call_decline` - отклонить звонок
- `ice_candidate` - WebRTC ICE кандидат
- `message_read` - сообщение прочитано

### Сервер -> Клиент
- `connected` - соединение установлено
- `chat:*:message` - новое сообщение
- `chat:*:typing` - пользователь печатает
- `chat:*:stop_typing` - пользователь перестал печатать
- `call_incoming` - входящий звонок
- `call_accepted` - звонок принят
- `call_declined` - звонок отклонен
- `ice_candidate` - WebRTC ICE кандидат
- `user_status_changed` - изменился статус пользователя

## 💾 Развертывание

### На собственном сервере

```bash
# 1. Купить VPS (рекомендуется Ubuntu 22.04)
# 2. Установить Docker и Docker Compose
# 3. Клонировать репозиторий
# 4. Скопировать и отредактировать .env
# 5. Запустить
docker-compose up -d
```

### Мониторинг

```bash
# Логи backend
docker-compose logs -f backend

# Логи базы данных
docker-compose logs -f postgres

# Статус сервисов
docker-compose ps
```

## 🐛 Решение проблем

### WebSocket не подключается
- Проверить firewall порт 3000
- Убедиться что backend запущен
- Проверить логи: `docker-compose logs backend`

### Сообщения не отправляются
- Проверить соединение с БД
- Убедиться что user залогинен
- Проверить JWT токен истек ли

### Звонки не работают
- Убедиться что TURN сервер запущен
- Проверить firewall порты 3478, 5349
- Проверить конфиг WebRTC в приложении

## 📝 Лицензия

MIT

## 🤝 Участие

Приветствуются pull requests! Для больших изменений сначала откройте issue.

## 📞 Поддержка

Для вопросов и проблем используйте Issues на GitHub.