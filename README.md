# CampusGuide — USTP-CDO

CampusGuide is a student-developed guide to the University of Science and Technology of Southern Philippines, Cagayan de Oro. It is a static HTML, CSS, and JavaScript website; it is not an official USTP website.

## Run locally

From the project folder, start a local static server:

```powershell
python -m http.server 8000
```

Open `http://localhost:8000`. No package installation or server-side dependencies are required.

## Main pages

- `index.html` — homepage and quick links
- `about.html` — university overview
- `academics.html` — colleges, programs, admission, and scholarships
- `campus-community.html` — offices, student organizations, map, and facilities
- `resources.html` — handbook, academic calendar, announcements, FAQs, and forms
- `tala.html` — TALA guide

The main pages share navigation, footer, styles, and reusable JavaScript-rendered sections. Hash links select subsections within each page.

## Maintain the site

- `js/site-data.js` contains university, college, program, office, facility, FAQ, and calendar data.
- `js/organizations.js` contains the 64 student-organization directory entries and category data.
- `js/translations.js` contains English, Filipino, and Cebuano interface and content translations.
- `js/app.js` renders pages and handles navigation, search, filters, language selection, and other interactions.
- `css/styles.css` contains the shared responsive design system.

Organization entries are rendered from the shared data file, including the Sports Development Office entry in both categories where it was requested. Do not add unverified contacts, social links, or activities.

## Sources and accuracy

- `assets/documents/student-handbook-2023.pdf` — supplied USTP Student Handbook 2023 Edition.
- `assets/documents/academic-calendar-ay-2026-2027.pdf` — supplied AY 2026–2027 academic calendar; consult it for the complete schedule and source wording.
- `assets/documents/campusguide-concept-paper.pdf` — supplied project concept paper.
- `assets/maps/campus-map-reference.jpg` — supplied map reference. The site's schematic is an original guide, is not to scale, and should not be used for navigation requiring exact locations.
- `assets/images/ustp-cdo-campus.jpg` — user-provided campus photo used in the homepage hero.
- `assets/logo/ustp-official-logo.png` — USTP logo sourced from the [official USTP website](https://www.ustp.edu.ph/wp-content/uploads/2020/05/USTP-LOGO-PNG_High-Res-2.png).

Some dates, contact details, service descriptions, and organization information may change. Verify time-sensitive or official requirements directly with USTP-CDO. Translations are provided as a student convenience and should not replace official university wording.

TALA provides locally authored guidance only; it is not connected to an AI service and does not submit user questions to a server.
