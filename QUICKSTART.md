# 🚀 Быстрый старт - Мама Messenger

Следуйте этим шагам для запуска мессенджера.

## Шаг 1: Подготовка

```bash
# 1.1 Убедитесь что установлены:
# - Docker Desktop (https://www.docker.com/products/docker-desktop)
# - Node.js 18+ (https://nodejs.org/)

# 1.2 Клонируйте или распакуйте проект
cd mama-app
```

## Шаг 2: Запуск Backend'а

```bash
# На Windows:
install.bat

# На macOS/Linux:
chmod +x install.sh
./install.sh

# Или вручную:
cd server
npm install
npm run build
cd ..
```

## Шаг 3: Запуск Docker контейнеров

```bash
# Стартуем все сервисы
docker-compose up -d

# Проверяем что все запустилось
docker-compose ps

# Смотрим логи backend
docker-compose logs -f backend
```

## Шаг 4: Запуск мобильного приложения

```bash
cd mobile
npm install

# Запуск Expo
npm start

# Выберите платформу:
# - i для iOS simulator (нужен macOS)
# - a для Android emulator
# - w для web версии
# - s для сканирования QR кода
```

## Проверка что все работает

### 1. Основные URL

- **Backend API**: http://localhost:3000
- **WebSocket**: ws://localhost:3000
- **Database**: localhost:5432
- **Redis**: localhost:6379

### 2. Тестирование

```bash
# Проверить что backend запущен
curl http://localhost:3000/health

# Проверить БД
docker-compose exec postgres psql -U mama_user -d mama_messenger -c "SELECT version();"
```

## Изменение конфигурации

Если нужно изменить порты или пароли:

1. Откройте `docker-compose.yml`
2. Отредактируйте переменные окружения
3. Запустите: `docker-compose restart`

## Проблемы и решения

### Docker не запускается
```bash
# Перезагрузите Docker
docker-compose down
docker system prune -a
docker-compose up -d
```

### Port уже занят
```bash
# Найден процесс на порту 3000
# Windows:
netstat -ano | findstr :3000
taskkill /PID <PID> /F

# macOS/Linux:
lsof -i :3000
kill -9 <PID>
```

### Мобильное приложение не подключается
- Проверьте IP адрес сервера в `mobile/hooks/useWebSocket.ts`
- На физическом устройстве: используйте IP адрес компьютера вместо localhost
- На эмуляторе: localhost или 10.0.2.2 для Android

## Следующие шаги

1. ✅ Приложение запущено
2. 📱 Создайте аккаунт в приложении
3. 💬 Отправьте первое сообщение
4. 📞 Попробуйте звонок (если есть второе устройство)

## Документация

- [API Документация](./API.md)
- [Архитектура](./ARCHITECTURE.md)
- [Развертывание](./DEPLOYMENT.md)

## Получить помощь

- Посмотрите логи: `docker-compose logs backend`
- Прочитайте README.md
- Откройте Issue на GitHub (если полный репозиторий)

---

**Готово!** Теперь у вас есть работающий мессенджер для вашей семьи! 👨‍👩‍👧‍👦
