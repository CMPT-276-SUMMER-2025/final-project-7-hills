# FitPalette
![Node.js](https://img.shields.io/badge/Node.js-18+-green?logo=node.js)
![Express](https://img.shields.io/badge/Express.js-Backend-black?logo=express)
![JavaScript](https://img.shields.io/badge/JavaScript-Vanilla-F7DF1E?logo=javascript&logoColor=black)
![HTML](https://img.shields.io/badge/HTML-5-orange?logo=html5)
![CSS](https://img.shields.io/badge/CSS-3-264de4?logo=css3&logoColor=white)
![GoogleVision](https://img.shields.io/badge/API-Google_Vision-blue?logo=google)
![Gemini](https://img.shields.io/badge/API-Gemini_1.5_Pro-purple)
![PhotoRoom](https://img.shields.io/badge/API-PhotoRoom-pink)
![Render](https://img.shields.io/badge/Deploy-Render.com-46E3B7?logo=render)
![GitHub Actions](https://img.shields.io/badge/CI/CD-GitHub_Actions-blue?logo=githubactions)


*AI-powered outfit color-harmony analysis*

Please access the website through: https://final-project-7-hills.onrender.com

---

## Table of Contents
1. [Project Overview](#project-overview)  
2. [Features](#features)
3. [Current App](#current-app) 
4. [Tech Stack](#tech-stack)  
5. [Project Structure](#project-structure)  
6. [Prerequisites](#prerequisites)  
7. [Local Setup](#local-setup)  
8. [Environment Variables](#environment-variables)  
9. [Available Scripts](#available-scripts)  
10. [Testing & Linting](#testing--linting)  
11. [CI/CD Pipeline](#cicd-pipeline)  
12. [Deployment (on Render)](#deployment-on-render)  
13. [Documentation & Media](#documentation--media)  
14. [Team](#team)  
15. [License](#license)  

---

## Project Overview
FitPalette is a web application that lets users upload photos of their clothing (individual pieces **or** a full outfit) and instantly get:

* A **harmony score** based on color-theory rules  
* A visual **warm / cool meter**  
* An extracted **color palette** with copy-to-clipboard hex codes  
* **AI suggestions** on how to improve the outfit’s harmony  

Behind the scenes, Google Vision extracts dominant colors, Gemini 1.5 Pro scores and suggests improvements, and PhotoRoom removes backgrounds for cleaner analysis.

---

## Features
- **Multi-image & full-outfit uploads**  
- **Background removal** (PhotoRoom API)  
- **Color extraction** (Google Cloud Vision)  
- **AI harmony scoring & tips** (Gemini API)  
- **Responsive UI** built with vanilla JS, HTML, and CSS  
- **CI/CD** via GitHub Actions & Render  

---

## Current App 
- **Welcome Page**
- <img width="1440" height="809" alt="image" src="https://github.com/user-attachments/assets/ae321d06-bc8f-47f5-b172-6259e23e12e8" />
- **Upload Page**
- <img width="1440" height="808" alt="image" src="https://github.com/user-attachments/assets/2d655aaf-02c1-478b-8e8d-9cc07fec4616" />
- **Results Page**
- <img width="1440" height="804" alt="image" src="https://github.com/user-attachments/assets/72c584d8-a950-4b5d-acd1-2034951a00b3" />

## Tech Stack

| Layer              | Technologies                              |
| ------------------ | ----------------------------------------- |
| Front-End          | HTML, CSS, Vanilla JS                     |
| Back-End / API Hub | Node.js 18+, Express                      |
| External APIs      | Google Vision, Gemini 1.5 Pro, PhotoRoom  |
| Dev Ops            | GitHub Actions, Render.com, GitHub Pages  |

---

## Project Structure
```bash
.github/workflows   # CI/CD pipeline
.vscode/            # Editor settings
assets/             # Static images & icons
docs/               # Reports & diagrams
misc/               # Miscellaneous files
src/
  ├─ back‑end/      # Express server & service layers
  └─ front‑end/     # HTML/CSS/JS (results.js, etc.)
fitpalette_key.json # **DO NOT COMMIT** – holds local API secrets
package.json        # Project metadata & scripts
README.md           # ← you are here
```

## Prerequisites
* **Node.js 18 or newer** (matches CI runner)  
* **npm 9 or newer** (bundled with Node)  
* A **Google Cloud** account (Vision API key)  
* Access to **Gemini 1.5 Pro** API key  
* **PhotoRoom API** key (free tier is fine)  

---

## Local Setup
1. **Clone** the repo  
   ```bash
   git clone <REPO_URL>
   cd final-project-7-hills
   ```
2. Install dependencies
   ```bash
   npm install
   ```
3. Configure secrets
   Create a file named fitpalette_key.json in the project root (git-ignored) with:
   ```bash
   {
   "GOOGLE_VISION_KEY": "<your-key>",
   "GEMINI_API_KEY": "<your-key>",
   "PHOTOROOM_API_KEY": "<your-key>"
   }
   ```
4. Run the development server
   ```bash
    npm run dev           # hot-reload (nodemon) — optional
    # or
    node src/back-end/server.js
   ```
   
5. Open http://localhost:3000 in your browser.

## Environment Variables
| Name               | Description                               |
| ------------------ | ----------------------------------------- |
| GOOGLE_VISION_KEY  | Google Cloud Vision API key               |
| GEMINI_API_KEY     | Gemini 1.5 Pro API key                    |
| PHOTOROOM_API_KEY  | PhotoRoom BG Remover key                  |
| PORT (optional)    | Express port – defaults to 3000           |

Place them in a .env file or in fitpalette_key.json. Never commit secrets.

## Available Scripts
| Script             |            Description                              |
| ------------------ | ----------------------------------------------------|
| npm start          | Production start → node src/back-end/server.js      |
| npm run dev        |  Dev mode with auto-reload (nodemon)                |
| npm run lint       |  Run ESLint, Stylelint, HTMLHint                    |
| npm run build      | (optional) build static assets if you add a bundler |

## Testing & Linting
- **Automated unit tests are planned; for now CI enforces code quality via:**
- **ESLint for JavaScript**
- **Stylelint for CSS**
- **HTMLHint for HTML**
Run locally with:
```bash
npm run lint
```

## CI/CD Pipeline
GitHub Actions workflow (.github/workflows/deploy.yml) checks every push to main:
- **Checkout repo**
- **Setup Node 18**
- **Install dependencies & run linters**
- **Deploy static front-end to GitHub Pages on success**
- **See the full workflow file for details.**


## Deployment (on Render)
| Setting |                 Value               |
| ------------------ | ----------------------------------------- |
| Build Command| npm install|
| Start Command |  node src/back-end/server.js|
| Environment|  	Node 18|
| Auto-Deploy| On Commit |

To self-host on Render:
- **Create a Web Service → Node**
- **Point to this GitHub repo**
- **Enter the build & start commands above**
- **Add the required keys under Environment Variables**

## Documentation & Media
|Resource |     Link                           |
| ------------------ | ----------------------------------------- |
| Final Report (PDF)| Refer to Canvas please|
| Demo Video| Loading ... |
| Live Site| https://final-project-7-hills.onrender.com |



## Team
| Name | Role                               |
| ------------------ | ----------------------------------------- |
| Veer Gajjar| Back-End, API integration, CI/CD|
| Mehrdad Momeni Zadeh	| Front-End, UX & styling |
| Dilpreet Maan|  Back-End, API integration |
|Parmvir Dhillon | Front-End, UI design |

## License 
- **MIT**




