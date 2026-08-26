# StudyMate — Week 2 Front-End Application

## Overview
StudyMate is an AI-powered personalized learning platform for students. This Week 2 front-end is a responsive React single-page application based on the Week 1 planning document. The planning document specifies React with Redux, a course library, AI doubt solving, AI-generated quizzes, progress tracking, and a study planner. fileciteturn0file0L21-L40

The UI implements the planned student-facing flows: landing/login entry, dashboard, course/topic detail, AI doubt chat, quiz experience, and progress analytics. The Week 1 wireframes specifically call for a dashboard with continue-learning and progress elements, a scoped AI chat, quiz progress indicators, and analytics with weak-topic actions. fileciteturn0file0L55-L70

## Features
- Responsive landing page with clear sign-in / demo entry.
- Student dashboard with weekly progress, continue-learning, topic cards, study plan, and recent activity.
- Course detail view with topic/material cards and actions.
- AI doubt-solving chat mock interaction with subject context.
- Interactive quiz with question navigation, answer selection, scoring, and explanations.
- Progress & analytics view with score trend, subject performance, and weak-topic recommendations.
- Client-side navigation using React state and browser history.
- Accessible labels, semantic landmarks, keyboard-friendly controls, visible focus states, and responsive layout.
- Mock data/services are isolated in `src/data.js` so a real FastAPI backend can replace them later.

## Design / architecture
- **Framework:** React + Vite.
- **Component model:** reusable presentational components and page components.
- **State:** local React state for this front-end prototype. The Week 1 architecture recommends Redux for shared client state; the project is structured so Redux can be introduced without changing the page boundaries. fileciteturn0file0L72-L88
- **Pattern:** component composition + simple service/data separation.
- **Icons:** Lucide React.
- **Styling:** custom responsive CSS; no UI framework required.
- **Backend boundary:** future API calls can map to the planned FastAPI services for authentication, courses, quizzes, and the doubt-solving agent. fileciteturn0file0L77-L88

## Run locally
Requirements: Node.js 18+ and npm.

```bash
npm install
npm run dev
```

Open the local URL printed by Vite.

For a production build:
```bash
npm run build
npm run preview
```

## Project structure
```text
StudyMate_Week2/
├── index.html
├── package.json
├── README.md
└── src/
    ├── main.jsx
    ├── data.js
    ├── App.jsx
    └── styles.css
```

## Interaction testing performed
- Navigation between all major views.
- Dashboard course cards open course details.
- Course topics can launch quiz or AI doubt flow.
- Chat accepts a question and returns a simulated contextual answer.
- Quiz answer selection, next/previous controls, progress indicator, completion score, and explanations work.
- Progress view updates from the sample completed quiz state.
- Responsive navigation collapses on smaller screens.
- Buttons and form controls have accessible labels/focus states.

## Scope note
This is a front-end deliverable. Authentication, persistent storage, real LLM responses, FastAPI integration, PostgreSQL, Redis, and object storage are represented by UI/service boundaries rather than live infrastructure. Those backend responsibilities are defined in the Week 1 architecture. fileciteturn0file0L72-L97
