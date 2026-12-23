
import "./style.css";
import homepage from "../content/homepage.json";

// ==================================================
// 1. SITE CONFIGURATION
// ==================================================

const BASE = "/inspire-lab/";

const page = document.body.dataset.page || "home";

// Load all content JSON files
const files = import.meta.glob(
  "../content/{research,projects,publications,team,collaborators,resources,news,recruitment}/*.json",
  {
    eager: true,
    import: "default",
  }
);

// ==================================================
// 2. CONTENT DATA
// ==================================================

const get = (folder) =>
  Object.entries(files)
    .filter(([path]) => path.includes(`/content/${folder}/`))
    .map(([, value]) => value)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

const research = get("research"); 
const projects = get("projects");
const publications = get("publications");
const team = get("team");
const collaborators = get("collaborators");
const resources = get("resources");
const news = get("news");
const recruitment = get("recruitment");

// ==================================================
// 3. HELPER FUNCTIONS
// ==================================================

const esc = (s = "") =>
  String(s).replace(/[&<>"']/g, (c) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#39;",
  }[c]));

const asset = (p = "") =>
  !p
    ? ""
    : /^(https?:)?\/\//i.test(p) || p.startsWith("data:")
      ? p
      : BASE + p.replace(/^\/+/, "");

const logo = asset("images/inspire-logo2.png");

// ==================================================
// 4. NAVIGATION
// ==================================================

const nav = [
  ["Home", "index.html", "home"],
  ["About", "about.html", "about"],
  ["People", "people.html", "people"],
  ["Research", "research.html", "research"],
  // ["Projects", "projects.html", "projects"],
  ["Publications", "publications.html", "publications"],
  ["Resources", "resources.html", "resources"],
  ["News", "news.html", "news"],

  ...(homepage.recruitmentEnabled
    ? [["Recruitment", "recruitment.html", "recruitment"]]
    : []),

  ["Contact", "contact.html", "contact"],
];

// ==================================================
// 5. HEADER
// ==================================================

const header = `
  <div class="topline">
    <span class="dot"></span>
    INSpIRE Lab <b>/</b> IIT (ISM) DHANBAD
  </div>

  <header class="header">

    <a class="brand" href="${BASE}index.html">
      <img
        class="brand-logo"
        src="${esc(logo)}"
        alt="INSpIRE Lab logo"
      >
    </a>

    <button
      class="menu"
      aria-label="Toggle navigation"
      aria-expanded="false"
    >
      ☰
    </button>

    <nav>
      ${nav.map(([name, href, id]) => `
        <a
          class="${page === id ? "active" : ""} ${
            id === "contact" ? "navbtn" : ""
          }"
          href="${BASE}${href}"
        >
          ${name}
        </a>
      `).join("")}
    </nav>

  </header>
`;

// ==================================================
// 6. FOOTER
// ==================================================

const footer = `
  <footer>

    <div class="footer-grid">

      <div>
        <a class="brand footbrand" href="${BASE}index.html">
          <img
            class="brand-logo"
            src="${esc(logo)}"
            alt="INSpIRE Lab logo"
          >
        </a>

        <p>
          Integrated Solutions for Sustainable and
          Resilient Geotechnical Infrastructure.
        </p>
      </div>

      <div>
        <b>EXPLORE</b>

        ${nav.slice(1, -1).map(([name, href]) => `
          <a href="${BASE}${href}">${name}</a>
        `).join("")}
      </div>

      <div>
        <b>FIND US</b>

        <p>
          New Academic Complex #325<br>
          Department of Civil Engineering<br>
          IIT (ISM) Dhanbad<br>
          Jharkhand, India 826004
        </p>

        <a
          href="https://www.iitism.ac.in/"
          target="_blank"
          rel="noopener"
        >
          Institute website ↗
        </a>
      </div>

      <div>
        <b>CONTACT</b>

        ${homepage.contactEmail ? `
          <a href="mailto:${esc(homepage.contactEmail)}">
            ${esc(homepage.contactEmail)}
          </a>
        ` : ""}
      </div>

    </div>

    <div class="copyright">
      © ${new Date().getFullYear()} INSpIRE Lab · IIT (ISM) Dhanbad
      <a href="#">Back to top ↑</a>
    </div>

  </footer>
`;

// ==================================================
// 7. REUSABLE CONTENT CARDS
// ==================================================

const card = (x, i, fallback) => `
  <article class="tile">

    <div class="tile-image">
      <img
        src="${esc(asset(x.image || x.photo || fallback))}"
        alt="${esc(x.imageAlt || x.title || x.name || "")}"
        loading="lazy"
      >
    </div>

    <div class="tile-copy">

      <span class="num">
        ${esc(x.number || String(i + 1).padStart(2, "0"))}
      </span>

      <h3>${esc(x.title || x.name || "")}</h3>

      <p>
        ${esc(x.summary || x.bio || x.description || "")}
      </p>

      ${x.href ? `
        <a class="under" href="${esc(x.href)}">
          Read more
        </a>
      ` : x.url ? `
        <a
          class="under"
          href="${esc(x.url)}"
          target="_blank"
          rel="noopener"
        >
          Learn more ↗
        </a>
      ` : ""}

    </div>

  </article>
`;

// Research theme with a link to its detailed section
const researchCard = (x, i) =>
  card(
    { ...x, href: `${BASE}research.html#${x.slug}` },
    i,
    "images/research-placeholder.jpg"
  );

// Split text with blank lines into paragraphs
const paragraphs = (text = "") =>
  String(text)
    .split(/\n\s*\n/)
    .map((t) => t.trim())
    .filter(Boolean)
    .map((t) => `<p>${esc(t)}</p>`)
    .join("");

// "2026-01-16" -> "January 2026" (month and year only)
const monthYear = (d = "") => {
  const m = /^(\d{4})-(\d{2})/.exec(String(d));
  if (!m) return "";
  const months = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December",
  ];
  return `${months[Number(m[2]) - 1] || ""} ${m[1]}`.trim();
};

// News list item
const newsItem = (x) => `
  <article class="news-item">
    <time datetime="${esc(x.date || "")}">${esc(monthYear(x.date))}</time>
    <div>
      <h3>${esc(x.title || "")}</h3>
      <p>${esc(x.summary || "")}</p>
      ${x.link ? (/^https?:/i.test(x.link) ? `
        <a class="under" href="${esc(x.link)}" target="_blank" rel="noopener">
          ${esc(x.linkLabel || "Read the paper")} ↗
        </a>
      ` : `
        <a class="under" href="${esc(BASE + x.link.replace(/^\/+/, ""))}">
          ${esc(x.linkLabel || "View details")}
        </a>
      `) : ""}
    </div>
  </article>
`;

// Detailed research theme section (Research page)
const researchDetail = (x, i) => {
  const related = (x.relatedPublications || [])
    .map((slug) => publications.find((p) => p.slug === slug))
    .filter(Boolean)
    .sort((a, b) => (b.year || 0) - (a.year || 0));

  return `
    <section
      class="section theme-detail ${i % 2 ? "tinted" : ""}"
      id="${esc(x.slug)}"
    >
      <div class="theme-grid">

        <div class="theme-image">
          <img
            src="${esc(asset(x.image || "images/research-placeholder.jpg"))}"
            alt="${esc(x.title || "")}"
            loading="lazy"
          >
        </div>

        <div class="theme-copy">

          <span class="num">
            ${esc(x.number || String(i + 1).padStart(2, "0"))}
          </span>

          <h2>${esc(x.title || "")}</h2>

          <p class="theme-summary">${esc(x.summary || "")}</p>

          ${paragraphs(x.overview)}

          ${(x.questions || []).length ? `
            <h3>Key questions</h3>
            <ul class="theme-list">
              ${x.questions.map((q) => `<li>${esc(q)}</li>`).join("")}
            </ul>
          ` : ""}

          ${related.length ? `
            <h3>Related publications</h3>
            <ul class="theme-pubs">
              ${related.map((p) => `
                <li>
                  ${p.doi ? `
                    <a href="${esc(p.doi)}" target="_blank" rel="noopener">
                      ${esc(p.title || "")}
                    </a>
                  ` : esc(p.title || "")}
                  <span>
                    ${esc(p.venue || "")}${p.year ? `, ${esc(p.year)}` : ""}
                  </span>
                </li>
              `).join("")}
            </ul>
          ` : ""}

        </div>

      </div>
    </section>
  `;
};

// App and source code links of a resource
const resourceLinks = (x) => `
  <div class="resource-links">
    ${x.appUrl ? `
      <a class="primary" href="${esc(x.appUrl)}" target="_blank" rel="noopener">
        ${esc(x.appLabel || "Open")} ↗
      </a>
    ` : ""}
    ${x.sourceUrl ? `
      <a class="under" href="${esc(x.sourceUrl)}" target="_blank" rel="noopener">
        ${esc(x.sourceLabel || "Source code")} ↗
      </a>
    ` : ""}
  </div>
`;

const resourceImage = (x) => x.image ? `
  <div class="resource-image">
    <img src="${esc(asset(x.image))}" alt="${esc(x.imageAlt || x.title || "")}" loading="lazy">
  </div>
` : "";

// Detailed resource section (Resources page)
const resourceDetail = (x, i) => `
  <section
    class="section theme-detail ${i % 2 ? "tinted" : ""}"
    id="${esc(x.slug)}"
  >
    <div class="theme-grid">

      ${resourceImage(x)}

      <div class="theme-copy">

        <span class="num">${esc(x.category || "")}</span>

        <h2>${esc(x.title || "")}</h2>

        <p class="theme-summary">${esc(x.tagline || "")}</p>

        ${paragraphs(x.description || x.summary)}

        ${resourceLinks(x)}

        ${(x.features || []).length ? `
          <h3>What it offers</h3>
          <ul class="theme-list">
            ${x.features.map((f) => `<li>${esc(f)}</li>`).join("")}
          </ul>
        ` : ""}

        ${x.note ? `<p class="resource-note">${esc(x.note)}</p>` : ""}

      </div>

    </div>
  </section>
`;

// TEXT-ONLY RECRUITMENT CARD

const recruitmentCard = (item) => `
  <article class="recruitment-card">

    <div class="recruitment-card-top">
      <span class="recruitment-label">
        ${esc(item.category || "Research Opportunity")}
      </span>

      <span class="recruitment-status">
        ${esc(item.status || "Applications Open")}
      </span>
    </div>

    <h3>${esc(item.title || "")}</h3>

    <p>${esc(item.summary || "")}</p>

    ${item.eligibility ? `
      <div class="recruitment-detail">
        <b>Eligibility</b>
        <span>${esc(item.eligibility)}</span>
      </div>
    ` : ""}

    ${item.deadline ? `
      <div class="recruitment-detail">
        <b>Application deadline</b>
        <span>${esc(item.deadline)}</span>
      </div>
    ` : ""}

    ${item.applicationUrl ? `
      <a
        class="under"
        href="${esc(item.applicationUrl)}"
        target="_blank"
        rel="noopener noreferrer"
      >
        Application details ↗
      </a>
    ` : ""}

  </article>
`;


// FEATURED (FUNDED) POSITION — full-width block on the Recruitment page
const featuredPosition = (item) => {
  const mail = item.applyEmail
    ? `mailto:${item.applyEmail}?subject=${encodeURIComponent(item.applySubject || "")}`
    : "";

  return `
    <article class="featured-position" id="${esc(item.slug || "")}">

      <div class="recruitment-card-top">
        <span class="recruitment-label">${esc(item.category || "PhD position")}</span>
        <span class="recruitment-status">${esc(item.status || "Open")}</span>
      </div>

      <h2>${esc(item.title || "")}</h2>

      ${item.partners ? `<p class="fp-partners">${esc(item.partners)}</p>` : ""}

      <div class="fp-grid">

        <div class="fp-main">
          <h3>The project</h3>
          ${paragraphs(item.summary)}

          ${item.eligibility ? `
            <h3>Eligibility</h3>
            ${paragraphs(item.eligibility)}
          ` : ""}

          ${item.funding ? `
            <h3>Funding</h3>
            ${paragraphs(item.funding)}
          ` : ""}
        </div>

        <aside class="fp-side">

          ${(item.supervisors || []).length ? `
            <h3>Supervisory panel</h3>
            <ul>
              ${item.supervisors.map((s) => `<li>${esc(s)}</li>`).join("")}
            </ul>
          ` : ""}

          ${item.howToApply ? `
            <h3>How to apply</h3>
            ${paragraphs(item.howToApply)}
          ` : ""}

          ${item.deadline ? `
            <div class="recruitment-detail">
              <b>Deadline</b>
              <span>${esc(item.deadline)}</span>
            </div>
          ` : ""}

          <div class="fp-actions">
            ${mail ? `<a class="primary" href="${esc(mail)}">Email to apply</a>` : ""}
            ${item.posterUrl ? `
              <a class="under" href="${esc(asset(item.posterUrl))}" target="_blank" rel="noopener">
                Download poster (PDF)
              </a>
            ` : ""}
            ${item.applicationUrl ? `
              <a class="under" href="${esc(item.applicationUrl)}" target="_blank" rel="noopener noreferrer">
                IIT (ISM) PhD admissions ↗
              </a>
            ` : ""}
          </div>

        </aside>

      </div>

    </article>
  `;
};

// Publication format
const pub = (p, i) => `
  <article>

    <b>${String(i + 1).padStart(2, "0")}</b>

    <div>
      <h3>${esc(p.title || "")}</h3>

      <p>
        ${esc(p.authors || "")}
        ${p.venue ? ` · ${esc(p.venue)}` : ""}
        ${p.year ? ` · ${esc(p.year)}` : ""}

        ${p.doi ? `
          · <a
              href="${esc(p.doi)}"
              target="_blank"
              rel="noopener"
            >
              DOI ↗
            </a>
        ` : ""}
      </p>
    </div>

  </article>
`;

// Initials shown when a team member has no photo yet
const initials = (name = "") =>
  name
    .split(/\s+/)
    .filter(Boolean)
    .map((w) => w[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();

const photoOrInitials = (p, lazy = true) =>
  p.photo
    ? `<img
        src="${esc(asset(p.photo))}"
        alt="${esc(p.name || "")}"
        ${lazy ? 'loading="lazy"' : ""}
      >`
    : `<span class="photo-initials" aria-hidden="true">${esc(initials(p.name))}</span>`;

// Team member format
const person = (p) => `
  <article class="person">

    <div class="person-photo">
      ${photoOrInitials(p)}
    </div>

    <h3>${esc(p.name || "")}</h3>

    <small>${esc(p.role || "")}</small>

    <p>${esc(p.bio || "")}</p>

    ${p.url ? `
      <a
        class="under"
        href="${esc(p.url)}"
        target="_blank"
        rel="noopener"
      >
        Profile ↗
      </a>
    ` : ""}

  </article>
`;

// Collaborator card: institution logo, name, department, institution
const collaboratorCard = (c) => `
  <article class="collaborator">

    <div class="collab-logo">
      ${c.logo
        ? `<img src="${esc(asset(c.logo))}" alt="${esc(c.institution || "")} logo" loading="lazy">`
        : `<span class="photo-initials" aria-hidden="true">${esc(initials(c.institution))}</span>`}
    </div>

    <div class="collab-text">
      <h3>${esc(c.name || "")}</h3>
      <p class="collab-dept">${esc(c.department || "")}</p>
      <p class="collab-inst">${esc(c.institution || "")}</p>
      ${c.website ? `
        <a class="under" href="${esc(c.website)}" target="_blank" rel="noopener">
          Profile ↗
        </a>
      ` : ""}
    </div>

  </article>
`;

// Internal page introduction
const intro = (eyebrow, title, desc = "") => `
  <section class="page-hero">

    <div class="eyebrow light">${eyebrow}</div>

    <h1>${title}</h1>

    ${desc ? `<p>${desc}</p>` : ""}

  </section>
`;

// ==================================================
// 8. HOMEPAGE — SHORT VERSION ONLY
// ==================================================

const home = () => {

  const poster = homepage.heroPoster
    ? asset(homepage.heroPoster)
    : "";

  // Play the background video only on wider screens and when the
  // visitor has not asked for reduced motion; otherwise show the poster.
  const allowVideo = window.matchMedia(
    "(min-width: 768px) and (prefers-reduced-motion: no-preference)"
  ).matches;

  const video = allowVideo ? homepage.heroVideo || "" : "";

  return `

    <!-- HERO -->

    <section class="hero">

      ${video ? `
        <video
          autoplay
          muted
          loop
          playsinline
          poster="${esc(poster)}"
        >
          <source
            src="${esc(video)}"
            type="video/mp4"
          >
        </video>
      ` : `
        <div
          class="hero-poster"
          style="background-image:url('${esc(poster)}')"
        ></div>
      `}

      <div class="shade"></div>

      <div class="hero-inner">

        <small>
          DEPARTMENT OF CIVIL ENGINEERING · IIT (ISM) DHANBAD
        </small>

        <h1>
          ${esc(homepage.heroTitle || "Engineering the")}
          <br>
          <em>
            ${esc(homepage.heroAccent || "Future Below Ground")}
          </em>
        </h1>

        <p>${esc(homepage.tagline || "")}</p>

        <a class="primary" href="${BASE}research.html">
          Our research
        </a>

      </div>

    </section>


    <!-- SHORT ABOUT INTRODUCTION -->

    <section class="section">

      <div class="eyebrow">ABOUT THE LAB</div>

      <div class="split">

        <h2>
          ${esc(
            homepage.aboutTitle ||
            "Building knowledge. Strengthening the future."
          )}
        </h2>

        <div>

          <p class="lead">
            ${esc(homepage.aboutText || "")}
          </p>

          <a class="under" href="${BASE}about.html">
            More about the lab
          </a>

        </div>

      </div>

    </section>


    <!-- FEATURED RESEARCH -->

    <section class="section tinted">

      <div class="section-head">

        <div>
          <div class="eyebrow">RESEARCH</div>
          <h2>Research <em>areas</em></h2>
        </div>

        <p>
          Discover our research themes in geotechnical
          and underground infrastructure.
        </p>

      </div>

      <div class="tiles">
        ${research.slice(0, 3).map(researchCard).join("")}
      </div>

      <a class="under" href="${BASE}research.html">
        All research areas
      </a>

    </section>

    <!--
    FEATURED PROJECTS SECTION (TEMPORARILY HIDDEN)

    <section class="section">

      <div class="section-head">

        <div>
          <div class="eyebrow">RESEARCH IN ACTION</div>
          <h2>Selected <em>projects.</em></h2>
        </div>

        <p>
          Explore selected research projects from INSpIRE Lab.
        </p>

      </div>

      <div class="tiles">
        ${projects.slice(0, 3).map((x, i) =>
          card(x, i, "images/project-placeholder.jpg")
        ).join("")}
      </div>

      <a class="under" href="${BASE}projects.html">
        View all projects ↗
      </a>

    </section>
    -->

    <!-- RESOURCES (first entry; full list on the Resources page) -->

    ${resources.slice(0, 1).map((x) => `
      <section class="section">

        <div class="eyebrow">RESOURCES</div>

        <div class="split home-resource">

          <div>
            <h2>${esc(x.title || "")}</h2>
            <p class="lead">${esc(x.summary || "")}</p>
            ${resourceLinks(x)}
            <a class="under" href="${BASE}resources.html">
              More about our resources
            </a>
          </div>

          ${resourceImage(x)}

        </div>

      </section>
    `).join("")}

    <!-- COLLABORATORS (short version; full list on the People page) -->

    ${collaborators.length ? `
      <section class="section home-collab">

        <div class="section-head">

          <div>
            <div class="eyebrow">COLLABORATORS</div>
            <h2>Research <em>collaborators</em></h2>
          </div>

          <p>
            Joint research with colleagues in India and the UK.
          </p>

        </div>

        <ul class="home-collab-list">
          ${collaborators.map((c) => `
            <li>
              ${c.logo ? `<img src="${esc(asset(c.logo))}" alt="" loading="lazy">` : ""}
              <span>
                <strong>${esc(c.name || "")}</strong>
                <small>${esc(c.institution || "")}</small>
              </span>
            </li>
          `).join("")}
        </ul>

        <a class="under" href="${BASE}people.html#collaborators">
          Meet our collaborators
        </a>

      </section>
    ` : ""}

    <!-- CONTACT BANNER -->

    <section class="join">

      <div>

        <div class="eyebrow light">JOIN THE LAB</div>

        <h2>
          PhD and MTech <em>positions</em>
        </h2>

        <p>
          We welcome enquiries from prospective students and
          research collaborators.
        </p>

      </div>

      <a class="primary" href="${BASE}recruitment.html">
        Open positions
      </a>

    </section>

  `;
};


// ==================================================
// 9. INDIVIDUAL WEBSITE PAGES
// ==================================================

const pages = {

  // ABOUT PAGE
  about: () => `
    ${intro(
      "ABOUT",
      "About the <em>lab</em>",
      esc(homepage.aboutText || "")
    )}

    <section class="section">

      <div class="split">

        <h2>
          Our approach
        </h2>

        <div>

          <p class="lead">
            We combine analytical methods, advanced numerical
            modelling and data-driven techniques to understand how
            soils and underground structures respond to seismic,
            environmental and operational loading, and turn that
            understanding into practical tools for design.
          </p>

          <p>Our current research themes:</p>

          <ul class="about-themes">
            ${research.map((x) => `<li>${esc(x.title || "")}</li>`).join("")}
          </ul>

          <a class="under" href="${BASE}research.html">
            Research areas in detail
          </a>

        </div>

      </div>

    </section>
  `,


  // RESEARCH PAGE
  research: () => `
    ${intro(
      "RESEARCH",
      "Research <em>areas</em>",
      "Research themes across geomaterials, underground systems and resilient infrastructure."
    )}

    <section class="section">

      <div class="tiles">
        ${research.map(researchCard).join("")}
      </div>

    </section>

    ${research.map(researchDetail).join("")}
  `,


  // PROJECTS PAGE
  projects: () => `
    ${intro(
      "PROJECTS",
      "Research <em>projects</em>",
      "Current and completed research projects of the group."
    )}

     <section class="section">

     <div class="tiles">
       ${projects.map((x, i) =>
          card(x, i, "images/project-placeholder.jpg")
        ).join("")}
      </div>

    </section>
  `,


  // PUBLICATIONS PAGE
  publications: () => `
    ${intro(
      "PUBLICATIONS",
      "Journal <em>publications</em>",
      "Peer-reviewed journal articles by members of the group. For a complete and up-to-date list, see Google Scholar."
    )}

    <section class="section dark">

      <div class="pub-list">
        ${publications.map(pub).join("")}
      </div>

      ${homepage.scholarUrl ? `
        <a
          class="outline"
          href="${esc(homepage.scholarUrl)}"
          target="_blank"
          rel="noopener"
        >
          Google Scholar ↗
        </a>
      ` : ""}

    </section>
  `,


  
// PEOPLE PAGE — ACADEMIC TEAM DIRECTORY

people: () => {

  // Organise team members by category
  const labLead = team.filter(
    (p) => p.category === "lab-lead"
  );

  const researchScholars = team.filter(
    (p) => p.category === "research-scholars"
  );

  const postgraduateStudents = team.filter(
    (p) => p.category === "postgraduate-students"
  );

  // Featured profile for the lab lead
  const leadProfile = (p) => `
    <article class="lead-profile">

      <div class="lead-photo">
        ${photoOrInitials(p, false)}
      </div>

      <div class="lead-details">

        <span class="person-label">LAB LEAD</span>

        <h2>${esc(p.name || "")}</h2>

        <h4>${esc(p.role || "")}</h4>

        ${paragraphs(p.bio)}

        <div class="profile-links">

          ${p.website ? `
            <a href="${esc(p.website)}"
               target="_blank" rel="noopener">
              Website ↗
            </a>
          ` : ""}

          ${p.scholarUrl ? `
            <a href="${esc(p.scholarUrl)}"
               target="_blank" rel="noopener">
              Google Scholar ↗
            </a>
          ` : ""}

          ${p.orcid ? `
            <a href="${esc(p.orcid)}"
               target="_blank" rel="noopener">
              ORCID ↗
            </a>
          ` : ""}

          ${p.email ? `
            <a href="mailto:${esc(p.email)}">
              Email
            </a>
          ` : ""}

          ${p.linkedin ? `
          <a
            href="${esc(p.linkedin)}"
            target="_blank"
            rel="noopener noreferrer"
          >
          LinkedIn ↗
          </a>
          ` : ""}

        </div>

      </div>

    </article>
  `;

  // Reusable section for scholars and students
  const memberSection = (title, subtitle, members) => {

    if (!members.length) return "";

    return `
      <section class="section people-directory">

        <div class="section-head">

          <div>
            <div class="eyebrow">OUR PEOPLE</div>
            <h2>${title}</h2>
            <p>${subtitle}</p>
          </div>

        </div>

        <div class="people-grid">

          ${members.map(person).join("")}

        </div>

      </section>
    `;
  };

  return `

    ${intro(
      "PEOPLE",
      "Our <em>team</em>",
      "Faculty, doctoral researchers and postgraduate students of INSpIRE Lab."
    )}

    <!-- LAB LEAD -->

    ${labLead.length ? `
      <section class="section people-directory">

        

        ${labLead.map(leadProfile).join("")}

      </section>
    ` : ""}

    <!-- RESEARCH SCHOLARS -->

    ${memberSection(
      "Research Scholars",
      "Doctoral researchers advancing knowledge through scientific investigation.",
      researchScholars
    )}

    <!-- POSTGRADUATE STUDENTS -->

    ${memberSection(
      "Postgraduate Students",
      "Young researchers exploring new ideas and engineering solutions.",
      postgraduateStudents
    )}

    <!-- COLLABORATORS -->

    ${collaborators.length ? `
      <section class="section people-directory" id="collaborators">

        <div class="section-head">

          <div>
            <div class="eyebrow">COLLABORATORS</div>
            <h2>Research Collaborators</h2>
            <p>Researchers at IIT (ISM) Dhanbad and partner universities whom we work with.</p>
          </div>

        </div>

        <div class="collab-grid">
          ${collaborators.map(collaboratorCard).join("")}
        </div>

      </section>
    ` : ""}

  `;
},

  // RESOURCES PAGE
  resources: () => `
    ${intro(
      "RESOURCES",
      "Teaching <em>resources</em>",
      "Free apps and open-source tools from the lab for students, teachers and researchers."
    )}

    ${resources.map(resourceDetail).join("")}
  `,


  // NEWS PAGE
  news: () => `
    ${intro(
      "NEWS",
      "Lab <em>news</em>",
      "Announcements, awards, events and updates from the lab."
    )}

    <section class="section">

      <div class="news-list">
        ${[...news]
          .sort((a, b) => String(b.date || "").localeCompare(String(a.date || "")))
          .map(newsItem)
          .join("")}
      </div>

    </section>
  `,


  // CONTACT PAGE
  contact: () => `
    ${intro(
      "CONTACT",
      "Contact <em>us</em>",
      "For research collaboration, student enquiries or other questions, please email the lab lead."
    )}

    <section class="section">

      <div class="contact-panel">

        <h2>INSpIRE Lab</h2>

        <p>
          New Academic Complex #325<br>
          Department of Civil Engineering<br>
          IIT (ISM) Dhanbad<br>
          Jharkhand, India 826004
        </p>

        ${homepage.contactEmail ? `
          <a
            class="primary"
            href="mailto:${esc(homepage.contactEmail)}"
          >
            ${esc(homepage.contactEmail)}
          </a>
        ` : ""}

      </div>

    </section>
  `,

  
// RECRUITMENT PAGE

recruitment: () => `
  ${intro(
    "JOIN THE LAB",
    "Open <em>positions</em>",
    "PhD and MTech research opportunities at INSpIRE Lab, IIT (ISM) Dhanbad."
  )}

  <section class="section">

    ${
      recruitment.length
        ? `
          ${recruitment
            .filter((r) => r.featured)
            .map(featuredPosition)
            .join("")}

          ${recruitment.some((r) => !r.featured) ? `
            <h2 class="recruitment-subhead">General opportunities</h2>
            <div class="recruitment-grid">
              ${recruitment
                .filter((r) => !r.featured)
                .map(recruitmentCard)
                .join("")}
            </div>
          ` : ""}
        `
        : `
          <p>
            There are currently no recruitment announcements.
            Please check again for future opportunities.
          </p>
        `
    }

  </section>
`,

};


// ==================================================
// 10. RENDER THE SELECTED PAGE
// ==================================================

document.querySelector("#app").innerHTML =
  header +
  (pages[page] || home)() +
  footer;

// The page is drawn after load, so jump to a #section link ourselves
// (for example people.html#collaborators or research.html#theme).
if (location.hash) {
  const target = document.getElementById(decodeURIComponent(location.hash.slice(1)));
  if (target) requestAnimationFrame(() => target.scrollIntoView());
}


// ==================================================
// 11. MOBILE NAVIGATION
// ==================================================

const menu = document.querySelector(".menu");
const navEl = document.querySelector("nav");

menu?.addEventListener("click", () => {

  const open = navEl.classList.toggle("open");

  menu.setAttribute("aria-expanded", String(open));

});
