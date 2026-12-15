import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { searchPubmedStudies } from "@/lib/journal-fetcher";
import { auth } from "@/auth";
import { TipCategory, TipStatus } from "@prisma/client";

const DEFAULT_TOPICS = [
  { keyword: "visceral adipose tissue exercise", category: TipCategory.VISCERAL_METABOLIC, tag: "HIGH_VISCERAL_FAT" },
  { keyword: "VO2 max high intensity interval training", category: TipCategory.CARDIO_VO2, tag: "LOW_VO2_MAX" },
  { keyword: "lean body mass resistance training protein", category: TipCategory.HYPERTROPHY, tag: "RECOMP" },
];

function slugify(input: string): string {
  return (
    input
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 64) +
    "-" +
    Math.random().toString(36).slice(2, 6)
  );
}

async function handleIngestion(req: NextRequest) {
  // Allow either valid CRON_SECRET Bearer token or authenticated Admin session
  const authHeader = req.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;
  const hasCronAuth = Boolean(cronSecret && authHeader === `Bearer ${cronSecret}`);
  const session = hasCronAuth ? null : await auth();

  if (!hasCronAuth && !session?.user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const customKeyword = url.searchParams.get("keyword")?.trim();
  const topics = customKeyword
    ? [{ keyword: customKeyword, category: TipCategory.VISCERAL_METABOLIC, tag: "OPTIMAL" }]
    : DEFAULT_TOPICS;

  let insertedStudies = 0;
  let skippedDuplicates = 0;
  const createdTitles: string[] = [];

  for (const topic of topics) {
    const studies = await searchPubmedStudies(topic.keyword, 3);
    for (const item of studies) {
      const existing = await prisma.journalStudy.findFirst({
        where: {
          OR: [
            ...(item.pubmedId ? [{ pubmedId: item.pubmedId }] : []),
            ...(item.doi ? [{ doi: item.doi }] : []),
          ],
        },
      });

      if (existing) {
        skippedDuplicates += 1;
        continue;
      }

      const createdStudy = await prisma.journalStudy.create({
        data: {
          doi: item.doi,
          pubmedId: item.pubmedId,
          title: item.title,
          authors: JSON.stringify(item.authors),
          journalName: item.journalName,
          publicationYear: item.publicationYear,
          abstract: item.abstract,
          studyUrl: item.studyUrl,
          sourceType: item.sourceType,
        },
      });

      await prisma.healthTip.create({
        data: {
          title: item.title.length > 90 ? `${item.title.slice(0, 87)}...` : item.title,
          slug: slugify(item.title),
          summary:
            item.abstract.length > 220
              ? `${item.abstract.slice(0, 217)}...`
              : item.abstract,
          protocolSteps: JSON.stringify([
            "Review the primary clinical trial methodology and cohort parameters in the attached abstract.",
            "Distill actionable dosage, intensity, or nutritional targets before publishing to the live feed.",
          ]),
          category: topic.category,
          targetMetricTag: topic.tag,
          status: TipStatus.NEEDS_REVIEW,
          studyId: createdStudy.id,
        },
      });

      insertedStudies += 1;
      createdTitles.push(item.title);
    }
  }

  return NextResponse.json({
    ok: true,
    insertedStudies,
    skippedDuplicates,
    createdTitles,
  });
}

export async function GET(req: NextRequest) {
  return handleIngestion(req);
}

export async function POST(req: NextRequest) {
  return handleIngestion(req);
}
