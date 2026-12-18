/**
 * Blood testing content, transcribed from the HD Blood Clinic
 * "Advanced TRT XL Blood Test" graphic. Panel name, category names, category
 * counts and every biomarker are as published. Some markers appear in more
 * than one category on the original graphic; that is preserved here.
 *
 * Each biomarker carries a short, neutral, general-knowledge note on what it
 * is. These are NOT reference ranges or interpretations: results must be
 * reviewed with an appropriately qualified professional.
 */

export type Biomarker = { name: string; about: string };
export type BiomarkerCategory = {
  id: string;
  name: string;
  count: number;
  overview: string;
  markers: Biomarker[];
};

export const bloodBrand = {
  name: "HD Blood Clinic",
  motto: ["Know your blood.", "Know your body."],
};

export const trtXl = {
  slug: "advanced-trt-xl",
  name: "Advanced TRT XL Blood Test",
  shortName: "Advanced TRT XL",
  biomarkers: 64,
  /** Not supplied: shown as "price on request / to be confirmed". */
  price: null as number | null,
  summary:
    "Our most comprehensive TRT test, providing a detailed insight into hormones, health, metabolic function and overall wellbeing.",
};

export const categories: BiomarkerCategory[] = [
  {
    id: "hormones",
    name: "Hormones",
    count: 16,
    overview:
      "Sex hormones, the binding proteins that carry them, pituitary signals, adrenal and thyroid hormones.",
    markers: [
      { name: "Testosterone", about: "The main male sex hormone, also present in women. This is the total amount in the blood." },
      { name: "Free Testosterone", about: "The portion of testosterone not bound to proteins and available to the body's tissues." },
      { name: "SHBG", about: "Sex hormone binding globulin, a protein that binds testosterone and oestradiol in the blood." },
      { name: "Albumin", about: "The most abundant blood protein. It also loosely carries hormones, which is why it's included here." },
      { name: "Oestradiol", about: "The main form of oestrogen, present in both men and women." },
      { name: "Progesterone", about: "A steroid hormone, best known for its role in the female reproductive cycle." },
      { name: "LH", about: "Luteinising hormone, a pituitary hormone that signals the testes or ovaries." },
      { name: "FSH", about: "Follicle stimulating hormone, a pituitary hormone involved in reproductive function." },
      { name: "DHEA-S", about: "A hormone made mainly by the adrenal glands; a building block for other sex hormones." },
      { name: "Prolactin", about: "A pituitary hormone best known for its role in milk production, measured in both men and women." },
      { name: "TSH", about: "Thyroid stimulating hormone, the pituitary signal that tells the thyroid to work." },
      { name: "Free T4", about: "Thyroxine, the main hormone produced by the thyroid gland." },
      { name: "Free T3", about: "Triiodothyronine, the active form of thyroid hormone." },
      { name: "Cortisol", about: "A hormone made by the adrenal glands, involved in the body's stress response. Levels vary through the day." },
      { name: "Sex Hormone Binding Globulin", about: "Listed in full on the original panel; see SHBG." },
      { name: "Anti-Thyroglobulin Antibodies", about: "Antibodies directed against thyroglobulin, a protein made by the thyroid." },
    ],
  },
  {
    id: "full-blood-count",
    name: "Full Blood Count",
    count: 20,
    overview:
      "Red cells, white cells and platelets, along with blood proteins, iron stores and a marker of inflammation.",
    markers: [
      { name: "Haemoglobin", about: "The oxygen-carrying protein inside red blood cells." },
      { name: "Red Blood Cell", about: "A count of the cells that carry oxygen around the body." },
      { name: "Haematocrit", about: "The proportion of your blood volume made up of red blood cells." },
      { name: "Mean Cell Volume (MCV)", about: "The average size of your red blood cells." },
      { name: "Mean Cell Haemoglobin (MCH)", about: "The average amount of haemoglobin in each red blood cell." },
      { name: "Mean Cell Haemoglobin Concentration (MCHC)", about: "The average concentration of haemoglobin within red blood cells." },
      { name: "Red Cell Distribution (RDW)", about: "How much your red blood cells vary in size." },
      { name: "Platelets", about: "Small cell fragments that help blood to clot." },
      { name: "Mean Platelet Volume (MPV)", about: "The average size of your platelets." },
      { name: "White Blood Cells", about: "The total count of immune cells in the blood." },
      { name: "Neutrophils", about: "The most common type of white blood cell." },
      { name: "Lymphocytes", about: "White blood cells that include B cells and T cells." },
      { name: "Monocytes", about: "A type of white blood cell involved in the immune response." },
      { name: "Eosinophils", about: "A type of white blood cell associated with allergic responses, among other roles." },
      { name: "Basophils", about: "The least common type of white blood cell." },
      { name: "C-Reactive Protein (CRP)", about: "A protein made by the liver that is used as a general marker of inflammation." },
      { name: "Albumin", about: "The most abundant protein in the blood, made by the liver." },
      { name: "Total Protein", about: "The combined amount of albumin and globulin proteins in the blood." },
      { name: "Globulin", about: "A group of blood proteins that includes antibodies and carrier proteins." },
      { name: "Ferritin", about: "A protein that stores iron; often used to reflect the body's iron stores." },
    ],
  },
  {
    id: "liver-kidney",
    name: "Liver & Kidney Health",
    count: 10,
    overview: "Markers associated with kidney function and liver processing, plus a lipid profile.",
    markers: [
      { name: "Urea", about: "A waste product of protein breakdown, filtered out by the kidneys." },
      { name: "Creatinine", about: "A waste product from normal muscle activity, filtered out by the kidneys." },
      { name: "eGFR (Caucasian Only)", about: "Estimated glomerular filtration rate, a calculation that estimates kidney filtering. Listed with this qualifier on the original panel." },
      { name: "Total Bilirubin", about: "A yellow pigment produced when red blood cells are broken down and processed by the liver." },
      { name: "Uric Acid", about: "A waste product formed when the body breaks down purines." },
      { name: "Cholesterol", about: "The total amount of cholesterol carried in the blood." },
      { name: "HDL Cholesterol", about: "High-density lipoprotein cholesterol." },
      { name: "LDL Cholesterol", about: "Low-density lipoprotein cholesterol." },
      { name: "Triglycerides", about: "A type of fat in the blood; levels can be affected by recent meals." },
      { name: "Non HDL Cholesterol", about: "Total cholesterol minus HDL cholesterol." },
    ],
  },
  {
    id: "cholesterol-lipids",
    name: "Cholesterol & Lipids",
    count: 6,
    overview: "A full lipid profile, including the cholesterol-to-HDL ratio.",
    markers: [
      { name: "Total Cholesterol", about: "The total amount of cholesterol carried in the blood." },
      { name: "HDL Cholesterol", about: "High-density lipoprotein cholesterol." },
      { name: "LDL Cholesterol", about: "Low-density lipoprotein cholesterol." },
      { name: "Non-HDL Cholesterol", about: "Total cholesterol minus HDL cholesterol." },
      { name: "Triglycerides", about: "A type of fat in the blood; levels can be affected by recent meals." },
      { name: "Cholesterol : HDL Ratio", about: "Total cholesterol divided by HDL cholesterol." },
    ],
  },
  {
    id: "metabolic",
    name: "Metabolic Health",
    count: 8,
    overview: "Blood sugar, electrolytes, minerals and two liver enzymes.",
    markers: [
      { name: "Glucose", about: "The amount of sugar in the blood at the time of the test." },
      { name: "Sodium", about: "An electrolyte involved in fluid balance and nerve and muscle function." },
      { name: "Potassium", about: "An electrolyte important for nerve and muscle function, including the heart." },
      { name: "Chloride", about: "An electrolyte that works with sodium to help maintain fluid balance." },
      { name: "Calcium", about: "A mineral needed for bones, muscles and nerves." },
      { name: "Magnesium", about: "A mineral involved in muscle and nerve function and energy production." },
      { name: "Alkaline Phosphatase (ALP)", about: "An enzyme found mainly in the liver and bones." },
      { name: "Alanine Transaminase (ALT)", about: "An enzyme found mainly in the liver." },
    ],
  },
  {
    id: "vitamins-minerals",
    name: "Vitamins & Minerals",
    count: 7,
    overview: "Key vitamins, iron status and calcium adjusted for albumin.",
    markers: [
      { name: "Vitamin D", about: "A vitamin made in the skin through sunlight and obtained from diet." },
      { name: "Vitamin B12", about: "A vitamin needed to make red blood cells and to keep the nervous system healthy." },
      { name: "Folate", about: "A B vitamin (B9) involved in making red blood cells." },
      { name: "Iron", about: "The amount of iron circulating in the blood." },
      { name: "Total Iron Binding Capacity (TIBC)", about: "How well the blood can carry iron." },
      { name: "Transferrin Saturation", about: "The percentage of the iron-transport protein transferrin that is carrying iron." },
      { name: "Adjusted Calcium", about: "Calcium corrected for albumin level, since much of calcium is carried by albumin." },
    ],
  },
  {
    id: "thyroid",
    name: "Thyroid Health",
    count: 3,
    overview: "The core thyroid markers: the pituitary signal and the two thyroid hormones.",
    markers: [
      { name: "TSH", about: "Thyroid stimulating hormone, the pituitary signal that tells the thyroid to work." },
      { name: "Free T4", about: "Thyroxine, the main hormone produced by the thyroid gland." },
      { name: "Free T3", about: "Triiodothyronine, the active form of thyroid hormone." },
    ],
  },
  {
    id: "inflammation",
    name: "Inflammation",
    count: 1,
    overview: "A general marker of inflammation in the body.",
    markers: [
      { name: "C-Reactive Protein (CRP)", about: "A protein made by the liver that is used as a general marker of inflammation." },
    ],
  },
  {
    id: "additional",
    name: "Additional Markers",
    count: 3,
    overview: "A muscle enzyme, a prostate marker and a thyroid antibody.",
    markers: [
      { name: "Creatine Kinase (CK)", about: "An enzyme found mainly in muscle. Levels can rise after hard training." },
      { name: "Prostate Specific Antigen (PSA)", about: "A protein produced by the prostate gland." },
      { name: "Anti-Thyroid Peroxidase Antibodies", about: "Antibodies directed against thyroid peroxidase, an enzyme in the thyroid." },
    ],
  },
];

/** The testing journey. Only step 1 and the 64-biomarker analysis are confirmed. */
export const process = [
  {
    title: "Enquire",
    body: "Get in touch by Instagram DM or the enquiry form, and you'll be guided to the right test.",
    confirmed: true,
  },
  {
    title: "Sample collection",
    body: "Your blood sample is collected.",
    confirmed: false,
    pending: "Collection method, location and any preparation (such as fasting)",
  },
  {
    title: "Laboratory analysis",
    body: "Your sample is analysed across all 64 biomarkers in the Advanced TRT XL panel.",
    confirmed: true,
    pending: "Laboratory and turnaround time",
  },
  {
    title: "Your results",
    body: "Results are returned to you, with interpretation through an appropriately qualified professional.",
    confirmed: false,
    pending: "How results are delivered and who reviews them",
  },
];
