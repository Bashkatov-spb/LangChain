/**
 * Конфигурация AI агента с LangChain.js
 * Создаёт агента, который автоматически выбирает нужные инструменты
 */

/**
 * ChatOpenAI - класс для работы с OpenAI GPT моделями через LangChain
 * 
 * Что делает:
 * - Обертка над OpenAI API для удобной работы с чат-моделями
 * - Поддерживает GPT-3.5, GPT-4, GPT-4o и другие модели
 * - Автоматически форматирует сообщения в нужный формат для API
 * 
 * Основные параметры конструктора:
 * - modelName: string - название модели ("gpt-4o-mini", "gpt-4", "gpt-3.5-turbo")
 * - temperature: number (0-2) - креативность ответов (0 = детерминированный, 2 = очень креативный)
 * - openAIApiKey: string - API ключ OpenAI
 * - configuration.baseURL: string - кастомный базовый URL (для прокси/альтернативных API)
 * - maxTokens: number - максимальное количество токенов в ответе
 * - streaming: boolean - включить потоковую передачу ответа
 * 
 * Что облегчает:
 * - Единый интерфейс для работы с разными моделями OpenAI
 * - Автоматическое управление токенами и лимитами
 * - Поддержка streaming для длинных ответов
 * - Интеграция с LangChain экосистемой (tools, agents, chains)
 */
import { ChatOpenAI } from "@langchain/openai";

/**
 * createOpenAIToolsAgent - функция для создания агента с поддержкой инструментов (tools)
 * AgentExecutor - класс для выполнения агента с управлением жизненным циклом
 * 
 * createOpenAIToolsAgent:
 * - Создает агента, который может автоматически вызывать инструменты (tools)
 * - Агент анализирует вопрос пользователя и решает, какие tools использовать
 * - Поддерживает OpenAI Function Calling для выбора инструментов
 * 
 * Параметры createOpenAIToolsAgent:
 * - llm: ChatOpenAI - языковая модель для принятия решений
 * - tools: Tool[] - массив доступных инструментов
 * - prompt: ChatPromptTemplate - шаблон промпта с инструкциями для агента
 * 
 * AgentExecutor:
 * - Управляет выполнением агента (запуск, остановка, обработка ошибок)
 * - Обрабатывает цепочки вызовов tools (агент может вызывать несколько tools подряд)
 * - Управляет контекстом между вызовами
 * 
 * Параметры AgentExecutor:
 * - agent: Agent - созданный агент (результат createOpenAIToolsAgent)
 * - tools: Tool[] - те же tools, что были переданы агенту
 * - verbose: boolean - включить детальное логирование (по умолчанию false)
 * - maxIterations: number - максимальное количество итераций (по умолчанию 15)
 * - maxExecutionTime: number - максимальное время выполнения в секундах
 * - returnIntermediateSteps: boolean - возвращать промежуточные шаги
 * 
 * Что облегчает:
 * - Автоматический выбор нужных инструментов агентом
 * - Управление сложными цепочками вызовов
 * - Обработка ошибок и таймаутов
 * - Возможность ограничить количество итераций для предотвращения бесконечных циклов
 */
import { createOpenAIToolsAgent, AgentExecutor } from "langchain/agents";

/**
 * ChatPromptTemplate - шаблонизатор для создания промптов для LLM
 * 
 * Что делает:
 * - Создает структурированные промпты для чат-моделей
 * - Поддерживает переменные в промптах (через {variable})
 * - Форматирует сообщения в правильный формат для API (system, human, assistant, placeholder)
 * 
 * Основные методы:
 * - ChatPromptTemplate.fromMessages([...]) - создает шаблон из массива сообщений
 * 
 * Типы сообщений:
 * - ["system", "..."] - системное сообщение (инструкции для модели)
 * - ["human", "..."] - сообщение от пользователя
 * - ["assistant", "..."] - сообщение от ассистента (для контекста)
 * - ["placeholder", "{variable}"] - плейсхолдер для динамических данных
 * 
 * Переменные в промпте:
 * - {input} - входной вопрос пользователя
 * - {agent_scratchpad} - промежуточные шаги агента (автоматически заполняется)
 * - Любые другие переменные можно передать при вызове
 * 
 * Что облегчает:
 * - Структурированное создание промптов
 * - Переиспользование шаблонов
 * - Динамическая подстановка значений
 * - Правильное форматирование для разных ролей в чате
 */
import { ChatPromptTemplate } from "@langchain/core/prompts";

// Импортируем все tools
import { getComputerOwner } from "./tools/getComputerOwner.js";
import { getCurrentDate } from "./tools/getCurrentDate.js";
import { perplexitySearch } from "./tools/perplexitySearch.js";

// Примечание: dotenv.config() уже вызван в index.js, здесь не нужен
/**
 * Создание и настройка AI агента
 * @returns {Promise<AgentExecutor>} Настроенный executor агента
 */
export async function createAgent() {
  // 1. Инициализируем LLM (GPT-4)
  // ChatOpenAI создает экземпляр языковой модели для работы с OpenAI API
  // modelName: "gpt-4o-mini" - быстрая и дешевая модель GPT-4
  // temperature: 0 - детерминированные ответы (одинаковый вопрос = одинаковый ответ)
  // configuration.baseURL - используем кастомный API endpoint (bothub.chat)
  const llm = new ChatOpenAI({
    modelName: "gpt-4o-mini",
    temperature: 0, // Детерминированные ответы для демонстрации
    openAIApiKey: process.env.OPENAI_API_KEY,
    configuration: {
      baseURL: "https://bothub.chat/api/v2/openai/v1",
    },
  });

  // 2. Определяем доступные инструменты
  const tools = [
    getComputerOwner,
    getCurrentDate,
    perplexitySearch,
  ];

  // 3. Создаём prompt для агента
  // ChatPromptTemplate создает структурированный промпт с переменными
  // ["system", "..."] - системное сообщение с инструкциями для агента
  // ["human", "{input}"] - вопрос пользователя (подставляется при вызове)
  // ["placeholder", "{agent_scratchpad}"] - автоматически заполняется промежуточными шагами агента
  // agent_scratchpad содержит историю вызовов tools и размышлений агента
  const prompt = ChatPromptTemplate.fromMessages([
    ["system", `Ты полезный AI ассистент с доступом к инструментам.`],
    ["human", "{input}"],
    ["placeholder", "{agent_scratchpad}"], // Место для промежуточных шагов агента
  ]);

  // 4. Создаём агента с инструментами
  // createOpenAIToolsAgent создает агента, который может автоматически вызывать tools
  // Агент анализирует вопрос и решает, какие инструменты использовать
  // Использует OpenAI Function Calling для выбора и вызова tools
  const agent = await createOpenAIToolsAgent({
    llm,      // Языковая модель для принятия решений
    tools,    // Массив доступных инструментов
    prompt,   // Шаблон промпта с инструкциями
  });

  // 5. Создаём executor для запуска агента
  // AgentExecutor управляет выполнением агента:
  // - Запускает агента с входными данными
  // - Обрабатывает цепочки вызовов tools (агент может вызывать несколько tools подряд)
  // - Управляет контекстом между вызовами
  // - Обрабатывает ошибки и таймауты
  // - Ограничивает количество итераций (по умолчанию maxIterations: 15)
  const agentExecutor = new AgentExecutor({
    agent,    // Созданный агент
    tools,    // Те же tools для выполнения
    verbose: false, // Логирование происходит внутри самих tools
    // Дополнительные опции (не используются):
    // maxIterations: 15 - максимальное количество итераций
    // maxExecutionTime: 60 - максимальное время выполнения в секундах
    // returnIntermediateSteps: false - возвращать промежуточные шаги
  });

  return agentExecutor;
}

