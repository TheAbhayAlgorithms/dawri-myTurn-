import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { getShopBySlug } from "@/lib/store/queue-store";
import { JoinForm } from "@/components/customer/JoinForm";

async function JoinShopContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  await connection();
  const { slug } = await params;
  const data = await getShopBySlug(slug);

  if (!data) {
    notFound();
  }

  return <JoinForm shop={data.shop} services={data.services} />;
}

export default function JoinShopPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF8F5] flex items-center justify-center text-sm font-medium text-[#6B7280]">
          Loading...
        </div>
      }
    >
      <JoinShopContent params={params} />
    </Suspense>
  );
}
