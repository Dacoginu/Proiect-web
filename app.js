const REPOS_PER_PAGE = 6;
let allRepos = [], visibleCount = REPOS_PER_PAGE, activeLanguage = "all", sortBy = "updated_at";

const el = id => document.getElementById(id);

async function fetchRepos() {
  const res = await fetch(`https://api.github.com/users/${CONFIG.github.username}/repos?per_page=100&sort=updated`);
  if (!res.ok) throw new Error("Eroare GitHub API.");
  return (await res.json()).filter(r => !r.fork);
}

function createCard(repo) {
  const card = document.createElement("div");
  card.className = "card";
  card.innerHTML = `
    <p class="card-name">${repo.name}${repo.source === "local" ? ' <span class="badge-local">LOCAL</span>' : ""}</p>
    <p class="card-desc">${repo.description || "<em>Fără descriere disponibilă</em>"}</p>
    <div class="card-foot">
      ${repo.language ? `<span class="lang-badge">${repo.language}</span>` : ""}
      <span>★ ${repo.stargazers_count} · ⑂ ${repo.forks_count}</span>
      <a href="${repo.html_url}" target="_blank" rel="noopener" class="card-link">View Source</a>
    </div>
  `;
  return card;
}

function getFiltered() {
  let repos = activeLanguage === "all" ? allRepos : allRepos.filter(r => r.language === activeLanguage);
  const q = el("search-input").value.toLowerCase().trim();
  if (q) repos = repos.filter(r => r.name.toLowerCase().includes(q) || (r.description || "").toLowerCase().includes(q));
  return repos.sort((a, b) => sortBy === "stargazers_count"
    ? b.stargazers_count - a.stargazers_count
    : new Date(b.updated_at) - new Date(a.updated_at));
}

function render() {
  const filtered = getFiltered();
  el("cards-grid").innerHTML = "";
  el("empty-msg").hidden = filtered.length > 0;
  filtered.slice(0, visibleCount).forEach(r => el("cards-grid").appendChild(createCard(r)));
  el("load-more-wrap").hidden = filtered.length <= visibleCount;
}

function setState(state, msg) {
  el("portfolio-loading").hidden = state !== "loading";
  el("portfolio-error").hidden   = state !== "error";
  el("portfolio-content").hidden = state !== "content";
  if (msg) el("portfolio-error").querySelector("p").textContent = msg;
}

function resetAndRender() { visibleCount = REPOS_PER_PAGE; render(); }

function buildFilters() {
  const container = el("filter-buttons");
  const langs = [...new Set(allRepos.filter(r => r.language).map(r => r.language))].sort();
  container.innerHTML = "";
  ["all", ...langs].forEach(lang => {
    const btn = document.createElement("button");
    btn.className = "filter-btn" + (lang === "all" ? " active" : "");
    btn.textContent = lang === "all" ? "All" : lang;
    btn.onclick = () => {
      activeLanguage = lang;
      container.querySelectorAll(".filter-btn").forEach(b => b.classList.remove("active"));
      btn.classList.add("active");
      resetAndRender();
    };
    container.appendChild(btn);
  });
}

async function loadPortfolio() {
  setState("loading");
  try {
    let repos = await fetchRepos();
    if (repos.length < CONFIG.github.fallbackThreshold) {
      repos = [...repos, ...(await fetch("./projects.json").then(r => r.json()))];
    }
    allRepos = repos;
    buildFilters();
    setState("content");
    render();
  } catch (err) {
    setState("error", err.message || "Nu am putut încărca proiectele.");
  }
}

function renderProfile(avatar) {
  el("hero-name").textContent = CONFIG.profile.name;
  el("hero-role").textContent = CONFIG.profile.role;
  el("hero-bio").textContent = CONFIG.profile.bio;
  el("tech-tags").innerHTML = CONFIG.profile.technologies.map(t => `<span class="tech-tag">${t}</span>`).join("");
  if (avatar) {
    const img = document.createElement("img");
    img.src = avatar; img.alt = CONFIG.profile.name; img.className = "hero-avatar";
    el("hero-avatar-wrap").replaceWith(img);
  }
}

function renderInfoCards(id, items) {
  el(id).innerHTML = items.map(item => `
    <div class="info-card">
      <h3>${item.title}<span class="period">${item.period}</span></h3>
      ${item.sub ? `<p class="subtitle">${item.sub}</p>` : ""}
      ${item.desc ? `<p class="desc">${item.desc}</p>` : ""}
    </div>`).join("");
}

document.addEventListener("DOMContentLoaded", async () => {
  const navLinks = el("nav-links");
  el("nav-hamburger").onclick = () => navLinks.classList.toggle("open");
  navLinks.querySelectorAll("a").forEach(a => a.onclick = () => navLinks.classList.remove("open"));
  document.addEventListener("click", e => { if (!e.target.closest("nav")) navLinks.classList.remove("open"); });

  let avatar = null;
  try {
    const res = await fetch(`https://api.github.com/users/${CONFIG.github.username}`);
    if (res.ok) avatar = (await res.json()).avatar_url;
  } catch {}
  renderProfile(avatar);

  renderInfoCards("experience-list", (CONFIG.experience || []).map(e => ({
    title: `${e.role} — ${e.company}`, period: e.period, desc: e.description,
  })));
  renderInfoCards("education-list", CONFIG.education.map(e => ({
    title: e.degree, period: e.period, sub: e.institution,
  })));

  el("search-input").addEventListener("input", resetAndRender);
  el("sort-select").addEventListener("change", e => { sortBy = e.target.value; resetAndRender(); });
  el("load-more-btn").addEventListener("click", () => { visibleCount += REPOS_PER_PAGE; render(); });
  el("retry-btn").addEventListener("click", loadPortfolio);

  await loadPortfolio();
});
