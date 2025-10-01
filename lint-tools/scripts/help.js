#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function showHelp() {
  const helpText = `
🛠️  ESLint Tools - Справка по командам

📦 Доступные команды:

  npm run report              # Генерация отчета ESLint
  npm run dashboard           # Запуск дашборда с сервером
  npm run dashboard:no-server # Создание HTML без сервера
  npm run trends              # Анализ трендов
  npm run full                # Полный анализ (отчет + дашборд + тренды)
  npm run help                # Эта справка

🔧 Прямой запуск скриптов:

  node scripts/lint-report.js
  node scripts/lint-dashboard.js
  node scripts/lint-dashboard.js --no-server
  node scripts/lint-trend.js

📊 Генерируемые файлы:

  lint-report.json           # Детальный отчет в JSON
  lint-dashboard.html        # Интерактивный дашборд
  lint-trends.json           # История трендов
  lint-trend-report.json     # Анализ трендов

🌐 Дашборд:

  Серверный режим: http://localhost:8080
  Автообновление: каждые 30 секунд
  Интерактивные функции: перегенерация, скачивание, обновление

📈 Тренды:

  Сохраняет историю отчетов
  Анализирует изменения между первой и последней записью
  Определяет направление тренда (улучшение/ухудшение/стабильно)

🔗 Интеграция с проектом:

  Добавьте в основной package.json:
  {
    "scripts": {
      "lint:tools:report": "cd lint-tools && npm run report",
      "lint:tools:dashboard": "cd lint-tools && npm run dashboard",
      "lint:tools:full": "cd lint-tools && npm run full"
    }
  }

📖 Документация:

  docs/README-lint-tools.md        # Подробная документация
  docs/README-universal-dashboard.md # Документация дашборда

❓ Требования:

  - Node.js >= 14.0.0
  - ESLint настроен в проекте
  - npm или yarn

🚀 Быстрый старт:

  1. npm install
  2. npm run report
  3. npm run dashboard
  4. Откройте http://localhost:8080

---
ESLint Tools v1.0.0 - мощные инструменты для анализа качества кода!
`;

  console.log(helpText);
}

function showVersion() {
  const packagePath = path.join(__dirname, "..", "package.json");

  if (fs.existsSync(packagePath)) {
    try {
      const packageJson = JSON.parse(fs.readFileSync(packagePath, "utf8"));
      console.log(`📦 ESLint Tools v${packageJson.version}`);
    } catch (error) {
      console.log("📦 ESLint Tools v1.0.0");
    }
  } else {
    console.log("📦 ESLint Tools v1.0.0");
  }
}

function showStatus() {
  const artefactsDir = path.join(process.cwd(), "artefacts");
  const files = [
    "lint-report.json",
    "lint-dashboard.html",
    "lint-trends.json",
    "lint-trend-report.json",
  ];

  console.log("\n📊 Статус файлов в папке artefacts:");

  files.forEach((file) => {
    const filePath = path.join(artefactsDir, file);
    const exists = fs.existsSync(filePath);
    const status = exists ? "✅" : "❌";
    console.log(`  ${status} ${file}`);
  });
}

// Обработка аргументов
const args = process.argv.slice(2);

if (args.includes("--version") || args.includes("-v")) {
  showVersion();
} else if (args.includes("--status") || args.includes("-s")) {
  showStatus();
} else {
  showHelp();

  if (args.length === 0) {
    console.log("\n💡 Попробуйте: npm run help -- --status");
  }
}
