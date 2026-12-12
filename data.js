// All site content lives here. Edit this file to update the page; no build step needed.

export const profile = {
  name: "Jin Lee",
  role: "Software Engineer · Backend & Data Systems",
  tagline:
    "I build software where every record has to be right: production tracking on the factory floor, and backend APIs in Java and Spring Boot.",
  about: [
    "I'm a software developer at a tire manufacturer, where I build Point of Production and Lot Tracking systems. RFID readers and barcode scanners on the line feed the database, so every tire can be traced back to its production lot.",
    "On my own time I build backend systems in Java and Spring Boot, with a focus on correctness: database constraints, transactions, concurrency, and tests for every rule that protects the data.",
  ],
  links: [
    { label: "GitHub", url: "https://github.com/JinLee3511" },
    { label: "LinkedIn", url: "https://www.linkedin.com/in/jinleey/" },
  ],
};

export const experience = [
  {
    role: "Software Developer",
    org: "Kumho Tire USA",
    period: "Oct 2024 — Present",
    place: "Macon, GA",
    points: [
      "Develop Point of Production and Lot Tracking systems used on the production floor",
      "Connect RFID readers and barcode scanners to production data, so every tire is traceable to its lot",
      "Android (Java), C# and IBM DB2",
    ],
  },
];

export const education = [
  { school: "University of California, Davis", degree: "B.S. Computer Science", period: "", place: "Davis, CA" },
];

export const projects = [
  {
    name: "SimpleBank",
    status: "In progress",
    summary:
      "A small bank backend where money must never be lost or created by accident, even under concurrent transfers.",
    highlights: [
      "Database constraints as the last line of defense: unique emails, non-negative balances, currency format",
      "One normalization rule shared by the service and the entity, proven by tests",
      "Unit, repository and Mockito service tests (19 so far)",
      "Next: accounts, deposits and withdrawals, transfers under concurrency",
    ],
    stack: ["Java 21", "Spring Boot 4", "JPA", "PostgreSQL", "Flyway"],
    url: "https://github.com/JinLee3511/simplebank",
  },
  {
    name: "Finance Tracker",
    status: "Done",
    summary: "A REST API for recording income and expenses by category.",
    highlights: [
      "Money as BigDecimal, compared with compareTo",
      "Case-insensitive duplicate check backed by a DB unique constraint",
      "20 Mockito service tests and parameterized entity tests",
    ],
    stack: ["Java 21", "Spring Boot", "MySQL", "JUnit 5", "Mockito"],
    url: "https://github.com/JinLee3511/finance-tracker",
  },
  {
    name: "LedgerPay",
    status: "Coming 2027",
    summary: "A double-entry ledger with an idempotent payments API.",
    highlights: [],
    stack: ["Spring Boot", "PostgreSQL"],
    url: null,
  },
  {
    name: "EventPay on AWS",
    status: "Coming 2027",
    summary: "Services that talk through events, with Kafka, the outbox pattern and AWS deployment.",
    highlights: [],
    stack: ["Kafka", "AWS"],
    url: null,
  },
];

export const skills = [
  { group: "Backend", items: ["Java", "Spring Boot", "Spring Data JPA", "REST APIs", "C#"] },
  { group: "Data", items: ["PostgreSQL", "MySQL", "IBM DB2", "SQL", "Python", "Pandas"] },
  { group: "Testing", items: ["JUnit 5", "Mockito", "AssertJ", "Integration tests"] },
  { group: "Shop floor", items: ["RFID", "Barcode scanners", "Android", "PLC integration"] },
];

export const languages = ["English", "Korean"];
