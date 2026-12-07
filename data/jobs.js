export const tracks = ['Data', 'Engineering', 'Finance', 'Operations', 'Product'];

// All employers, job descriptions and sponsorship signals are fictional demo data.
const listings = [
  ['GB', 'London', 'Graduate Data Analyst', 'Northwind Analytics', 'Data', true, true, 'Turn customer and operations data into weekly reporting and support a senior analyst with dashboard QA.'],
  ['DE', 'Berlin', 'Junior Software Engineer', 'Birch Relay Systems', 'Engineering', true, true, 'Build internal tools in a small platform team and help maintain test coverage.'],
  ['SG', 'Singapore', 'Finance Operations Associate', 'Harbor Quill Capital', 'Finance', true, true, 'Reconcile regional transactions and help the finance team close its monthly books.'],
  ['JP', 'Tokyo', 'Product Operations Associate', 'Kitewell Studio', 'Product', false, true, 'Coordinate releases and turn feedback from support teams into clear product tickets.'],
  ['AE', 'Dubai', 'Graduate Commercial Analyst', 'Dune Meridian Labs', 'Finance', true, true, 'Track pipeline performance and build simple revenue forecasts with the commercial team.'],
  ['MX', 'Mexico City', 'Junior Supply Chain Planner', 'Cobalt Orchard Logistics', 'Operations', false, true, 'Build weekly inventory plans and flag delays to warehouse and purchasing teams.'],
  ['ES', 'Madrid', 'Procurement Analyst', 'Almond Bridge Works', 'Operations', true, true],
  ['PL', 'Warsaw', 'Graduate Software Developer', 'Copper Finch Software', 'Engineering', true, true],
  ['CN', 'Shanghai', 'Operations Coordinator', 'Glass Lantern Commerce', 'Operations', false, true],
  ['IN', 'Bengaluru', 'Junior FP&A Analyst', 'Mango Circuit Partners', 'Finance', false, true],
  ['HK', 'Hong Kong', 'Capital Markets Analyst', 'Jade Lattice Capital', 'Finance', true, true],
  ['AU', 'Sydney', 'Graduate Product Analyst', 'Banksia Pixel Co.', 'Product', false, true],
  ['GB', 'Manchester', 'Junior Supply Chain Analyst', 'Bracken Loop Supply', 'Operations', false, true],
  ['GB', 'London', 'Software Engineer', 'Northwind Analytics', 'Engineering', true, false],
  ['DE', 'Munich', 'Graduate Industrial Analyst', 'Frostmill Dynamics', 'Data', false, true],
  ['DE', 'Berlin', 'Product Analyst', 'Birch Relay Systems', 'Product', true, false],
  ['ES', 'Barcelona', 'Junior Finance Associate', 'Saffron Ledger Group', 'Finance', false, true],
  ['ES', 'Madrid', 'Data Engineer', 'Almond Bridge Works', 'Engineering', true, false],
  ['PL', 'Kraków', 'Shared Services Associate', 'Alder Compass Services', 'Operations', false, true],
  ['PL', 'Warsaw', 'Quantitative Analyst', 'Copper Finch Software', 'Finance', true, false],
  ['SG', 'Singapore', 'Graduate Logistics Analyst', 'Harbor Quill Capital', 'Operations', false, true],
  ['CN', 'Shenzhen', 'Fintech Software Engineer', 'River Lattice Tech', 'Engineering', true, false],
  ['IN', 'Mumbai', 'Graduate Product Associate', 'Silk Circuit Studio', 'Product', false, true],
  ['HK', 'Hong Kong', 'Junior Data Analyst', 'Jade Lattice Capital', 'Data', false, true],
  ['JP', 'Osaka', 'Supply Chain Associate', 'Blue Reed Manufacturing', 'Operations', false, true],
  ['JP', 'Tokyo', 'Backend Engineer', 'Kitewell Studio', 'Engineering', true, false],
  ['AE', 'Abu Dhabi', 'Fintech Product Associate', 'Palm Signal Systems', 'Product', false, true],
  ['AU', 'Melbourne', 'Supply Chain Analyst', 'Banksia Pixel Co.', 'Operations', true, false],
  ['MX', 'Guadalajara', 'Graduate Software Engineer', 'Azul Relay Labs', 'Engineering', true, true],
  ['MX', 'Monterrey', 'Accounting Operations Associate', 'Cobalt Orchard Logistics', 'Finance', false, true],
];

const duties = {
  Data: 'Clean operational data, maintain reporting dashboards, and present findings in weekly team reviews.',
  Engineering: 'Ship improvements to a small application, write tests, and work with teammates on code reviews.',
  Finance: 'Review financial reports, reconcile records, and help explain variances to business partners.',
  Operations: 'Track handoffs, report on service metrics, and help resolve scheduling and delivery issues.',
  Product: 'Summarize customer feedback, maintain the product backlog, and help coordinate releases.',
};

export const jobs = listings.map(([country, city, title, company, track, sponsorship, entry, description], index) => ({
  id: String(index + 1), country, city, title, company, track, sponsorship, entry,
  description: description || duties[track],
}));
