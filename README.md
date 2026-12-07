# The Architect of Chaos

**Live site:** https://offport.github.io/ArchitectOfChaos/

A personal site: projects, sayings, articles and single-page exhibits.

It is a static site with no build step and no server. `index.html` reads everything it
shows from `content.json`.

## Files

| File | What it is |
|---|---|
| `index.html` | The whole site: hero, projects, sayings, articles, exhibits and the article reader. |
| `content.json` | All the content. |
| `theme.css` | The theme: dark by default, with a light mode. |
| `mark.js` | The logo, drawn in code. |
| `logos.js` | The small line logos on the project cards. |
| `img/` | Pictures used inside articles. |
| `exhibits/`, `comics/` | Standalone pages listed under Exhibits. |

## Section pages

Each section can be opened as a page of its own, showing its whole list, through the
**Open page** link in the section's heading:

```
?section=projects
?section=sayings
?section=articles
?section=exhibits
```

## Run it locally

Any static file server works, for example:

```
python -m http.server 8080
```

Then open `http://127.0.0.1:8080/`.
