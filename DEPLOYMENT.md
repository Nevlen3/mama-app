# 🌍 Развертывание на серверу 138.199.197.83

Инструкции по развертыванию Мама Messenger на вашем VPS.

## Предварительные требования

- VPS с Ubuntu 22.04 (или аналогичная)
- SSH доступ (рекомендуется с ключом)
- Минимум 2GB RAM
- Минимум 10GB свободного места

## Шаг 1: Подготовка сервера

```bash
# 1. Подключитесь по SSH
ssh -i your_key nevlen@138.199.197.83

# 2. Обновите систему
sudo apt update && sudo apt upgrade -y

# 3. Установите Docker
curl -fsSL https://get.docker.com -o get-docker.sh
sudo sh get-docker.sh

# 4. Установите Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose

# 5. Добавьте пользователя в группу docker
sudo usermod -aG docker nevlen

# 6. Перезагрузитесь
exit
```

## Шаг 2: Клонирование проекта

```bash
# Подключитесь заново
ssh -i your_key nevlen@138.199.197.83

# Клонируйте проект
git clone <repository_url> mama-app
cd mama-app
```

## Шаг 3: Конфигурация для продакшена

```bash
# Скопируйте env файл
cp .env.example .env

# Отредактируйте важные параметры
nano .env
```

**Важные переменные для продакшена:**

```env
NODE_ENV=production
PORT=3000

DB_HOST=postgres
DB_PORT=5432
DB_USERNAME=mama_user
DB_PASSWORD=RANDOM_STRONG_PASSWORD_HERE
DB_NAME=mama_messenger

JWT_SECRET=RANDOM_LONG_SECRET_STRING_HERE
ENCRYPTION_KEY=RANDOM_LONG_ENCRYPTION_KEY_HERE

# Укажите ваш IP или домен
TURN_SERVER_IP=138.199.197.83
```

## Шаг 4: Запуск сервиса

```bash
# Запустите все контейнеры
docker-compose up -d

# Проверьте статус
docker-compose ps

# Посмотрите логи
docker-compose logs -f backend
```

## Шаг 5: Настройка Nginx (Reverse Proxy)

```bash
# Установите Nginx
sudo apt install nginx -y

# Стакуйте конфиг
sudo tee /etc/nginx/sites-available/mama-messenger > /dev/null << EOF
server {
    listen 80;
    server_name 138.199.197.83;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection "upgrade";
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
    }
}
EOF

# Активируйте конфиг
sudo ln -s /etc/nginx/sites-available/mama-messenger /etc/nginx/sites-enabled/
sudo rm -f /etc/nginx/sites-enabled/default

# Проверьте синтаксис
sudo nginx -t

# Запустите Nginx
sudo systemctl start nginx
sudo systemctl enable nginx
```

## Шаг 6: SSL (Let's Encrypt)

```bash
# Установите Certbot
sudo apt install certbot python3-certbot-nginx -y

# Получите сертификат (если есть домен)
sudo certbot --nginx -d your-domain.com

# Certbot автоматически обновит Nginx конфиг
```

## Шаг 7: Мониторинг и поддержка

```bash
# Посмотреть логи backend
docker-compose logs -f backend

# Посмотреть логи базы данных
docker-compose logs -f postgres

# Посмотреть логи всех контейнеров
docker-compose logs -f

# Перезагрузить контейнеры
docker-compose restart

# Остановить все
docker-compose down

# Удалить все (опасно!)
docker-compose down -v
```

## Шаг 8: Бэкап базы данных

```bash
# Создать бэкап
docker-compose exec postgres pg_dump -U mama_user mama_messenger > backup.sql

# Восстановить из бэкапа
docker-compose exec -T postgres psql -U mama_user mama_messenger < backup.sql

# Автоматический бэкап каждый день в 3:00 AM
# Добавьте в crontab:
0 3 * * * cd /home/nevlen/mama-app && docker-compose exec -T postgres pg_dump -U mama_user mama_messenger > /home/nevlen/backups/db_$(date +\%Y\%m\%d).sql
```

## Тестирование

```bash
# Проверить что backend запущен
curl http://localhost:3000/health

# Проверить что БД работает
docker-compose exec postgres psql -U mama_user -d mama_messenger -c "SELECT COUNT(*) FROM users;"

# Проверить WebSocket
curl -i -N -H "Connection: Upgrade" -H "Upgrade: websocket" http://localhost:3000/socket.io
```

## Сценарий восстановления

Если что-то пошло не так:

```bash
# 1. Посмотреть логи ошибок
docker-compose logs backend | tail -100

# 2. Перестартовать контейнер
docker-compose restart backend

# 3. Пересоздать контейнер
docker-compose down && docker-compose up -d

# 4. Проверить порты
sudo netstat -tlnp | grep 3000
sudo netstat -tlnp | grep 5432

# 5. Проверить диск
df -h

# 6. Проверить перекошивс
docker ps -a
docker images
```

## Обновление приложения

```bash
# Получить последние изменения
git pull origin main

# Пересоздать контейнеры
docker-compose up -d --build

# Проверить статус
docker-compose logs -f backend
```

## Проблемы и решения

### Port 3000 уже используется

```bash
# Найти процесс на порту
sudo netstat -tlnp | grep :3000

# Завершить процесс
sudo kill -9 <PID>
```

### База данных не запускается

```bash
# Проверить логи PostgreSQL
docker-compose logs postgres

# Удалить volume и пересоздать
docker-compose down -v
docker-compose up -d
```

### WebSocket не подключается

```bash
# Проверить может ли клиент подключиться
telnet 138.199.197.83 3000

# Проверить firewall
sudo ufw status
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
```

## Метрики производительности

Достаточно для:
- **< 100 одновременных пользователей**
- **< 10 000 сообщений в день**
- **< 50 звонков в день**

Если нужно масштабировать - используйте Kubernetes.

## Безопасность в продакшене

```bash
# 1. Отключить SSH по паролю
sudo nano /etc/ssh/sshd_config
# Установить: PasswordAuthentication no
sudo systemctl restart ssh

# 2. Включить firewall
sudo ufw enable
sudo ufw allow ssh
sudo ufw allow 80
sudo ufw allow 443

# 3. Установить fail2ban
sudo apt install fail2ban -y
sudo systemctl enable fail2ban

# 4. Регулярные обновления
sudo apt install unattended-upgrades -y
sudo dpkg-reconfigure -plow unattended-upgrades
```

## Полезные команды

```bash
# Просмотр использования RAM
free -h

# Просмотр использования CPU
top

# Просмотр логов системы
journalctl -f

# Просмотр открытых портов
sudo ss -tlnp

# Проверить размер контейнеров
docker-compose ps -a
docker system df
```

---

**Готово!** Ваш Мама Messenger теперь запущен на продакшене и доступен по адресу:

- **API:** http://138.199.197.83
- **WebSocket:** ws://138.199.197.83

Подключайте сюда мобильное приложение и начинайте использовать! 🚀
