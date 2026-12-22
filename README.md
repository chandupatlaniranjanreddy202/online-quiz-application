# QuizMaster — Online Quiz Application

QuizMaster is a responsive, framework-free online quiz platform built with **HTML5**, **CSS3**, and **Vanilla JavaScript**. All student profiles, quiz attempts, performance analytics, and leaderboard rankings are persisted locally using browser **LocalStorage**—no backend server, API key, or external framework is required.

## Project Structure

```
.
├── index.html          # Semantic HTML5 application views and navigation shell
├── css/
│   └── style.css       # Modern deep navy & purple design system, responsive layouts
├── js/
│   ├── questions.js    # 6 categories × 12 balanced questions (72 total) with explanations
│   ├── storage.js      # Safe LocalStorage persistence for profile, history & leaderboard
│   ├── quiz.js         # Quiz session state, randomization, countdown timer & scoring
│   ├── dashboard.js    # Analytics dashboard, leaderboard & searchable history renderers
│   └── app.js          # View routing, form validation, modals & event orchestration
├── assets/
│   └── logo.svg        # QuizMaster geometric vector logo
└── README.md           # Project overview and usage instructions
```

## Key Features

- **Welcome & Home Page**: Live question, category, and completed quiz totals, category cards, and feature highlights.
- **Student Registration**: Client-side name and email validation persisted to LocalStorage.
- **Six Quiz Categories**: HTML, CSS, JavaScript, Python, Java, and General Knowledge (12 questions each: 4 Easy, 4 Medium, 4 Hard).
- **Timed Quiz Interface**: Randomized question order, one question per view, single-answer selection with clear option, Next/Previous navigation, interactive question palette, progress bar, keyboard shortcuts (`1–4` / `A–D` and Left/Right arrow keys), confirmation dialog before manual submission, and automatic submission when time expires.
- **Results & Answer Review**: Score ring, pass/fail status (50% threshold), time taken, exact performance feedback message, and filterable answer explanations.
- **Dashboard, Leaderboard & History**: Student profile summary, average and highest scores, category-wise accuracy bars, top-10 local leaderboard (with category filters), searchable/filterable quiz history, and clear-history confirmation.

## Running Locally

Simply open `index.html` directly in any modern web browser (Chrome, Firefox, Edge, Safari). No build step or internet connection is required for full quiz functionality.
