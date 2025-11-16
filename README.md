# Tusur Proyektoriya

NestJS проект для совместной разработки. Этот README содержит инструкции по запуску и мини-шпаргалку по Git для команды.

---

## 🚀 Установка и запуск

1. **Клонируем репозиторий:**

```bash
git clone https://github.com/Razzzmes/tusur-proyektoriya.git
cd tusur-proyektoriya
```
Устанавливаем зависимости:

```bash
npm install
```

Запуск проекта:

```bash
npm run start
```
Создаем локальную базу данных и применяем миграции:

```
npm run migration:run
```
📝 Работа с Git (шпаргалка)
Основные ветки
  main — стабильная ветка, всегда рабочая
  feat/имя — новые фичи
  fix/имя — багфиксы

Создание новой ветки

```bash
git checkout -b feat/имя-фичи
```

Добавление изменений и коммит
```bash
git add .
git commit -m "feat(auth): add registration"
```

Советы по сообщениям к коммиту:
  feat: — новая фича
  fix: — исправление бага
  chore: — вспомогательные изменения (настройки, зависимости)

Пуш ветки на GitHub

```bash
git push -u origin feat/имя-фичи
