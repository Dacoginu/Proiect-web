# Portfolio Web — CLAUDE.md

## Scopul proiectului

Pagina web personala (CV / Portfolio) cu integrare GitHub API.
Site static single-page, deployat pe **GitHub Pages**.

**GitHub username:** `Dacoginu`

---

## Arhitectura (5 fisiere)

```
ProiectBobo/
├── index.html        # Structura HTML + toate sectiunile
├── style.css         # Un singur fisier CSS
├── config.js         # Toate datele personale (singurul de modificat)
├── app.js            # Toata logica JS (fetch, render, filter, load more)
└── projects.json     # Proiecte fallback hardcodate
```

---

## Date personale

**Nume:** Coman Florin David  
**Email:** david.coman1901@gmail.com  
**GitHub:** https://github.com/Dacoginu

**Rol:** Student Developer  
**Tehnologii:** C++, C#, Java, SQL, OOP

**Educatie:**
- Inginerie Calculatoare – Tehnologia Informației
- Universitatea Lucian Blaga din Sibiu
- 2024 — Prezent

**Experienta:**
- Team Leader IGV — AIESEC Sibiu — 2024 — Prezent

**Proiecte fallback (din CV):**
1. Joc Go Multiplayer LAN (C#)
2. Fractal Feriga Barnsley (Java)
3. Smart Watch Prototype IFM Labz (Arduino/C++)
4. Website Firma Print (PHP & SQL)

---

## Sectiuni pagina

| # | Sectiune | Anchor |
|---|----------|--------|
| 1 | Navbar | — |
| 2 | Profil | `#about` |
| 3 | Portfolio | `#portfolio` |
| 4 | Experienta | `#experience` |
| 5 | Educatie | `#education` |
| 6 | Contact | `#contact` |

---

## Tema vizuala

**Dark + accent indigo (#6366f1)**

```css
--bg:        #0f172a;
--bg-card:   #1e293b;
--border:    #334155;
--text:      #e2e8f0;
--text-muted:#94a3b8;
--accent:    #6366f1;
--accent-h:  #818cf8;
--error:     #ef4444;
```

Font: Inter (Google Fonts) sau system-ui fallback.

---

## GitHub API

```
Repos:   https://api.github.com/users/Dacoginu/repos?per_page=100&sort=updated
Profil:  https://api.github.com/users/Dacoginu  (pentru avatar_url)
Cache:   sessionStorage
Filter:  fork === false
Fallback: daca repos < 5, afiseaza projects.json cu badge [LOCAL]
```

---

## Carduri proiecte

Campuri afisate:
- `name` (titlu)
- `description` (sau "Fără descriere disponibilă")
- `language` (badge)
- `stargazers_count` (★)
- `forks_count` (⑂)
- `html_url` (buton VIEW SOURCE)

---

## JS (app.js) — functii principale

- `fetchRepos()` — GitHub API + cache + error handling
- `fetchUserProfile()` — avatar_url
- `renderCards(repos)` — genereaza cardurile in DOM
- `filterAndRender()` — aplica search + filter limbaj + rerandeaza
- `loadMore()` — urmatoarele 6 carduri
- `showLoading()` / `hideLoading()` / `showError(msg)`
- `fetchFallbackProjects()` — fetch projects.json

---

## UX States

| Stare | Implementare |
|-------|-------------|
| Loading | Spinner simplu CSS |
| Error | Mesaj rosu + buton Retry |
| Empty | "Niciun proiect gasit." |
| Fallback | Badge [LOCAL] pe carduri |

---

## Responsivitate

- Mobile < 640px: 1 coloana
- Tablet 640–1024px: 2 coloane
- Desktop > 1024px: 3 coloane

CSS Grid pentru carduri, Flexbox pentru navbar/layout.

---

## Reguli

- Zero frameworks JS
- Un singur fisier CSS
- Datele personale DOAR in config.js
- Fara animatii complexe (doar transition simplu pe hover)
- Fara comentarii inutile in cod
