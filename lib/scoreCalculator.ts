import type { TestQuestion } from "@/data/questionsPool";
import type { SqlTask } from "@/data/sqlTasksPool";

export type TestAnswerMap = Record<number, number>;

export type TestScoreResult = {
  points: number;
  maxPoints: number;
  correctCount: number;
  wrongAnswers: Array<{
    question: TestQuestion;
    selectedIndex: number | null;
    correctIndex: number;
  }>;
};

export type SqlScoreCriterion = {
  label: string;
  points: number;
  maxPoints: number;
  passed: boolean;
  comment: string;
};

export type SqlScoreResult = {
  points: number;
  maxPoints: number;
  criteria: SqlScoreCriterion[];
  normalizedStudentQuery: string;
  normalizedReferenceQuery: string;
};

export type ExamScoreResult = {
  test: TestScoreResult;
  sql: SqlScoreResult;
  total: number;
  maxTotal: number;
};

const TEST_QUESTION_POINTS = 6;
const TEST_MAX_POINTS = 60;
const SQL_MAX_POINTS = 40;
const FORBIDDEN_SQL_WORDS = ["insert", "update", "delete", "drop", "alter", "truncate", "create"];

export function normalizeSql(query: string): string {
  return query
    .toLowerCase()
    .replace(/[`"]/g, "")
    .replace(/;/g, "")
    .replace(/\s*,\s*/g, ",")
    .replace(/\s*([=<>])\s*/g, "$1")
    .replace(/\s*\(\s*/g, "(")
    .replace(/\s*\)\s*/g, ")")
    .replace(/\s+/g, " ")
    .trim();
}

function containsTerm(normalizedQuery: string, term: string): boolean {
  const normalizedTerm = normalizeSql(term);

  if (normalizedTerm.includes(" ")) {
    return normalizedQuery.includes(normalizedTerm);
  }

  return new RegExp(`(^|[^a-z0-9_])${normalizedTerm}([^a-z0-9_]|$)`).test(normalizedQuery);
}

function hasBalancedParentheses(query: string): boolean {
  let balance = 0;

  for (const char of query) {
    if (char === "(") {
      balance += 1;
    }

    if (char === ")") {
      balance -= 1;
    }

    if (balance < 0) {
      return false;
    }
  }

  return balance === 0;
}

function hasOnlyOneStatement(query: string): boolean {
  const statements = query
    .split(";")
    .map((statement) => statement.trim())
    .filter(Boolean);

  return statements.length <= 1;
}

function checkRoughSyntax(rawQuery: string, normalizedQuery: string): { passed: boolean; comment: string } {
  if (!normalizedQuery) {
    return { passed: false, comment: "Запрос пустой." };
  }

  if (!normalizedQuery.startsWith("select ")) {
    return { passed: false, comment: "Запрос должен начинаться с SELECT." };
  }

  if (!containsTerm(normalizedQuery, "from")) {
    return { passed: false, comment: "Не найден обязательный блок FROM." };
  }

  if (!hasBalancedParentheses(rawQuery)) {
    return { passed: false, comment: "Скобки в запросе не сбалансированы." };
  }

  if (!hasOnlyOneStatement(rawQuery)) {
    return { passed: false, comment: "Ожидается один SELECT-запрос без нескольких инструкций." };
  }

  const forbiddenWord = FORBIDDEN_SQL_WORDS.find((word) => containsTerm(normalizedQuery, word));
  if (forbiddenWord) {
    return { passed: false, comment: `Найден запрещенный оператор ${forbiddenWord.toUpperCase()}.` };
  }

  return { passed: true, comment: "Грубая проверка синтаксиса пройдена." };
}

export function calculateTestScore(questions: TestQuestion[], answers: TestAnswerMap): TestScoreResult {
  const wrongAnswers: TestScoreResult["wrongAnswers"] = [];
  let correctCount = 0;

  questions.forEach((question) => {
    const selectedIndex = answers[question.id];

    if (selectedIndex === question.answerIndex) {
      correctCount += 1;
      return;
    }

    wrongAnswers.push({
      question,
      selectedIndex: selectedIndex ?? null,
      correctIndex: question.answerIndex
    });
  });

  return {
    points: correctCount * TEST_QUESTION_POINTS,
    maxPoints: TEST_MAX_POINTS,
    correctCount,
    wrongAnswers
  };
}

export function calculateSqlScore(task: SqlTask, studentQuery: string): SqlScoreResult {
  const normalizedStudentQuery = normalizeSql(studentQuery);
  const normalizedReferenceQuery = normalizeSql(task.referenceQuery);
  const matchedKeywords = task.requiredKeywords.filter((keyword) =>
    containsTerm(normalizedStudentQuery, keyword)
  );
  const matchedTables = task.requiredTables.filter((table) => containsTerm(normalizedStudentQuery, table));
  const matchedColumns = task.requiredColumns.filter((column) =>
    containsTerm(normalizedStudentQuery, column)
  );
  const syntax = checkRoughSyntax(studentQuery, normalizedStudentQuery);
  const exactMatch = normalizedStudentQuery === normalizedReferenceQuery;
  const keywordPoints =
    matchedKeywords.length === task.requiredKeywords.length
      ? 8
      : Math.round((matchedKeywords.length / task.requiredKeywords.length) * 8);
  const objectRequirementsCount = task.requiredTables.length + task.requiredColumns.length;
  const objectMatchesCount = matchedTables.length + matchedColumns.length;
  const objectPoints = Math.round((objectMatchesCount / objectRequirementsCount) * 14);

  const criteria: SqlScoreCriterion[] = [
    {
      label: "Ключевые слова",
      points: keywordPoints,
      maxPoints: 8,
      passed: keywordPoints === 8,
      comment: `Найдено ${matchedKeywords.length} из ${task.requiredKeywords.length}: ${matchedKeywords.join(", ") || "нет совпадений"}.`
    },
    {
      label: "Таблицы и колонки",
      points: objectPoints,
      maxPoints: 14,
      passed: objectPoints === 14,
      comment: `Таблицы: ${matchedTables.join(", ") || "нет"}; колонки: ${matchedColumns.join(", ") || "нет"}.`
    },
    {
      label: "Грубая проверка синтаксиса",
      points: syntax.passed ? 8 : 0,
      maxPoints: 8,
      passed: syntax.passed,
      comment: syntax.comment
    },
    {
      label: "Совпадение с эталоном",
      points: exactMatch ? 10 : 0,
      maxPoints: 10,
      passed: exactMatch,
      comment: exactMatch
        ? "Запрос совпадает с эталоном после нормализации регистра, пробелов и точек с запятой."
        : "Запрос не совпал с эталоном полностью, но мог получить частичные баллы по критериям выше."
    }
  ];

  return {
    points: Math.min(
      SQL_MAX_POINTS,
      criteria.reduce((sum, criterion) => sum + criterion.points, 0)
    ),
    maxPoints: SQL_MAX_POINTS,
    criteria,
    normalizedStudentQuery,
    normalizedReferenceQuery
  };
}

export function calculateExamScore(
  questions: TestQuestion[],
  answers: TestAnswerMap,
  task: SqlTask,
  studentQuery: string
): ExamScoreResult {
  const test = calculateTestScore(questions, answers);
  const sql = calculateSqlScore(task, studentQuery);

  return {
    test,
    sql,
    total: test.points + sql.points,
    maxTotal: TEST_MAX_POINTS + SQL_MAX_POINTS
  };
}
