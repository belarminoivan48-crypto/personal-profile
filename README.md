# Kent Ivan B. Avila — Personal Profile (v2)

An interactive, multi-file version of the personal profile site: `index.html`,
`style.css`, and `script.js`, built as a branch/update of the original
single-file Midterm Activity 1 page.

## What's new in this version

- **Split into 3 files** — HTML structure, CSS styling, and JavaScript
  behavior are no longer in one file.
- **Dark/light theme toggle** (remembered per visitor via `localStorage`).
- **Animated hero** — typed role text, an animated circuit-node canvas
  background, and live-counting stats.
- **Scroll-spy navigation**, mobile menu, and scroll-reveal animations.
- **Filterable certifications** and a **collapsible experience** section
  (native `<details>`, no JS needed there).
- **A project modal** with more detail on the featured project.
- **"System Diagnostic"** — a 10-question CS/ICT quiz game styled as a
  terminal, with a **cloud leaderboard** (Firebase Firestore) that
  gracefully falls back to a local, per-browser leaderboard if Firebase
  isn't configured.
- Removed: the old personal bio paragraph, the Location/Focus stat row,
  and the phone number, per your request.

Everything else (skills, education, experience, certifications, project,
email/Facebook/GitHub links) keeps the same information as before.

## Files

```
index.html      structure/content
style.css       all styling (theme tokens, layout, components)
script.js       all interactivity (ES module)
photo.jpg       your photo — add this yourself, same as before
README.md       this file
```

## Running it locally in Notepad++ / on your machine

Because `script.js` uses `type="module"`, opening `index.html` directly with
`file://` will block the module script in some browsers. Serve it locally
instead — pick one:

```bash
# Option A: Python (already on most systems)
python -m http.server 8000
# then open http://localhost:8000

# Option B: VS Code / any editor with a "Live Server" extension
```

You can still edit everything in Notepad++; you only need a local server to
*preview* it correctly.

## Setting up the cloud leaderboard (optional, Firebase Firestore)

The site works immediately with a **local leaderboard** — no setup required.
To make the leaderboard shared across every visitor:

1. Go to [console.firebase.google.com](https://console.firebase.google.com)
   and create a free project.
2. In the project, go to **Build → Firestore Database → Create database**
   (start in test mode for coursework purposes).
3. Go to **Project settings → General → Your apps → Web app**, register an
   app, and copy the `firebaseConfig` object it gives you.
4. Open `script.js` and paste your values into the `firebaseConfig` object
   near the top of the file (replace the `"YOUR_..."` placeholders).
5. Reload the site. The leaderboard status will switch from
   `Local only` to `Live · Firebase Firestore`.

Optional but recommended: in Firestore's **Rules** tab, restrict writes so
visitors can only create new leaderboard entries with a valid shape, e.g.:

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /leaderboard/{entry} {
      allow read: if true;
      allow create: if request.resource.data.name is string
                    && request.resource.data.name.size() <= 24
                    && request.resource.data.score is int
                    && request.resource.data.score >= 0
                    && request.resource.data.score <= 10;
      allow update, delete: if false;
    }
  }
}
```

## Branching and updating your GitHub repository

Since this replaces the single-file Midterm Activity 1 page, from inside
your existing repo folder:

```bash
# create a new branch off main for this update
git checkout -b feature/interactive-profile-v2

# copy in these files (index.html, style.css, script.js, README.md, photo.jpg)
# replacing your old single index.html

git add .
git commit -m "Rebuild profile as multi-file HTML/CSS/JS with quiz game and cloud leaderboard"
git push origin feature/interactive-profile-v2
```

Then on GitHub: open a Pull Request from `feature/interactive-profile-v2`
into `main`, review the diff, and merge. If you'd rather skip the PR step,
you can merge locally instead:

```bash
git checkout main
git merge feature/interactive-profile-v2
git push origin main
```

## Hosting it (GitHub Pages)

1. In your repo on GitHub: **Settings → Pages**.
2. Under **Build and deployment**, set **Source** to `Deploy from a branch`.
3. Pick the `main` branch and the `/ (root)` folder, then **Save**.
4. GitHub will give you a URL like
   `https://<your-username>.github.io/<repo-name>/` within a minute or two.

## Tech stack

HTML5 · CSS3 (custom properties, no framework) · JavaScript (ES6+, native
`fetch`-free, no build step) · Firebase Firestore (optional) · Git & GitHub
