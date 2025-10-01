#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const http = require("http");
const { spawn } = require("child_process");

// Парсим аргументы командной строки
const args = process.argv.slice(2);
const noServer = args.includes("--no-server");

function loadTrendData() {
  const artefactsDir = path.join(process.cwd(), "artefacts");
  const trendsPath = path.join(artefactsDir, "lint-trends.json");
  const trendReportPath = path.join(artefactsDir, "lint-trend-report.json");

  let trends = [];
  let trendReport = null;

  if (fs.existsSync(trendsPath)) {
    try {
      trends = JSON.parse(fs.readFileSync(trendsPath, "utf8"));
    } catch (error) {
      console.warn("⚠️  Ошибка чтения файла трендов");
    }
  }

  if (fs.existsSync(trendReportPath)) {
    try {
      trendReport = JSON.parse(fs.readFileSync(trendReportPath, "utf8"));
    } catch (error) {
      console.warn("⚠️  Ошибка чтения отчета трендов");
    }
  }

  return { trends, trendReport };
}

function generateTrendChartData(trends) {
  if (trends.length < 2) return null;

  const labels = trends.map((t) => t.date);
  const totalIssues = trends.map((t) => t.summary.totalIssues);
  const errors = trends.map((t) => t.summary.totalErrors);
  const warnings = trends.map((t) => t.summary.totalWarnings);

  return { labels, totalIssues, errors, warnings };
}

function getTrendClass(trendDirection) {
  if (trendDirection.includes("Улучшение")) return "trend-improving";
  if (trendDirection.includes("Ухудшение")) return "trend-worsening";
  return "trend-stable";
}

function getChangeIndicator(trendReport, field) {
  if (!trendReport || !trendReport.changes[field]) return "";

  const change = trendReport.changes[field];
  const changeClass =
    change > 0 ? "change-positive" : change < 0 ? "change-negative" : "change-neutral";
  const changeText = change > 0 ? `+${change}` : change.toString();

  return `<div class="stat-change ${changeClass}">${changeText}</div>`;
}

function generateHTMLDashboard(reportData) {
  const { summary, errorTypes, fileStats } = reportData;
  const { trends, trendReport } = loadTrendData();
  const trendChartData = generateTrendChartData(trends);

  const html = `
<!DOCTYPE html>
<html lang="ru">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>ESLint Dashboard - Отчет по ошибкам</title>
    <script src="https://cdn.jsdelivr.net/npm/chart.js"></script>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1400px;
            margin: 0 auto;
            background: white;
            border-radius: 15px;
            box-shadow: 0 20px 40px rgba(0,0,0,0.1);
            overflow: hidden;
        }
        
        .header {
            background: linear-gradient(135deg, #2c3e50 0%, #34495e 100%);
            color: white;
            padding: 30px;
            text-align: center;
        }
        
        .header h1 {
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .header .timestamp {
            opacity: 0.8;
            font-size: 0.9em;
        }
        
        .trend-indicator {
            display: inline-block;
            margin-left: 15px;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 0.9em;
            font-weight: bold;
        }
        
        .trend-improving {
            background: rgba(46, 204, 113, 0.2);
            color: #27ae60;
        }
        
        .trend-worsening {
            background: rgba(231, 76, 60, 0.2);
            color: #c0392b;
        }
        
        .trend-stable {
            background: rgba(52, 152, 219, 0.2);
            color: #2980b9;
        }
        
        .stats-grid {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
            gap: 20px;
            padding: 30px;
            background: #f8f9fa;
        }
        
        .stat-card {
            background: white;
            padding: 25px;
            border-radius: 10px;
            text-align: center;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
            transition: transform 0.3s ease;
            position: relative;
        }
        
        .stat-card:hover {
            transform: translateY(-5px);
        }
        
        .stat-number {
            font-size: 2.5em;
            font-weight: bold;
            margin-bottom: 10px;
        }
        
        .stat-label {
            color: #666;
            font-size: 0.9em;
            text-transform: uppercase;
            letter-spacing: 1px;
        }
        
        .stat-change {
            position: absolute;
            top: 10px;
            right: 10px;
            font-size: 0.8em;
            padding: 2px 6px;
            border-radius: 10px;
            font-weight: bold;
        }
        
        .change-positive {
            background: rgba(231, 76, 60, 0.1);
            color: #e74c3c;
        }
        
        .change-negative {
            background: rgba(46, 204, 113, 0.1);
            color: #27ae60;
        }
        
        .change-neutral {
            background: rgba(149, 165, 166, 0.1);
            color: #7f8c8d;
        }
        
        .errors { color: #e74c3c; }
        .warnings { color: #f39c12; }
        .files { color: #3498db; }
        .total { color: #9b59b6; }
        
        .charts-section {
            padding: 30px;
        }
        
        .chart-container {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 30px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }
        
        .chart-title {
            font-size: 1.5em;
            margin-bottom: 20px;
            color: #2c3e50;
            text-align: center;
        }
        
        .trends-section {
            padding: 30px;
            background: #f1f3f4;
        }
        
        .trend-summary {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 20px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }
        
        .trend-summary h3 {
            color: #2c3e50;
            margin-bottom: 15px;
        }
        
        .trend-metrics {
            display: grid;
            grid-template-columns: repeat(auto-fit, minmax(150px, 1fr));
            gap: 15px;
            margin-bottom: 15px;
        }
        
        .trend-metric {
            text-align: center;
            padding: 10px;
            background: #f8f9fa;
            border-radius: 8px;
        }
        
        .trend-metric-value {
            font-size: 1.2em;
            font-weight: bold;
            margin-bottom: 5px;
        }
        
        .trend-metric-label {
            font-size: 0.8em;
            color: #666;
        }
        
        .tables-section {
            padding: 30px;
            background: #f8f9fa;
        }
        
        .table-container {
            background: white;
            border-radius: 10px;
            padding: 20px;
            margin-bottom: 30px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.08);
        }
        
        .table-title {
            font-size: 1.5em;
            margin-bottom: 20px;
            color: #2c3e50;
        }
        
        table {
            width: 100%;
            border-collapse: collapse;
            margin-top: 15px;
        }
        
        th, td {
            padding: 12px;
            text-align: left;
            border-bottom: 1px solid #eee;
        }
        
        th {
            background: #f8f9fa;
            font-weight: 600;
            color: #2c3e50;
        }
        
        tr:hover {
            background: #f8f9fa;
        }
        
        .badge {
            padding: 4px 8px;
            border-radius: 12px;
            font-size: 0.8em;
            font-weight: bold;
        }
        
        .badge-error {
            background: #ffebee;
            color: #c62828;
        }
        
        .badge-warning {
            background: #fff3e0;
            color: #ef6c00;
        }
        
        .file-path {
            font-family: 'Monaco', 'Menlo', monospace;
            font-size: 0.9em;
            color: #666;
        }
        
        .action-buttons {
            position: fixed;
            bottom: 20px;
            right: 20px;
            display: flex;
            gap: 10px;
            flex-direction: column;
        }
        
        .action-button {
            background: #3498db;
            color: white;
            border: none;
            padding: 15px 20px;
            border-radius: 50px;
            cursor: pointer;
            box-shadow: 0 5px 15px rgba(0,0,0,0.2);
            transition: all 0.3s ease;
            font-size: 0.9em;
            white-space: nowrap;
        }
        
        .action-button:hover {
            background: #2980b9;
            transform: translateY(-2px);
        }
        
        .action-button.download {
            background: #27ae60;
        }
        
        .action-button.download:hover {
            background: #229954;
        }
        
        .action-button.regenerate {
            background: #e67e22;
        }
        
        .action-button.regenerate:hover {
            background: #d35400;
        }
        
        .status-message {
            position: fixed;
            top: 20px;
            right: 20px;
            padding: 15px 20px;
            border-radius: 10px;
            color: white;
            font-weight: bold;
            opacity: 0;
            transition: opacity 0.3s ease;
            z-index: 1000;
        }
        
        .status-success {
            background: #27ae60;
        }
        
        .status-error {
            background: #e74c3c;
        }
        
        @media (max-width: 768px) {
            .stats-grid {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .header h1 {
                font-size: 2em;
            }
            
            .trend-metrics {
                grid-template-columns: repeat(2, 1fr);
            }
            
            .action-buttons {
                bottom: 10px;
                right: 10px;
            }
            
            .action-button {
                padding: 12px 16px;
                font-size: 0.8em;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <div class="header">
            <h1>📊 ESLint Dashboard
                ${trendReport ? `<span class="trend-indicator ${getTrendClass(trendReport.changes.trendDirection)}">${trendReport.changes.trendDirection}</span>` : ""}
            </h1>
            <div class="timestamp">Отчет сгенерирован: ${new Date(reportData.timestamp).toLocaleString("ru-RU")}</div>
        </div>
        
        <div class="stats-grid">
            <div class="stat-card">
                <div class="stat-number errors">${summary.totalErrors}</div>
                <div class="stat-label">Ошибок</div>
                ${getChangeIndicator(trendReport, "errors")}
            </div>
            <div class="stat-card">
                <div class="stat-number warnings">${summary.totalWarnings}</div>
                <div class="stat-label">Предупреждений</div>
                ${getChangeIndicator(trendReport, "warnings")}
            </div>
            <div class="stat-card">
                <div class="stat-number files">${summary.filesWithIssues}</div>
                <div class="stat-label">Файлов с проблемами</div>
            </div>
            <div class="stat-card">
                <div class="stat-number total">${summary.totalIssues}</div>
                <div class="stat-label">Всего проблем</div>
                ${getChangeIndicator(trendReport, "totalIssues")}
            </div>
        </div>
        
        ${
          trendReport
            ? `
        <div class="trends-section">
            <div class="trend-summary">
                <h3>📈 Анализ трендов</h3>
                <div class="trend-metrics">
                    <div class="trend-metric">
                        <div class="trend-metric-value">${trendReport.period.days}</div>
                        <div class="trend-metric-label">Дней анализа</div>
                    </div>
                    <div class="trend-metric">
                        <div class="trend-metric-value">${trendReport.period.start}</div>
                        <div class="trend-metric-label">Начало</div>
                    </div>
                    <div class="trend-metric">
                        <div class="trend-metric-value">${trendReport.period.end}</div>
                        <div class="trend-metric-label">Конец</div>
                    </div>
                    <div class="trend-metric">
                        <div class="trend-metric-value">${trendReport.changes.totalIssues > 0 ? "+" : ""}${trendReport.changes.totalIssues}</div>
                        <div class="trend-metric-label">Изменение</div>
                    </div>
                </div>
            </div>
        </div>
        `
            : ""
        }
        
        <div class="charts-section">
            <div class="chart-container">
                <div class="chart-title">Распределение проблем по типам</div>
                <canvas id="errorTypesChart" width="400" height="200"></canvas>
            </div>
            
            <div class="chart-container">
                <div class="chart-title">Соотношение ошибок и предупреждений</div>
                <canvas id="severityChart" width="400" height="200"></canvas>
            </div>
            
            ${
              trendChartData
                ? `
            <div class="chart-container">
                <div class="chart-title">Динамика проблем во времени</div>
                <canvas id="trendChart" width="400" height="200"></canvas>
            </div>
            `
                : ""
            }
        </div>
        
        <div class="tables-section">
            <div class="table-container">
                <div class="table-title">Топ-15 правил с ошибками</div>
                <table>
                    <thead>
                        <tr>
                            <th>Правило</th>
                            <th>Ошибки</th>
                            <th>Предупреждения</th>
                            <th>Всего</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${errorTypes
                          .slice(0, 15)
                          .map(
                            (rule) => `
                            <tr>
                                <td><code>${rule.rule}</code></td>
                                <td><span class="badge badge-error">${rule.errors}</span></td>
                                <td><span class="badge badge-warning">${rule.warnings}</span></td>
                                <td><strong>${rule.total}</strong></td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>
            
            <div class="table-container">
                <div class="table-title">Топ-15 файлов с проблемами</div>
                <table>
                    <thead>
                        <tr>
                            <th>Файл</th>
                            <th>Ошибки</th>
                            <th>Предупреждения</th>
                            <th>Всего</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${fileStats
                          .slice(0, 15)
                          .map(
                            (file) => `
                            <tr>
                                <td class="file-path">${file.file}</td>
                                <td><span class="badge badge-error">${file.errors}</span></td>
                                <td><span class="badge badge-warning">${file.warnings}</span></td>
                                <td><strong>${file.total}</strong></td>
                            </tr>
                        `
                          )
                          .join("")}
                    </tbody>
                </table>
            </div>
        </div>
    </div>
    
    <div class="action-buttons">
        <button class="action-button regenerate" onclick="regenerateReport()">🔄 Перегенерировать</button>
        <button class="action-button download" onclick="downloadHTML()">📥 Скачать HTML</button>
        <button class="action-button" onclick="location.reload()">🔄 Обновить</button>
    </div>
    
    <div id="statusMessage" class="status-message"></div>
    
    <script>
        // График типов ошибок
        const errorTypesCtx = document.getElementById('errorTypesChart').getContext('2d');
        new Chart(errorTypesCtx, {
            type: 'bar',
            data: {
                labels: ${JSON.stringify(errorTypes.slice(0, 10).map((rule) => rule.rule))},
                datasets: [{
                    label: 'Всего проблем',
                    data: ${JSON.stringify(errorTypes.slice(0, 10).map((rule) => rule.total))},
                    backgroundColor: 'rgba(155, 89, 182, 0.8)',
                    borderColor: 'rgba(155, 89, 182, 1)',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                }
            }
        });
        
        // График соотношения ошибок и предупреждений
        const severityCtx = document.getElementById('severityChart').getContext('2d');
        new Chart(severityCtx, {
            type: 'doughnut',
            data: {
                labels: ['Ошибки', 'Предупреждения'],
                datasets: [{
                    data: [${summary.totalErrors}, ${summary.totalWarnings}],
                    backgroundColor: [
                        'rgba(231, 76, 60, 0.8)',
                        'rgba(243, 156, 18, 0.8)'
                    ],
                    borderColor: [
                        'rgba(231, 76, 60, 1)',
                        'rgba(243, 156, 18, 1)'
                    ],
                    borderWidth: 2
                }]
            },
            options: {
                responsive: true,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
        
        ${
          trendChartData
            ? `
        // График трендов
        const trendCtx = document.getElementById('trendChart').getContext('2d');
        new Chart(trendCtx, {
            type: 'line',
            data: {
                labels: ${JSON.stringify(trendChartData.labels)},
                datasets: [
                    {
                        label: 'Всего проблем',
                        data: ${JSON.stringify(trendChartData.totalIssues)},
                        borderColor: 'rgba(155, 89, 182, 1)',
                        backgroundColor: 'rgba(155, 89, 182, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'Ошибки',
                        data: ${JSON.stringify(trendChartData.errors)},
                        borderColor: 'rgba(231, 76, 60, 1)',
                        backgroundColor: 'rgba(231, 76, 60, 0.1)',
                        tension: 0.4
                    },
                    {
                        label: 'Предупреждения',
                        data: ${JSON.stringify(trendChartData.warnings)},
                        borderColor: 'rgba(243, 156, 18, 1)',
                        backgroundColor: 'rgba(243, 156, 18, 0.1)',
                        tension: 0.4
                    }
                ]
            },
            options: {
                responsive: true,
                scales: {
                    y: {
                        beginAtZero: true
                    }
                },
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
        `
            : ""
        }
        
        // Функция перегенерации отчета
        async function regenerateReport() {
            showStatus('🔄 Перегенерация отчета...', 'status-success');
            
            try {
                const response = await fetch('/regenerate', { method: 'POST' });
                if (response.ok) {
                    showStatus('✅ Отчет перегенерирован!', 'status-success');
                    setTimeout(() => location.reload(), 2000);
                } else {
                    showStatus('❌ Ошибка перегенерации', 'status-error');
                }
            } catch (error) {
                showStatus('❌ Ошибка сети', 'status-error');
            }
        }
        
        // Функция скачивания HTML
        function downloadHTML() {
            const link = document.createElement('a');
            link.href = '/download';
            link.download = 'lint-dashboard.html';
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
            showStatus('📥 HTML скачивается...', 'status-success');
        }
        
        // Функция показа статуса
        function showStatus(message, className) {
            const statusEl = document.getElementById('statusMessage');
            statusEl.textContent = message;
            statusEl.className = 'status-message ' + className;
            statusEl.style.opacity = '1';
            
            setTimeout(() => {
                statusEl.style.opacity = '0';
            }, 3000);
        }
        
        // Автообновление каждые 30 секунд
        setInterval(() => {
            location.reload();
        }, 30000);
    </script>
</body>
</html>`;

  return html;
}

function createServer(html) {
  const server = http.createServer((req, res) => {
    if (req.method === "POST" && req.url === "/regenerate") {
      // Перегенерация отчета
      console.log("🔄 Запрос на перегенерацию отчета...");
      regenerateReportFromServer()
        .then(() => {
          console.log("✅ Отчет успешно перегенерирован");
          res.writeHead(200, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ success: true }));
        })
        .catch((error) => {
          console.error("❌ Ошибка перегенерации отчета:", error.message);
          res.writeHead(500, { "Content-Type": "application/json" });
          res.end(JSON.stringify({ error: error.message }));
        });
      return;
    }

    if (req.url === "/download") {
      // Скачивание HTML
      res.writeHead(200, {
        "Content-Type": "text/html; charset=utf-8",
        "Content-Disposition": 'attachment; filename="lint-dashboard.html"',
      });
      res.end(html);
      return;
    }

    // Обычный запрос страницы
    res.writeHead(200, { "Content-Type": "text/html; charset=utf-8" });
    res.end(html);
  });

  const PORT = 8080;

  server.listen(PORT, () => {
    console.log(`🌐 Дашборд запущен на http://localhost:${PORT}`);
    console.log("📊 Откройте браузер для просмотра отчета");
    console.log("🔄 Автообновление каждые 30 секунд");
    console.log("📥 Доступно скачивание HTML");
    console.log("⏹️  Нажмите Ctrl+C для остановки сервера");
  });

  return server;
}

async function regenerateReportFromServer() {
  return new Promise((resolve, reject) => {
    // Запускаем из папки lint-tools
    const childProcess = spawn("npm", ["run", "report"], {
      stdio: "pipe",
      cwd: process.cwd(), // Запускаем в текущей папке lint-tools
    });

    let output = "";
    let errorOutput = "";

    childProcess.stdout.on("data", (data) => {
      output += data.toString();
    });

    childProcess.stderr.on("data", (data) => {
      errorOutput += data.toString();
    });

    childProcess.on("close", (code) => {
      if (code === 0) {
        resolve();
      } else {
        reject(new Error(`Процесс завершился с кодом ${code}: ${errorOutput}`));
      }
    });

    childProcess.on("error", (error) => {
      reject(error);
    });
  });
}

function generateDashboard() {
  try {
    // Читаем отчет из папки artefacts
    const artefactsDir = path.join(process.cwd(), "artefacts");
    const reportPath = path.join(artefactsDir, "lint-report.json");

    if (!fs.existsSync(reportPath)) {
      console.log(
        "❌ Файл lint-report.json не найден в папке artefacts. Сначала запустите скрипт генерации отчета."
      );
      return;
    }

    const reportData = JSON.parse(fs.readFileSync(reportPath, "utf8"));

    // Генерируем HTML
    const html = generateHTMLDashboard(reportData);

    // Сохраняем дашборд в папке artefacts
    if (!fs.existsSync(artefactsDir)) {
      fs.mkdirSync(artefactsDir, { recursive: true });
    }
    const dashboardPath = path.join(artefactsDir, "lint-dashboard.html");
    fs.writeFileSync(dashboardPath, html);

    console.log("✅ HTML дашборд создан:", dashboardPath);

    if (!noServer) {
      // Запускаем сервер
      const server = createServer(html);

      // Обработка завершения
      process.on("SIGINT", () => {
        console.log("\n🛑 Сервер остановлен");
        server.close();
        process.exit(0);
      });
    } else {
      console.log("🌐 Откройте файл в браузере для просмотра");
    }
  } catch (error) {
    console.error("❌ Ошибка создания дашборда:", error.message);
  }
}

// Запускаем генерацию дашборда
if (require.main === module) {
  generateDashboard();
}

module.exports = { generateDashboard, generateHTMLDashboard };
