# 🚀 Мама Messenger - Инструкция для Windows

Полная пошаговая инструкция для запуска приложения на Windows.

## Требования

- Windows 10/11
- Docker Desktop для Windows (https://www.docker.com/products/docker-desktop)
- Node.js 18+ (https://nodejs.org/)
- Git (https://git-scm.com/)

## Шаг 1: Установка Docker Desktop

1. Скачайте [Docker Desktop для Windows](https://www.docker.com/products/docker-desktop)
2. Запустите установщик (двойной клик)
3. Следуйте инструкциям установки
4. Перезагрузитесь
5. Откройте PowerShell и проверьте:
   ```powershell
   docker --version
   docker-compose --version
   ```

## Шаг 2: Установка Node.js

1. Скачайте [Node.js 18+](https://nodejs.org/)
2. Запустите установщик
3. Следуйте инструкциям (выберите все по умолчанию)
4. Перезагрузитесь
5. Проверьте в PowerShell:
   ```powershell
   node --version
   npm --version
   ```

## Шаг 3: Подготовка проекта

1. Откройте PowerShell (как администратор)
2. Перейдите в папку проекта:
   ```powershell
   cd C:\Users\<YourUsername>\Desktop\mama-app
   ```
3. Запустите скрипт установки:
   ```powershell
   .\install.bat
   ```
4. Дождитесь окончания установки (может занять 5-10 минут)

## Шаг 4: Запуск Backend

1. В PowerShell (в папке mama-app) запустите:
   ```powershell
   docker-compose up -d
   ```
2. Проверьте что контейнеры запустились:
   ```powershell
   docker-compose ps
   ```

Вы должны увидеть:
```
NAME        STATUS              PORTS
mama_db     Up (healthy)        5432->5432
mama_backend  Up                3000->3000
mama_redis    Up                6379->6379
mama_coturn   Up                3478->3478
```

3. Проверьте логи backend:
   ```powershell
   docker-compose logs -f backend
   ```

Должно быть видно что-то типа:
```
backend_1    | 🚀 Server running on port 3000
```

## Шаг 5: Запуск мобильного приложения

1. Откройте новый PowerShell окно
2. Перейдите в папку mobile:
   ```powershell
   cd C:\Users\<YourUsername>\Desktop\mama-app\mobile
   ```
3. Запустите Expo:
   ```powershell
   npm start
   ```
4. В консоли вы увидите:
   ```
   Enter an option from below:
   i - launch iOS Simulator
   a - launch Android Emulator
   w - launch web browser
   s - send link via QR code
   ```

Выберите один из вариантов:
- **a** - для Android эмулятора (если установлен)
- **i** - для iOS (только на Mac)
- **w** - для веб-версии

## Шаг 6: Тестирование

### Проверить Backend

Откройте браузер и перейдите на:
```
http://localhost:3000
```

### Протестировать мобильное приложение

1. Создайте аккаунт:
   - Номер: +79991234567
   - Пароль: TestPassword123
   - Имя: Мама

2. Откройте второй браузер / эмулятор и создайте второй аккаунт:
   - Номер: +79991234568
   - Пароль: TestPassword123
   - Имя: Сын

3. Отправьте сообщение между аккаунтами

## Управление контейнерами

### Остановить все контейнеры:
```powershell
docker-compose down
```

### Перезагрузить контейнеры:
```powershell
docker-compose restart
```

### Посмотреть логи конкретного контейнера:
```powershell
docker-compose logs backend
docker-compose logs postgres
docker-compose logs redis
```

### Удалить всё (опасно!):
```powershell
docker-compose down -v
```

## Проблемы и решения

### Docker не запускается

**Решение:**
1. Откройте приложение Docker Desktop
2. Подождите пока оно полностью загрузится
3. Повторите команду

### Port 3000 уже используется

**Решение:**
```powershell
# Найти процесс на портуе 3000
Get-Process -ErrorAction SilentlyContinue | Where-Object { $_.ProcessName -like "*node*" }

# Завершить процесс (замените 1234 на ID из вывода выше)
Stop-Process -Id 1234 -Force

# Или измените порт в docker-compose.yml
```

### Мобильное приложение не подключается к backend

**Решение:**
1. Проверьте что backend запущен:
   ```powershell
   docker-compose ps
   ```
2. Проверьте что приложение использует правильный адрес
3. На физическом устройстве использует IP адрес компьютера:
   - Вместо localhost используйте вашу локальную IP
   - Команда чтобы узнать IP:
     ```powershell
     ipconfig
     # Ищите IPv4 Address примерно 192.168.x.x
     ```

### Node Modules ошибки

**Решение:**
```powershell
cd server
npm ci  # вместо npm install
npm run build

cd ..\mobile
npm ci
```

## Дополнительные команды

### Просмотр используемых портов:
```powershell
netstat -ano | findstr :3000
netstat -ano | findstr :5432
```

### Проверить БД:
```powershell
docker-compose exec postgres psql -U mama_user -d mama_messenger -c "SELECT COUNT(*) FROM users;"
```

### Просмотр переменных окружения:
```powershell
docker-compose exec backend env | grep DB_
```

## Что дальше?

1. ✅ Backend запущен на http://localhost:3000
2. ✅ PostgreSQL работает на localhost:5432
3. ✅ Redis работает на localhost:6379
4. ✅ Мобильное приложение подключено и готово

### Развитие:

- Смотрите [QUICKSTART.md](./QUICKSTART.md) для более детальных инструкций
- Смотрите [API.md](./API.md) для документации API
- Смотрите [ARCHITECTURE.md](./ARCHITECTURE.md) для понимания архитектуры

## Полезные ссылки

- [Docker Документация](https://docs.docker.com/)
- [NestJS Документация](https://docs.nestjs.com/)
- [React Native Документация](https://reactnative.dev/)
- [PostgreSQL Документация](https://www.postgresql.org/docs/)

## Получить помощь

Если что-то не работает:

1. **Посмотрите логи:**
   ```powershell
   docker-compose logs backend
   ```

2. **Проверьте статус контейнеров:**
   ```powershell
   docker-compose ps
   ```

3. **Перезагрузите контейнеры:**
   ```powershell
   docker-compose restart
   ```

4. **Прочитайте документацию:**
   - README.md
   - QUICKSTART.md
   - DEPLOYMENT.md

---

**Готово!** Теперь у вас есть работающий Мама Messenger! 🎉

Наслаждайтесь общением! 💬
