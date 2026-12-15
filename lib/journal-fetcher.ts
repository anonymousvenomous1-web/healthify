export interface FetchedStudyMetadata {
  doi: string | null;
  pubmedId: string | null;
  title: string;
  authors: string[];
  journalName: string;
  publicationYear: number;
  abstract: string;
  studyUrl: string;
  sourceType: "PUBMED_AUTO" | "CROSSREF_AUTO";
}

function stripXmlTags(input: string): string {
  return input
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export async function fetchStudyByDoi(
  rawDoi: string
): Promise<FetchedStudyMetadata | null> {
  const doi = rawDoi
    .trim()
    .replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
  if (!doi) return null;

  const res = await fetch(
    `https://api.crossref.org/works/${encodeURIComponent(doi)}`,
    {
      headers: {
        "User-Agent": "Healthify/1.0 (mailto:research@healthify.app)",
      },
      cache: "no-store",
    }
  );
  if (!res.ok) return null;

  const payload = await res.json();
  const work = payload?.message;
  if (!work) return null;

  const title: string = Array.isArray(work.title)
    ? work.title[0] ?? "Untitled Study"
    : work.title ?? "Untitled Study";

  const authors: string[] = Array.isArray(work.author)
    ? work.author
        .slice(0, 8)
        .map(
          (a: { given?: string; family?: string }) =>
            [a.given, a.family].filter(Boolean).join(" ").trim()
        )
        .filter(Boolean)
    : [];

  const journalName: string = Array.isArray(work["container-title"])
    ? work["container-title"][0] ?? "Peer-Reviewed Journal"
    : work["container-title"] ?? "Peer-Reviewed Journal";

  const dateParts =
    work.published?.["date-parts"]?.[0] ??
    work["published-print"]?.["date-parts"]?.[0] ??
    work["published-online"]?.["date-parts"]?.[0];
  const publicationYear = Number(dateParts?.[0]) || new Date().getFullYear();

  const abstract = work.abstract
    ? stripXmlTags(String(work.abstract))
    : "Abstract not indexed in Crossref. Open the DOI link for the full publication text.";

  return {
    doi,
    pubmedId: null,
    title: stripXmlTags(title),
    authors: authors.length > 0 ? authors : ["Research Consortium"],
    journalName,
    publicationYear,
    abstract,
    studyUrl: `https://doi.org/${doi}`,
    sourceType: "CROSSREF_AUTO",
  };
}

export async function fetchStudyByPubmedId(
  rawPmid: string
): Promise<FetchedStudyMetadata | null> {
  const pmid = rawPmid.trim().replace(/[^0-9]/g, "");
  if (!pmid) return null;

  const summaryRes = await fetch(
    `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esummary.fcgi?db=pubmed&id=${pmid}&retmode=json`,
    { cache: "no-store" }
  );
  if (!summaryRes.ok) return null;

  const summaryJson = await summaryRes.json();
  const doc = summaryJson?.result?.[pmid];
  if (!doc || doc.error) return null;

  const title = stripXmlTags(doc.title ?? "Untitled PubMed Study");
  const authors: string[] = Array.isArray(doc.authors)
    ? doc.authors
        .slice(0, 8)
        .map((a: { name?: string }) => a.name ?? "")
        .filter(Boolean)
    : [];

  const journalName = doc.fulljournalname ?? doc.source ?? "PubMed Indexed Journal";
  const yearMatch = String(doc.pubdate ?? "").match(/\d{4}/);
  const publicationYear = yearMatch
    ? Number(yearMatch[0])
    : new Date().getFullYear();

  const articleIds: Array<{ idtype?: string; value?: string }> =
    Array.isArray(doc.articleids) ? doc.articleids : [];
  const doiEntry = articleIds.find((item) => item.idtype === "doi");
  const doi = doiEntry?.value ?? null;

  // Fetch abstract via efetch XML
  let abstract =
    "Abstract not available via PubMed summary. View full study on PubMed.";
  try {
    const efetchRes = await fetch(
      `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/efetch.fcgi?db=pubmed&id=${pmid}&retmode=xml`,
      { cache: "no-store" }
    );
    if (efetchRes.ok) {
      const xml = await efetchRes.text();
      const abstractMatches = [...xml.matchAll(/<AbstractText[^>]*>([\s\S]*?)<\/AbstractText>/gi)];
      if (abstractMatches.length > 0) {
        abstract = abstractMatches
          .map((m) => stripXmlTags(m[1]))
          .filter(Boolean)
          .join(" ");
      }
    }
  } catch {
    // Fallback to summary message if efetch fails
  }

  return {
    doi,
    pubmedId: pmid,
    title,
    authors: authors.length > 0 ? authors : ["PubMed Authors"],
    journalName,
    publicationYear,
    abstract,
    studyUrl: `https://pubmed.ncbi.nlm.nih.gov/${pmid}/`,
    sourceType: "PUBMED_AUTO",
  };
}

export async function searchPubmedStudies(
  keyword: string,
  limit = 4
): Promise<FetchedStudyMetadata[]> {
  const query = `${keyword} AND (Clinical Trial[Publication Type] OR Meta-Analysis[Publication Type])`;
  const searchUrl = `https://eutils.ncbi.nlm.nih.gov/entrez/eutils/esearch.fcgi?db=pubmed&term=${encodeURIComponent(
    query
  )}&retmax=${limit}&sort=relevance&retmode=json`;

  const searchRes = await fetch(searchUrl, { cache: "no-store" });
  if (!searchRes.ok) return [];

  const searchJson = await searchRes.json();
  const idList: string[] = searchJson?.esearchresult?.idlist ?? [];
  if (idList.length === 0) return [];

  const results: FetchedStudyMetadata[] = [];
  for (const pmid of idList) {
    const study = await fetchStudyByPubmedId(pmid);
    if (study) results.push(study);
  }
  return results;
}
