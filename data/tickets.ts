import { questionsPool, type TestQuestion } from "./questionsPool";
import { sqlTasksPool, type SqlTask } from "./sqlTasksPool";

export type Ticket = {
  id: number;
  questions: TestQuestion[];
  sqlTask: SqlTask;
};

const TICKETS_COUNT = 25;
const QUESTIONS_PER_TICKET = 10;

function seededRandom(seed: number) {
  let state = seed;

  return () => {
    state = (state * 1664525 + 1013904223) % 4294967296;
    return state / 4294967296;
  };
}

function shuffleWithSeed<T>(items: T[], seed: number): T[] {
  const random = seededRandom(seed);
  const result = [...items];

  for (let index = result.length - 1; index > 0; index -= 1) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex], result[index]];
  }

  return result;
}

function generateTicket(ticketId: number): Ticket {
  const questions = shuffleWithSeed(questionsPool, ticketId * 97).slice(0, QUESTIONS_PER_TICKET);
  const sqlTaskIndex = Math.floor(seededRandom(ticketId * 131)() * sqlTasksPool.length);

  return {
    id: ticketId,
    questions,
    sqlTask: sqlTasksPool[sqlTaskIndex]
  };
}

export const tickets: Ticket[] = Array.from({ length: TICKETS_COUNT }, (_, index) =>
  generateTicket(index + 1)
);

export function getTicketById(ticketId: number): Ticket | undefined {
  return tickets.find((ticket) => ticket.id === ticketId);
}

// Пример структуры одного сгенерированного билета:
// {
//   id: 1,
//   questions: [
//     {
//       id: 12,
//       text: "Какой оператор задает диапазон значений?",
//       options: ["IN", "BETWEEN", "LIKE", "RANGE"],
//       answerIndex: 1
//     }
//   ],
//   sqlTask: {
//     id: 4,
//     title: "INNER JOIN",
//     description: "Выведите имена студентов и названия курсов, на которые они записаны...",
//     referenceQuery: "SELECT students.name, courses.title FROM students INNER JOIN ...;",
//     requiredKeywords: ["select", "from", "join", "on"],
//     requiredTables: ["students", "enrollments", "courses"],
//     requiredColumns: ["name", "title", "student_id", "course_id"],
//     explanation: "Нужно соединить students, enrollments и courses по внешним ключам."
//   }
// }
