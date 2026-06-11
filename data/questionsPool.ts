export type TestQuestion = {
  id: number;
  text: string;
  options: string[];
  answerIndex: number;
};

export const questionsPool: TestQuestion[] = [
  { id: 1, text: "Какая команда используется для выборки данных из таблицы?", options: ["GET", "SELECT", "PICK", "SHOW ALL"], answerIndex: 1 },
  { id: 2, text: "Какой оператор фильтрует строки по условию?", options: ["WHERE", "ORDER BY", "GROUP BY", "HAVING"], answerIndex: 0 },
  { id: 3, text: "Что делает ORDER BY?", options: ["Удаляет дубликаты", "Сортирует результат", "Объединяет таблицы", "Создает таблицу"], answerIndex: 1 },
  { id: 4, text: "Какой оператор убирает повторяющиеся строки из результата?", options: ["UNIQUE", "DISTINCT", "ONLY", "DEDUP"], answerIndex: 1 },
  { id: 5, text: "Какая агрегатная функция считает количество строк?", options: ["SUM()", "AVG()", "COUNT()", "MAX()"], answerIndex: 2 },
  { id: 6, text: "Для чего используется GROUP BY?", options: ["Для группировки строк перед агрегированием", "Для сортировки по убыванию", "Для удаления строк", "Для переименования таблицы"], answerIndex: 0 },
  { id: 7, text: "Какой оператор фильтрует группы после GROUP BY?", options: ["WHERE", "HAVING", "LIMIT", "JOIN"], answerIndex: 1 },
  { id: 8, text: "Какой JOIN возвращает только совпавшие строки из обеих таблиц?", options: ["LEFT JOIN", "RIGHT JOIN", "INNER JOIN", "FULL JOIN"], answerIndex: 2 },
  { id: 9, text: "Что вернет LEFT JOIN?", options: ["Только строки правой таблицы", "Все строки левой таблицы и совпадения из правой", "Только несовпавшие строки", "Декартово произведение"], answerIndex: 1 },
  { id: 10, text: "Как обозначается отсутствие значения в SQL?", options: ["EMPTY", "NULL", "ZERO", "N/A"], answerIndex: 1 },
  { id: 11, text: "Как правильно проверить значение на NULL?", options: ["column = NULL", "column IS NULL", "column == NULL", "column LIKE NULL"], answerIndex: 1 },
  { id: 12, text: "Какой оператор задает диапазон значений?", options: ["IN", "BETWEEN", "LIKE", "RANGE"], answerIndex: 1 },
  { id: 13, text: "Какой оператор проверяет вхождение в список значений?", options: ["IN", "ANYWHERE", "LIST", "AMONG"], answerIndex: 0 },
  { id: 14, text: "Что означает LIKE 'A%'?", options: ["Строка равна A", "Строка начинается с A", "Строка заканчивается на A", "Строка содержит только A"], answerIndex: 1 },
  { id: 15, text: "Что делает LIMIT?", options: ["Ограничивает количество возвращаемых строк", "Ограничивает права пользователя", "Ограничивает длину таблицы", "Ограничивает количество колонок"], answerIndex: 0 },
  { id: 16, text: "Какой оператор используется для добавления новых строк?", options: ["ADD ROW", "INSERT INTO", "CREATE ROW", "APPEND"], answerIndex: 1 },
  { id: 17, text: "Какой оператор изменяет существующие строки?", options: ["CHANGE", "UPDATE", "ALTER ROW", "MODIFY DATA"], answerIndex: 1 },
  { id: 18, text: "Какой оператор удаляет строки из таблицы?", options: ["DROP", "DELETE", "REMOVE TABLE", "CLEAR"], answerIndex: 1 },
  { id: 19, text: "Что делает DROP TABLE?", options: ["Удаляет все строки, но оставляет таблицу", "Удаляет таблицу целиком", "Удаляет только индексы", "Удаляет дубликаты"], answerIndex: 1 },
  { id: 20, text: "Как создать новую таблицу?", options: ["MAKE TABLE", "CREATE TABLE", "NEW TABLE", "BUILD TABLE"], answerIndex: 1 },
  { id: 21, text: "Какой ключ уникально идентифицирует строку в таблице?", options: ["FOREIGN KEY", "PRIMARY KEY", "UNIQUE JOIN", "INDEX KEY"], answerIndex: 1 },
  { id: 22, text: "Что такое FOREIGN KEY?", options: ["Ключ для сортировки", "Ссылка на ключ другой таблицы", "Ключ шифрования", "Временная колонка"], answerIndex: 1 },
  { id: 23, text: "Какая функция возвращает среднее значение?", options: ["AVG()", "MEAN()", "MIDDLE()", "COUNT()"], answerIndex: 0 },
  { id: 24, text: "Какая функция возвращает максимальное значение?", options: ["TOP()", "MAX()", "HIGH()", "GREATEST_ROW()"], answerIndex: 1 },
  { id: 25, text: "Какая функция возвращает сумму значений?", options: ["TOTAL()", "SUM()", "ADD()", "COUNT()"], answerIndex: 1 },
  { id: 26, text: "Как переименовать колонку в результате запроса?", options: ["AS", "RENAME", "TO", "LABEL"], answerIndex: 0 },
  { id: 27, text: "Что делает UNION?", options: ["Объединяет результаты двух SELECT-запросов", "Объединяет колонки в одну", "Создает индекс", "Удаляет таблицу"], answerIndex: 0 },
  { id: 28, text: "Чем UNION отличается от UNION ALL?", options: ["UNION ALL удаляет дубликаты", "UNION удаляет дубликаты, UNION ALL оставляет", "Они полностью одинаковы", "UNION работает только с JOIN"], answerIndex: 1 },
  { id: 29, text: "Что такое подзапрос?", options: ["Запрос внутри другого SQL-запроса", "Запрос без SELECT", "Запрос только к одной таблице", "Запрос, который нельзя выполнить"], answerIndex: 0 },
  { id: 30, text: "Какой оператор чаще всего используется в подзапросе для проверки существования строк?", options: ["EXISTS", "PRESENT", "FOUND", "AVAILABLE"], answerIndex: 0 },
  { id: 31, text: "Что означает DESC в ORDER BY?", options: ["Сортировка по возрастанию", "Сортировка по убыванию", "Описание таблицы", "Удаление сортировки"], answerIndex: 1 },
  { id: 32, text: "Что означает ASC в ORDER BY?", options: ["Сортировка по возрастанию", "Сортировка по убыванию", "Агрегирование", "Псевдоним"], answerIndex: 0 },
  { id: 33, text: "Какой тип связи обычно реализуется через внешний ключ?", options: ["Связь между таблицами", "Связь между индексами", "Связь между пользователями БД", "Связь между запросами"], answerIndex: 0 },
  { id: 34, text: "Что делает ALTER TABLE?", options: ["Изменяет структуру таблицы", "Сортирует таблицу", "Копирует таблицу", "Выполняет SELECT"], answerIndex: 0 },
  { id: 35, text: "Какой оператор используется для условий 'и'?", options: ["AND", "OR", "WITH", "PLUS"], answerIndex: 0 },
  { id: 36, text: "Какой оператор используется для условий 'или'?", options: ["AND", "OR", "XOR ONLY", "MAYBE"], answerIndex: 1 },
  { id: 37, text: "Что делает COUNT(*)?", options: ["Считает все строки результата", "Считает только NULL", "Считает только уникальные значения", "Считает колонки"], answerIndex: 0 },
  { id: 38, text: "Что означает ON в JOIN?", options: ["Условие соединения таблиц", "Включение индекса", "Порядок сортировки", "Название результата"], answerIndex: 0 },
  { id: 39, text: "Что такое индекс в базе данных?", options: ["Структура для ускорения поиска", "Обязательная колонка с датой", "Тип JOIN", "Временная таблица"], answerIndex: 0 },
  { id: 40, text: "Какой запрос выбирает все колонки из таблицы students?", options: ["SELECT students FROM *", "SELECT * FROM students", "GET * students", "SHOW students.*"], answerIndex: 1 }
];
