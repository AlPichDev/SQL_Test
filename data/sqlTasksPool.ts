export type SchemaColumn = {
  name: string;
  type: string;
  note?: "PK" | "FK";
};

export type SchemaTable = {
  name: string;
  columns: SchemaColumn[];
};

export type SchemaRelation = {
  from: string;
  to: string;
  label: string;
};

export type SqlTask = {
  id: number;
  title: string;
  description: string;
  schema: {
    tables: SchemaTable[];
    relations: SchemaRelation[];
  };
  referenceQuery: string;
  requiredKeywords: string[];
  requiredTables: string[];
  requiredColumns: string[];
  explanation: string;
};

const studentsTable: SchemaTable = {
  name: "students",
  columns: [
    { name: "id", type: "INT", note: "PK" },
    { name: "name", type: "VARCHAR" },
    { name: "email", type: "VARCHAR" },
    { name: "grade", type: "DECIMAL" },
    { name: "group_name", type: "VARCHAR" },
    { name: "city", type: "VARCHAR" },
    { name: "age", type: "INT" }
  ]
};

const coursesTable: SchemaTable = {
  name: "courses",
  columns: [
    { name: "id", type: "INT", note: "PK" },
    { name: "title", type: "VARCHAR" },
    { name: "hours", type: "INT" },
    { name: "teacher_id", type: "INT", note: "FK" }
  ]
};

const enrollmentsTable: SchemaTable = {
  name: "enrollments",
  columns: [
    { name: "id", type: "INT", note: "PK" },
    { name: "student_id", type: "INT", note: "FK" },
    { name: "course_id", type: "INT", note: "FK" },
    { name: "enrolled_at", type: "DATE" }
  ]
};

const teachersTable: SchemaTable = {
  name: "teachers",
  columns: [
    { name: "id", type: "INT", note: "PK" },
    { name: "name", type: "VARCHAR" },
    { name: "department", type: "VARCHAR" }
  ]
};

export const sqlTasksPool: SqlTask[] = [
  {
    id: 1,
    title: "Простая выборка",
    description: "Выведите имена и email всех студентов из таблицы students.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT name, email FROM students;",
    requiredKeywords: ["select", "from"],
    requiredTables: ["students"],
    requiredColumns: ["name", "email"],
    explanation: "Нужен SELECT по таблице students с колонками name и email."
  },
  {
    id: 2,
    title: "Фильтрация WHERE",
    description: "Выведите id, name и grade студентов из таблицы students, у которых grade больше или равен 4.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT id, name, grade FROM students WHERE grade >= 4;",
    requiredKeywords: ["select", "from", "where"],
    requiredTables: ["students"],
    requiredColumns: ["id", "name", "grade"],
    explanation: "Ожидается фильтрация по grade через WHERE."
  },
  {
    id: 3,
    title: "Сортировка",
    description: "Выведите названия курсов и количество часов из таблицы courses, отсортировав по hours по убыванию.",
    schema: {
      tables: [coursesTable],
      relations: []
    },
    referenceQuery: "SELECT title, hours FROM courses ORDER BY hours DESC;",
    requiredKeywords: ["select", "from", "order by", "desc"],
    requiredTables: ["courses"],
    requiredColumns: ["title", "hours"],
    explanation: "Нужна сортировка ORDER BY hours DESC."
  },
  {
    id: 4,
    title: "INNER JOIN",
    description: "Выведите имена студентов и названия курсов, на которые они записаны. Таблицы: students, enrollments, courses.",
    schema: {
      tables: [studentsTable, enrollmentsTable, coursesTable],
      relations: [
        {
          from: "students.id",
          to: "enrollments.student_id",
          label: "один студент может иметь много записей"
        },
        {
          from: "courses.id",
          to: "enrollments.course_id",
          label: "один курс может иметь много записей"
        }
      ]
    },
    referenceQuery: "SELECT students.name, courses.title FROM students INNER JOIN enrollments ON students.id = enrollments.student_id INNER JOIN courses ON courses.id = enrollments.course_id;",
    requiredKeywords: ["select", "from", "join", "on"],
    requiredTables: ["students", "enrollments", "courses"],
    requiredColumns: ["name", "title", "student_id", "course_id"],
    explanation: "Нужно соединить students, enrollments и courses по внешним ключам."
  },
  {
    id: 5,
    title: "GROUP BY",
    description: "Посчитайте количество студентов в каждой группе. Таблица students, колонки group_name и id.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT group_name, COUNT(id) FROM students GROUP BY group_name;",
    requiredKeywords: ["select", "from", "count", "group by"],
    requiredTables: ["students"],
    requiredColumns: ["group_name", "id"],
    explanation: "Ожидается COUNT по студентам с группировкой по group_name."
  },
  {
    id: 6,
    title: "HAVING",
    description: "Выведите группы, где студентов больше 10. Таблица students, колонки group_name и id.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT group_name, COUNT(id) FROM students GROUP BY group_name HAVING COUNT(id) > 10;",
    requiredKeywords: ["select", "from", "count", "group by", "having"],
    requiredTables: ["students"],
    requiredColumns: ["group_name", "id"],
    explanation: "После GROUP BY нужно отфильтровать группы через HAVING."
  },
  {
    id: 7,
    title: "Подзапрос",
    description: "Выведите имена студентов, у которых оценка выше средней оценки всех студентов. Таблица students, колонки name и grade.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT name FROM students WHERE grade > (SELECT AVG(grade) FROM students);",
    requiredKeywords: ["select", "from", "where", "avg"],
    requiredTables: ["students"],
    requiredColumns: ["name", "grade"],
    explanation: "Нужен подзапрос со средней оценкой AVG(grade)."
  },
  {
    id: 8,
    title: "LIKE",
    description: "Выведите id и name студентов, чье имя начинается на букву A. Таблица students.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT id, name FROM students WHERE name LIKE 'A%';",
    requiredKeywords: ["select", "from", "where", "like"],
    requiredTables: ["students"],
    requiredColumns: ["id", "name"],
    explanation: "Ожидается фильтр LIKE 'A%' по колонке name."
  },
  {
    id: 9,
    title: "LEFT JOIN",
    description: "Выведите все курсы и имена преподавателей, если преподаватель назначен. Таблицы courses и teachers.",
    schema: {
      tables: [coursesTable, teachersTable],
      relations: [
        {
          from: "teachers.id",
          to: "courses.teacher_id",
          label: "преподаватель может вести несколько курсов"
        }
      ]
    },
    referenceQuery: "SELECT courses.title, teachers.name FROM courses LEFT JOIN teachers ON teachers.id = courses.teacher_id;",
    requiredKeywords: ["select", "from", "left join", "on"],
    requiredTables: ["courses", "teachers"],
    requiredColumns: ["title", "name", "teacher_id"],
    explanation: "LEFT JOIN сохраняет все курсы даже без преподавателя."
  },
  {
    id: 10,
    title: "DISTINCT и WHERE",
    description: "Выведите уникальные названия городов студентов старше 18 лет. Таблица students, колонки city и age.",
    schema: {
      tables: [studentsTable],
      relations: []
    },
    referenceQuery: "SELECT DISTINCT city FROM students WHERE age > 18;",
    requiredKeywords: ["select", "distinct", "from", "where"],
    requiredTables: ["students"],
    requiredColumns: ["city", "age"],
    explanation: "Нужны DISTINCT по city и фильтр WHERE age > 18."
  }
];
