"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { tickets } from "@/data/tickets";
import {
  getStoredExamSession,
  saveExamSession,
  type StoredExamSession
} from "@/lib/examStorage";

export default function HomePage() {
  const router = useRouter();
  const [studentName, setStudentName] = useState("");
  const [ticketId, setTicketId] = useState("1");
  const [error, setError] = useState("");
  const [lockedSession, setLockedSession] = useState<StoredExamSession | null>(null);

  useEffect(() => {
    setLockedSession(getStoredExamSession());
  }, []);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    const currentSession = getStoredExamSession();
    if (currentSession) {
      setLockedSession(currentSession);
      setError("ФИО и билет уже зафиксированы. Создать новый билет нельзя.");
      return;
    }

    const trimmedName = studentName.trim();

    if (!trimmedName) {
      setError("Введите имя студента.");
      return;
    }

    const selectedTicketId = Number(ticketId);
    if (!tickets.some((ticket) => ticket.id === selectedTicketId)) {
      setError("Выберите билет от 1 до 25.");
      return;
    }

    saveExamSession({
      studentName: trimmedName,
      ticketId: selectedTicketId,
      createdAt: new Date().toISOString()
    });

    const params = new URLSearchParams({ student: trimmedName });
    router.push(`/exam/${selectedTicketId}?${params.toString()}`);
  }

  function handleContinueLockedSession() {
    if (!lockedSession) {
      return;
    }

    const params = new URLSearchParams({ student: lockedSession.studentName });
    router.push(`/exam/${lockedSession.ticketId}?${params.toString()}`);
  }

  return (
    <main className="min-h-screen bg-slate-50 px-4 py-10">
      <section className="mx-auto flex w-full max-w-3xl flex-col gap-8">
        <div className="rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <p className="mb-3 text-sm font-semibold uppercase tracking-[0.2em] text-blue-600">
            SQL Exam
          </p>
          <h1 className="text-3xl font-bold tracking-tight text-ink sm:text-4xl">
            Зачет по SQL
          </h1>
          <p className="mt-4 max-w-2xl text-base leading-7 text-slate-600">
            Введите имя, выберите билет и пройдите 10 тестовых вопросов вместе с
            одним практическим SQL-заданием. Проверка выполняется полностью на клиенте.
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8"
        >
          {lockedSession ? (
            <div className="mb-6 rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="font-semibold text-amber-900">Данные уже зафиксированы</p>
              <p className="mt-2 text-sm leading-6 text-amber-800">
                Студент: {lockedSession.studentName}. Билет №{lockedSession.ticketId}. Пока эти
                данные зафиксированы, выбрать другое ФИО или билет нельзя.
              </p>
              <div className="mt-4">
                <button
                  type="button"
                  onClick={handleContinueLockedSession}
                  className="rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200"
                >
                  Продолжить этот билет
                </button>
              </div>
            </div>
          ) : null}

          <div className="grid gap-6 sm:grid-cols-2">
            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Имя студента</span>
              <input
                value={studentName}
                onChange={(event) => {
                  setStudentName(event.target.value);
                  setError("");
                }}
                disabled={lockedSession !== null}
                className="rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
                placeholder="Например, Иван Петров"
              />
            </label>

            <label className="flex flex-col gap-2">
              <span className="text-sm font-medium text-slate-700">Номер билета</span>
              <select
                value={ticketId}
                onChange={(event) => {
                  setTicketId(event.target.value);
                  setError("");
                }}
                disabled={lockedSession !== null}
                className="rounded-2xl border border-slate-300 px-4 py-3 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100 disabled:text-slate-500"
              >
                {tickets.map((ticket) => (
                  <option key={ticket.id} value={ticket.id}>
                    Билет №{ticket.id}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {error ? (
            <p className="mt-4 rounded-2xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>
          ) : null}

          <button
            type="submit"
            disabled={lockedSession !== null}
            className="mt-6 w-full rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:bg-slate-400 disabled:hover:bg-slate-400 sm:w-auto"
          >
            {lockedSession ? "Выбор заблокирован" : "Перейти к билету"}
          </button>
        </form>
      </section>
    </main>
  );
}
