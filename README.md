# Cinema API — ДЗ №4: автентифікація та ролі

Продовження ДЗ №2 (NestJS, PostgreSQL, TypeORM). ДЗ №3 на MongoDB не змінюється. 23 REST маршрути, JWT Bearer, bcrypt, refresh rotation, власники бронювань.

## Запуск

Потрібні Node.js 22+, npm і Docker Compose. У корені проєкту:

```bash
npm install
cp .env.example .env
docker compose up -d --wait
npm run migration:run
npm run seed
npm run start:dev
```

Swagger: http://localhost:3000/docs. Для тестів в іншому терміналі: `npm run test:smoke`. Компіляція: `npm run build`.

## Конфігурація

Приклад `.env` (лише локальна розробка):

```dotenv
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_USER=cinema
DB_PASSWORD=cinema_dev_password
DB_NAME=cinema_auth
JWT_SECRET=replace-this-local-development-secret-with-random-value
ACCESS_TOKEN_TTL_SECONDS=900
REFRESH_TOKEN_TTL_SECONDS=604800
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=LocalAdmin123!
```

Згенеруйте власний JWT_SECRET (`openssl rand -hex 32`), змініть паролі для будь-якого нелокального запуску. TTL у секундах: access 60–3600, refresh 86400–7776000. Конфігурація валідується через ConfigModule/class-validator. Не комітьте `.env`.

Перший адміністратор створюється через `npm run seed` з ADMIN_EMAIL і ADMIN_PASSWORD. Повторний запуск не змінює існуючого адміністратора та не дублює демонстраційні записи. Реєстрація завжди надає роль user. Seed створює 2 фільми, 2 зали, 4 сеанси в різні дати та 1 бронювання адміністратора. Якщо змінюєте ADMIN_EMAIL/PASSWORD, оновіть відповідні змінні у requests.http; існуючий адміністратор не перезаписується.

## API та доступ

Публічні: POST /auth/register, /auth/login, /auth/refresh; GET /films, /films/:id, /halls, /halls/:id, /showings, /showings/:id, /showings/:id/seats.

Admin: POST/PATCH/DELETE фільмів, POST/DELETE залів, POST /showings, GET /bookings, GET /showings/:id/bookings.

Авторизовані: GET /auth/me, POST /auth/logout, GET /bookings/my, POST /showings/:id/bookings, DELETE /bookings/:id (власник або admin).

Access передається в `Authorization: Bearer <accessToken>`. Login і refresh повертають `{accessToken, refreshToken}`. Refresh та logout приймають JSON `{ "refreshToken": "..." }`. Умову про повернення пари токенів виконано за критеріями оцінювання, попри неповний опис login на скриншоті. Logout відкликає тільки відповідний refresh, access залишається дійсним до свого короткого TTL.

Паролі хешуються bcrypt (12 rounds; максимум 72 UTF-8 байти). Refresh — випадкові 48 байтів, SHA-256 у базі. Ротація одним DELETE ... RETURNING з перевіркою строку дії; видача нової пари в тій самій транзакції. Паралельний повтор старого токена дає 401. JWT містить sub і role, Passport не використовується. Глобальні AuthGuard і RolesGuard; Public, CurrentUser та Roles — власні декоратори. Серіалізація UserDto не містить хешів. Власник визначається з токена, userId із запиту ігнорується whitelist.

## Міграції

Початкова міграція ДЗ №2 збережена. Нова міграція створює users, refresh_tokens, додає bookings.user_id. **Перед міграцією старі анонімні бронювання видаляються**, як дозволяє умова. Відкат `npm run migration:revert` повертає схему, але не відновлює видалені записи. `synchronize: false`. Використовуйте окрему базу/Compose project для ДЗ №4.

## Перевірка

VS Code + REST Client: відкрийте requests.http і виконуйте запити зверху вниз на свіжій базі після seed. ID та токени беруться з відповідей. Повторний запуск усіх запитів потребує нового імені залу або чистої тестової бази. Автоматичний smoke-тест використовує випадкові назви та перевіряє одночасне бронювання, ротацію, доступ і власника. Тест залишає створені фільм, зал, сеанс та користувачів у тестовій БД. Для перевірки прострочення змініть TTL access на 60, отримайте токен, дочекайтеся завершення TTL та виконайте /auth/me (401); прострочений refresh можна змоделювати в тестовій БД, змінивши expires_at на минуле.

## Здача

Створіть окремий публічний GitHub repo cinema-api-auth, гілка main. Архів перейменуйте на ДЗ_4_ПІБ.zip. Не завантажуйте .env, node_modules, dist. Код не публікувався автоматично.
