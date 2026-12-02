# Campus Cadence — Modern Campus Placement Management System

A responsive, enterprise-grade frontend UI built with **React**, **Tailwind CSS**, and **Lucide Icons** following a custom warm design system.

---

## 🎨 Design System & Color Palette
* **Background:** Soft warm sand / off-white (`#F7F6F2`)
* **Card Surfaces:** Pure clean white (`#FFFFFF`) with subtle borders (`#E5E3DC`)
* **Primary Accent:** Muted sage green (`#3F5E53`) for primary buttons and active states
* **Secondary Accent:** Warm terracotta / clay (`#C86D51`) for opt-out actions & alerts
* **Text Colors:** Deep charcoal (`#222524`) headers & muted gray (`#666B69`) secondary text
* **Typography:** Plus Jakarta Sans & soft rounded corners (`rounded-xl` / `rounded-2xl`)

---

## 🚀 Getting Started

To run the application locally in development mode:

```bash
npm run dev
```

To build for production:

```bash
npm run build
```

---

## 📁 Key Features

### 1. Student Dashboard View
* **Top Profile Card:** Displays Aarav Sharma (USN: `1MS21IS042`, Branch: `ISE`), prominent CGPA badge (`8.4`), and clean active backlogs status (`0 Active`).
* **Resume Vault:** Manages 3 uploaded tagged resumes (`Full-Stack_Resume.pdf`, `AI_ML_Resume.pdf`, `Core_Resume.pdf`) with an interactive **Preview Modal** and one-click active tag switcher.
* **Live Placement Drives Feed:** Company drives (`TechCorp Global`, `Innovate Solutions`, `Apex FinTech`, etc.) with compensation, countdown deadline, and live eligibility badges.
* **Action Panels:**
  * **[Apply Now]:** Opens a modal **forcing** the student to pick which resume version from their Vault to attach before submitting.
  * **[Opt-Out]:** Opens a modal with structured reasons (*"Higher Studies"*, *"Core Tech Only"*, *"Location Constraint"*, etc.) and records it.

### 2. Placement Coordinator / Admin View
* **Metrics Top Bar:** Total Students, Active Drives, Total Applications Logged, Placement Rate, and compensation averages.
* **Post New Drive:** Comprehensive form with interactive **Min CGPA slider**, Max Backlogs selector, and Allowed Branches checkboxes.
* **Live Applicants Table:** Searchable by candidate name or USN, with real-time filters for branch, CGPA threshold, and status.
* **Custom HR Export Modal:** Checklist interface to select/deselect specific columns (USN, Name, Email, CGPA, Resume Link, etc.) and generate a downloadable Excel/CSV file on demand.
* **Round Progression Tracker:** Simulator and CSV parser to advance students through recruitment rounds (*Round 1*, *Round 2*, *Final Offer*), updating student badges in real time.
