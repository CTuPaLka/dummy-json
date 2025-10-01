export default {
  extends: ["@commitlint/config-conventional"],
  rules: {
    "type-enum": [
      2,
      "always",
      [
        "feat", // Новая функция
        "fix", // Исправление бага
        "refactor", // Рефакторинг
        "docs", // Документация
        "style", // Форматирование
        "test", // Тесты
        "chore", // Обновления зависимостей, конфигурации
        "perf", // Улучшения производительности
        "ci", // CI/CD изменения
        "build", // Сборка
        "revert", // Откат изменений
      ],
    ],
    "header-max-length": [2, "always", 120],
    "body-max-line-length": [2, "always", 500],
  },
};
