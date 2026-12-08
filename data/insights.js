// Sourced content for trends, sponsorship and immigration support.
// Every item carries a source URL and the date VAYA checked it. Do not add unsourced claims.
export const INSIGHTS_CHECKED = '2026-12-07';

// "Where talent is in demand": field -> country, each backed by an official list or page.
export const demandTrends = [
  {
    field: 'Mechanical engineering', country: 'DE', countryName: 'Germany',
    claim: 'Engineers are a named in-demand profession. Make it in Germany reports over 76,000 engineering vacancies went unfilled in 2025, with demand in automation, automotive and machine building.',
    route: 'EU Blue Card (Academic STEM professionals count as a shortage occupation, lower salary threshold of EUR 45,934.20 in 2026 with BA approval)',
    sourceLabel: 'Make it in Germany: Engineers', source: 'https://www.make-it-in-germany.com/en/working-in-germany/professions-in-demand/engineers',
    extraLabel: 'Make it in Germany: EU Blue Card', extra: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card',
    checked: '2026-12-07',
  },
  {
    field: 'Mechanical engineering', country: 'CA', countryName: 'Canada',
    claim: 'Mechanical engineers (NOC 21301) are listed in the STEM category for Express Entry category-based rounds.',
    route: 'Express Entry, STEM category-based selection',
    sourceLabel: 'IRCC: Category-based selection', source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/submit-profile/rounds-invitations/category-based-selection.html',
    checked: '2026-12-07',
  },
  {
    field: 'Mechanical and electrical engineering', country: 'IE', countryName: 'Ireland',
    claim: 'Mechanical engineers (SOC 2122) and electrical engineers (SOC 2123) are on the Critical Skills Occupations List, effective 13 May 2026.',
    route: 'Critical Skills Employment Permit',
    sourceLabel: 'DETE: Critical Skills Occupations List', source: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/highly-skilled-eligible-occupations-list/critical%20skills%20occupations%20list.html',
    checked: '2026-12-07',
  },
  {
    field: 'Software engineering', country: 'IE', countryName: 'Ireland',
    claim: 'Programmers and software development professionals (SOC 2136) are on the Critical Skills Occupations List.',
    route: 'Critical Skills Employment Permit',
    sourceLabel: 'DETE: Critical Skills Occupations List', source: 'https://enterprise.gov.ie/en/what-we-do/workplace-and-skills/employment-permits/employment-permit-eligibility/highly-skilled-eligible-occupations-list/critical%20skills%20occupations%20list.html',
    checked: '2026-12-07',
  },
  {
    field: 'Software and mechanical engineering', country: 'AU', countryName: 'Australia',
    claim: 'Software Engineer (ANZSCO 261313) and Mechanical Engineer (ANZSCO 233512) are on the Core Skills Occupation List.',
    route: 'Skills in Demand visa (subclass 482), Core Skills stream',
    sourceLabel: 'Home Affairs: Core Skills Occupation List (PDF)', source: 'https://immi.homeaffairs.gov.au/Documents/core-sol.pdf',
    checked: '2026-12-07',
  },
  {
    field: 'IT and software', country: 'DE', countryName: 'Germany',
    claim: 'IT specialists are a named in-demand profession. IT professionals without a degree can qualify for the EU Blue Card with 3 years of experience in the past 7 and a salary of at least EUR 45,934.20 (2026).',
    route: 'EU Blue Card',
    sourceLabel: 'Make it in Germany: EU Blue Card', source: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card',
    checked: '2026-12-07',
  },
  {
    field: 'IT professionals', country: 'GB', countryName: 'United Kingdom',
    claim: 'IT professional remained the most common occupation for Skilled Worker main applicants (4,557 grants, year ending September 2026), even as those grants fell 10%.',
    route: 'Skilled Worker visa',
    sourceLabel: 'Home Office: Why do people come to the UK? Work (YE Sep 2026)', source: 'https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/why-do-people-come-to-the-uk-work',
    checked: '2026-12-07',
  },
  {
    field: 'Healthcare and nursing', country: 'CA', countryName: 'Canada',
    claim: 'Healthcare and social services occupations, including registered nurses (NOC 31301), are an Express Entry category.',
    route: 'Express Entry, healthcare category-based selection',
    sourceLabel: 'IRCC: Category-based selection', source: 'https://www.canada.ca/en/immigration-refugees-citizenship/services/immigrate-canada/express-entry/submit-profile/rounds-invitations/category-based-selection.html',
    checked: '2026-12-07',
  },
  {
    field: 'Biological science and design', country: 'GB', countryName: 'United Kingdom',
    claim: 'Biological scientists (SOC 2112) and graphic and multimedia designers (SOC 2142) are on the Immigration Salary List, but most entries are scheduled for removal on 31 December 2026.',
    route: 'Skilled Worker visa, reduced salary threshold',
    sourceLabel: 'GOV.UK: Appendix Immigration Salary List', source: 'https://www.gov.uk/guidance/immigration-rules/immigration-rules-appendix-immigration-salary-list',
    checked: '2026-12-07',
  },
  {
    field: 'Top graduates (any field)', country: 'AE', countryName: 'United Arab Emirates',
    claim: 'Bachelor graduates of a top-100 world university (ranking recognised by the UAE Ministry of Education) with a GPA of 3.5 or more, within 2 years of graduating, can apply for a 10-year Golden Residence.',
    route: 'Golden Residence, outstanding graduates',
    sourceLabel: 'ICP: UAE Golden Residency', source: 'https://icp.gov.ae/en/services/uae-golden-residency/',
    checked: '2026-12-07',
  },
];

// Public sponsorship data points, each dated and sourced.
export const sponsorshipFacts = [
  {
    stat: '142,596 entries / 127,320 organisations',
    label: 'UK Register of licensed sponsors (Worker and Temporary Worker), register dated 7 December 2026. 122,005 organisations are licensed on the Skilled Worker route.',
    note: 'Counted by VAYA from the official CSV. One organisation can appear on several routes.',
    sourceLabel: 'GOV.UK: Register of licensed sponsors', source: 'https://www.gov.uk/government/publications/register-of-licensed-sponsors-workers',
    asOf: '2026-12-07',
  },
  {
    stat: '56,521 Skilled Worker visas',
    label: 'Granted in the year ending September 2026, down 27% on the previous year (25,046 main applicants, 31,475 dependants).',
    sourceLabel: 'Home Office: Immigration system statistics, YE Sep 2026', source: 'https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/why-do-people-come-to-the-uk-work',
    asOf: '2026-11-26',
  },
  {
    stat: '5,194 sponsor licences revoked',
    label: 'Skilled Worker sponsor licences revoked in the year ending September 2026, up from 1,856 a year earlier. Sponsor status can change, so check the register before relying on it.',
    sourceLabel: 'Home Office: Immigration system statistics, YE Sep 2026', source: 'https://www.gov.uk/government/statistics/immigration-system-statistics-year-ending-september-2026/why-do-people-come-to-the-uk-work',
    asOf: '2026-11-26',
  },
];

// Immigration support: exact document checklists from official pages, plus where appointments are booked.
export const visaRoutes = [
  {
    id: 'gb-skilled-worker', country: 'GB', countryName: 'United Kingdom', name: 'Skilled Worker visa',
    source: 'https://www.gov.uk/skilled-worker-visa/documents-you-must-provide', sourceLabel: 'GOV.UK: Documents you will need',
    checked: '2026-12-07',
    documents: [
      {item: 'Certificate of sponsorship reference number (from your employer)', required: true},
      {item: 'Proof of your knowledge of English', required: true},
      {item: 'Valid passport or other identity and nationality document', required: true},
      {item: 'Your job title and annual salary', required: true},
      {item: "Your job's occupation code", required: true},
      {item: "Employer name and sponsor licence number (on your certificate of sponsorship)", required: true},
      {item: 'Bank statements showing personal savings, unless your sponsor certifies maintenance', required: false},
      {item: 'Proof of relationship for a partner or children applying with you', required: false},
      {item: 'Tuberculosis test results if you are from a listed country', required: false},
      {item: 'Criminal record certificate for education, healthcare, therapy or social services jobs', required: false},
      {item: 'ATAS certificate if your PhD-level research is in a sensitive subject', required: false},
      {item: 'Certified translations of any document not in English or Welsh', required: false},
    ],
    appointment: {
      how: 'Apply online, then either verify identity in the UK Immigration: ID Check app or book biometrics at a visa application centre. GOV.UK says most centres offer free appointments within 5 working days and a decision usually takes 3 weeks after you apply and give biometrics.',
      portalLabel: 'GOV.UK: Apply from outside the UK', portal: 'https://www.gov.uk/skilled-worker-visa/apply-from-outside-the-uk',
      prepDays: 21,
    },
  },
  {
    id: 'de-blue-card', country: 'DE', countryName: 'Germany', name: 'EU Blue Card (national visa)',
    source: 'https://uk.diplo.de/uk-en/02/2449360-2449360', sourceLabel: 'German Missions in the UK: EU Blue Card checklist',
    extraSource: 'https://www.make-it-in-germany.com/en/visa-residence/types/eu-blue-card', extraLabel: 'Make it in Germany: EU Blue Card requirements',
    checked: '2026-12-07',
    note: 'Checklist shown is the German Missions in the UK version. Each German mission publishes its own list, so check the mission for where you live.',
    documents: [
      {item: 'VIDEX national visa application form, printed with barcode page and signed', required: true},
      {item: 'Passport issued in the last 10 years, valid 6+ months, with 2 consecutive blank pages, plus a copy of the bio page', required: true},
      {item: 'Current residence permit for the country you apply from, plus a copy (non-nationals)', required: true},
      {item: '2 biometric passport photos, 35 x 45 mm', required: true},
      {item: "Employer's declaration (Erklärung zum Beschäftigungsverhältnis) completed by your German employer", required: true},
      {item: 'Original or certified degree certificate, with certified translation if not in German, English or French, plus a copy', required: true},
      {item: 'anabin printouts showing your degree and university are comparable, or a ZAB Statement of Comparability', required: true},
      {item: 'Health insurance cover comparable to German statutory insurance', required: true},
      {item: 'Academic and professional CV', required: true},
      {item: 'Federal Employment Agency pre-approval, if you have one', required: false},
      {item: 'IT professionals without a degree: reference letters covering the last 7 years', required: false},
    ],
    appointment: {
      how: 'Apply through the German mission responsible for where you live, or its service provider (in the UK, TLScontact). Many missions also accept Blue Card applications on the Consular Services Portal of the Federal Foreign Office.',
      portalLabel: 'Federal Foreign Office: Consular Services Portal', portal: 'https://digital.diplo.de/visa',
      prepDays: 56,
    },
  },
  {
    id: 'ae-golden-graduate', country: 'AE', countryName: 'United Arab Emirates', name: 'Golden Visa, outstanding graduates (top-100 university route)',
    source: 'https://icp.gov.ae/en/services/uae-golden-residency/', sourceLabel: 'ICP: UAE Golden Residency guide',
    extraSource: 'https://www.added.gov.ae/en/live/long-term-residency/abu-dhabi-golden-visa/for-students/for-university-graduates', extraLabel: 'Abu Dhabi DED: Golden Visa for university graduates',
    checked: '2026-12-07',
    note: 'Criteria: bachelor degree from a top-100 world university (ranking recognised by the UAE Ministry of Education), cumulative GPA 3.5 or equivalent, graduated no more than 2 years ago, degree attested by the Ministry of Education.',
    documents: [
      {item: 'Passport valid for at least 6 months', required: true},
      {item: 'Personal photo', required: true},
      {item: 'Bachelor degree certificate from a top-100 world university', required: true},
      {item: 'Official transcripts showing a cumulative GPA of 3.5 or equivalent', required: true},
      {item: 'Equivalency / attestation of the degree by the UAE Ministry of Education', required: true},
      {item: 'Valid UAE health insurance policy (for the entry visa to complete the process)', required: true},
      {item: 'UAE residency permit copy, if you already hold one', required: false},
    ],
    appointment: {
      how: 'Apply online via ICP smart services (or GDRFA in Dubai, or the Abu Dhabi Residents Office for Abu Dhabi nominations). ICP grants eligible applicants outside the UAE a 6-month multiple-entry visa to finish the process.',
      portalLabel: 'ICP smart services', portal: 'https://smartservices.icp.gov.ae/',
      prepDays: 30,
    },
  },
];

export const uaeGolden = {
  title: 'UAE Golden Visa for outstanding graduates',
  duration: '10-year renewable residence, no sponsor needed (ICP)',
  criteria: [
    'Bachelor degree from a university ranked in the world top 100, per the international ranking recognised by the UAE Ministry of Education',
    'Cumulative GPA of at least 3.5, or equivalent',
    'Graduated no more than 2 years before applying',
    'Degree attested (equivalency) by the UAE Ministry of Education',
  ],
  uaeGrads: 'Graduates of UAE universities: Category A universities need GPA 3.5+, Category B need 3.8+, also within 2 years and attested.',
  benefits: ['Long-term renewable residence valid for 5 or 10 years depending on category', 'No sponsor needed', 'Can stay outside the UAE longer than the usual 6 months', 'Can sponsor spouse and children'],
  notVerified: [
    'Which ranking edition (QS, THE, etc.) the Ministry of Education uses for "top 100". Check the Ministry list before applying.',
    'Total cost. ICP lists service fees for the entry visa step, but the full cost of attestation, insurance and Emirates ID depends on your case, so VAYA does not quote a total.',
    'Processing time. No official timeline is published on the pages we checked.',
  ],
  sources: [
    {label: 'ICP: UAE Golden Residency guide (updated 10 Sep 2026)', url: 'https://icp.gov.ae/en/services/uae-golden-residency/'},
    {label: 'u.ae: Golden visa (updated 28 Jul 2026)', url: 'https://u.ae/en/information-and-services/visa-and-emirates-id/residence-visas/golden-visa'},
    {label: 'GDRFA Dubai: Golden residence for top students and graduates', url: 'https://www.gdrfad.gov.ae/en/services/8ea80dad-f43e-11eb-0320-0050569629e8'},
    {label: 'ICP: Golden Residency visa for graduates of universities outside the UAE', url: 'https://icp.gov.ae/en/services-details/?serviceid=68f5bb848c587a0011cb16b5'},
  ],
  checked: '2026-12-07',
};
