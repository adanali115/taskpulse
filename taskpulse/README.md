# TaskPulse — Smart Task Reminder Website
### Unit 13: Website Design and Development | TMUC 2026

---

## Project Overview

TaskPulse is an 8-page static reminder website that lets users:
- Add tasks with a title, description, due date, due time, priority and colour
- See a live countdown (Days · Hours · Minutes · Seconds) for each task
- Receive daily browser notifications reminding them how much time is left
- Filter tasks by All / Active / Overdue / Completed
- Sort tasks by due date, priority or name
- Mark tasks as complete and track progress via a progress bar
- Have all data saved automatically in the browser (localStorage — no server needed)

---

## File Structure

```
taskpulse/
│
├── index.html          ← All 8 pages (SPA using show/hide sections)
│
├── css/
│   └── styles.css      ← All styles (variables, layout, components, responsive)
│
├── js/
│   ├── storage.js      ← localStorage read/write, ID generation
│   ├── countdown.js    ← Countdown calculation, progress %, tick functions
│   ├── ui.js           ← Navigation, toast, clock, slider, FAQ, colour picker
│   ├── tasks.js        ← Add task form, render cards, filter/sort, complete/delete
│   ├── notifications.js← Browser Notification API, reminders page
│   └── app.js          ← Entry point: DOMContentLoaded init, setInterval ticks
│
└── README.md           ← This file
```

---

## How to Run

1. **Open in browser** — simply double-click `index.html`  
   OR  
2. **Use VS Code Live Server** — right-click `index.html` → *Open with Live Server*

No build tools, no npm, no server required. Everything runs in the browser.

---

## Pages

| # | Page         | Description |
|---|--------------|-------------|
| 1 | Home         | Hero, live clock, features, testimonials slider, stats |
| 2 | Dashboard    | Overview cards, upcoming tasks with mini countdowns |
| 3 | Add Task     | Form to add a new task with deadline |
| 4 | My Tasks     | All task cards with full countdowns, filter & sort |
| 5 | Reminders    | Notification permissions, schedule, per-task list |
| 6 | How It Works | Step-by-step guide |
| 7 | About        | Mission, values, team, technologies |
| 8 | Contact      | Contact info, FAQ accordion, message form |

---

## Technologies Used

| Technology          | Purpose |
|---------------------|---------|
| HTML5 (Semantic)    | Page structure, ARIA accessibility |
| CSS3                | Styling, animations, responsive layout, CSS variables |
| Vanilla JavaScript  | All logic — no frameworks |
| Web Storage API     | localStorage for persistent task data |
| Web Notifications API | Browser push reminders |
| Google Fonts        | Oxanium (headings), Nunito (body) |

---

## Assignment Compliance

- ✅ 7–10 pages (8 pages implemented)
- ✅ Formal structure: Header (Navbar), Footer, Slider/Carousel
- ✅ External style sheet (`css/styles.css`)
- ✅ HTML5 standards compliant
- ✅ Interactive elements (forms, filters, countdowns, notifications, FAQ)
- ✅ Realistic content throughout
- ✅ Responsive design (mobile, tablet, desktop)

---

*Built for Unit 13: Website Design and Development — The Millennium Universal College (TMUC)*
