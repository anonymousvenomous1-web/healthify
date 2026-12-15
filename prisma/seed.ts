import "dotenv/config";
import { PrismaClient, StudySourceType, TipCategory, TipStatus } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcryptjs";

const connectionString = process.env.DATABASE_URL;
const isLocal =
  !connectionString ||
  connectionString.includes("localhost") ||
  connectionString.includes("127.0.0.1");

const adapter = new PrismaPg({
  connectionString,
  ssl: isLocal ? undefined : { rejectUnauthorized: false },
});
const prisma = new PrismaClient({ adapter });

async function main() {
  const adminEmail = process.env.ADMIN_SEED_EMAIL ?? "admin@healthify.app";
  const adminPassword = process.env.ADMIN_SEED_PASSWORD ?? "HealthifyAdmin2025!";
  const passwordHash = await bcrypt.hash(adminPassword, 12);

  await prisma.adminUser.upsert({
    where: { email: adminEmail },
    update: { passwordHash, name: "Healthify Clinical Admin" },
    create: {
      email: adminEmail,
      passwordHash,
      name: "Healthify Clinical Admin",
    },
  });

  const studies = [
    {
      doi: "10.1097/00042752-199510000-00003",
      pubmedId: "7496846",
      title: "Fat-free mass index in users and nonusers of anabolic-androgenic steroids",
      authors: JSON.stringify(["Kouri EM", "Pope HG Jr", "Katz DL", "Oliva P"]),
      journalName: "Clinical Journal of Sport Medicine",
      publicationYear: 1995,
      abstract:
        "To evaluate fat-free mass index (FFMI) as an objective measure of muscularity independent of height, 157 male athletes (83 steroid users and 74 nonusers) were assessed via skinfold anthropometry and hydrostatic weighing. Among nonusers, normalized FFMI averaged 21.8 kg/m2 with an upper physiological boundary near 25.0 kg/m2, demonstrating that BMI alone misclassifies muscular individuals as overweight.",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/7496846/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "Track FFMI Over Scale BMI for Hypertrophy",
        slug: "track-ffmi-over-scale-bmi",
        summary:
          "Use Fat-Free Mass Index (LBM / height^2) alongside waist-to-height ratio to separate lean myofibrillar hypertrophy from excess adiposity.",
        protocolSteps: JSON.stringify([
          "Measure height, weight, and neck/waist/hip circumferences every 14 days under fasted morning conditions.",
          "Target a steady lean mass accrual rate of 0.25–0.5% of body weight per week during a lean bulk.",
          "Evaluate progress using FFMI (healthy athletic target: 20–24 kg/m2 for men, 16–20 kg/m2 for women) rather than raw BMI.",
        ]),
        category: TipCategory.HYPERTROPHY,
        targetMetricTag: "OPTIMAL",
        status: TipStatus.PUBLISHED,
      },
    },
    {
      doi: "10.3945/ajcn.115.119339",
      pubmedId: "26817506",
      title:
        "Higher compared with lower dietary protein during an energy deficit combined with intense exercise promotes greater lean mass gain and fat mass loss: a randomized trial",
      authors: JSON.stringify(["Longland TM", "Oikawa SY", "Mitchell CJ", "Devries MC", "Phillips SM"]),
      journalName: "The American Journal of Clinical Nutrition",
      publicationYear: 2016,
      abstract:
        "Forty young men underwent a 4-week 40% energy deficit combined with high-intensity interval and resistance training, randomized to 1.2 g/kg/d or 2.4 g/kg/d protein. The higher-protein group gained 1.2 kg of lean body mass while losing 4.8 kg of fat mass, demonstrating simultaneous body recomposition during caloric restriction.",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/26817506/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "High-Protein Energy Deficit for Body Recomposition",
        slug: "high-protein-recomposition-protocol",
        summary:
          "Pair a moderate caloric deficit with 2.0–2.4 g/kg/day of protein and progressive resistance training to preserve or build lean mass while mobilizing fat stores.",
        protocolSteps: JSON.stringify([
          "Set daily protein intake between 2.0 and 2.4 g per kg of body weight (or ~2.2 g/kg of Lean Body Mass).",
          "Maintain a controlled 300–500 kcal daily deficit below TDEE to avoid metabolic adaptation.",
          "Perform 3–4 weekly progressive resistance sessions targeting major compound movement patterns.",
        ]),
        category: TipCategory.NUTRITION,
        targetMetricTag: "RECOMP",
        status: TipStatus.PUBLISHED,
      },
    },
    {
      doi: "10.1111/j.1467-789X.2011.00952.x",
      pubmedId: "22106927",
      title:
        "Waist-to-height ratio is a better screening tool than waist circumference and BMI for adult cardiometabolic risk factors: systematic review and meta-analysis",
      authors: JSON.stringify(["Ashwell M", "Gunn P", "Gibson S"]),
      journalName: "Obesity Reviews",
      publicationYear: 2012,
      abstract:
        "Meta-analysis of 31 studies encompassing over 300,000 adults across diverse ethnic groups demonstrated that waist-to-height ratio (WHtR) had significantly greater discriminatory power than BMI and waist circumference for hypertension, type 2 diabetes, and cardiovascular outcomes, supporting the clinical boundary message: keep your waist to less than half your height (WHtR < 0.50).",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/22106927/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "Keep Waist-to-Height Ratio Below 0.50",
        slug: "waist-to-height-ratio-below-050",
        summary:
          "Central adiposity drives cardiometabolic risk far more strongly than total weight. Reducing waist circumference below half your height is a primary longevity lever.",
        protocolSteps: JSON.stringify([
          "Measure waist circumference at the midpoint between the lowest rib and iliac crest after normal expiration.",
          "Prioritize soluble fiber (25–35 g/day) and minimize refined liquid sugars to lower hepatic and visceral fat.",
          "Add 15–20 minutes of post-prandial walking after your largest daily meal to blunt glycemic excursions.",
        ]),
        category: TipCategory.VISCERAL_METABOLIC,
        targetMetricTag: "HIGH_VISCERAL_FAT",
        status: TipStatus.PUBLISHED,
      },
    },
    {
      doi: "10.1111/obr.12406",
      pubmedId: "27213481",
      title:
        "A systematic review and meta-analysis on the effects of exercise training versus hypocaloric diet: distinct effects on body weight and visceral adipose tissue",
      authors: JSON.stringify(["Verheggen RJ", "Maessen MF", "Green DJ", "Hermus AR", "Hopman MT", "Thijssen DH"]),
      journalName: "Obesity Reviews",
      publicationYear: 2016,
      abstract:
        "Evaluating 117 studies, both hypocaloric diet and exercise training reduced visceral adipose tissue (VAT). While diet produced greater total weight loss, exercise training produced a larger relative reduction in visceral fat per kilogram of weight lost (6.1% vs 1.1% per kg), even in the absence of substantial scale weight change.",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/27213481/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "Prioritize Aerobic Volume to Mobilize Visceral Fat",
        slug: "aerobic-volume-visceral-fat-mobilization",
        summary:
          "Structured aerobic exercise selectively strips metabolically active visceral adipose tissue at a higher rate per kilogram lost than caloric restriction alone.",
        protocolSteps: JSON.stringify([
          "Accumulate 150–240 minutes per week of Zone 2 aerobic training (65–75% HRmax).",
          "Combine with a modest 250–400 kcal dietary deficit for synergistic visceral fat clearance.",
          "Re-evaluate Visceral Fat Rating and WHtR every 4 weeks rather than relying on daily scale fluctuations.",
        ]),
        category: TipCategory.VISCERAL_METABOLIC,
        targetMetricTag: "HIGH_VISCERAL_FAT",
        status: TipStatus.PUBLISHED,
      },
    },
    {
      doi: "10.1001/jamanetworkopen.2018.3605",
      pubmedId: "30646252",
      title:
        "Association of Cardiorespiratory Fitness With Long-term Mortality Among Adults Undergoing Exercise Treadmill Testing",
      authors: JSON.stringify(["Mandsager K", "Harb S", "Cremer P", "Phelan D", "Nissen SE", "Jaber W"]),
      journalName: "JAMA Network Open",
      publicationYear: 2018,
      abstract:
        "In a retrospective cohort of 122,007 patients followed for a median of 8.4 years, cardiorespiratory fitness (VO2 max) was inversely associated with all-cause mortality with no observed upper limit of benefit. Moving from the lowest quartile to above-average fitness conferred a larger survival advantage than any traditional clinical risk factor.",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/30646252/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "Build Above-Average VO2 Max as a Mortality Buffer",
        slug: "vo2-max-longevity-buffer",
        summary:
          "Cardiorespiratory fitness is the single strongest modifiable predictor of all-cause longevity, with risk reductions continuing into the Elite/Superior percentiles.",
        protocolSteps: JSON.stringify([
          "Establish a baseline VO2 max estimate using your resting heart rate and activity rating.",
          "Anchor 80% of weekly cardio volume in conversational Zone 2 to expand mitochondrial density and stroke volume.",
          "Monitor resting heart rate trends monthly—a 3–5 bpm drop signals positive cardiac remodeling.",
        ]),
        category: TipCategory.CARDIO_VO2,
        targetMetricTag: "LOW_VO2_MAX",
        status: TipStatus.PUBLISHED,
      },
    },
    {
      doi: "10.1249/mss.0b013e3180304570",
      pubmedId: "17414804",
      title: "Aerobic high-intensity intervals improve VO2max more than moderate training",
      authors: JSON.stringify(["Helgerud J", "Hoydal K", "Wang E", "Karlsen T", "Berg P", "Bjerkaas M", "Simonsen T", "Helgesen C", "Hjorth N", "Bach R", "Hoff J"]),
      journalName: "Medicine & Science in Sports & Exercise",
      publicationYear: 2007,
      abstract:
        "Forty healthy, nonsmoking men were randomized to four endurance protocols 3 days/week for 8 weeks. High-intensity aerobic interval training (4 x 4 min at 90–95% HRmax with 3 min active recovery at 70% HRmax) increased VO2 max by 7.2% and stroke volume by 10%, significantly outperforming continuous moderate-intensity running.",
      studyUrl: "https://pubmed.ncbi.nlm.nih.gov/17414804/",
      sourceType: StudySourceType.MANUAL,
      tip: {
        title: "Norwegian 4x4 Interval Protocol for VO2 Max",
        slug: "norwegian-4x4-vo2-max-protocol",
        summary:
          "Once-to-twice weekly 4x4 minute intervals at 90–95% max heart rate maximally stimulate cardiac stroke volume and raise VO2 max faster than steady-state cardio alone.",
        protocolSteps: JSON.stringify([
          "Warm up for 10 minutes at 60–70% HRmax.",
          "Perform 4 intervals of 4 minutes at 90–95% HRmax (hard, sustainable pace—not an all-out sprint).",
          "Recover actively for 3 minutes at 65–70% HRmax between each interval, then cool down for 5 minutes.",
        ]),
        category: TipCategory.CARDIO_VO2,
        targetMetricTag: "LOW_VO2_MAX",
        status: TipStatus.PUBLISHED,
      },
    },
  ];

  for (const entry of studies) {
    const study = await prisma.journalStudy.upsert({
      where: { doi: entry.doi },
      update: {
        title: entry.title,
        authors: entry.authors,
        journalName: entry.journalName,
        publicationYear: entry.publicationYear,
        abstract: entry.abstract,
        studyUrl: entry.studyUrl,
      },
      create: {
        doi: entry.doi,
        pubmedId: entry.pubmedId,
        title: entry.title,
        authors: entry.authors,
        journalName: entry.journalName,
        publicationYear: entry.publicationYear,
        abstract: entry.abstract,
        studyUrl: entry.studyUrl,
        sourceType: entry.sourceType,
      },
    });

    await prisma.healthTip.upsert({
      where: { slug: entry.tip.slug },
      update: {
        title: entry.tip.title,
        summary: entry.tip.summary,
        protocolSteps: entry.tip.protocolSteps,
        category: entry.tip.category,
        targetMetricTag: entry.tip.targetMetricTag,
        status: entry.tip.status,
        studyId: study.id,
      },
      create: {
        title: entry.tip.title,
        slug: entry.tip.slug,
        summary: entry.tip.summary,
        protocolSteps: entry.tip.protocolSteps,
        category: entry.tip.category,
        targetMetricTag: entry.tip.targetMetricTag,
        status: entry.tip.status,
        studyId: study.id,
      },
    });
  }

  console.log("Seeded AdminUser and 6 peer-reviewed JournalStudy + HealthTip records.");
}

main()
  .catch((err) => {
    console.error("Seed error:", err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
