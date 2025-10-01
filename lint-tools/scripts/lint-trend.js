#!/usr/bin/env node

const fs = require("fs");
const path = require("path");

function saveTrendData(reportData) {
  const artefactsDir = path.join(process.cwd(), "artefacts");
  if (!fs.existsSync(artefactsDir)) {
    fs.mkdirSync(artefactsDir, { recursive: true });
  }
  const trendsPath = path.join(artefactsDir, "lint-trends.json");
  let trends = [];

  // Загружаем существующие тренды
  if (fs.existsSync(trendsPath)) {
    try {
      trends = JSON.parse(fs.readFileSync(trendsPath, "utf8"));
    } catch (error) {
      console.warn("⚠️  Ошибка чтения файла трендов, создаем новый");
      trends = [];
    }
  }

  // Добавляем новые данные
  const trendEntry = {
    timestamp: reportData.timestamp,
    date: new Date(reportData.timestamp).toISOString().split("T")[0],
    summary: reportData.summary,
    topRules: reportData.errorTypes.slice(0, 10).map((rule) => ({
      rule: rule.rule,
      total: rule.total,
    })),
    topFiles: reportData.fileStats.slice(0, 10).map((file) => ({
      file: file.file,
      total: file.total,
    })),
  };

  trends.push(trendEntry);

  // Ограничиваем количество записей (последние 30 дней)
  if (trends.length > 30) {
    trends = trends.slice(-30);
  }

  // Сохраняем обновленные тренды
  fs.writeFileSync(trendsPath, JSON.stringify(trends, null, 2));

  return trends;
}

function generateTrendReport() {
  const artefactsDir = path.join(process.cwd(), "artefacts");
  const trendsPath = path.join(artefactsDir, "lint-trends.json");

  if (!fs.existsSync(trendsPath)) {
    console.log("❌ Файл трендов не найден. Сначала запустите анализ несколько раз.");
    return;
  }

  try {
    const trends = JSON.parse(fs.readFileSync(trendsPath, "utf8"));

    if (trends.length < 2) {
      console.log("⚠️  Недостаточно данных для анализа трендов. Нужно минимум 2 записи.");
      return;
    }

    console.log("\n📈 АНАЛИЗ ТРЕНДОВ ESLINT");
    console.log("=".repeat(50));

    // Анализ общего тренда
    const firstEntry = trends[0];
    const lastEntry = trends[trends.length - 1];
    const totalChange = lastEntry.summary.totalIssues - firstEntry.summary.totalIssues;
    const errorChange = lastEntry.summary.totalErrors - firstEntry.summary.totalErrors;
    const warningChange =
      lastEntry.summary.totalWarnings - firstEntry.summary.totalWarnings;

    console.log(`📅 Период: ${firstEntry.date} → ${lastEntry.date}`);
    console.log(
      `📊 Всего проблем: ${firstEntry.summary.totalIssues} → ${lastEntry.summary.totalIssues} (${totalChange > 0 ? "+" : ""}${totalChange})`
    );
    console.log(
      `❌ Ошибок: ${firstEntry.summary.totalErrors} → ${lastEntry.summary.totalErrors} (${errorChange > 0 ? "+" : ""}${errorChange})`
    );
    console.log(
      `⚠️  Предупреждений: ${firstEntry.summary.totalWarnings} → ${lastEntry.summary.totalWarnings} (${warningChange > 0 ? "+" : ""}${warningChange})`
    );

    // Определяем тренд
    let trendDirection = "➡️  Стабильно";
    if (totalChange > 0) {
      trendDirection = "📈 Ухудшение";
    } else if (totalChange < 0) {
      trendDirection = "📉 Улучшение";
    }

    console.log(`\n🎯 Общий тренд: ${trendDirection}`);

    // Анализ топ правил
    console.log("\n🔝 ИЗМЕНЕНИЯ В ТОП ПРАВИЛАХ:");
    const firstRules = new Map(firstEntry.topRules.map((r) => [r.rule, r.total]));
    const lastRules = new Map(lastEntry.topRules.map((r) => [r.rule, r.total]));

    const allRules = new Set([...firstRules.keys(), ...lastRules.keys()]);

    allRules.forEach((rule) => {
      const firstCount = firstRules.get(rule) || 0;
      const lastCount = lastRules.get(rule) || 0;
      const change = lastCount - firstCount;

      if (change !== 0) {
        const icon = change > 0 ? "📈" : "📉";
        console.log(
          `${icon} ${rule}: ${firstCount} → ${lastCount} (${change > 0 ? "+" : ""}${change})`
        );
      }
    });

    // Сохраняем отчет трендов
    const trendReport = {
      timestamp: new Date().toISOString(),
      period: {
        start: firstEntry.date,
        end: lastEntry.date,
        days: trends.length,
      },
      changes: {
        totalIssues: totalChange,
        errors: errorChange,
        warnings: warningChange,
        trendDirection,
      },
      topRulesChanges: Array.from(allRules)
        .map((rule) => ({
          rule,
          firstCount: firstRules.get(rule) || 0,
          lastCount: lastRules.get(rule) || 0,
          change: (lastRules.get(rule) || 0) - (firstRules.get(rule) || 0),
        }))
        .filter((item) => item.change !== 0),
    };

    const trendReportPath = path.join(artefactsDir, "lint-trend-report.json");
    fs.writeFileSync(trendReportPath, JSON.stringify(trendReport, null, 2));

    console.log(`\n📄 Отчет трендов сохранен в: ${trendReportPath}`);

    return trendReport;
  } catch (error) {
    console.error("❌ Ошибка анализа трендов:", error.message);
    return null;
  }
}

function updateTrends() {
  try {
    // Читаем текущий отчет из папки artefacts
    const artefactsDir = path.join(process.cwd(), "artefacts");
    const reportPath = path.join(artefactsDir, "lint-report.json");

    if (!fs.existsSync(reportPath)) {
      console.log(
        "❌ Файл lint-report.json не найден. Сначала запустите скрипт генерации отчета."
      );
      return;
    }

    const reportData = JSON.parse(fs.readFileSync(reportPath, "utf8"));

    // Сохраняем данные трендов
    const trends = saveTrendData(reportData);

    console.log("✅ Данные трендов обновлены");
    console.log(`📊 Всего записей в трендах: ${trends.length}`);

    // Генерируем отчет трендов
    generateTrendReport();
  } catch (error) {
    console.error("❌ Ошибка обновления трендов:", error.message);
  }
}

// Запускаем обновление трендов
if (require.main === module) {
  updateTrends();
}

module.exports = { saveTrendData, generateTrendReport, updateTrends };
