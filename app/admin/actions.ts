"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { AuthError } from "next-auth";
import { auth, signIn, signOut } from "@/auth";
import { prisma } from "@/lib/prisma";
import {
  fetchStudyByDoi,
  fetchStudyByPubmedId,
  searchPubmedStudies,
  type FetchedStudyMetadata,
} from "@/lib/journal-fetcher";
import { StudySourceType, TipCategory, TipStatus } from "@prisma/client";

async function requireAdmin() {
  const session = await auth();
  if (!session?.user) {
    throw new Error("Unauthorized: Admin session required.");
  }
  return session.user;
}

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

export async function loginAdminAction(
  _prevState: { error?: string } | undefined,
  formData: FormData
): Promise<{ error?: string }> {
  const email = String(formData.get("email") ?? "").trim();
  const password = String(formData.get("password") ?? "");

  try {
    await signIn("credentials", {
      email,
      password,
      redirectTo: "/admin",
    });
  } catch (err) {
    if (err instanceof AuthError) {
      return { error: "Invalid email or password." };
    }
    throw err;
  }
  return {};
}

export async function logoutAdminAction() {
  await signOut({ redirectTo: "/admin/login" });
}

export async function lookupStudyAction(
  identifier: string
): Promise<{ study: FetchedStudyMetadata | null; error?: string }> {
  await requireAdmin();
  const clean = identifier.trim();
  if (!clean) {
    return { study: null, error: "Enter a DOI or PubMed ID." };
  }

  const isDoi = clean.includes("/") || clean.toLowerCase().startsWith("10.");
  const study = isDoi
    ? await fetchStudyByDoi(clean)
    : await fetchStudyByPubmedId(clean);

  if (!study) {
    return {
      study: null,
      error: "Could not find a matching study on Crossref or PubMed.",
    };
  }
  return { study };
}

export async function createProtocolAction(formData: FormData) {
  await requireAdmin();

  const studyTitle = String(formData.get("studyTitle") ?? "").trim();
  const doi = String(formData.get("doi") ?? "").trim() || null;
  const pubmedId = String(formData.get("pubmedId") ?? "").trim() || null;
  const authorsRaw = String(formData.get("authors") ?? "").trim();
  const journalName = String(formData.get("journalName") ?? "").trim();
  const publicationYear = Number(formData.get("publicationYear")) || new Date().getFullYear();
  const abstract = String(formData.get("abstract") ?? "").trim();
  const studyUrl = String(formData.get("studyUrl") ?? "").trim();
  const sourceTypeRaw = String(formData.get("sourceType") ?? "MANUAL");
  const sourceType =
    sourceTypeRaw === "PUBMED_AUTO"
      ? StudySourceType.PUBMED_AUTO
      : sourceTypeRaw === "CROSSREF_AUTO"
        ? StudySourceType.CROSSREF_AUTO
        : StudySourceType.MANUAL;

  const tipTitle = String(formData.get("tipTitle") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const stepsRaw = String(formData.get("protocolSteps") ?? "").trim();
  const category = (String(formData.get("category") ?? "VISCERAL_METABOLIC") as TipCategory);
  const targetMetricTag = String(formData.get("targetMetricTag") ?? "OPTIMAL").trim();
  const status = (String(formData.get("status") ?? "PUBLISHED") as TipStatus);

  if (!studyTitle || !tipTitle || !summary) {
    throw new Error("Study title, protocol title, and summary are required.");
  }

  const authorsList = authorsRaw
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean);
  const stepsList = stepsRaw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  // Deduplicate existing study by DOI or PubMed ID if present
  let study =
    doi || pubmedId
      ? await prisma.journalStudy.findFirst({
          where: {
            OR: [
              ...(doi ? [{ doi }] : []),
              ...(pubmedId ? [{ pubmedId }] : []),
            ],
          },
        })
      : null;

  if (!study) {
    study = await prisma.journalStudy.create({
      data: {
        doi,
        pubmedId,
        title: studyTitle,
        authors: JSON.stringify(authorsList.length > 0 ? authorsList : ["Research Group"]),
        journalName: journalName || "Peer-Reviewed Journal",
        publicationYear,
        abstract: abstract || "Abstract pending.",
        studyUrl:
          studyUrl ||
          (doi
            ? `https://doi.org/${doi}`
            : pubmedId
              ? `https://pubmed.ncbi.nlm.nih.gov/${pubmedId}/`
              : "https://pubmed.ncbi.nlm.nih.gov/"),
        sourceType,
      },
    });
  }

  await prisma.healthTip.create({
    data: {
      title: tipTitle,
      slug: slugify(tipTitle),
      summary,
      protocolSteps: JSON.stringify(stepsList),
      category,
      targetMetricTag,
      status,
      studyId: study.id,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function updateTipAction(formData: FormData) {
  await requireAdmin();

  const id = String(formData.get("id") ?? "");
  const title = String(formData.get("title") ?? "").trim();
  const summary = String(formData.get("summary") ?? "").trim();
  const stepsRaw = String(formData.get("protocolSteps") ?? "").trim();
  const category = String(formData.get("category") ?? "OPTIMAL") as TipCategory;
  const targetMetricTag = String(formData.get("targetMetricTag") ?? "OPTIMAL").trim();
  const status = String(formData.get("status") ?? "PUBLISHED") as TipStatus;

  const stepsList = stepsRaw
    .split("\n")
    .map((s) => s.trim())
    .filter(Boolean);

  await prisma.healthTip.update({
    where: { id },
    data: {
      title,
      summary,
      protocolSteps: JSON.stringify(stepsList),
      category,
      targetMetricTag,
      status,
    },
  });

  revalidatePath("/");
  revalidatePath("/admin");
}

export async function publishTipAction(id: string) {
  await requireAdmin();
  await prisma.healthTip.update({
    where: { id },
    data: { status: TipStatus.PUBLISHED },
  });
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function deleteTipAction(id: string) {
  await requireAdmin();
  await prisma.healthTip.delete({ where: { id } });
  revalidatePath("/");
  revalidatePath("/admin");
}

export async function triggerPubmedIngestAction(keyword: string) {
  await requireAdmin();
  const query = keyword.trim() || "visceral fat exercise";
  const studies = await searchPubmedStudies(query, 3);
  let inserted = 0;

  for (const item of studies) {
    const existing = await prisma.journalStudy.findFirst({
      where: {
        OR: [
          ...(item.pubmedId ? [{ pubmedId: item.pubmedId }] : []),
          ...(item.doi ? [{ doi: item.doi }] : []),
        ],
      },
    });
    if (existing) continue;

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
        sourceType: StudySourceType.PUBMED_AUTO,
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
          "Review study methodology and sample demographics in the attached abstract.",
          "Add concrete actionable protocol steps before publishing.",
        ]),
        category: TipCategory.VISCERAL_METABOLIC,
        targetMetricTag: "OPTIMAL",
        status: TipStatus.NEEDS_REVIEW,
        studyId: createdStudy.id,
      },
    });
    inserted += 1;
  }

  revalidatePath("/admin");
  return { inserted };
}

export async function ensureAdminSession() {
  const session = await auth();
  if (!session?.user) {
    redirect("/admin/login");
  }
  return session.user;
}
