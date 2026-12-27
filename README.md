# What An Adventure Games

Indie game studio. 2D and 3D games built with modern web technologies.

**Domain:** whatanadventure.games (on Cloudflare)

## First Title

**[Darius Star: Cyber Coelacanth](https://github.com/mbgulden/darius-star)** — Horizontal retro shoot-'em-up space arcade game. 16-bit cyberpunk aesthetic.

## Studio Pipeline

```
AI Asset Generation (Google Flow Beta / Leonardo.ai)
  → Sprite Processing (Reusable Pillow-based tool)
  → Game Integration (HTML5 Canvas / WebGL)
  → Deployment (Cloudflare Pages)
  → Storefront (whatanadventure.games)
```

## Tech Stack

- **2D Games:** HTML5 Canvas, JavaScript, Web Audio API
- **3D Games:** Three.js / Babylon.js, WebGL
- **Assets:** AI-generated (Imagen 3, Leonardo.ai), post-processed via Python/Pillow
- **Deployment:** Cloudflare Pages (free global CDN)
- **Source Control:** GitHub (mbgulden org)

## Repos

| Game | Repo | Status |
|------|------|--------|
| Darius Star: Cyber Coelacanth | [mbgulden/darius-star](https://github.com/mbgulden/darius-star) | 🟢 Playable baseline |
| (Future titles) | TBD | ⏳ |

## Links

- **Linear:** [What An Adventure Games](https://linear.app/growthwebdev/project/what-an-adventure-games-game-studio-ac6b81591c1f)
- **Domain:** whatanadventure.games

## www redirect (GSC, Dec 27 2026)
www.whatanadventure.games serves 200 duplicate of apex (canonical points apex).
The domain-level rule in _redirects deployed Dec 27 2026 but Cloudflare Pages
does not honor absolute-URL sources in _redirects (verified live: www still 200,
starter-kit canonical from same deploy live). Fix is zone-level, not repo:
Cloudflare dashboard > whatanadventure.games zone > Rules > Redirect Rules:
hostname equals www.whatanadventure.games -> 301 https://whatanadventure.games + path/query preserved.
