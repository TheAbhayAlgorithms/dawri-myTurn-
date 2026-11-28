import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getQueueEntryStatus } from "@/lib/store/queue-store";
import { LiveQueueView } from "@/components/customer/LiveQueueView";

async function QueueStatusContent({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  await connection();
  const { entryId } = await params;
  const data = await getQueueEntryStatus(entryId);

  if (!data) {
    notFound();
  }

  return (
    <LiveQueueView
      initialEntry={data.entry}
      initialShop={data.shop}
      initialAheadCount={data.aheadCount}
    />
  );
}

export default function QueueStatusPage({
  params,
}: {
  params: Promise<{ entryId: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading queue...
        </div>
      }
    >
      <QueueStatusContent params={params} />
    </Suspense>
  );
}
