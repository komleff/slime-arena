# Code Quality Review by Opus 4.5

**PR:** #134 (sprint-mon/frontend)
**Область:** Frontend для Server Monitoring Dashboard — Preact app с auth и 2FA
**Дата:** 2026-02-04

---

## Чеклист

### 1. Dead code
- [x] Неиспользуемые импорты — **НАЙДЕНО 1**
- [x] Неиспользуемые переменные/функции — **ОК**

### 2. Reactivity (Preact Signals)
- [x] Signals используются корректно — **НАЙДЕНО 2 замечания**
- [x] Нет лишних re-renders — **ОК**
- [x] Computed signals где нужно — **ОК**

### 3. Error handling
- [x] Все ошибки обрабатываются — **ОК**
- [x] Async/await try-catch — **ОК**
- [x] User-friendly error messages — **ОК**

### 4. TypeScript
- [x] Строгие типы (no any) — **ОК**
- [x] Интерфейсы для props/state — **НАЙДЕНО 1 замечание**

### 5. CSS
- [x] Нет неиспользуемых стилей — **ОК**
- [x] BEM или другая методология — **Частично BEM**
- [x] Mobile-first (320px) — **ОК**

---

## Замечания

### Dead Code

1. **[P3]** `src/App.tsx:4` — Неиспользуемый импорт `computed`
   ```ts
   import { signal, computed } from '@preact/signals';
   ```
   **Рекомендация:** Удалить `computed` из импорта, он не используется в этом файле.

### Reactivity

2. **[P2]** `src/pages/LoginPage.tsx:10-14` — Signals определены вне компонента (module-level)
   ```ts
   const username = signal('');
   const password = signal('');
   const error = signal<string | null>(null);
   const isSubmitting = signal(false);
   ```
   **Проблема:** При навигации назад на LoginPage после logout форма сохранит предыдущие значения. В данном случае `username`/`password` сбрасываются после успешного логина (строки 31-32), но `error` не сбрасывается при новом открытии страницы.

   **Рекомендация:** Добавить сброс `error.value = null` при монтировании компонента через `useEffect`, либо сбрасывать при `clearAuth()`.

3. **[P3]** `src/pages/SettingsPage.tsx:10-15` — Module-level signals для TOTP
   ```ts
   const totpSetupData = signal<{ secret: string; qrCodeUrl: string } | null>(null);
   const totpCode = signal('');
   const totpError = signal<string | null>(null);
   const totpSuccess = signal(false);
   ```
   **Проблема:** После logout и повторного логина состояние 2FA настройки сохранится от предыдущей сессии.

   **Рекомендация:** Сбрасывать эти сигналы в `clearAuth()` или создать отдельную функцию `resetTotpState()` и вызывать её при логауте.

### TypeScript

4. **[P3]** `src/pages/SettingsPage.tsx` — Отсутствует интерфейс для TOTP setup data
   ```ts
   const totpSetupData = signal<{ secret: string; qrCodeUrl: string } | null>(null);
   ```
   **Рекомендация:** Использовать импортированный `TotpSetupResponse` из `api/client.ts`:
   ```ts
   import { TotpSetupResponse } from '../api/client';
   const totpSetupData = signal<TotpSetupResponse | null>(null);
   ```

### Архитектурные замечания

5. **[P2]** `src/pages/SettingsPage.tsx:145` — Прямое изменение сигнала из другого модуля
   ```ts
   totpRequired.value = false;
   ```
   **Проблема:** Нарушение инкапсуляции — компонент напрямую мутирует signal из `auth/signals.ts`.

   **Рекомендация:** Использовать существующую функцию `setTotpRequired(false)` вместо прямого изменения.

6. **[P3]** `src/components/TabBar.tsx:14` — Emoji в коде
   ```ts
   { id: 'dashboard', label: 'Dashboard', icon: '📊' },
   ```
   **Замечание:** Согласно комментарию "Временно emoji, позже можно заменить на SVG" — это технический долг. Emoji могут отображаться по-разному на разных устройствах/ОС.

   **Рекомендация:** Запланировать замену на SVG иконки в ближайшем спринте.

### Позитивные моменты

- **Отличная обработка ошибок:** `ApiError` класс, user-friendly сообщения, обработка 401/429
- **Безопасность:** Access token в памяти (не localStorage), refresh token в httpOnly cookie
- **Token refresh queue:** Корректная реализация очереди для предотвращения параллельных refresh-запросов
- **Mobile-first CSS:** min-width 320px, touch-friendly размеры (44px), правильные media queries
- **Accessibility:** `role="alert"`, `aria-label`, `aria-current`
- **CSS Variables:** Хорошая организация с переменными для цветов и размеров
- **TypeScript:** Строгая типизация, нет `any`, интерфейсы для API responses

---

## Вердикт

**APPROVED с замечаниями**

Код качественный, архитектура продуманная, безопасность на высоком уровне. Найденные замечания не критичны и могут быть исправлены в рамках данного PR или в следующем спринте:

- **P2 (рекомендуется исправить в этом PR):**
  - Сброс состояния форм при logout (#2)
  - Использовать `setTotpRequired()` вместо прямого изменения (#5)

- **P3 (можно отложить):**
  - Удалить неиспользуемый импорт `computed` (#1)
  - Сброс TOTP-состояния при logout (#3)
  - Использовать существующий тип `TotpSetupResponse` (#4)
  - Заменить emoji на SVG (#6)
