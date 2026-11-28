# Фиксация библиотеки Fate & Roll: 239 макросов

Дата: 28 ноября 2026 г. Пользователь согласовал 239 записей вместо 500.

Проверены все 239 записей: код, название, описание, категория; синтаксис JavaScript; уникальность ID, названий и тел без комментариев/форматирования; SHA256 исходников и совпадение с закреплёнными git-ревизиями; лицензии и схема пакета. Пустых записей и точных дубликатов не найдено. Удаление записей не потребовалось. Первоначальные 15 записей сохранены без изменений.

Хеш пакета: `40a5105fb3ceacbdfa2c12f1fe361908e9f597cb56bae5fb8376d4e9a5dfa4f1`. Машинный отчёт по каждой записи: LIBRARY_239_AUDIT.json. Полный список/статистика: LIBRARY_239.md.

## Пары, отмеченные эвристикой сходства

Алгоритм дополнительно скрывает строки и числа; поэтому одинаковые формы диалогов дают высокое сходство даже для разных операций. Ниже сверены фактические поля и вызовы. Все 13 пар имеют разное назначение и сохранены.

| Первая запись | Вторая запись | Причина сохранения |
|---|---|---|
| roll-advantage | roll-disadvantage | Преимущество: 2d20kh; помеха: 2d20kl. Разные правила выбора результата. |
| token-name-policy | token-bar-policy | displayName и displayBars — разные поля токена. |
| scene-darkness | scene-grid-visibility | environment.darknessLevel и grid.alpha — разные настройки сцены. |
| scene-global-light | scene-token-vision | Глобальный свет и tokenVision — разные настройки. |
| scene-global-light | scene-open-navigation | Глобальный свет и navigation — разные настройки. |
| scene-token-vision | scene-open-navigation | tokenVision и navigation — разные настройки. |
| tile-alpha | scene-sound-volume | Tile.alpha и AmbientSound.volume — разные документы и свойства. |
| tile-scene-lock | scene-light-visibility | Блокировка Tile и скрытие AmbientLight — разные действия. |
| actor-owned-short-rest | actor-owned-long-rest | actor.shortRest() и actor.longRest() — разные системные процедуры. |
| token-visibility | token-motion-lock | Token.hidden и Token.locked — разные флаги. |
| token-name-policy | token-motion-lock | Token.displayName и Token.locked — разные флаги. |
| token-bar-policy | token-motion-lock | Token.displayBars и Token.locked — разные флаги. |
| token-elevation | token-opacity | Token.elevation и Token.alpha — разные свойства. |

## Границы проверки

Это полный статический аудит состава, а не утверждение о живом выполнении всех 239 макросов в Foundry. Ранее проверены представители 11 категорий; сведения находятся в WORKSHOP_EXPANSION_ACCEPTANCE.md. Установленные дополнительные модули требуются только тем макросам, у которых они указаны в карточке. Совместимость не повышается автоматически.

В финальную сборку входит стабильная версия2.0.1 с библиотекой239 и Bridge 0.2.4. Незавершённый Internet Scripts остаётся в отдельной рабочей копии, не включён в этот релиз. Публикация не выполняется без отдельного запроса. Ссылки на новые локальные git-ревизии будут доступны онлайн после публикации; полные исходники поставляются в архиве.
