# Active Context

Текущее состояние проекта и фокус работы.

## Текущее состояние
**База:** main (12 января 2026)
**Релиз:** v0.4.0
**GDD версия:** 3.3.2
**Текущая ветка:** sprint-12/metaserver-graceful-degradation
**Soft Launch Status:** ✅ READY (6/6 критериев выполнено)

### Локальная сеть (dev)
- Vite HMR теперь настраивается через переменные окружения `VITE_HMR_HOST`/`VITE_HMR_PROTOCOL` для работы с мобильными клиентами по LAN.
- Переменные читаются из `.env.local` через `loadEnv()`.
- Документация добавлена в README.md (раздел "Доступ с мобильных устройств").

### Фокус сессии

- **[В РАБОТЕ] Sprint 12: MetaServer Graceful Degradation (slime-arena-92g):**
  - ✅ Убрано автоопределение URL через window.location.hostname
  - ✅ Добавлен DEFAULT_RUNTIME_CONFIG как fallback для offline режима
  - ✅ runtimeConfig signal всегда валиден (не null)
  - ✅ VITE_META_SERVER_URL сделан опциональным
  - ✅ Создан .env.local с примером конфигурации
  - ✅ Обновлена документация в README.md
  - ✅ Все тесты проходят (determinism, orb-bite, arena-generation)
  - ⏳ PR создан: branch `sprint-12/metaserver-graceful-degradation` → `main`
  - **Файлы:**
    - `client/src/services/defaultRuntimeConfig.ts` (новый)
    - `client/src/api/metaServerClient.ts`
    - `client/src/services/configService.ts`
    - `client/src/vite-env.d.ts`
    - `.env.local`
    - `README.md`

- **[ЗАВЕРШЕНО] Стабилизация dev/CI и monolith-full:**
  - ✅ server/tests/*: тесты используют актуальную сборку из `server/dist/server/src/*` (исправлены пути импорта)
  - ✅ server/src/config/loadBalanceConfig.ts: поиск `config/balance.json` устойчив к запуску из разных `cwd`/папок сборки
  - ✅ server/package.json: `db:migrate` выполняется через `node dist/...` (без `ts-node` в рантайм-образе)
  - ✅ docker/supervisord.conf: дефолтный `JOIN_TOKEN_SECRET` для старта monolith-full без ручной настройки

- **[ЗАВЕРШЕНО] PR #74: Env-based HMR config:**
  - ✅ vite.config.ts: функциональный конфиг с loadEnv()
  - ✅ README.md: обновлён порт 5174 + документация HMR env vars
  - ✅ loadEnv вместо process.env для поддержки `.env.local`
  - ✅ порт 5173 → 5174 в документации

- **[ЗАВЕРШЕНО] Графические ассеты UI — Golden Master (11 января 2026):**
  - ✅ Главный экран (LobbyScreen) — полный макет в `assets/main.html`
  - ✅ Jelly Button — CSS-стиль кнопки с 3D-эффектом
  - ✅ HUD профиля — аватар, рамка, бейджи уровней, XP-бар
  - ✅ Валюты — монеты и гемы с hover-анимацией
  - ✅ Иконки меню — настройки, лидеры, гардероб
  - ✅ Персонаж — hero_skin_current с анимацией левитации
  - **Ассеты (26 файлов в assets/):**
    - Фоны: `bg_main_menu.png`, `bg_loading_screen.png`
    - Кнопки: `btn_jelly_*.png` (4 цвета)
    - HUD: `hud_avatar_frame_cookie.png`, `hud_profile_base_chocolate.png`, `hud_level_badge_star_*.png` (4 цвета)
    - Иконки: `icon_menu_*.png`, `icon_currency_*.png`, `icon_alert_cookie.png`, `icon_error_burnt.png`, `icon_wifi_broken.png`
    - Персонаж: `hero_skin_current.png`, `hero_skin_current_alt.png`
  - **Арт-директор (Gemini):** Паспорт проекта Cookie Crash Arena создан

- **[ЗАВЕРШЕНО] PR #61-66: Ads Documentation Improvements (MERGED):**
  - ✅ PR #61: Устранить англицизм "dev-платформы" → "платформы разработки"
  - ✅ PR #62: Добавить русский перевод для parameter placement в JSDoc
  - ✅ PR #63: Добавить русский перевод для "rewarded video" → "(рекламы с вознаграждением)"
  - ✅ PR #64: Добавить русский перевод для "preload API" → "(API предварительной загрузки)"
  - ✅ PR #65: Добавить русский перевод для placement в adsService.ts
  - ✅ PR #66: Добавить русский перевод для placement в IAdsProvider/adsService

- **[ЗАВЕРШЕНО] Sprint 11.2: TalentSystem Integration (PR #57 MERGED):**
  - ✅ slime-arena-eg7 — ArenaRoom refactoring (−418 строк)
  - ✅ recalculateTalentModifiers → делегация в модуль
  - ✅ generateTalentCard → делегация в модуль
  - ✅ Удалены дубли: getTalentConfig, buildAbilityUpgradeId, parseAbilityUpgradeId

- **[ЗАВЕРШЕНО] Sprint 11: Tech Debt Refactoring (PR #56 MERGED):**
  - ✅ 11.1: slime-arena-dm5 — Daemon hooks (auto-commit, auto-push)
  - ✅ 11.2: slime-arena-foh — HUD frequency sync (убран forceUpdate)
  - ✅ 11.3: InputManager module created (558 строк)
  - ✅ 11.4: TalentSystem module created

---

*Полная история изменений доступна в progress.md*
