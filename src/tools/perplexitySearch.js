/**
 * Tool: Поиск информации через Perplexity API
 * Используется для получения актуальной информации из интернета
 */

/**
 * tool - функция из @langchain/core/tools для создания инструментов (tools)
 * 
 * Что делает:
 * - Создает инструмент, который может быть вызван LLM агентом
 * - Описывает инструмент для LLM (имя, описание, параметры)
 * - Валидирует входные параметры через Zod схему
 * - Интегрируется с LangChain агентами для автоматического вызова
 * 
 * Параметры tool():
 * - func: async (input) => string - асинхронная функция, которая выполняет действие
 * - config: объект с метаданными:
 *   - name: string - имя инструмента (должно быть уникальным)
 *   - description: string - описание для LLM (важно для правильного выбора инструмента)
 *   - schema: z.ZodObject - схема валидации входных параметров
 * 
 * Что облегчает:
 * - Стандартизированный способ создания инструментов для LLM
 * - Автоматическая валидация параметров
 * - Интеграция с агентами LangChain
 * - LLM автоматически понимает, когда и как использовать инструмент
 */
import { tool } from "@langchain/core/tools";

/**
 * z (zod) - библиотека для валидации и типизации данных
 * 
 * Что делает:
 * - Создает схемы для валидации данных
 * - Проверяет типы и форматы входных параметров
 * - Выбрасывает понятные ошибки при невалидных данных
 * 
 * Основные типы:
 * - z.string() - строка
 * - z.number() - число
 * - z.boolean() - булево значение
 * - z.object({ ... }) - объект с полями
 * - z.array(z.string()) - массив строк
 * 
 * Методы:
 * - .describe("описание") - добавляет описание поля для LLM
 * - .optional() - делает поле опциональным
 * - .default(value) - устанавливает значение по умолчанию
 * 
 * Что облегчает:
 * - Типобезопасность на уровне рантайма
 * - Валидация данных от LLM перед выполнением
 * - Понятные ошибки при неправильных параметрах
 * - Автоматическая генерация описаний для LLM
 */
import { z } from "zod";

export const perplexitySearch = tool(
  async ({ query }) => {
    const toolId = `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`;
    console.log(`\n🔧 [TOOL CALL START]`);
    console.log(`   Tool ID: ${toolId}`);
    console.log(`   Tool Name: perplexitySearch`);
    console.log(`   Input: ${JSON.stringify({ query }, null, 2)}`);
    
    try {
      const response = await fetch('https://api.perplexity.ai/chat/completions', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${process.env.PERPLEXITY_API_KEY}`
        },
        body: JSON.stringify({
          model: 'sonar-pro',
          messages: [
            {
              role: 'user',
              content: query
            }
          ]
        })
      });

      if (!response.ok) {
        throw new Error(`Perplexity API error: ${response.status} ${response.statusText}`);
      }

      const data = await response.json();
      const result = data.choices[0].message.content;
      const formattedResult = `Результат поиска: ${result}`;
      
      console.log(`\n✅ [TOOL CALL END]`);
      console.log(`   Tool ID: ${toolId}`);
      console.log(`   Output: ${formattedResult.substring(0, 200)}${formattedResult.length > 200 ? '...' : ''}`);
      
      return formattedResult;
    } catch (error) {
      const errorResult = `Ошибка поиска: ${error.message}`;
      console.log(`\n❌ [TOOL CALL ERROR]`);
      console.log(`   Tool ID: ${toolId}`);
      console.log(`   Error: ${error.message}`);
      return errorResult;
    }
  },
  {
    name: "perplexitySearch",
    description: "Выполняет поиск актуальной информации в интернете через Perplexity. Используй для вопросов о текущих событиях, фактах, новостях.",
    schema: z.object({
      // z.string() - валидация строкового типа
      // .describe() - описание параметра для LLM (помогает агенту понять, что передавать)
      query: z.string().describe("Поисковый запрос для получения информации"),
    }),
  }
);

