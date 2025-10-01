# 🛠️ ESLint Tools

Набор инструментов для анализа и визуализации ESLint отчетов. Предоставляет генерацию отчетов, интерактивные дашборды и анализ трендов.

## 🚀 Быстрый старт

### Установка
```bash
# Клонируйте или скопируйте папку lint-tools в ваш проект
cp -r lint-tools /path/to/your/project/

# Перейдите в папку lint-tools
cd lint-tools

# Установите зависимости
npm install
```

### Использование
```bash
# Генерация отчета
npm run report

# Запуск интерактивного дашборда
npm run dashboard

# Полный анализ (отчет + дашборд + тренды)
npm run full
```

## 📦 Что включено

### 🔧 Скрипты
- **`lint-report.js`** - Генератор отчетов ESLint
- **`lint-dashboard.js`** - Универсальный дашборд с сервером
- **`lint-trend.js`** - Анализатор трендов

### 📊 Функциональность
- 📈 Генерация детальных отчетов
- 🌐 Интерактивные дашборды с графиками
- 📊 Анализ трендов во времени
- 🔄 Автоматическое обновление
- 📥 Экспорт в HTML

## 🎯 Команды

### Основные команды
```bash
npm run report          # Генерация отчета ESLint
npm run dashboard       # Запуск дашборда с сервером
npm run dashboard:no-server  # Создание HTML без сервера
npm run trends          # Анализ трендов
npm run full            # Полный анализ
npm run help            # Справка по командам
```

### Прямой запуск скриптов
```bash
node scripts/lint-report.js
node scripts/lint-dashboard.js
node scripts/lint-dashboard.js --no-server
node scripts/lint-trend.js
```

## 📁 Структура файлов

```
lint-tools/
├── package.json           # Конфигурация пакета
├── README.md             # Эта документация
├── scripts/
│   ├── lint-report.js    # Генератор отчетов
│   ├── lint-dashboard.js # Универсальный дашборд
│   ├── lint-trend.js     # Анализатор трендов
│   └── help.js           # Скрипт помощи
├── artefacts/            # Генерируемые файлы
│   ├── lint-report.json
│   ├── lint-dashboard.html
│   ├── lint-trends.json
│   └── lint-trend-report.json
└── docs/
    ├── README-lint-tools.md
    └── README-universal-dashboard.md
```

## 🔧 Интеграция с проектом

### 1. Добавление в существующий проект
```bash
# Скопируйте папку lint-tools в корень проекта
cp -r lint-tools ./your-project/

# Добавьте скрипты в основной package.json
```

### 2. Настройка в основном package.json
```json
{
  "scripts": {
    "lint:tools:report": "cd lint-tools && npm run report",
    "lint:tools:dashboard": "cd lint-tools && npm run dashboard",
    "lint:tools:full": "cd lint-tools && npm run full"
  }
}
```

### 3. Использование в CI/CD
```yaml
# .github/workflows/lint-analysis.yml
- name: Run ESLint Analysis
  run: |
    cd lint-tools
    npm install
    npm run full
```

## 📊 Генерируемые файлы

### Отчеты
- `lint-report.json` - Детальный отчет в JSON
- `lint-dashboard.html` - Интерактивный дашборд
- `lint-trends.json` - История трендов
- `lint-trend-report.json` - Анализ трендов

### Расположение
Все файлы создаются в папке `lint-tools/artefacts/`.

## 🌐 Дашборд

### Серверный режим
```bash
npm run dashboard
```
- Запускает сервер на http://localhost:8080
- Автообновление каждые 30 секунд
- Интерактивные кнопки действий

### Статический режим
```bash
npm run dashboard:no-server
```
- Создает только HTML файл
- Откройте в браузере вручную

## 📈 Тренды

### Анализ трендов
```bash
npm run trends
```
- Сохраняет историю отчетов
- Анализирует изменения
- Определяет направление тренда

### Файлы трендов
- `lint-trends.json` - История всех отчетов
- `lint-trend-report.json` - Анализ изменений

## 🔧 Конфигурация

### Настройка ESLint
Убедитесь, что в проекте настроен ESLint:
```json
// .eslintrc.json
{
  "extends": ["next/core-web-vitals"],
  "rules": {
    // ваши правила
  }
}
```

### Настройка порта дашборда
В `scripts/lint-dashboard.js`:
```javascript
const PORT = 8080; // Измените на нужный порт
```

## 🚨 Требования

- Node.js >= 14.0.0
- ESLint настроен в проекте
- npm или yarn

## 📝 Лицензия

MIT License - свободное использование и модификация.

## 🤝 Вклад в проект

1. Форкните репозиторий
2. Создайте ветку для новой функции
3. Внесите изменения
4. Создайте Pull Request

## 📞 Поддержка

- Создайте Issue в репозитории
- Опишите проблему или предложение
- Приложите логи и конфигурацию

## 🔄 Обновления

### Версия 1.0.0
- ✅ Генератор отчетов ESLint
- ✅ Универсальный дашборд
- ✅ Анализатор трендов
- ✅ Интерактивные функции
- ✅ Автономная работа

---

**ESLint Tools** - мощные инструменты для анализа качества кода! 🚀 