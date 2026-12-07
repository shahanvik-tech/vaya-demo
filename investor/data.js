import { countryDossiers } from '../data/countries.js';

export const DEMO_TODAY = '2026-12-08';
export const stages = ['Discovered', 'Saved', 'Applied', 'Interview', 'Offer', 'Work authorization', 'Relocation', 'Hired'];
export const sponsorship = {
  confirmed: ['Confirmed sponsorship', 'Sample posting text states sponsorship is offered'],
  historical: ['Historical evidence', 'Sample record: employer made international hires in the last 24 months (fictional evidence, source URL placeholder)'],
  unavailable: ['Sponsorship unavailable', 'Sample posting excludes sponsorship'],
  unknown: ['Unknown', 'Not enough evidence'],
};

export const candidates = [
  { id: 'alex', name: 'Alex Sample', headline: 'UTD intern seeker', citizenship: 'US', residence: 'Richardson, TX, US',
    authorization: 'US citizen', authorizedCountries: ['US'], expiry: '', degree: 'bachelor', education: 'BS Finance and Data Analytics, UT Dallas',
    graduation: '2027-05', graduationStatus: 'Expected', skills: ['Excel', 'SQL', 'financial modeling', 'Python basics'],
    roles: ['finance analyst intern', 'data analyst intern'], type: 'Internship', destinations: [], anywhere: true,
    timeline: 'Summer 2027', start: '2027-06-01' },
  { id: 'maya', name: 'Maya Sample', headline: 'Recent grad', citizenship: 'CA', residence: 'Austin, TX, US',
    authorization: 'US work authorization: Not stated in demo', authorizedCountries: [], expiry: '', degree: 'master', education: 'MS Data Science, Example State University',
    graduation: '2026-05', graduationStatus: 'Graduated', skills: ['Python', 'SQL', 'dashboards', 'A/B testing'],
    roles: ['data analyst', 'analytics engineer'], type: 'Full-time', destinations: ['GB', 'DE', 'SG'], anywhere: false,
    timeline: 'Within 6 months', start: '2027-01-11' },
  { id: 'daniel', name: 'Daniel Sample', headline: 'International grad near OPT expiry', citizenship: 'BR', residence: 'Dallas, TX, US',
    authorization: 'F-1 post-completion OPT (fictional)', authorizedCountries: ['US'], expiry: '2027-03-15', degree: 'bachelor', education: 'BS Finance, UT Dallas',
    graduation: '2026-05', graduationStatus: 'Graduated', skills: ['financial modeling', 'valuation', 'Excel', 'Portuguese', 'English', 'Spanish (intermediate)'],
    roles: ['finance analyst', 'operations analyst'], type: 'Full-time', destinations: [], anywhere: true,
    timeline: 'Start within 3 months', start: '2027-02-01' },
];

export const employer = {
  name: 'Northwind Analytics', vacancyId: 'northwind',
  relocation: 'Sample relocation planning and arrival support.',
};

const rows = [
  ['northwind', 'GB', 'London', 'Finance Analyst Intern', employer.name, 'Internship', 'confirmed', ['Excel', 'SQL', 'financial modeling'], 2200, 'month', '2027-02-12'],
  ['rhine', 'DE', 'Berlin', 'Data Analyst', 'Rhine Metric Works', 'Full-time', 'confirmed', ['Python', 'SQL', 'dashboards'], 54000, 'year', '2027-01-20'],
  ['meridian', 'SG', 'Singapore', 'Analytics Engineer', 'Meridian Orchard Labs', 'Full-time', 'historical', ['Python', 'SQL', 'A/B testing'], 6600, 'month', '2027-02-05'],
  ['thames', 'GB', 'Manchester', 'Data Analyst', 'Thames Parcel Studio', 'Full-time', 'unknown', ['SQL', 'dashboards'], 42500, 'year'],
  ['iberia', 'ES', 'Madrid', 'Finance Analyst', 'Copper Fig Finance', 'Full-time', 'confirmed', ['financial modeling', 'Excel', 'Spanish (intermediate)']],
  ['vistula', 'PL', 'Warsaw', 'Operations Analyst', 'Vistula Signal Works', 'Full-time', 'confirmed', ['Excel', 'valuation'], 165000, 'year', '2027-01-22'],
  ['lotus', 'CN', 'Shanghai', 'Operations Analyst', 'Lotus Ledger Studio', 'Full-time', 'unknown', ['Excel', 'English']],
  ['monsoon', 'IN', 'Bengaluru', 'Data Analyst Intern', 'Monsoon Metric House', 'Internship', 'unavailable', ['SQL', 'Python basics']],
  ['harbour', 'HK', 'Hong Kong', 'Finance Analyst', 'Harbour Lamp Research', 'Full-time', 'historical', ['valuation', 'Excel']],
  ['cedar', 'JP', 'Tokyo', 'Data Analyst Intern', 'Cedar Orbit Works', 'Internship', 'historical', ['SQL', 'Python basics']],
  ['dune', 'AE', 'Dubai', 'Finance Analyst', 'Dune Ledger Lab', 'Full-time', 'confirmed', ['valuation', 'financial modeling'], 14200, 'month'],
  ['coral', 'AU', 'Sydney', 'Analytics Engineer', 'Coral Signal Studio', 'Full-time', 'confirmed', ['Python', 'SQL'], 85000, 'year'],
  ['agave', 'MX', 'Mexico City', 'Finance Analyst Intern', 'Agave Market Lab', 'Internship', 'unknown', ['Excel', 'financial modeling']],
  ['tram', 'DE', 'Munich', 'Data Analyst Intern', 'Tramline Atlas', 'Internship', 'confirmed', ['SQL', 'Excel'], 2100, 'month', '2027-02-24'],
  ['reef', 'SG', 'Singapore', 'Finance Analyst Intern', 'Reef and Rail Finance', 'Internship', 'unavailable', ['Excel', 'financial modeling']],
  ['oak', 'PL', 'Kraków', 'Finance Analyst Intern', 'Oak Grid Finance', 'Internship', 'unknown', ['Excel', 'financial modeling']],
  ['poppy', 'ES', 'Barcelona', 'Operations Analyst', 'Poppy Parcel Works', 'Full-time', 'historical', ['Excel', 'Spanish (intermediate)']],
  ['mesa', 'MX', 'Guadalajara', 'Operations Analyst', 'Mesa Signal House', 'Full-time', 'confirmed', ['Excel', 'Portuguese']],
];

export const opportunities = rows.map(([id, country, city, title, employerName, type, sponsorClass, skills, amount, period, deadline]) => ({
  id, country, city, title, employer: employerName, type, sponsorClass, skills,
  comp: amount ? { currency: countryDossiers[country].currency, amount, period } : null,
  deadline: deadline ?? null, pathwayKey: country,
  minDegree: type === 'Internship' ? 'none' : 'bachelor',
  track: title.includes('Finance') ? 'Finance' : title.includes('Operations') ? 'Operations' : 'Data and analytics',
  sponsorEvidence: sponsorship[sponsorClass][1],
  ...(sponsorClass === 'historical' && { evidenceDate: '2026-07-09', lastVerified: '2026-11-24' }),
}));

export const simulatedHire = {
  opportunityId: employer.vacancyId, discoveredOn: DEMO_TODAY, hiredOn: '2027-06-14',
};

export const steps = [
  ['Profile', '', 'Pick Alex Sample, then choose Find my opportunities.', 'The ranked feed opens for Alex.', 'We only ask for facts that help assess a match.'],
  ['Ranked feed', 'feed', 'Check Compare on Finance Analyst Intern at Northwind Analytics, then choose Compare pathways.', 'The selected role opens in the comparison.', 'Professional fit and sponsorship evidence answer different questions.'],
  ['Pathways', 'compare', 'Read the Northwind assessment, then choose Save a role in the stepper.', 'The feed returns with the comparison selection intact.', 'The checks show where to confirm details with official sources.'],
  ['Save a role', 'feed', 'Choose Save on the Northwind role, then choose Preparation in the stepper.', 'Saved to your tracker appears and prep opens for Northwind.', 'Saving gives preparation a focus role.'],
  ['Preparation', 'prep', 'Check a task, choose Approve, then choose Tracker in the stepper.', 'The review gate shows approval and the tracker opens.', 'The candidate reviews drafts and controls sending.'],
  ['Tracker', 'tracker', 'Choose Fast-forward this candidate (simulated), check outcome consent, then choose Employer in the stepper.', 'The role moves to Applied with a simulated date.', 'Candidate progress and aggregate consent are separate decisions.'],
  ['Employer', 'employer', 'Turn on Discoverable to employers, choose Request introduction, then Share, Invite to interview, and Confirm hire (simulated). Open Mobility intelligence in the stepper.', 'The card starts anonymous and the employer confirms the simulated hire after consent.', 'Attribution needs a consented introduction and employer confirmation.'],
  ['Mobility intelligence', 'intelligence', 'Read the employer-confirmed record and its aggregate count, then scroll to Production metrics.', 'The consented record counts once and unverified production values stay hidden.', 'Only consented outcomes reach the aggregate.'],
];

export const scriptBefore = 'Open https://shahanvik-tech.github.io/vaya-demo/?intro=1, select Investor demo, then choose Reset demo.';
export const scriptRecovery = 'Choose Reset demo to restart. Use Load a pre-filled simulated hire on Mobility intelligence to show the final panel.';
