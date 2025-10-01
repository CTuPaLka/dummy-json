#!/usr/bin/env node

const { spawn } = require("child_process");
const fs = require("fs");
const path = require("path");

// Цвета для консоли
const colors = {
  reset: "\x1b[0m",
  red: "\x1b[31m",
  green: "\x1b[32m",
  yellow: "\x1b[33m",
  blue: "\x1b[34m",
  magenta: "\x1b[35m",
  cyan: "\x1b[36m",
  white: "\x1b[37m",
  bold: "\x1b[1m",
};

function colorize(text, color) {
  return `${colors[color]}${text}${colors.reset}`;
}

function generateLintReport() {
  console.log(colorize("🔍 Генерация отчета по ошибкам ESLint...", "cyan"));

  return new Promise((resolve, reject) => {
    let output = "";
    let errorOutput = "";

    // Определяем корень проекта (на один уровень выше от lint-tools)
    const projectRoot = path.resolve(process.cwd(), "..");

    // Используем spawn вместо execSync для лучшего контроля памяти
    const eslintProcess = spawn(
      "npx",
      ["eslint", ".", "--format", "json", "--ext", ".js,.jsx,.ts,.tsx"],
      {
        stdio: ["ignore", "pipe", "pipe"],
        maxBuffer: 50 * 1024 * 1024, // 50MB буфер
        cwd: projectRoot, // Запускаем из корня проекта
      }
    );

    // Собираем stdout
    eslintProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    // Собираем stderr
    eslintProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    // Обрабатываем завершение процесса
    eslintProcess.on("close", (code) => {
      try {
        let results = [];

        if (output.trim()) {
          results = JSON.parse(output);
        }

        // Если ESLint вернул код 1, это означает, что найдены ошибки
        // Это нормально для генерации отчета
        if (code === 1 && results.length > 0) {
          console.log(
            colorize("⚠️  ESLint нашел проблемы, но это нормально для отчета", "yellow")
          );
        }

        // Генерируем отчет
        const report = processResults(results);

        // Сохраняем отчет в папке artefacts
        const artefactsDir = path.join(process.cwd(), "artefacts");
        if (!fs.existsSync(artefactsDir)) {
          fs.mkdirSync(artefactsDir, { recursive: true });
        }
        const reportPath = path.join(artefactsDir, "lint-report.json");
        fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));

        // Выводим краткий отчет
        displayReport(report, reportPath);

        resolve(report);
      } catch (parseError) {
        console.error(
          colorize("❌ Ошибка парсинга результата ESLint:", "red"),
          parseError.message
        );
        if (errorOutput) {
          console.error(colorize("Детали ошибки:", "red"), errorOutput);
        }
        reject(parseError);
      }
    });

    // Обрабатываем ошибки процесса
    eslintProcess.on("error", (error) => {
      console.error(colorize("❌ Ошибка запуска ESLint:", "red"), error.message);
      reject(error);
    });
  });
}

function processResults(results) {
  let totalErrors = 0;
  let totalWarnings = 0;
  let filesWithIssues = 0;
  const errorTypes = {};
  const fileStats = {};

  // Определяем корень проекта для корректного отображения путей
  const projectRoot = path.resolve(process.cwd(), "..");

  results.forEach((fileResult) => {
    if (fileResult.errorCount > 0 || fileResult.warningCount > 0) {
      filesWithIssues++;
      const fileName = fileResult.filePath.replace(projectRoot, "");

      fileStats[fileName] = {
        errors: fileResult.errorCount,
        warnings: fileResult.warningCount,
        total: fileResult.errorCount + fileResult.warningCount,
      };

      totalErrors += fileResult.errorCount;
      totalWarnings += fileResult.warningCount;

      // Подсчет типов ошибок
      fileResult.messages.forEach((message) => {
        const ruleId = message.ruleId || "unknown";
        if (!errorTypes[ruleId]) {
          errorTypes[ruleId] = { errors: 0, warnings: 0 };
        }

        if (message.severity === 2) {
          errorTypes[ruleId].errors++;
        } else {
          errorTypes[ruleId].warnings++;
        }
      });
    }
  });

  return {
    timestamp: new Date().toISOString(),
    summary: {
      totalFiles: results.length,
      filesWithIssues,
      totalErrors,
      totalWarnings,
      totalIssues: totalErrors + totalWarnings,
    },
    errorTypes: Object.entries(errorTypes)
      .map(([rule, stats]) => ({
        rule,
        errors: stats.errors,
        warnings: stats.warnings,
        total: stats.errors + stats.warnings,
      }))
      .sort((a, b) => b.total - a.total),
    fileStats: Object.entries(fileStats)
      .map(([file, stats]) => ({
        file,
        ...stats,
      }))
      .sort((a, b) => b.total - a.total),
  };
}

function displayReport(report, reportPath) {
  console.log("\n" + colorize("📊 ОТЧЕТ ПО ОШИБКАМ ESLINT", "bold"));
  console.log("=".repeat(50));
  console.log(`📁 Всего файлов: ${colorize(report.summary.totalFiles, "blue")}`);
  console.log(
    `⚠️  Файлов с проблемами: ${colorize(report.summary.filesWithIssues, "yellow")}`
  );
  console.log(`❌ Ошибок: ${colorize(report.summary.totalErrors, "red")}`);
  console.log(`⚠️  Предупреждений: ${colorize(report.summary.totalWarnings, "yellow")}`);
  console.log(`📈 Всего проблем: ${colorize(report.summary.totalIssues, "magenta")}`);

  if (report.errorTypes.length > 0) {
    console.log("\n" + colorize("🔝 ТОП-10 ПРАВИЛ С ОШИБКАМИ:", "bold"));
    report.errorTypes.slice(0, 10).forEach((rule, index) => {
      const icon = index < 3 ? "🥇" : "📋";
      console.log(
        `${icon} ${rule.rule}: ${colorize(rule.total, "red")} (${rule.errors} ошибок, ${rule.warnings} предупреждений)`
      );
    });
  }

  if (report.fileStats.length > 0) {
    console.log("\n" + colorize("📁 ТОП-10 ФАЙЛОВ С ПРОБЛЕМАМИ:", "bold"));
    report.fileStats.slice(0, 10).forEach((file, index) => {
      const icon = index < 3 ? "🔥" : "📄";
      console.log(
        `${icon} ${file.file}: ${colorize(file.total, "red")} (${file.errors} ошибок, ${file.warnings} предупреждений)`
      );
    });
  }

  console.log(`\n📄 Полный отчет сохранен в: ${colorize(reportPath, "green")}`);
}

// Запускаем генерацию отчета
if (require.main === module) {
  generateLintReport()
    .then(() => {
      console.log(colorize("\n✅ Отчет успешно сгенерирован!", "green"));
    })
    .catch((error) => {
      console.error(colorize("\n❌ Ошибка генерации отчета:", "red"), error.message);
      process.exit(1);
    });
}

module.exports = { generateLintReport };
