# NevaMind — GitHub Pages prototype

A responsive, browser-based NevaMind dashboard redesigned around the supplied dashboard reference and the NevaMind Game Design Document.

## Run locally

Open `index.html` in a browser. There is no build step or package installation.

## Publish on GitHub Pages

1. Extract the ZIP and upload the **contents** of this folder to the root of your GitHub repository.
2. In GitHub, open **Settings → Pages**.
3. Choose **Deploy from a branch**, select `main` and `/(root)`, then save.
4. Wait for the Pages deployment to finish.

## Included interactions

- Add educational and social tasks, with due labels.
- Complete social tasks for +10 Relationship Points.
- Run a study timer; educational completion awards Aura based on tracked study minutes (minimum +1).
- Bobber break prompt after the configured study interval. Accepting does not award points immediately; confirm the completed break to receive +10 Energy. Declining gives or removes no points and suppresses another prompt for that session.
- Progress view, consecutive-day usage streak, settings, and local browser persistence via `localStorage`.

## Project documents

- `documents/GDD.pdf` — supplied GDD converted to PDF for easy linking/sharing.
- `documents/GDD.docx` — original editable document.

## Notes / GDD alignment

The GDD's state table on page 8 specifies Aura at +1 per study minute, Energy +10 after a confirmed break, and Relationship Points +10 after a completed social task. Those values are implemented. The GDD also describes Bobber's break suggestions, user choice, and no repeated prompt during the same study session (pages 3, 6, 10–14).

The GDD describes personalised Bobber suggestions from the second week onward, but does not define a concrete recommendation algorithm; this prototype keeps the break choices simple rather than pretending to implement an adaptive model.

## Before submission

- Add your final video documentation URL if you want a video link on the site.
- Verify the repository's GitHub Pages URL after publishing.
