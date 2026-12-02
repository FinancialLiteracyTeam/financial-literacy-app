# 🎓 Financial Literacy Mobile Application using Gamification & AI
### *PRJ411 — College Mini Project Report & Technical Documentation*

---

## 📌 1. Project Abstract & Overview

**Financial Literacy Mobile Application** is a full-stack, cross-platform mobile learning platform designed to bridge the financial knowledge gap among college students and young adults. Traditional financial education is often dry, passive, and disconnected from real-life decision-making. 

This project solves that problem by integrating **three foundational pillars**:
1. **Interactive Pedagogical Curriculum:** Structured bite-sized modules covering Budgeting, Emergency Funds, Credit Management, Debt Traps, and Investing in the Indian financial context (₹, UPI, CIBIL, SIP, FD, PPF, GST).
2. **Gamification Engine:** Experience Points (XP), dynamic user Leveling, Daily Login Streaks, Attempt Validation, and a Live Global Leaderboard.
3. **Generative AI Mentorship & Sandbox:** Powered by **Google Gemini 3.5 Flash-Lite**, offering:
   - **AI Mistake Coach & Remedial Quiz Generator:** Diagnoses wrong quiz answers, explains mental model flaws, and generates fresh remedial questions for bonus XP.
   - **AI Jargon & Fine-Print Decoder:** Translates textbook jargon and deceptive bank terms (e.g., *No-Cost EMI, Minimum Due Trap, BNPL*) into plain-English student analogies.
   - **AI Real-Life Financial Simulator:** An interactive sandbox where students make decisions on simulated financial dilemmas, tracking real-time impacts on a **Virtual Savings Account (₹)** and **Simulated CIBIL Credit Score (300–900)**.

---

## 🏗️ 2. System Architecture

```mermaid
graph TD
    subgraph Frontend ["📱 Client Layer (React Native + Expo SDK 57)"]
        UI["Mobile / Web Interface"]
        Router["Expo Router (File-Based Navigation)"]
        AuthCtx["AuthContext (AsyncStorage + State)"]
        APIService["API Service Client (fetch)"]
        UI --> Router
        Router --> AuthCtx
        AuthCtx --> APIService
    end

    subgraph Backend ["⚙️ Server Layer (Node.js + Express 5)"]
        Server["Express Server (:5000)"]
        AuthMid["JWT Auth Middleware"]
        AuthRoute["Auth Routes (/api/auth)"]
        LessonRoute["Lesson Routes (/api/lessons)"]
        QuizRoute["Quiz Routes (/api/quizzes)"]
        ProgRoute["Progress Routes (/api/progress)"]
        AIRoute["AI Engine Routes (/api/ai)"]
        
        Server --> AuthRoute
        Server --> LessonRoute
        Server --> QuizRoute
        Server --> ProgRoute
        Server --> AIRoute
        AIRoute --> AuthMid
        QuizRoute --> AuthMid
        ProgRoute --> AuthMid
    end

    subgraph External ["☁️ Cloud & External Services"]
        MongoDB[("MongoDB Atlas Cloud Database")]
        GeminiAPI["Google Gemini 3.5 Flash-Lite REST API"]
    end

    APIService -->|"HTTP / REST (JSON)"| Server
    Backend -->|Mongoose ODM| MongoDB
    AIRoute -->|Native REST Fetch with Fallbacks| GeminiAPI
```

---

## 💻 3. Complete Technology Stack (A to Z)

### 🎨 Frontend (Mobile Application)
| Technology / Package | Version | Purpose & Description |
| :--- | :--- | :--- |
| **React Native** | `0.86.3` | Core mobile framework compiling native components for Android and iOS |
| **Expo SDK** | `~57.0.24` | Modern managed workflow, tooling, development builds, and runtime |
| **Expo Router** | `~57.0.22` | Next-generation file-based routing with typed routes and nested navigators |
| **TypeScript** | `~6.0.3` | Strict static type-checking and interface definitions |
| **React** & **React DOM** | `19.2.3` | Declarative component UI engine with modern hooks architecture |
| **AsyncStorage** | `2.2.0` | `@react-native-async-storage/async-storage` for persistent JWT & session storage |
| **React Native Reanimated** | `4.5.1` | High-performance 60/120fps native-driven UI transitions and animations |
| **React Native Gesture Handler** | `~2.32.0` | Native touch gesture handling for smooth swipe and press gestures |
| **React Native Safe Area Context** | `~5.7.0` | Flexible screen insets handling across notches, punch holes, and home bars |
| **React Native Screens** | `~4.26.0` | Native navigation container memory optimization |
| **React Native Web** | `~0.21.0` | Universal cross-compilation enabling the mobile app to run in desktop browsers |
| **Expo Symbols & Icons** | `~57.0.3` | Universal SF Symbols and vector icons |
| **Expo Splash Screen & Fonts** | `~57.0.9` | Smooth launch screen coordination and custom typography loading |

### ⚙️ Backend (RESTful Web Service)
| Technology / Package | Version | Purpose & Description |
| :--- | :--- | :--- |
| **Node.js** | `v16+` (ES2022) | High-throughput asynchronous JavaScript runtime environment |
| **Express.js** | `^5.2.1` | Minimalist web application and API routing framework |
| **MongoDB Atlas** | Cloud v7.0+ | Scalable NoSQL cloud document database |
| **Mongoose** | `^9.10.2` | Object Data Modeling (ODM) library for schema validation, hooks, and indexing |
| **JSON Web Tokens (JWT)** | `^9.0.3` | Cryptographically signed stateless bearer authentication tokens |
| **bcryptjs** | `^3.0.3` | Salted SHA-512 password hashing to prevent rainbow table attacks |
| **CORS** | `^2.8.6` | Cross-Origin Resource Sharing middleware for mobile and web clients |
| **dotenv** | `^18.0.3` | Secure runtime environment variable management (`.env`) |
| **Nodemon** | `^3.1.14` | Hot-reloading development monitoring tool |

### 🤖 Artificial Intelligence Engine
| Component | Implementation | Purpose & Description |
| :--- | :--- | :--- |
| **Google Gemini 3.5 Flash-Lite** | Direct REST API | Low-latency generative AI model (`gemini-3.5-flash-lite:generateContent`) |
| **Native Fetch Caller** | `callGeminiJSON()` | Lightweight native HTTP caller eliminating heavy external SDK dependencies |
| **Strict JSON Mode** | `responseMimeType: application/json` | Enforces structured JSON payloads from the LLM for reliable client parsing |
| **Offline Fallback Engine** | Built-in Heuristics | Guaranteed zero-downtime offline fallback scenarios if offline or API quota hits |

---

## 📁 4. Project Directory Structure

```text
PRJ411/
├── README.md                           # Master Project Report & Documentation
│
├── backend/                            # Node.js & Express REST Backend
│   ├── .env                            # Environment variables (PORT, MONGO_URI, JWT_SECRET, GEMINI_API_KEY)
│   ├── .env.example                    # Safe environment variable template
│   ├── package.json                    # Backend dependencies & run scripts
│   ├── package-lock.json               # Locked dependency tree
│   ├── server.js                       # Server entry point & route mount coordinator
│   ├── seedModules.js                  # 3-Module progressive curriculum & quiz auto-seeder
│   ├── scripts/
│   │   └── smokeTest.js                # Offline structural + optional live API smoke test
│   ├── config/
│   │   └── db.js                       # MongoDB connection lifecycle manager
│   ├── middleware/
│   │   └── authMiddleware.js           # Bearer JWT token extractor & validator
│   ├── models/                         # Mongoose ODM Database Schemas
│   │   ├── User.js                     # User profile, credentials, XP, level, streak, virtual balance/CIBIL
│   │   ├── Lesson.js                   # Financial modules (title, content, category, order)
│   │   ├── Quiz.js                     # MCQ questions, correct answers, explanations, rewards
│   │   ├── QuizAttempt.js              # Historical log of quiz attempts, scores, and XP awards
│   │   └── Progress.js                 # User module completion tracking & best scores
│   ├── routes/                         # Express API Endpoint Handlers
│   │   ├── authRoutes.js               # Registration, Login, Profile, and Live Leaderboard
│   │   ├── lessonRoutes.js             # Lesson retrieval and publishing
│   │   ├── quizRoutes.js               # Quiz fetch, attempt submission, XP evaluation
│   │   ├── progressRoutes.js           # User progress aggregation
│   │   └── aiRoutes.js                 # Gemini AI Coach, Jargon Decoder & Sandbox Simulator
│   └── seed-data/                      # Curated Financial Curriculum Seeds
│       ├── lesson.json                 # Budgeting module seed
│       ├── create-saving.json          # Emergency Funds & Savings seed
│       ├── create-credit.json          # Credit Cards & CIBIL score seed
│       ├── create-investing.json       # SIPs, Equities & Compounding seed
│       └── update-budgeting.json       # 50/30/20 Rule curriculum update
│
└── financial-literacy-app/             # React Native (Expo) Mobile Frontend
    ├── app.json                        # Expo app metadata, bundle identifiers, and plugins
    ├── package.json                    # Frontend dependencies & expo scripts
    ├── tsconfig.json                   # TypeScript configuration
    ├── expo-env.d.ts                   # Expo environment type definitions
    ├── assets/                         # App icons, splash screens, and images
    └── src/
        ├── app/                        # Expo Router File-Based Routing
        │   ├── _layout.tsx             # Root Stack layout & AuthProvider wrapper
        │   ├── index.tsx               # Splash / Onboarding landing screen
        │   ├── login.tsx               # User authentication screen
        │   ├── register.tsx            # New user registration screen
        │   ├── simulator.tsx           # AI Financial Sandbox Simulator screen
        │   ├── (tabs)/                 # Main Bottom Tab Navigator
        │   │   ├── _layout.tsx         # Tab bar configuration & icons
        │   │   ├── home.tsx            # Dashboard: XP, level, streak, hero AI banner, next lesson
        │   │   ├── learn.tsx           # All curriculum modules with completion badges
        │   │   ├── leaderboard.tsx     # Live global ranking with podiums & stats
        │   │   └── profile.tsx         # User profile, statistics, virtual portfolio, logout
        │   ├── lesson/
        │   │   └── [id].tsx            # Lesson viewer with interactive AI Tutor modal
        │   └── quiz/
        │       ├── [id].tsx            # Step-by-step MCQ quiz engine
        │       └── result.tsx          # Quiz score, attempt logic & AI Remedial Coach
        ├── components/                 # Reusable UI Design System
        │   ├── ActionCard.tsx          # Quick action clickable tile
        │   ├── LessonCard.tsx          # Module card with progress indicator
        │   ├── ProgressCard.tsx        # Hero XP bar, level badge, and tier progress
        │   ├── LeaderboardItem.tsx     # Ranking item card with streak & CIBIL
        │   ├── themed-text.tsx         # Typography component
        │   └── themed-view.tsx         # Themed container component
        ├── context/
        │   └── AuthContext.tsx         # React Context managing session, token & user state
        ├── services/
        │   └── api.ts                  # Centralized HTTP API service client
        └── constants/                  # Color tokens, dimensions & theme configurations
```

---

## 🗄️ 5. Database Schema & Data Models

### 1. `User` Schema (`backend/models/User.js`)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `name` | String | Required, Trimmed | Full name of the user |
| `email` | String | Required, Unique, Lowercase | User email address (unique identifier) |
| `password` | String | Required | Bcrypt-hashed password string |
| `xp` | Number | Default: `0` | Total Experience Points earned across all activities |
| `level` | Number | Default: `1` | Computed level: `Math.floor(xp / 100) + 1` |
| `streak` | Number | Default: `1` | Consecutive days the user has actively logged in |
| `lastActiveDate` | String | Default: `YYYY-MM-DD` | Date of last recorded activity for streak validation |
| `virtualBalance`| Number | Default: `50000` | Simulated Indian Rupee (₹) balance in the AI Sandbox |
| `virtualCreditScore`| Number | Default: `750` | Simulated CIBIL credit score (300 to 900) |
| `timestamps` | Date | Auto-generated | `createdAt` and `updatedAt` |

### 2. `Lesson` Schema (`backend/models/Lesson.js`)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `title` | String | Required | Name of the financial module (e.g., "50/30/20 Budgeting Rule") |
| `description` | String | Required | Brief summary of learning outcomes |
| `icon` | String | Default: `📚` | Visual emoji badge representing the topic |
| `content` | String | Required | Comprehensive Markdown/text content of the module |
| `category` | String | Required | Topic bucket: `Budgeting`, `Saving`, `Credit`, `Investing` |
| `order` | Number | Default: `0` | Sequence ordering for the learning path |
| `isPublished` | Boolean| Default: `true` | Visibility toggle |

### 3. `Quiz` Schema (`backend/models/Quiz.js`)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `lesson` | ObjectId | Ref: `Lesson`, Unique | Associated lesson identifier |
| `title` | String | Required | Title of the quiz |
| `questions` | Array | Required | Array of Question Subdocuments: `{ question, options, correctAnswer, explanation }` |
| `xpReward` | Number | Default: `20` | Base XP pool rewarded on completion |
| `isPublished` | Boolean| Default: `true` | Quiz active status |

### 4. `QuizAttempt` Schema (`backend/models/QuizAttempt.js`)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `user` | ObjectId | Ref: `User`, Required | User who attempted the quiz |
| `quiz` | ObjectId | Ref: `Quiz`, Required | Attempted quiz reference |
| `score` | Number | Required | Number of correctly answered questions |
| `totalQuestions`| Number | Required | Total questions presented in the quiz |
| `percentage` | Number | Required | Percentage score (`(score / total) * 100`) |
| `xpEarned` | Number | Default: `0` | XP credited (10 XP per question on 1st attempt; 0 on retakes) |
| `attemptNumber`| Number | Required | Sequence count of attempt (1st, 2nd, etc.) |
| `completedAt` | Date | Default: `Date.now` | Timestamp of completion |

### 5. `Progress` Schema (`backend/models/Progress.js`)
| Field | Type | Attributes | Description |
| :--- | :--- | :--- | :--- |
| `user` | ObjectId | Ref: `User`, Compound Index | User identifier |
| `lesson` | ObjectId | Ref: `Lesson`, Compound Index | Lesson identifier |
| `completed` | Boolean | Default: `false` | Completion status |
| `quizScore` | Number | Default: `0` | High-water mark score achieved |
| `totalQuestions`| Number | Default: `0` | Question count |
| `completedAt` | Date | Default: `null` | First completion timestamp |

*Compound Unique Index:* `{ user: 1, lesson: 1 }` guarantees one progress record per user per module.

---

## 📦 6. Software Modules & Implementation Details

In accordance with academic project documentation standards (Chapter 6: Implementation), the system is architected as a modular, decoupled full-stack platform. The mapping of each functional module to its respective presentation screens, business logic controllers, database schemas, and external services is summarized in **Table 6.1**.

### Table 6.1: Modules and Source Files

| Module ID | Module Name | Subsystem | Source Files | Language / Tech | Description & Functional Responsibility |
| :---: | :--- | :---: | :--- | :--- | :--- |
| **M1** | **User Authentication & Session Management** | Fullstack | • [login.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/login.tsx)<br>• [register.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/register.tsx)<br>• [AuthContext.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/context/AuthContext.tsx)<br>• [authRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/authRoutes.js)<br>• [authMiddleware.js](file:///d:/CollegeMiniProject/PRJ411/backend/middleware/authMiddleware.js)<br>• [User.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/User.js) | TypeScript, Node.js, Express, JWT, bcryptjs | Handles user registration, salted password hashing, JWT stateless token issuance, Bearer token verification middleware, persistent session storage via AsyncStorage, and daily login streak tracking. |
| **M2** | **Curriculum & Progressive Learning Modules** | Fullstack | • [learn.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/%28tabs%29/learn.tsx)<br>• [[id].tsx (Lesson)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/lesson/%5Bid%5D.tsx)<br>• [LessonCard.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/components/LessonCard.tsx)<br>• [lessonRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/lessonRoutes.js)<br>• [Lesson.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/Lesson.js)<br>• [seedModules.js](file:///d:/CollegeMiniProject/PRJ411/backend/seedModules.js) | React Native, TypeScript, Mongoose ODM | Organizes financial education into 4 core tracks (Budgeting, Credit, Saving, Investing) subdivided into 3 progressive tiers (Beginner, Intermediate, Advanced). Automatically seeds structured curricula into MongoDB on boot. |
| **M3** | **Interactive Assessment & Quiz Engine** | Fullstack | • [[id].tsx (Quiz)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/quiz/%5Bid%5D.tsx)<br>• [result.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/quiz/result.tsx)<br>• [quizRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/quizRoutes.js)<br>• [Quiz.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/Quiz.js)<br>• [QuizAttempt.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/QuizAttempt.js) | React Native, Express, MongoDB | Evaluates MCQ responses, prevents answer tampering (masks `correctAnswer` in client queries), tracks sequential attempts, generates detailed error breakdowns, and supports selective retries of missed questions. |
| **M4** | **Generative AI Financial Coach & Jargon Decoder** | Fullstack | • [[id].tsx (AI Tutor)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/lesson/%5Bid%5D.tsx)<br>• [result.tsx (AI Coach)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/quiz/result.tsx)<br>• [aiRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/aiRoutes.js) | Google Gemini 3.5 Flash-Lite REST API, JavaScript, JSON | Uses Gemini Generative AI to produce Indian financial analogies (₹100 / UPI / student pocket money) and decodes deceptive banking terms (No-Cost EMI, Sweep-in FD, CUR, Minimum Due). |
| **M5** | **AI Financial Sandbox & Credit Simulator** | Fullstack | • [simulator.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/simulator.tsx)<br>• [aiRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/aiRoutes.js)<br>• [User.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/User.js) | React Native, Express, Mongoose | Real-world financial decision sandbox managing a Virtual Savings Wallet (₹50,000) and simulated CIBIL score (300–900). Simulates 6-month compounding interest and credit score impacts of user decisions. |
| **M6** | **Gamification, Leveling & Leaderboard Engine** | Fullstack | • [home.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/%28tabs%29/home.tsx)<br>• [leaderboard.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/%28tabs%29/leaderboard.tsx)<br>• [profile.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/%28tabs%29/profile.tsx)<br>• [ProgressCard.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/components/ProgressCard.tsx)<br>• [LeaderboardItem.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/components/LeaderboardItem.tsx)<br>• [User.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/User.js) | React Native, Express, MongoDB Aggregation | Manages XP calculations, dynamic level thresholds (`Level = Math.floor(XP / 100) + 1`), streak counter logic, live podium rankings (🥇, 🥈, 🥉), and learner portfolio statistics. |
| **M7** | **User Progress & Learning State Tracker** | Backend / Database | • [progressRoutes.js](file:///d:/CollegeMiniProject/PRJ411/backend/routes/progressRoutes.js)<br>• [Progress.js](file:///d:/CollegeMiniProject/PRJ411/backend/models/Progress.js) | Express, Mongoose Compound Indexing | Tracks completed lessons, best quiz scores, and timestamps per learner with compound indexing `{ user: 1, lesson: 1 }` to prevent duplicate tracking records. |
| **M8** | **Networking, API Gateway & Service Client** | Fullstack | • [api.ts](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/services/api.ts)<br>• [server.js](file:///d:/CollegeMiniProject/PRJ411/backend/server.js)<br>• [db.js](file:///d:/CollegeMiniProject/PRJ411/backend/config/db.js) | Fetch API, Express, CORS, Dotenv | Centralized REST client with Bearer token injection, route dispatching, database connectivity lifecycle management, and cross-origin resource sharing support. |
| **M9** | **Mobile Navigation & Theme Layout System** | Frontend | • [_layout.tsx (Root)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/_layout.tsx)<br>• [_layout.tsx (Tabs)](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/%28tabs%29/_layout.tsx)<br>• [index.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/app/index.tsx)<br>• [themed-text.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/components/themed-text.tsx)<br>• [themed-view.tsx](file:///d:/CollegeMiniProject/PRJ411/financial-literacy-app/src/components/themed-view.tsx) | Expo Router, React Native StyleSheet | Implements file-based nested stack/tab routing, deep linking, safe area insets, bottom tab bars with icons (🏠, 📚, 🏆, 👤), and uniform color typography tokens. |

---.

## 🌐 7. Complete API Reference

Base URL: `http://<SERVER_IP>:5000/api`

### 🔑 Authentication & Profiles (`/api/auth`)
| Method | Endpoint | Auth | Description | Payload / Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/register` | Public | Register new learner account | **Body:** `{ name, email, password }`<br>**Res:** User object + 201 Created |
| `POST` | `/login` | Public | Authenticate user & update streak | **Body:** `{ email, password }`<br>**Res:** JWT token + User object |
| `GET` | `/profile` | Bearer Token | Retrieve user profile & refresh streak | **Headers:** `Authorization: Bearer <token>`<br>**Res:** User object |
| `GET` | `/leaderboard` | Public | Live top 20 rankings by XP | **Res:** Array of users sorted by XP descending |

### 📖 Educational Lessons (`/api/lessons`)
| Method | Endpoint | Auth | Description | Payload / Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Public | Fetch all published lessons | **Res:** `{ success: true, lessons: [...] }` |
| `GET` | `/:id` | Public | Fetch single lesson by MongoDB ID | **Res:** `{ success: true, lesson: {...} }` |
| `POST` | `/` | Public/Dev | Create new lesson module | **Body:** `{ title, description, content, category, order }` |

### ✍️ Quizzes & Evaluation (`/api/quizzes`)
| Method | Endpoint | Auth | Description | Payload / Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/lesson/:lessonId`| Public | Get quiz by lesson ID (masks correct answers) | **Res:** Quiz document without `correctAnswer` |
| `GET` | `/:quizId` | Public | Get quiz by quiz ID (masks correct answers) | **Res:** Quiz document |
| `POST` | `/:quizId/submit` | Bearer Token | Submit answers, calculate score, XP & error breakdown | **Body:** `{ answers: [0, 2, 1] }`<br>**Res:** Full breakdown, `wrongQuestions`, attempt info |

### 📊 Progress Tracking (`/api/progress`)
| Method | Endpoint | Auth | Description | Payload / Response |
| :--- | :--- | :--- | :--- | :--- |
| `GET` | `/` | Bearer Token | Aggregated progress for logged-in user | **Res:** Array of progress populated with lesson metadata |

### 🧠 Artificial Intelligence Engine (`/api/ai`)
| Method | Endpoint | Auth | Description | Payload / Response |
| :--- | :--- | :--- | :--- | :--- |
| `POST` | `/remedial-quiz` | Bearer Token | Gemini diagnoses wrong answers & creates 3 targeted remedial MCQs | **Body:** `{ quizTitle, wrongQuestions: [...] }`<br>**Res:** `{ coachSummary, mentalModelTip, remedialQuestions }` |
| `POST` | `/claim-remedial-xp` | Bearer Token | Awards bonus XP for completing AI remedial challenge | **Body:** `{ correctCount: 3 }`<br>**Res:** Bonus XP credited & updated user stats |
| `POST` | `/lesson-helper` | Bearer Token | Explains lesson via UPI/₹ analogy or decodes deceptive jargon | **Body:** `{ title, content, mode: 'analogy'\|'jargon', customQuery }`<br>**Res:** `{ headline, explanation, actionableRule }` |
| `POST` | `/simulator/next` | Bearer Token | Generates dynamic financial dilemma scenario based on user balance & CIBIL | **Res:** `{ scenarioTitle, situation, options: [...] }` |
| `POST` | `/simulator/evaluate` | Bearer Token | Evaluates user choice, updates virtual balance, CIBIL & awards XP | **Body:** `{ scenarioTitle, situation, chosenOption }`<br>**Res:** `{ verdict, sixMonthImpact, balanceDelta, creditScoreDelta, xpAwarded }` |

---

## 🎮 8. Gamification & Pedagogical Mechanics

```text
                               ┌─────────────────────────┐
                               │  Learner Takes Quiz     │
                               └────────────┬────────────┘
                                            │
                             ┌──────────────┴──────────────┐
                             ▼                             ▼
                    [First-Ever Attempt]            [Subsequent Retake]
                     Earn 10 XP / correct              0 Base XP Awarded
                             │                             │
                             └──────────────┬──────────────┘
                                            │
                                            ▼
                           Did user miss any questions?
                                 /                \
                             (Yes)                (No)
                              /                      \
                             ▼                        ▼
                ┌────────────────────────┐      ┌─────────────────────────┐
                │ AI Mistake Coach       │      │  Perfect Score Master!  │
                │ Diagnoses weak concept │      │  Advanced AI Challenge  │
                │ Generates 3 Remedials  │      └─────────────────────────┘
                └────────────┬───────────┘
                             │
                             ▼
                Earn +5 to +15 Bonus XP!
                             │
                             ▼
                ┌────────────────────────┐
                │ Level = ⌊XP / 100⌋ + 1 │
                │ Updates Daily Streak   │
                │ Updates Leaderboard    │
                └────────────────────────┘
```

1. **Anti-Exploit Attempt Protection:** Standard retakes award 0 base XP to prevent grinding. To earn new XP from a completed quiz, learners must complete the **AI Remedial Quiz** generated specifically for their incorrect answers.
2. **Consecutive Streak System:** The backend checks the learner's `lastActiveDate`. If yesterday, `streak = streak + 1`. If missed, `streak = 1`.
3. **Simulated Credit & Wealth Sandbox:** Decisions in the AI simulator adjust `virtualBalance` (₹) and `virtualCreditScore` (300 to 900). Selecting high-risk traps (e.g., minimum due, BNPL loans) lowers CIBIL score and drains savings via compounding interest. Choosing disciplined options (e.g., automated SIP, emergency fund allocation) increases CIBIL score and virtual wealth.

---

## 📱 9. Detailed Screen Walkthrough

| Screen | File Location | Key Capabilities |
| :--- | :--- | :--- |
| **Welcome / Splash** | `src/app/index.tsx` | Auto-detects existing token in AsyncStorage; redirects to Home or presents login prompt. |
| **Login & Register** | `src/app/login.tsx`, `register.tsx` | Form validation, password masking, error alerts, and JWT storage. |
| **Dashboard (Home)** | `src/app/(tabs)/home.tsx` | Live user greeting, daily streak flame, Level & XP progress bar, AI Simulator banner, Next Lesson recommendation, and quick navigation actions. |
| **Curriculum (Learn)**| `src/app/(tabs)/learn.tsx` | All modules listed with categorical icons, description, and status tags (`✅ 100%`, `Not started`). |
| **Leaderboard** | `src/app/(tabs)/leaderboard.tsx` | Real-time global ranking podium with gold/silver/bronze badges, user highlight border, streak counts, and CIBIL scores. |
| **Profile** | `src/app/(tabs)/profile.tsx` | Statistics summary, AI Sandbox portfolio balance & credit health, and secure logout action. |
| **Lesson Detail & AI**| `src/app/lesson/[id].tsx` | Markdown lesson text paired with an AI interactive assistant (₹100/UPI College analogy generator + fine-print jargon decoder). |
| **Interactive Quiz** | `src/app/quiz/[id].tsx` | Multi-step quiz wizard, question progress indicator, single-choice selection, and submission confirmation. |
| **Quiz Results & AI Coach** | `src/app/quiz/result.tsx` | Performance score, attempt badge, full question breakdown, and inline interactive AI Remedial Quiz engine with bonus XP claim. |
| **AI Life Simulator** | `src/app/simulator.tsx` | Top stats bar (Virtual Savings, Simulated CIBIL, XP), dynamic Indian financial scenarios, multi-option decision tree, and 6-month compounding & credit evaluation report. |

---

## 🚀 10. Setup, Installation & Execution Guide

### Prerequisites
- **Node.js:** v16.x or higher installed ([nodejs.org](https://nodejs.org/))
- **MongoDB:** Active MongoDB Atlas URI or local MongoDB instance
- **Expo Go App:** Installed on your physical Android/iOS phone (from Google Play Store / Apple App Store)
- **Wi-Fi Network:** Physical phone and development PC must be on the **same Wi-Fi network**

---

### Step 1: Configure Backend Environment
Navigate to the `backend/` folder and inspect or create `.env`:
```env
PORT=5000
MONGO_URI=mongodb+srv://<username>:<password>@cluster0.mongodb.net/financial_literacy?retryWrites=true&w=majority
JWT_SECRET=your_super_secret_jwt_key_here
GEMINI_API_KEY=your_gemini_api_key_here
```

### Step 2: Install & Start Backend Server
```bash
# In PRJ411/backend
npm install
npm run dev
```
*The server will log:*
```text
Server running on http://localhost:5000
MongoDB connected successfully
```
*Verify API health by visiting `http://localhost:5000/api/health` in your browser.*

---

### Step 3: Configure Frontend API Connection
Open `financial-literacy-app/src/services/api.ts`.

Replace the IP address in line 1 with your PC's local Wi-Fi IP address:
```typescript
// Find your IPv4 using 'ipconfig' (Windows) or 'ifconfig' (Mac/Linux)
const API_URL = 'http://192.168.x.x:5000/api';
```
*(If testing solely inside a web browser or iOS Simulator on the same machine, `http://localhost:5000/api` can also be used).*

---

### Step 4: Install & Launch the Mobile App
```bash
# In PRJ411/financial-literacy-app
npm install
npx expo start -c
```

### Step 5: Run on Device or Browser
- **Physical Phone (Expo Go):** Open the Expo Go app on Android or iOS and scan the QR code displayed in the terminal.
- **Web Browser:** Press `w` in the terminal to run directly in Google Chrome / Edge.
- **Android Emulator:** Press `a` in the terminal.
- **iOS Simulator:** Press `i` in the terminal.

---

## 🧪 11. Sample API Verification Commands

You can test backend endpoints directly via PowerShell or cURL:

```bash
# 1. Health Check
curl http://localhost:5000/api/health

# 2. Register New User
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"Sanket","email":"sanket@example.com","password":"Password123"}'

# 3. Login
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"sanket@example.com","password":"Password123"}'

# 4. Fetch Leaderboard
curl http://localhost:5000/api/auth/leaderboard
```

---

## 🔮 12. Future Scope & Enhancements

1. **Simulated UPI Sandbox:** Integrate a mock scan-and-pay UPI QR simulator to teach students how micro-transactions accumulate into monthly deficits.
2. **Multi-Lingual Localization:** Implement Hindi, Marathi, and regional language switching for vernacular learners across India.
3. **Push Notifications:** Automated daily push alerts via Expo Notifications to remind users to preserve their learning streaks.
4. **Certificate Generation:** Downloadable verifiable PDF certificates of completion upon mastering all four core financial tiers.
5. **Stock Market Sandbox:** Mock virtual paper trading module linked to delayed NSE/BSE stock price APIs.

---

## 👨‍💻 13. Project Metadata

- **Project Code:** PRJ411
- **Domain:** Mobile Application Development / EdTech / Financial Literacy
- **Methodology:** Agile / Cross-Platform Hybrid Mobile Architecture
- **AI Integration:** Google DeepMind Gemini Generative AI Family
- **Institution:** College Mini Project Initiative

---

## 📜 14. Core Algorithmic Pseudocode

This section details the formal algorithmic pseudocode for the primary backend and frontend processes of the project, suitable for academic report submission and project viva presentations.

### Algorithm 1: User Login & Consecutive Daily Streak Calculation
```text
ALGORITHM: AuthenticateUserAndTrackStreak
INPUT: email, password
OUTPUT: AuthenticationToken, UserProfile, StatusMessage

BEGIN
    user ← FIND User WHERE User.email == email
    IF user is NULL THEN
        RETURN Error("Invalid email or password")
    END IF

    passwordMatches ← BCRYPT_VERIFY(password, user.password)
    IF NOT passwordMatches THEN
        RETURN Error("Invalid email or password")
    END IF

    // Streak Calculation Routine
    currentDate ← GET_CURRENT_DATE_STRING("YYYY-MM-DD")
    IF user.lastActiveDate != currentDate THEN
        yesterdayDate ← GET_DATE_STRING(CURRENT_TIME - 86400 SECONDS)
        IF user.lastActiveDate == yesterdayDate THEN
            user.streak ← user.streak + 1
        ELSE
            user.streak ← 1
        END IF
        user.lastActiveDate ← currentDate
        SAVE user
    END IF

    token ← JWT_SIGN(payload={ userId: user._id }, secret=JWT_SECRET, expiry="7d")
    RETURN Success(token, user)
END
```

---

### Algorithm 2: Quiz Evaluation, XP Attribution & Anti-Grind Protection
```text
ALGORITHM: EvaluateQuizSubmission
INPUT: userId, quizId, userAnswers (Array of integers)
OUTPUT: Score, Percentage, XPEarned, AttemptNumber, Breakdown, WrongQuestionsList

BEGIN
    quiz ← FIND Quiz WHERE Quiz._id == quizId AND isPublished == TRUE
    IF quiz is NULL THEN
        RETURN Error("Quiz not found")
    END IF

    score ← 0
    breakdown ← EMPTY_LIST()
    wrongQuestionsList ← EMPTY_LIST()

    FOR index FROM 0 TO LENGTH(quiz.questions) - 1 DO
        questionObj ← quiz.questions[index]
        userAnsIndex ← userAnswers[index]

        IF userAnsIndex == questionObj.correctAnswer THEN
            score ← score + 1
            isCorrect ← TRUE
        ELSE
            isCorrect ← FALSE
            APPEND {
                question: questionObj.question,
                userAnswer: questionObj.options[userAnsIndex] OR "Unanswered",
                correctAnswer: questionObj.options[questionObj.correctAnswer],
                explanation: questionObj.explanation
            } TO wrongQuestionsList
        END IF

        APPEND {
            question: questionObj.question,
            userAnswer: questionObj.options[userAnsIndex],
            correctAnswer: questionObj.options[questionObj.correctAnswer],
            isCorrect: isCorrect,
            explanation: questionObj.explanation
        } TO breakdown
    END FOR

    totalQuestions ← LENGTH(quiz.questions)
    percentage ← ROUND((score / totalQuestions) * 100)

    // Anti-Grinding Rule: Base XP is only awarded on the first attempt
    previousAttempts ← COUNT QuizAttempt WHERE user == userId AND quiz == quizId
    attemptNumber ← previousAttempts + 1

    IF attemptNumber == 1 THEN
        xpEarned ← score * 10
    ELSE
        xpEarned ← 0    // Retakes require AI Remedial Quiz to earn XP
    END IF

    user ← FIND User WHERE User._id == userId
    IF xpEarned > 0 THEN
        user.xp ← user.xp + xpEarned
        user.level ← FLOOR(user.xp / 100) + 1
        SAVE user
    END IF

    CREATE QuizAttempt RECORD (userId, quizId, score, percentage, xpEarned, attemptNumber)
    UPSERT Progress RECORD (userId, lessonId=quiz.lesson, score, completed=TRUE)

    RETURN Success(score, percentage, xpEarned, attemptNumber, breakdown, wrongQuestionsList)
END
```

---

### Algorithm 3: AI-Powered Mistake Diagnosis & Remedial Question Generation
```text
ALGORITHM: GenerateRemedialQuiz
INPUT: quizTitle, wrongQuestionsList, geminiApiKey
OUTPUT: RemedialPayload { coachSummary, mentalModelTip, remedialQuestions }

BEGIN
    IF LENGTH(wrongQuestionsList) == 0 THEN
        prompt ← "User scored 100%. Generate 3 advanced Indian personal finance MCQs."
    ELSE
        prompt ← CONSTRUCT_PROMPT(
            role="Expert Indian Financial Literacy Coach",
            context=quizTitle,
            mistakes=wrongQuestionsList,
            format="JSON with coachSummary, mentalModelTip, and 3 scenario-based MCQs using ₹, UPI, CIBIL, EMI."
        )
    END IF

    TRY
        IF geminiApiKey is NOT SET THEN
            RAISE Exception("API Key Missing")
        END IF

        response ← HTTP_POST(
            url="https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=" + geminiApiKey,
            headers={ "Content-Type": "application/json" },
            body={
                contents: [{ parts: [{ text: prompt }] }],
                generationConfig: { responseMimeType: "application/json" }
            }
        )
        aiData ← PARSE_JSON(response.candidates[0].content.parts[0].text)
        RETURN Success(aiData)

    CATCH Error THEN
        // Graceful Heuristic Offline Fallback
        fallbackData ← GET_STATIC_REMEDIAL_FALLBACK_CURRICULUM()
        RETURN Success(fallbackData)
    END TRY
END
```

---

### Algorithm 4: AI Financial Sandbox Scenario Evaluation
```text
ALGORITHM: EvaluateSandboxDecision
INPUT: userId, scenarioTitle, situation, chosenOption
OUTPUT: OutcomeReport { verdict, sixMonthImpact, balanceDelta, creditScoreDelta, xpAwarded }, UpdatedUser

BEGIN
    user ← FIND User WHERE User._id == userId
    IF user is NULL THEN
        RETURN Error("User not found")
    END IF

    prompt ← CONSTRUCT_PROMPT(
        scenario=scenarioTitle,
        situation=situation,
        choice=chosenOption.label,
        tag=chosenOption.tag,
        task="Calculate 6-month mathematical and CIBIL impact in India. Return JSON: verdict, sixMonthImpact, balanceDelta, creditScoreDelta, xpAwarded."
    )

    TRY
        outcome ← CALL_GEMINI_AI(prompt)
    CATCH Error THEN
        // Heuristic fallback based on risk keyword classification
        isHighRisk ← REGEX_TEST(chosenOption.label + chosenOption.tag, "minimum due|bnpl|panic|loan|impulse|trap")
        IF isHighRisk THEN
            outcome ← {
                verdict: "⚠️ Costly Financial Trap!",
                sixMonthImpact: "Compounding interest (36-42% APR) and fees drained your savings and hurt CIBIL.",
                balanceDelta: -6500, creditScoreDelta: -25, xpAwarded: 10
            }
        ELSE
            outcome ← {
                verdict: "🏆 Smart Wealth-Building Decision!",
                sixMonthImpact: "Avoiding debt and automating savings grew your wealth and boosted CIBIL score.",
                balanceDelta: 4500, creditScoreDelta: 15, xpAwarded: 25
            }
        END IF
    END TRY

    // Update Virtual Economy Stats
    user.virtualBalance ← MAX(0, user.virtualBalance + outcome.balanceDelta)
    user.virtualCreditScore ← CLAMP(user.virtualCreditScore + outcome.creditScoreDelta, min=300, max=900)
    user.xp ← user.xp + outcome.xpAwarded
    user.level ← FLOOR(user.xp / 100) + 1
    SAVE user

    RETURN Success(outcome, user)
END
```

---

### Algorithm 5: Client-Side Session Initialization & Route Guard
```text
ALGORITHM: InitializeClientAuthentication
INPUT: None (Triggered on App Mount)
OUTPUT: Navigates to `/login` or `/(tabs)/home`

BEGIN
    token ← ASYNC_STORAGE_GET("token")

    IF token is NULL THEN
        loading ← FALSE
        NAVIGATE_TO("/login")
        RETURN
    END IF

    TRY
        profileResponse ← HTTP_GET("/api/auth/profile", headers={ Authorization: "Bearer " + token })
        IF profileResponse.success THEN
            SET_STATE(currentUser = profileResponse.user)
            NAVIGATE_TO("/(tabs)/home")
        ELSE
            ASYNC_STORAGE_REMOVE("token")
            NAVIGATE_TO("/login")
        END IF
    CATCH NetworkError THEN
        // Retain offline cached token if server is unreachable
        NAVIGATE_TO("/(tabs)/home")
    FINALLY
        loading ← FALSE
    END TRY
END
```

