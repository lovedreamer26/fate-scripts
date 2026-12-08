# История изменений

## 2.1.0 · Fate Context Lite

- Общие и индивидуальные UUID сцены, персонажа и токена в настройках подключения и макроса.
- Объявленные текстовые, числовые, UUID, логические параметры и выбор из списка; сохранённые значения запускаются без лишней формы.
- Параметры передаются отдельно через существующий Macro.execute(scope), без подмены глобальных объектов и выделения Foundry.
- Проверка UUID, типа, прав GM, идентичности сервера и мира. Bridge 0.3.0 сообщает поддержку контекста, старый Bridge не запускает контекстные задания.
- SQLite v10: изоляция привязок по миру/серверу/макросу, защита от устаревших сохранений между окнами; перед миграцией сохраняется копия базы.
- Адаптированы пять существующих макросов; библиотека по-прежнему содержит239 записей. Обычный запуск из Foundry сохранён.
- Основная и отдельная панели используют общий механизм форм и сохранённых параметров. Авторизация и подтверждение записи макросов сохранены.


## 2.0.1 · финальная библиотека 239

- Библиотека Fate & Roll зафиксирована:239 макросов; исходные 15 сохранены.
- Все записи прошли аудит обязательных полей, исходников, лицензий и дубликатов.
- Исправлена вёрстка настроек; временный токен доступен в настройках подключения.
- Bridge 0.2.4 объединяет действия GM в меню Fate Scripts каталога макросов.
- Internet Scripts в эту сборку не входит.


## 2.0.0 · Arcane Workshop

- Главная, коллекция, готовые макросы, мастерская, панель запуска и настройки вынесены в отдельные разделы.
- Встроенная библиотека Fate & Roll включает 15 макросов и принимает проверяемые обновления пакета.
- В выдачу GitHub попадают только проверенные анализатором самостоятельные макросы. Добавлен пакетный обмен переводами.
- Готовые макросы можно сохранить в коллекцию, а сохранённые записи добавить на панель запуска.

## Контрольный цикл приёмки

- Добавлено сопряжение GM с одним подтверждением для серии запусков. Отзыв блокирует выдачу работ. Операции, выданные до обрыва, не повторяются.
- Настольная панель запускает сохранённый скрипт одним нажатием и показывает исход. Исправлено создание отдельного окна WebView2.
- Добавлены поиск, фильтрация и копирование отчётов. Можно явно передать лог через scope.fateScriptsConsole.
- Каталог GitHub хранится в SQLite, включая источники без подходящих файлов. Добавлены ручной снимок библиотеки и отложенное восстановление с копией текущей базы.

## Контрольная сборка Increment O для Windows

- Восстановлена сборка по lock-файлам и выпущен проверочный x64 установщик.
- Добавлены резервные копии SQLite перед миграцией и устойчивое сохранение отчётов Bridge.
- У импорта появился ID операции. Отмена проверяет ID и окно-владельца.
- Добавлены явные команды Bridge в настройках Foundry. Инвентаризация, запись, запуск и передача ошибки проверены в отдельном мире Test.

## В разработке

- Добавлены текстовый формат обмена и тесты точности.
- Добавлены исходники Tauri, локальная библиотека, миграция SQLite, Monaco и история кода.
- Добавлена отдельная диагностическая сборка Bridge с одноразовым локальным обменом.
- Реальный диагностический обмен проверен в клиенте Foundry VTT 14.361.
- Добавлены просмотр публичного GitHub-репозитория по закреплённой ревизии, офлайн-запись каталога с лицензией и статический анализ зависимостей.

## 0.1.0 — development increment A (not accepted)
- Folder navigation derived from existing paths, category filter, creation in selected world/folder.
- Known credential patterns redacted on clipboard export; not a comprehensive secret scanner.
- Monaco change handler preserves BOM; mixed line endings after edits remain an open issue.
- Added two regression tests; SQLite test uses explicit close for Node 22 compatibility.

## Increment B (unaccepted)
- Add SQLite migration v2 with persistent world-scoped folders and ancestor backfill.
- Add explicit folder creation and preserve selected world/folder on JS import.
- Add migration regression test. No Bridge changes.

## Increment C
- Transactional folder tree move/rename and empty-tree deletion, with world isolation and destination collision checks.
- SQL regression test for exact code/history preservation and sibling prefixes.

## Increment D
- Добавлен отдельный экспериментальный канал read-only инвентаризации макросов, папок и модулей Foundry с одноразовым ключом и проверкой Origin/ID мира.
- Диагностический протокол v1 сохранён. Новый канал пока работает через Node CLI, не через Tauri.

## Increment E
- Импорт снимка Foundry через JSON, миграция v3, уникальные связи и первая версия. 19 локальных тестов; приёмка не выполнена.

## Increment F
- Native Tauri loopback inventory receiver, one-shot pairing, status/cancel and explicit import UI. JSON import retained as fallback.
- No Foundry write or execution functionality added. Native compilation and integration pending.

## Increment G
Ручной пакет записи, GM-подтверждение, проверка конфликта, 3 новых mock-теста. Прямой обратный канал ещё не реализован. См. CODEX_CHECK_INCREMENT_G.md.

## Increment H
- Ручной пакет запуска protocol 4, GM-подтверждение, проверка мира и версии, защита от повторов в сессии, ручной отчёт.

## Increment I
- Одноразовый прямой запуск и возврат отчёта; требуется приёмка Rust и Foundry.

## Increment J
Прямой экспорт F7, сохранение связи, миграция 4 и история отчётов, блокировка конкурирующих операций. См. CODEX_CHECK_INCREMENT_J.md.

## Increment K
- Фильтры каталога, накопление результатов нескольких репозиториев в сессии, предупреждение о лицензиях, сопоставление предполагаемых зависимостей со снимком мира перед запуском.
- 3 новых теста прошли; сборка и Foundry не проверены.

## Increment L
- Local WebView cache for GitHub listings and previewed code, keyed by commit; manual module IDs persisted in script payload.

## Increment M
Встроенная панель: вкладки, кнопки по UUID скриптов, изображения, размер, drag-and-drop, localStorage, выбор сохранённого скрипта для FoundryRunner и проверка мира. 3 теста deck-tools пройдены. Отдельное окно и интеграционная приёмка ожидают.

## Increment N
- Separate Tauri deck window, always-on-top toggle, geometry restored on reopen, storage-event synchronization and persistent mounted embedded runner.
- Deck unit tests 3/3; native compilation and real Foundry pending.

## Increment O
- Проверка принадлежности отчёта и отмены run/write по ID запроса.
- Проверка мира при экспорте; регрессия миграции SQLite v4.
- Запуск TS-тестов с флагом Node 22; передача Codex с исходным ТЗ и списком блокеров.
