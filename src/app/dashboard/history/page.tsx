import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getHistoryState } from "@/lib/store/queue-store";
import { HistoryView } from "@/components/barber/HistoryView";

async function HistoryContent() {
  await connection();
  const data = await getHistoryState("abu-khaled-barbers");
  if (!data) notFound();

  return <HistoryView shop={data.shop} days={data.days} />;
}

export default function DashboardHistoryPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading history...
        </div>
      }
    >
      <HistoryContent />
    </Suspense>
  );
}
