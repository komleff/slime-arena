# Architecture Review: PR #134 (sprint-mon/frontend)

**Ревьюер:** Architecture Agent (Claude Opus 4.5)
**Дата:** 2026-02-04
**Ветка:** `sprint-mon/frontend`
**ТЗ:** `docs/monitor/TZ-MON-v1_6-Frontend.md`

---

## Чеклист архитектуры

### 1. Соответствие утверждённому стеку

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Preact 10.x (не React) | [x] | `preact: ^10.28.1` в package.json |
| @preact/signals (не Redux/MobX) | [x] | `@preact/signals: ^2.5.1` |
| Vite 5.x (не Webpack) | [x] | `vite: ^5.0.0` |
| TypeScript | [x] | `typescript: ^5.0.0` |
| CSS Modules | [ ] | Используется plain CSS (index.css), не CSS Modules |

### 2. Структура проекта

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Логичная организация папок | [x] | api/, auth/, pages/, components/, styles/ |
| Разделение concerns | [x] | API-клиент, auth signals, страницы разделены |
| Соответствие структуре из ТЗ (раздел 6) | [~] | Частичное — см. замечания |

### 3. State Management

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Signals для глобального состояния | [x] | `accessToken`, `currentTab`, `isAuthenticated` |
| Локальное состояние в компонентах | [x] | Формы используют локальные signals |
| Computed для производных значений | [x] | `isAuthenticated = computed(() => ...)` |

### 4. API Integration

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Централизованный API клиент | [x] | `api/client.ts` |
| Обработка 401/refresh tokens | [x] | Реализовано с очередью запросов |
| Защита от параллельных refresh | [x] | `isRefreshing` flag + `refreshQueue` |
| credentials: 'include' | [x] | Для отправки HttpOnly cookie |

### 5. Соответствие ТЗ

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Mobile-first (min 320px) | [x] | `min-width: 320px` в CSS |
| Touch-friendly (44px) | [x] | `--min-touch-size: 44px` |
| Экраны: Login | [x] | Полная реализация |
| Экраны: Dashboard | [ ] | Placeholder (TODO) |
| Экраны: Rooms | [ ] | Placeholder (TODO) |
| Экраны: Audit | [ ] | Placeholder (TODO) |
| Экраны: Settings/2FA | [x] | Полная реализация |
| Цвета статусов из Core | [x] | CSS variables соответствуют ТЗ |
| Нижний tab bar | [x] | 4 вкладки как в ТЗ |
| Responsive breakpoints | [x] | 480px, 768px |

### 6. Безопасность

| Требование | Статус | Комментарий |
|------------|--------|-------------|
| Access token в памяти (не localStorage) | [x] | Signal, теряется при закрытии |
| Refresh через HttpOnly cookie | [x] | Серверная настройка |
| Очистка токена при logout | [x] | `clearAuth()` |
| QR-код как data URL | [x] | Комментарий P1 в коде |

---

## Замечания

### [P1] CSS Modules не используются

**Файл:** `admin-dashboard/src/styles/index.css`

**Проблема:** ТЗ указывает CSS Modules как паттерн стилизации:
> | Styling | CSS Modules | Существующий паттерн |

Однако в PR используется один глобальный CSS-файл.

**Влияние:**
- Потенциальные конфликты имён при масштабировании
- Отсутствие автоматической области видимости стилей
- Несоответствие существующему паттерну основного клиента

**Рекомендация:**
1. Переименовать файлы стилей в `*.module.css`
2. Импортировать как `import styles from './Page.module.css'`
3. Использовать `class={styles.className}` в компонентах

**Альтернатива (допустимо для Phase 1):** Задокументировать отклонение от ТЗ с обоснованием (простота MVP, отсутствие конфликтов в изолированном приложении).

---

### [P2] Отсутствуют компоненты из ТЗ

**Файл:** `admin-dashboard/src/components/`

**Проблема:** По ТЗ (раздел 6) должны быть:
- `StatusCard.tsx`
- `MetricCard.tsx`
- `RestartDialog.tsx`
- `RoomCard.tsx`
- `AuditEntry.tsx`
- `TotpSetup.tsx` (реализован inline в SettingsPage)

Создан только `TabBar.tsx`.

**Влияние:** Нарушение принципа разделения ответственности. Компонент TotpSetup встроен в SettingsPage (~150 строк).

**Рекомендация:**
- Вынести TotpSetup в отдельный файл `components/TotpSetup.tsx`
- Остальные компоненты добавить при реализации Dashboard/Rooms/Audit

**Приоритет:** P2 — можно адресовать в следующем спринте.

---

### [P2] Глобальные signals в LoginPage

**Файл:** `admin-dashboard/src/pages/LoginPage.tsx`, строки 10-14

```typescript
const username = signal('');
const password = signal('');
const error = signal<string | null>(null);
const isSubmitting = signal(false);
```

**Проблема:** Состояние формы определено вне компонента (на уровне модуля). Это работает для single-page app, но:
- Состояние не сбрасывается при размонтировании
- При отладке может вызывать путаницу

**Рекомендация:** Использовать `useSignal()` hook внутри компонента:
```typescript
export function LoginPage() {
  const username = useSignal('');
  // ...
}
```

**Примечание:** Текущая реализация корректно сбрасывает форму после успешного логина (строки 32-33).

---

### [P3] Emoji в TabBar

**Файл:** `admin-dashboard/src/components/TabBar.tsx`, строки 13-18

```typescript
const tabs: TabItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: '📊' },
  { id: 'rooms', label: 'Rooms', icon: '👥' },
  // ...
];
```

**Проблема:** Emoji могут отображаться по-разному на разных платформах. Комментарий в коде отмечает это как временное решение.

**Рекомендация:** Заменить на SVG-иконки или использовать простой icon font. Можно оставить как tech debt для Phase 2.

---

### [P3] Отсутствует vite-env.d.ts

**Проблема:** Нет файла `src/vite-env.d.ts` для типов Vite.

**Рекомендация:** Добавить файл:
```typescript
/// <reference types="vite/client" />
```

---

### [INFO] Плейсхолдеры страниц

**Файлы:** DashboardPage, RoomsPage, AuditPage

Страницы содержат плейсхолдеры с пометкой "TODO: Реализация в следующем спринте". Это **допустимо** для Phase 1, где фокус на:
- Аутентификация (Login)
- 2FA Setup (Settings)
- Базовая навигация

---

## Положительные моменты

1. **Отличная обработка 401/refresh** — реализована очередь запросов для предотвращения race conditions
2. **Соответствие спецификации токенов** — access в памяти, refresh в HttpOnly cookie
3. **Mobile-first CSS** — переменные, touch-friendly размеры, breakpoints
4. **TypeScript strict mode** — `noUnusedLocals`, `noUnusedParameters`
5. **Правильная конфигурация Vite** — `base: '/admin/'`, proxy для dev
6. **Доступность** — `role="alert"` для ошибок, `aria-current` для навигации
7. **Русская локализация** — UI на русском языке как требуется
8. **Цвета статусов** — соответствуют Core ТЗ (online: #22C55E, degraded: #F59E0B, etc.)

---

## Вердикт

### APPROVED с замечаниями

**Обоснование:**
- Критические требования выполнены: Preact + Signals + Vite + TypeScript
- Аутентификация реализована полностью и безопасно
- Структура соответствует утверждённой архитектуре
- Mobile-first подход соблюдён

**Условия для merge:**
1. **[P1]** Принять решение по CSS Modules — либо внедрить, либо задокументировать отклонение
2. **[P2]** Создать issue для выноса TotpSetup в отдельный компонент

**Tech debt для Phase 2:**
- Заменить emoji на SVG-иконки
- Добавить vite-env.d.ts
- Реализовать оставшиеся экраны (Dashboard, Rooms, Audit)

---

**Architecture Agent**
2026-02-04
