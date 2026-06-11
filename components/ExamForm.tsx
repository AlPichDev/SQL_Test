"use client";

import Link from "next/link";
import { FormEvent, useEffect, useMemo, useState } from "react";
import type { Ticket } from "@/data/tickets";
import {
  getStoredExamSession,
  getStoredExamSubmission,
  saveExamSession,
  saveExamSubmission
} from "@/lib/examStorage";
import {
  calculateExamScore,
  type ExamScoreResult,
  type TestAnswerMap
} from "@/lib/scoreCalculator";

type ExamFormProps = {
  ticket: Ticket;
  studentName: string;
};

export default function ExamForm({ ticket, studentName }: ExamFormProps) {
  const [displayStudentName, setDisplayStudentName] = useState(studentName);
  const [answers, setAnswers] = useState<TestAnswerMap>({});
  const [sqlAnswer, setSqlAnswer] = useState("");
  const [result, setResult] = useState<ExamScoreResult | null>(null);
  const [isResultModalOpen, setIsResultModalOpen] = useState(false);
  const [lockedTicketId, setLockedTicketId] = useState<number | null>(null);
  const answeredCount = useMemo(() => Object.keys(answers).length, [answers]);
  const isSubmitted = result !== null;

  useEffect(() => {
    const session = getStoredExamSession();
    if (session && session.ticketId !== ticket.id) {
      setLockedTicketId(session.ticketId);
      setDisplayStudentName(session.studentName);
      return;
    }

    if (session?.ticketId === ticket.id) {
      setDisplayStudentName(session.studentName);
    }

    const submission = getStoredExamSubmission();
    if (submission?.ticketId === ticket.id) {
      setDisplayStudentName(submission.studentName);
      setAnswers(submission.answers);
      setSqlAnswer(submission.sqlAnswer);
      setResult(submission.result);
    }
  }, [ticket.id]);

  function handleAnswerChange(questionId: number, optionIndex: number) {
    if (isSubmitted) {
      return;
    }

    setAnswers((currentAnswers) => ({
      ...currentAnswers,
      [questionId]: optionIndex
    }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (isSubmitted) {
      return;
    }

    const examResult = calculateExamScore(ticket.questions, answers, ticket.sqlTask, sqlAnswer);
    const session = getStoredExamSession();
    const storedStudentName = session?.studentName ?? displayStudentName;
    const storedCreatedAt = session?.createdAt ?? new Date().toISOString();

    if (!session) {
      saveExamSession({
        studentName: storedStudentName,
        ticketId: ticket.id,
        createdAt: storedCreatedAt
      });
    }

    saveExamSubmission({
      studentName: storedStudentName,
      ticketId: ticket.id,
      createdAt: storedCreatedAt,
      answers,
      sqlAnswer,
      result: examResult,
      submittedAt: new Date().toISOString()
    });

    setResult(examResult);
    setIsResultModalOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (lockedTicketId !== null) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-amber-600">
            Выбор заблокирован
          </p>
          <h1 className="mt-3 text-2xl font-bold text-ink">Уже выбран другой билет</h1>
          <p className="mt-3 leading-7 text-slate-600">
            Уже зафиксирован студент {displayStudentName} и билет №{lockedTicketId}. Открыть
            другой билет нельзя.
          </p>
          <div className="mt-6 flex flex-col gap-3 sm:flex-row">
            <Link
              href={`/exam/${lockedTicketId}?student=${encodeURIComponent(displayStudentName)}`}
              className="rounded-2xl bg-blue-600 px-5 py-3 text-center font-semibold text-white transition hover:bg-blue-700"
            >
              Открыть выбранный билет
            </Link>
            <Link
              href="/"
              className="rounded-2xl bg-white px-5 py-3 text-center font-semibold text-slate-700 ring-1 ring-slate-300 transition hover:bg-slate-50"
            >
              На главную
            </Link>
          </div>
        </section>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-8">
      <section className="mx-auto flex w-full max-w-5xl flex-col gap-6">
        <header className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <Link href="/" className="text-sm font-medium text-blue-600 hover:text-blue-700">
                ← На главную
              </Link>
              <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
                Билет №{ticket.id}
              </h1>
              <p className="mt-2 text-slate-600">Студент: {displayStudentName}</p>
            </div>
            <div className="rounded-2xl bg-blue-50 px-4 py-3 text-sm font-medium text-blue-700">
              {isSubmitted ? "Экзамен отправлен" : `Тесты: ${answeredCount}/10 отвечено`}
            </div>
          </div>
        </header>

        {result && isResultModalOpen ? (
          <ResultModal result={result} onClose={() => setIsResultModalOpen(false)} />
        ) : null}

        {result ? (
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">
              Результат
            </p>
            <h2 className="mt-3 text-3xl font-bold text-ink">
              Итого: {result.total}/{result.maxTotal}
            </h2>
            <div className="mt-5 grid gap-3 sm:grid-cols-3">
              <ScoreCard label="Тесты" value={`${result.test.points}/${result.test.maxPoints}`} />
              <ScoreCard label="SQL" value={`${result.sql.points}/${result.sql.maxPoints}`} />
              <ScoreCard label="Верных тестов" value={`${result.test.correctCount}/10`} />
            </div>

            {result.test.wrongAnswers.length > 0 ? (
              <div className="mt-8">
                <h3 className="text-lg font-semibold text-ink">Ошибки в тестах</h3>
                <div className="mt-4 space-y-4">
                  {result.test.wrongAnswers.map(({ question, selectedIndex, correctIndex }) => (
                    <div key={question.id} className="rounded-2xl bg-red-50 p-4 text-sm">
                      <p className="font-medium text-red-950">{question.text}</p>
                      <p className="mt-2 text-red-700">
                        Ваш ответ: {selectedIndex === null ? "не выбран" : question.options[selectedIndex]}
                      </p>
                      <p className="text-emerald-700">
                        Правильный ответ: {question.options[correctIndex]}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            ) : (
              <p className="mt-8 rounded-2xl bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
                Все тестовые вопросы отвечены верно.
              </p>
            )}

            <div className="mt-8">
              <h3 className="text-lg font-semibold text-ink">Проверка SQL-задания</h3>
              <div className="mt-4 space-y-3">
                {result.sql.criteria.map((criterion) => (
                  <div
                    key={criterion.label}
                    className="rounded-2xl border border-slate-200 bg-slate-50 p-4"
                  >
                    <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                      <p className="font-medium text-ink">{criterion.label}</p>
                      <p className="text-sm font-semibold text-slate-700">
                        {criterion.points}/{criterion.maxPoints}
                      </p>
                    </div>
                    <p className="mt-2 text-sm text-slate-600">{criterion.comment}</p>
                  </div>
                ))}
              </div>

              <div className="mt-4 rounded-2xl bg-slate-900 p-4 text-sm text-slate-100">
                <p className="font-semibold">Эталонный запрос</p>
                <code className="mt-2 block whitespace-pre-wrap">{ticket.sqlTask.referenceQuery}</code>
              </div>
            </div>
          </section>
        ) : null}

        <form onSubmit={handleSubmit} className="flex flex-col gap-6">
          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <h2 className="text-2xl font-bold text-ink">Тестовые вопросы</h2>
            <div className="mt-6 space-y-6">
              {ticket.questions.map((question, questionIndex) => (
                <fieldset key={question.id} className="rounded-2xl border border-slate-200 p-4">
                  <legend className="px-1 text-base font-semibold text-ink">
                    {questionIndex + 1}. {question.text}
                  </legend>
                  <div className="mt-4 grid gap-3">
                    {question.options.map((option, optionIndex) => (
                      <label
                        key={option}
                        className="flex cursor-pointer items-start gap-3 rounded-2xl border border-slate-200 px-4 py-3 transition hover:border-blue-300 hover:bg-blue-50"
                      >
                        <input
                          type="radio"
                          name={`question-${question.id}`}
                          checked={answers[question.id] === optionIndex}
                          onChange={() => handleAnswerChange(question.id, optionIndex)}
                          disabled={isSubmitted}
                          className="mt-1 h-4 w-4 accent-blue-600"
                        />
                        <span className="text-sm leading-6 text-slate-700">{option}</span>
                      </label>
                    ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </section>

          <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
            <div className="flex flex-col gap-3">
              <p className="text-sm font-semibold uppercase tracking-[0.18em] text-blue-600">
                Практическое задание
              </p>
              <h2 className="text-2xl font-bold text-ink">{ticket.sqlTask.title}</h2>
              <p className="leading-7 text-slate-600">{ticket.sqlTask.description}</p>
              <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                Подсказка по проверке: {ticket.sqlTask.explanation}
              </p>
            </div>

            <SqlSchemaDiagram schema={ticket.sqlTask.schema} />

            <label className="mt-6 flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Ваш SQL-запрос</span>
              <textarea
                value={sqlAnswer}
                onChange={(event) => {
                  if (!isSubmitted) {
                    setSqlAnswer(event.target.value);
                  }
                }}
                disabled={isSubmitted}
                rows={8}
                className="rounded-2xl border border-slate-300 px-4 py-3 font-mono text-sm outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                placeholder="SELECT ..."
              />
            </label>
          </section>

          <button
            type="submit"
            disabled={isSubmitted}
            className="rounded-2xl bg-blue-600 px-6 py-4 text-base font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:bg-slate-400"
          >
            {isSubmitted ? "Ответы отправлены" : "Отправить на проверку"}
          </button>
        </form>
      </section>
    </main>
  );
}

function ResultModal({
  result,
  onClose
}: {
  result: ExamScoreResult;
  onClose: () => void;
}) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 px-4 py-6">
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="result-modal-title"
        className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl ring-1 ring-slate-200 sm:p-8"
      >
        <p className="text-sm font-semibold uppercase tracking-[0.18em] text-emerald-600">
          Экзамен отправлен
        </p>
        <h2 id="result-modal-title" className="mt-3 text-3xl font-bold text-ink">
          Итог: {result.total}/{result.maxTotal}
        </h2>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          Ответы зафиксированы. Изменить ответы или отправить экзамен повторно уже нельзя.
        </p>

        <div className="mt-6 grid gap-3 sm:grid-cols-3">
          <ScoreCard label="Тесты" value={`${result.test.points}/${result.test.maxPoints}`} />
          <ScoreCard label="SQL" value={`${result.sql.points}/${result.sql.maxPoints}`} />
          <ScoreCard label="Верных тестов" value={`${result.test.correctCount}/10`} />
        </div>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
        >
          Посмотреть разбор
        </button>
      </div>
    </div>
  );
}

function SqlSchemaDiagram({ schema }: { schema: Ticket["sqlTask"]["schema"] }) {
  return (
    <div className="mt-6 rounded-3xl border border-blue-100 bg-blue-50/60 p-4 sm:p-5">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h3 className="text-lg font-semibold text-ink">Схема данных</h3>
          <p className="mt-1 text-sm text-slate-600">
            Используйте эти таблицы, колонки и связи при написании запроса.
          </p>
        </div>
        <div className="mt-2 flex gap-2 text-xs font-medium text-slate-500 sm:mt-0">
          <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">PK - первичный ключ</span>
          <span className="rounded-full bg-white px-3 py-1 ring-1 ring-slate-200">FK - внешний ключ</span>
        </div>
      </div>

      <div className="mt-5 grid gap-4 lg:grid-cols-3">
        {schema.tables.map((table) => (
          <div key={table.name} className="overflow-hidden rounded-2xl bg-white shadow-sm ring-1 ring-slate-200">
            <div className="border-b border-slate-200 bg-slate-900 px-4 py-3">
              <p className="font-mono text-sm font-semibold text-white">{table.name}</p>
            </div>
            <div className="divide-y divide-slate-100">
              {table.columns.map((column) => (
                <div key={column.name} className="flex items-center justify-between gap-3 px-4 py-3">
                  <div>
                    <p className="font-mono text-sm font-medium text-slate-900">{column.name}</p>
                    <p className="font-mono text-xs text-slate-500">{column.type}</p>
                  </div>
                  {column.note ? (
                    <span className="rounded-full bg-blue-100 px-2.5 py-1 text-xs font-bold text-blue-700">
                      {column.note}
                    </span>
                  ) : null}
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {schema.relations.length > 0 ? (
        <div className="mt-5 rounded-2xl bg-white p-4 ring-1 ring-slate-200">
          <h4 className="text-sm font-semibold text-slate-900">Связи между таблицами</h4>
          <div className="mt-3 grid gap-3">
            {schema.relations.map((relation) => (
              <div
                key={`${relation.from}-${relation.to}`}
                className="rounded-2xl border border-slate-200 bg-slate-50 p-3"
              >
                <div className="flex flex-col gap-2 text-sm sm:flex-row sm:items-center">
                  <code className="rounded-xl bg-white px-3 py-2 font-mono text-blue-700 ring-1 ring-slate-200">
                    {relation.from}
                  </code>
                  <span className="text-center font-semibold text-slate-400">-&gt;</span>
                  <code className="rounded-xl bg-white px-3 py-2 font-mono text-blue-700 ring-1 ring-slate-200">
                    {relation.to}
                  </code>
                </div>
                <p className="mt-2 text-sm text-slate-600">{relation.label}</p>
              </div>
            ))}
          </div>
        </div>
      ) : (
        <p className="mt-5 rounded-2xl bg-white p-4 text-sm text-slate-600 ring-1 ring-slate-200">
          В этом задании связь с другими таблицами не нужна: работайте с одной таблицей.
        </p>
      )}
    </div>
  );
}

function ScoreCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-2xl bg-slate-50 p-4 ring-1 ring-slate-200">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="mt-1 text-2xl font-bold text-ink">{value}</p>
    </div>
  );
}
