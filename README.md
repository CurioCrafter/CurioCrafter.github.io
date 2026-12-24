# CurioCrafter.github.io

Portfolio of Andrew Rainsberger, AI-assisted tools & pipeline engineer for 3D and VR: https://curiocrafter.github.io/

Plain static site, no build step. GitHub Pages serves the repository root from `main`.

- `index.html`, `style.css`, `main.js`, `head.js`: the home page. `intro.js` is the 3D intro shown on a first visit (Three.js from `vendor/`).
- `curiomesh.html`, `privacy.html`, `404.html`: the other pages. They use `style.css`, then `page.css`.
- `resume.html`: the resume on screen and in print, with its own styles. `Andrew_Rainsberger_Tools_Engineer_Resume.pdf` is printed from it with headless Chrome; the Game Developer PDF is a copy, kept for old links.
- `shipwreck-discovery.html`: redirect for an old address.
- `blog/`, `demos/`: generated. Don't edit them here: the workflow in `.github/workflows/blog.yml` fetches the published posts and approved demos every 15 minutes and rewrites both folders with `.github/sync_blog.py`.
- `play/`: the browser builds of Sector War and the aquarium.
- `media/`: H.264 video loops and WebP stills.
- `fonts/`: self-hosted Curio Cut, Big Shoulders Display, Atkinson Hyperlegible and Azeret Mono.
- `visit.js`, `ga.js`: visit counts and Google Analytics, both with an opt-out. `privacy.html` explains what they record.

Preview locally:

```bash
python -m http.server 4177
```

After changing `style.css`, `page.css` or a script, raise its `?v=` in the pages that load it. The pages carry a Content-Security-Policy meta tag; the inline import map in `index.html` needs its hash updated there after any edit.
