import { profile, experience, education, projects, skills, languages } from "./data.js";

const el = (tag, className, text) => {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
};

const externalLink = (className, text, url) => {
  const a = el("a", className, text);
  a.href = url;
  a.target = "_blank";
  a.rel = "noopener noreferrer";
  return a;
};

const fill = (selector, render) => document.querySelectorAll(selector).forEach(render);

const tagList = (items) => {
  const tags = el("div", "tags");
  items.forEach((i) => tags.append(el("span", "tag", i)));
  return tags;
};

const bulletList = (items) => {
  const list = el("ul", "points");
  items.forEach((i) => list.append(el("li", null, i)));
  return list;
};

const navItems = [
  ["about", "#about"],
  ["experience", "#experience"],
  ["projects", "#projects"],
  ["skills", "#skills"],
  ["contact", "#contact"],
];
fill("[data-nav]", (n) =>
  navItems.forEach(([label, href]) => {
    const a = el("a", null, label);
    a.href = href;
    n.append(a);
  })
);

fill("[data-name]", (n) => (n.textContent = profile.name));
fill("[data-role]", (n) => (n.textContent = profile.role));
fill("[data-tagline]", (n) => (n.textContent = profile.tagline));
fill("[data-year]", (n) => (n.textContent = new Date().getFullYear()));
fill("[data-links]", (n) =>
  profile.links.forEach(({ label, url }) => n.append(externalLink("button", `${label} ↗`, url)))
);
fill("[data-about]", (n) => profile.about.forEach((p) => n.append(el("p", null, p))));

fill("[data-experience]", (n) =>
  experience.forEach((job) => {
    const row = el("article", "row");
    const meta = el("div", "row-meta");
    meta.append(el("span", null, job.period));
    if (job.place) meta.append(el("span", "row-place", job.place));
    row.append(meta);

    const body = el("div", "row-body");
    const title = el("h3", null, job.role);
    title.append(el("span", "row-org", ` · ${job.org}`));
    body.append(title, bulletList(job.points));
    row.append(body);
    n.append(row);
  })
);

fill("[data-projects]", (n) =>
  projects.forEach((project, i) => {
    const row = el("article", project.url ? "row" : "row row-upcoming");
    const meta = el("div", "row-meta");
    meta.append(el("span", null, String(i + 1).padStart(2, "0")));
    const status = el("span", "status", project.status);
    status.dataset.status = project.status.toLowerCase().replace(/\s+/g, "-");
    meta.append(status);
    row.append(meta);

    const body = el("div", "row-body");
    body.append(el("h3", null, project.name));
    body.append(el("p", "row-summary", project.summary));
    if (project.highlights.length) body.append(bulletList(project.highlights));
    body.append(tagList(project.stack));
    if (project.url) body.append(externalLink("row-link", "→ github", project.url));
    row.append(body);
    n.append(row);
  })
);

fill("[data-skills]", (n) => {
  [...skills, { group: "Languages", items: languages }].forEach(({ group, items }) => {
    const box = el("div", "skill-group");
    box.append(el("h3", null, group), tagList(items));
    n.append(box);
  });
});

fill("[data-education]", (n) =>
  education.forEach((ed) => {
    const row = el("article", "row");
    const meta = el("div", "row-meta");
    if (ed.period) meta.append(el("span", null, ed.period));
    if (ed.place) meta.append(el("span", "row-place", ed.place));
    row.append(meta);
    const body = el("div", "row-body");
    body.append(el("h3", null, ed.school));
    if (ed.degree) body.append(el("p", "row-summary", ed.degree));
    row.append(body);
    n.append(row);
  })
);
