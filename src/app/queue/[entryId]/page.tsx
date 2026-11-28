import { Suspense } from "react";
import { connection } from "next/server";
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

  return (
    <LiveQueueView
      entryId={entryId}
      initialEntry={data?.entry ?? null}
      initialShop={data?.shop ?? null}
      initialAheadCount={data?.aheadCount ?? 0}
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
