import type { Audience, Document, Page } from "@/lib/types";

// Связи специально сделаны НЕТРИВИАЛЬНЫМИ, чтобы каскад был наглядным:
//   - документ "d1" (Продуктовый бриф) ссылается на ОБЕ аудитории (a1, a2)
//     -> его удаление инвалидирует сразу две аудитории.
//   - страница "p1" (Главная) нацелена на ОБЕ аудитории (a1, a2)
//     -> изменение одного документа задевает общую страницу.
// Все узлы стартуют в статусе "applied", таймстемпы фиксированы для
// воспроизводимости.

export interface SeedData {
  documents: Document[];
  audiences: Audience[];
  pages: Page[];
}

// Создаёт свежую независимую копию графа при каждом вызове.
export function createSeedData(): SeedData {
  const documents: Document[] = [
    {
      id: "d1",
      name: "Продуктовый бриф",
      type: "product",
      status: "applied",
      createdAt: "2026-01-10T09:00:00.000Z",
    },
    {
      id: "d2",
      name: "Исследование аудитории",
      type: "audience",
      status: "applied",
      createdAt: "2026-01-12T09:00:00.000Z",
    },
    {
      id: "d3",
      name: "Позиционирование и УТП",
      type: "product",
      status: "applied",
      createdAt: "2026-01-15T09:00:00.000Z",
    },
  ];

  const audiences: Audience[] = [
    {
      id: "a1",
      name: "B2B маркетологи",
      docIds: ["d1", "d2"],
      interview: {
        status: "applied",
        content:
          "Маркетологи в B2B SaaS тратят часы на ручную сборку лендингов и теряют единый tone of voice между страницами.",
      },
      vpcs: [
        {
          id: "v1",
          name: "Привлечение лидов",
          status: "applied",
          fields: {
            jobs: ["Собрать поток квалифицированных лидов"],
            pains: ["Дорогой платный трафик", "Низкая конверсия лендинга"],
            gains: ["Предсказуемая воронка"],
            products: ["Конструктор лендингов"],
            painRelievers: ["Готовые шаблоны под сегмент"],
            gainCreators: ["A/B-тесты из коробки"],
          },
        },
        {
          id: "v2",
          name: "Запуск кампаний",
          status: "applied",
          fields: {
            jobs: ["Запускать кампании без разработчика"],
            pains: ["Зависимость от дизайнера", "Долгий цикл правок"],
            gains: ["Быстрый time-to-market"],
            products: ["Библиотека блоков"],
            painRelievers: ["Drag-and-drop редактор"],
            gainCreators: ["Шаблоны кампаний"],
          },
        },
        {
          id: "v3",
          name: "Аналитика результатов",
          status: "applied",
          fields: {
            jobs: ["Понимать, что сработало"],
            pains: ["Разрозненные метрики"],
            gains: ["Единый дашборд"],
            products: ["Встроенная аналитика"],
            painRelievers: ["Автоматические отчёты"],
            gainCreators: ["Рекомендации по росту"],
          },
        },
        {
          id: "v4",
          name: "Единый бренд",
          status: "applied",
          fields: {
            jobs: ["Держать единый стиль"],
            pains: ["Рассинхрон между страницами"],
            gains: ["Узнаваемость бренда"],
            products: ["Дизайн-система"],
            painRelievers: ["Глобальные токены стилей"],
            gainCreators: ["Брендбук в продукте"],
          },
        },
        {
          id: "v5",
          name: "Командная работа",
          status: "applied",
          fields: {
            jobs: ["Согласовывать правки с командой"],
            pains: ["Потерянные версии"],
            gains: ["Прозрачный процесс"],
            products: ["Совместное редактирование"],
            painRelievers: ["История изменений"],
            gainCreators: ["Комментарии и ревью"],
          },
        },
      ],
    },
    {
      id: "a2",
      name: "Стартап-фаундеры",
      docIds: ["d1", "d3"],
      interview: {
        status: "applied",
        content:
          "Фаундеры на ранней стадии хотят за вечер собрать убедительную страницу под инвесторов и первых клиентов, не нанимая агентство.",
      },
      vpcs: [
        {
          id: "v6",
          name: "Быстрый запуск",
          status: "applied",
          fields: {
            jobs: ["Запустить MVP-лендинг за вечер"],
            pains: ["Нет бюджета на агентство", "Нет дизайнера в команде"],
            gains: ["Сайт за часы, а не недели"],
            products: ["Стартовые шаблоны"],
            painRelievers: ["Готовые секции под продукт"],
            gainCreators: ["Подсказки по структуре"],
          },
        },
        {
          id: "v7",
          name: "Презентация инвесторам",
          status: "applied",
          fields: {
            jobs: ["Убедительно показать продукт"],
            pains: ["Сложно донести ценность"],
            gains: ["Доверие инвесторов"],
            products: ["Шаблоны pitch-страниц"],
            painRelievers: ["Структура из лучших практик"],
            gainCreators: ["Социальные доказательства"],
          },
        },
        {
          id: "v8",
          name: "Проверка гипотез",
          status: "applied",
          fields: {
            jobs: ["Быстро тестировать идеи"],
            pains: ["Долгая проверка спроса"],
            gains: ["Ранняя обратная связь"],
            products: ["Лендинги под эксперименты"],
            painRelievers: ["Быстрая публикация"],
            gainCreators: ["Сбор заявок из коробки"],
          },
        },
        {
          id: "v9",
          name: "Привлечение клиентов",
          status: "applied",
          fields: {
            jobs: ["Получить первых клиентов"],
            pains: ["Низкая узнаваемость"],
            gains: ["Первые продажи"],
            products: ["Формы захвата"],
            painRelievers: ["Интеграция с CRM"],
            gainCreators: ["Призывы к действию"],
          },
        },
        {
          id: "v10",
          name: "Рост без команды",
          status: "applied",
          fields: {
            jobs: ["Масштабироваться малыми силами"],
            pains: ["Не хватает рук"],
            gains: ["Больше с меньшими ресурсами"],
            products: ["Автоматизация рутины"],
            painRelievers: ["Переиспользуемые блоки"],
            gainCreators: ["Готовые сценарии роста"],
          },
        },
      ],
    },
  ];

  const pages: Page[] = [
    {
      id: "p1",
      name: "Главная",
      audienceIds: ["a1", "a2"],
      sections: [
        {
          id: "s1",
          name: "Hero",
          vpcIds: ["v1", "v6"],
          status: "applied",
        },
        {
          id: "s2",
          name: "Преимущества",
          vpcIds: ["v2", "v4"],
          status: "applied",
        },
        {
          id: "s3",
          name: "CTA",
          vpcIds: ["v9"],
          status: "applied",
        },
      ],
    },
    {
      id: "p2",
      name: "Лендинг для фаундеров",
      audienceIds: ["a2"],
      sections: [
        {
          id: "s4",
          name: "Питч",
          vpcIds: ["v7", "v8"],
          status: "applied",
        },
        {
          id: "s5",
          name: "Тарифы",
          vpcIds: ["v10"],
          status: "applied",
        },
      ],
    },
  ];

  return { documents, audiences, pages };
}
