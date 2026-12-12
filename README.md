# Portfolio

Personal portfolio site of Jin Lee. Plain HTML, CSS and JavaScript with a three.js scene (tires passing an RFID gate, with a live scan log). No build step.

## Edit content
All text, experience, projects and skills are in `data.js`.

## Run locally
ES modules need a local server (opening `index.html` directly won't load them):

```bash
python3 -m http.server 4173
```

Then open http://localhost:4173.

## Deploy
Vercel: import this repository, framework preset "Other", no build command, output directory `.`. Every push to `main` redeploys.
