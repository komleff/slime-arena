# План: Ревью и исправление PR #133 и #134

**Дата:** 2026-02-04
**PM:** Claude Opus 4.5
**Статус:** Готов к выполнению
**GitHub:** Авторизован (komleff)

---

## Сводка ревью

### PR #133 (sprint-mon/backend-ops) — Backend + Ops

| Агент | Вердикт |
|-------|---------|
| Security | CHANGES_REQUESTED |
| Code Quality | APPROVED |
| Architecture | APPROVED с замечаниями |

**Итог:** 2 P1 блокера, 6 P2, 4 P3

### PR #134 (sprint-mon/frontend) — Frontend

| Агент | Вердикт |
|-------|---------|
| Security | APPROVED |
| Code Quality | APPROVED с замечаниями |
| Architecture | APPROVED с замечаниями |

**Итог:** 1 P1 (решение), 5 P2, 5 P3

---

## Блокирующие замечания (P1)

### PR #133 Backend

1. **[P1-SEC-1]** `admin.ts:266` — Недостаточная защита TOTP verify от брутфорса
   - **Проблема:** Общий rate limiter 10 req/min позволяет брутфорс
   - **Решение:** Создать отдельный `totpRateLimiter` (3 req/min) + трекинг failed attempts per user_id

2. **[P1-SEC-2]** `adminAuth.ts:281` — Отсутствует rate limiting для require2FA middleware
   - **Проблема:** Middleware проверяет TOTP из header без ограничений
   - **Решение:** Добавить rate limiting на уровне user_id для неудачных попыток

3. **[P1-ARCH-1]** `009_admin_tables.sql` — Отсутствует индекс на refresh_token_hash
   - **Проблема:** Поиск сессии при каждом refresh без индекса
   - **Решение:** Добавить индекс `idx_admin_sessions_refresh_token_hash`

### PR #134 Frontend

4. **[P1-ARCH-2]** CSS Modules не используются
   - **Проблема:** ТЗ указывает CSS Modules, используется глобальный CSS
   - **Решение:** Задокументировать отклонение (обоснование: изолированное приложение, простота MVP)

---

## Рекомендуемые замечания (P2)

### PR #133 Backend

| ID | Файл | Проблема | Решение |
|----|------|----------|---------|
| P2-1 | `admin.ts:67-81` | Дублирование cookie options | Вынести в константу `COOKIE_OPTIONS` |
| P2-2 | `admin.ts:74-85` | Timing attack при проверке | Объединить ветки `if (!user \|\| !passwordValid)` |
| P2-3 | `adminAuth.ts:66` | Dev JWT secret предсказуем | Генерировать случайный в dev |
| P2-4 | `adminAuth.ts:81` | Dev encryption key фиксирован | Генерировать случайный в dev |
| P2-5 | `auditService.ts` | Naming convention | Переименовать в `AuditService.ts` |

### PR #134 Frontend

| ID | Файл | Проблема | Решение |
|----|------|----------|---------|
| P2-6 | `SettingsPage.tsx:69` | QR URL без валидации | Добавить проверку `data:image/` |
| P2-7 | `LoginPage.tsx:10` | error signal не сбрасывается | Сбросить при монтировании |
| P2-8 | `SettingsPage.tsx:145` | Прямое изменение totpRequired | Использовать `setTotpRequired(false)` |
| P2-9 | `client.ts:73` | Network error = logout | Различать network vs auth ошибки |
| P2-10 | `SettingsPage.tsx` | TotpSetup не вынесен | Создать issue для рефакторинга |

---

## План исправлений

### Этап 1: Исправление P1 блокеров (Backend)

**Исполнитель:** Coder A (Backend)
**Ветка:** `sprint-mon/backend-ops`

```
Задачи:
1. Создать totpRateLimiter в rateLimiter.ts (3 req/min)
2. Применить к POST /totp/verify и POST /totp/setup
3. Добавить индекс в миграцию 009_admin_tables.sql
4. Опционально: трекинг failed attempts per user_id
```

**Файлы:**
- [server/src/meta/middleware/rateLimiter.ts](../../server/src/meta/middleware/rateLimiter.ts)
- [server/src/meta/routes/admin.ts](../../server/src/meta/routes/admin.ts)
- [server/src/db/migrations/009_admin_tables.sql](../../server/src/db/migrations/009_admin_tables.sql)

### Этап 2: Исправление P2 (Backend)

**Исполнитель:** Coder A (Backend)
**Ветка:** `sprint-mon/backend-ops`

```
Задачи:
1. Вынести COOKIE_OPTIONS в константу
2. Объединить ветки проверки login
3. Улучшить dev secrets (случайная генерация)
4. Переименовать auditService.ts → AuditService.ts
```

### Этап 3: Исправление P1/P2 (Frontend)

**Исполнитель:** Coder B (Frontend)
**Ветка:** `sprint-mon/frontend`

```
Задачи:
1. Добавить комментарий в CSS об отклонении от CSS Modules
2. Добавить валидацию QR URL (data:image/)
3. Сбросить error.value при монтировании LoginPage
4. Использовать setTotpRequired() вместо прямого изменения
5. Улучшить обработку network errors в client.ts
```

**Файлы:**
- [admin-dashboard/src/styles/index.css](../../admin-dashboard/src/styles/index.css)
- [admin-dashboard/src/pages/SettingsPage.tsx](../../admin-dashboard/src/pages/SettingsPage.tsx)
- [admin-dashboard/src/pages/LoginPage.tsx](../../admin-dashboard/src/pages/LoginPage.tsx)
- [admin-dashboard/src/api/client.ts](../../admin-dashboard/src/api/client.ts)

### Этап 4: Верификация

```bash
# Backend
cd server
npm run build
npm run test

# Frontend
cd admin-dashboard
npm run build
npm run type-check
```

---

## Распределение по субагентам

| Субагент | Роль | PR | Задачи |
|----------|------|-----|--------|
| **Coder A** | Backend Developer | #133 | P1-1, P1-2, P1-3, P2-1..P2-5 |
| **Coder B** | Frontend Developer | #134 | P1-4, P2-6..P2-10 |

---

## Tech Debt (отложить на Phase 2)

- [ ] P3: Emoji → SVG иконки в TabBar
- [ ] P3: Вынести TotpSetup в отдельный компонент
- [ ] P3: Добавить role-based access для /audit
- [ ] P3: Рассмотреть SHA256 для TOTP (вместо SHA1)

---

## Критерии готовности к merge

### PR #133
- [ ] Индекс на refresh_token_hash добавлен
- [ ] totpRateLimiter создан и применён
- [ ] `npm run build` проходит
- [ ] `npm run test` проходит

### PR #134
- [ ] CSS Modules отклонение задокументировано
- [ ] QR URL валидация добавлена
- [ ] error сбрасывается при монтировании LoginPage
- [ ] `npm run build` проходит

---

## Следующие шаги

1. **PM:** Утвердить план
2. **PM:** Запустить Coder A и Coder B параллельно
3. **Coder A:** Исправить P1 + P2 в PR #133
4. **Coder B:** Исправить P1 + P2 в PR #134
5. **PM:** Повторное ревью после исправлений
6. **Оператор:** Merge в main после консенсуса
