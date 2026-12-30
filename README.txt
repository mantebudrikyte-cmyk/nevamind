NEVAMIND — corrected GitHub Pages files

Upload these three files to the ROOT of your existing GitHub repository:
- index.html
- style.css
- app.js

Do not upload the pasted-text source files or put these files inside an extra folder.

Changes:
- Added a first-time Bobber onboarding popup. It appears once per browser. It will not reappear when only the in-app progress is reset.
- Replaced the task date dropdown with a real calendar date picker. The selected date is saved with each task and displayed on its card.
- Kept the existing Bobber SVG and animations, break reminder settings, study timer, task interactions and localStorage persistence.
- Educational task completion awards +10 Aura; social task completion awards +10 Relationship Points; a confirmed completed break awards +10 Energy.
- The prototype currently simulates Energy loss by decreasing 10 Energy every 25 seconds of active timer use.

Publish/update:
1. Open your GitHub repository.
2. Upload and replace index.html, style.css and app.js in the repository root.
3. Commit the changes.
4. Open Settings → Pages and check that Pages is still set to deploy from main / (root). A new deployment starts after the commit.
