import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { AdminDashboardClient } from "@/components/admin/AdminDashboardClient";
import type { HealthTipDTO } from "@/components/EvidenceFeed";

async function AdminDataLoader() {
  await connection();
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }

  const tips = await prisma.healthTip.findMany({
    include: { study: true },
    orderBy: [{ status: "asc" }, { updatedAt: "desc" }],
  });

  const serialized: HealthTipDTO[] = tips.map((t) => ({
    id: t.id,
    title: t.title,
    slug: t.slug,
    summary: t.summary,
    protocolSteps: t.protocolSteps,
    category: t.category,
    targetMetricTag: t.targetMetricTag,
    status: t.status,
    study: {
      id: t.study.id,
      doi: t.study.doi,
      pubmedId: t.study.pubmedId,
      title: t.study.title,
      authors: t.study.authors,
      journalName: t.study.journalName,
      publicationYear: t.study.publicationYear,
      abstract: t.study.abstract,
      studyUrl: t.study.studyUrl,
      sourceType: t.study.sourceType,
    },
  }));

  return (
    <AdminDashboardClient
      adminName={session.user.name ?? session.user.email ?? "Admin"}
      tips={serialized}
    />
  );
}

export default function AdminPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="glass-surface rounded-3xl px-6 py-4 text-sm text-zinc-500">
            Loading Clinical CMS...
          </div>
        </div>
      }
    >
      <AdminDataLoader />
    </Suspense>
  );
}
