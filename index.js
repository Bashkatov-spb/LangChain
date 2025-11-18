/**
 * Точка входа: CLI интерфейс для взаимодействия с AI агентом
 * Запуск: node index.js "ваш вопрос"
 */

/**
 * dotenv - библиотека для загрузки переменных окружения из .env файла
 * 
 * Что делает:
 * - Читает файл .env из корня проекта
 * - Загружает переменные в process.env
 * - Позволяет хранить секретные данные (API ключи) отдельно от кода
 * 
 * Основные методы:
 * - dotenv.config({ path: string }) - загружает .env из указанного пути
 * - dotenv.config() - загружает .env из текущей директории
 * 
 * Что облегчает:
 * - Безопасное хранение API ключей
 * - Разные настройки для dev/prod окружений
 * - Не нужно хардкодить секреты в коде
 */
import dotenv from "dotenv";

/**
 * fileURLToPath, dirname, resolve - встроенные модули Node.js для работы с путями
 * 
 * fileURLToPath (из модуля "url"):
 * - Конвертирует file:// URL в обычный путь к файлу
 * - Нужен для ES modules, где __filename недоступен напрямую
 * - Используется: fileURLToPath(import.meta.url) -> "/path/to/file.js"
 * 
 * dirname (из модуля "path"):
 * - Возвращает директорию файла
 * - dirname("/path/to/file.js") -> "/path/to"
 * - Аналог __dirname в CommonJS
 * 
 * resolve (из модуля "path"):
 * - Собирает абсолютный путь из частей
 * - resolve("/path", "to", "file") -> "/path/to/file"
 * - Автоматически обрабатывает ".." и "."
 * 
 * Что облегчает:
 * - Работа с путями в ES modules
 * - Кросс-платформенная совместимость (Windows/Unix)
 * - Правильное определение путей относительно текущего файла
 */
import { fileURLToPath } from "url";
import { dirname, resolve } from "path";
import { createAgent } from "./src/agent.js";

// Получаем путь к текущему файлу и корню проекта
const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);
const rootDir = __dirname; // Теперь index.js в корне, так что корень = текущая директория

// Загружаем переменные окружения из корня проекта
// dotenv.config() читает файл .env и добавляет все переменные в process.env
// После этого можно использовать process.env.OPENAI_API_KEY и т.д.
dotenv.config({ path: resolve(rootDir, ".env") });

/**
 * Главная функция приложения
 */
async function main() {
  // Получаем вопрос из аргументов командной строки
  const question = process.argv[2];

  // Проверяем, передан ли вопрос
  if (!question) {
    console.log("\n🤖 LangChain AI Agent Demo");
    console.log("=".repeat(50));
    console.log("Использование: node index.js \"ваш вопрос\"");
    console.log("\nПримеры:");
    console.log('  node index.js "Кто владелец этого компьютера?"');
    console.log('  node index.js "Какая сейчас дата и время?"');
    console.log('  node index.js "Найди последние новости о JavaScript"');
    console.log("=".repeat(50) + "\n");
    process.exit(1);
  }

  // Проверяем наличие необходимых переменных окружения
  if (!process.env.OPENAI_API_KEY) {
    console.error("❌ Ошибка: OPENAI_API_KEY не установлен в .env файле");
    console.error(`   Проверьте файл: ${resolve(rootDir, ".env")}`);
    console.error("   Убедитесь, что файл содержит строку: OPENAI_API_KEY=your_key_here");
    process.exit(1);
  }

  console.log("\n🤖 LangChain AI Agent Demo");
  console.log("=".repeat(50));
  console.log(`❓ Вопрос: ${question}`);
  console.log("=".repeat(50) + "\n");

  try {
    // Создаём агента
    const agent = await createAgent();

    console.log("🤔 Агент думает...\n");

    // Вызываем агента
    // agent.invoke() - основной метод для выполнения агента
    // Принимает объект с полем "input" - вопрос пользователя
    // Возвращает объект с полем "output" - финальный ответ агента
    // Агент автоматически выбирает нужные tools и вызывает их
    const result = await agent.invoke({
      input: question,
    });

    // Выводим ответ
    console.log(`✅ Агент: ${result.output}\n`);
    console.log("=".repeat(50) + "\n");
  } catch (error) {
    console.error(`\n❌ Ошибка: ${error.message}\n`);
    if (error.stack) {
      console.error(`Детали: ${error.stack}\n`);
    }
    process.exit(1);
  }
}

// Запуск приложения
main().catch(console.error);

