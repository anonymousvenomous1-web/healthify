import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { HealthifyWorkspace } from "@/components/HealthifyWorkspace";
import type { HealthTipDTO } from "@/components/EvidenceFeed";

async function HealthifyDataLoader() {
  await connection();
  let serialized: HealthTipDTO[] = [];

  try {
    const tips = await prisma.healthTip.findMany({
      where: { status: "PUBLISHED" },
      include: { study: true },
      orderBy: [{ createdAt: "desc" }],
    });

    serialized = tips.map((t) => ({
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
  } catch (err) {
    console.error("Failed to load HealthTip feed from database:", err);
  }

  return <HealthifyWorkspace initialTips={serialized} />;
}

export default function HomePage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center">
          <div className="glass-surface rounded-3xl px-6 py-4 text-sm text-zinc-500 dark:text-zinc-400">
            Loading Healthify Biometric Lab...
          </div>
        </div>
      }
    >
      <HealthifyDataLoader />
    </Suspense>
  );
}
