"use client";

import Link from "next/link";
import { useParams, useSearchParams } from "next/navigation";
import ExamForm from "@/components/ExamForm";
import { getTicketById } from "@/data/tickets";

export default function ExamPage() {
  const params = useParams<{ ticketId: string }>();
  const searchParams = useSearchParams();
  const ticketId = Number(params.ticketId);
  const ticket = getTicketById(ticketId);
  const studentName = searchParams.get("student") ?? "Студент";

  if (!ticket) {
    return (
      <main className="min-h-screen bg-slate-50 px-4 py-10">
        <section className="mx-auto max-w-2xl rounded-3xl bg-white p-8 shadow-sm ring-1 ring-slate-200">
          <h1 className="text-2xl font-bold text-ink">Билет не найден</h1>
          <p className="mt-3 text-slate-600">Выберите билет с номером от 1 до 25.</p>
          <Link
            href="/"
            className="mt-6 inline-flex rounded-2xl bg-blue-600 px-5 py-3 font-semibold text-white transition hover:bg-blue-700"
          >
            Вернуться на главную
          </Link>
        </section>
      </main>
    );
  }

  return <ExamForm ticket={ticket} studentName={studentName} />;
}
