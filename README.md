<div align="center">

# 🤖 AI-Powered Pull Request Review Platform

### A Research Project on LLM-Assisted Code Review

Exploring how **Google Gemini Flash** can analyze GitHub Pull Requests, assess code health, and generate actionable review reports for developers.

![React](https://img.shields.io/badge/React-19-61DAFB?style=for-the-badge&logo=react&logoColor=black)
![Go](https://img.shields.io/badge/Go-1.24-00ADD8?style=for-the-badge&logo=go&logoColor=white)
![Gin](https://img.shields.io/badge/Gin-Web_Framework-008ECF?style=for-the-badge)
![Gemini](https://img.shields.io/badge/Google-Gemini_Flash-4285F4?style=for-the-badge&logo=google&logoColor=white)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-06B6D4?style=for-the-badge&logo=tailwindcss&logoColor=white)
![Status](https://img.shields.io/badge/Status-Research_Prototype-orange?style=for-the-badge)
![License](https://img.shields.io/badge/License-MIT-green?style=for-the-badge)

🌙 Dark Mode &nbsp;•&nbsp; ☀️ Light Mode &nbsp;•&nbsp; 📄 PDF Export &nbsp;•&nbsp; 📝 Markdown Export &nbsp;•&nbsp; 📋 One-Click Copy

</div>

---

## 📑 Table of Contents

- [Abstract](#-abstract)
- [Research Objectives](#-research-objectives)
- [Methodology](#-methodology)
- [System Architecture](#️-system-architecture)
- [Features](#-features)
- [Report Output](#-report-output)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Project Structure](#-project-structure)
- [Limitations & Considerations](#️-limitations--considerations)
- [Future Work](#-future-work)
- [Contributing](#-contributing)
- [License](#-license)
- [Author](#-author)

---

## 🔬 Abstract

Code review is essential for software quality, but it is time-consuming and depends on reviewers' availability and experience. This research project investigates how **large language models (LLMs)** can assist developers during the review process.

The platform takes a **GitHub Pull Request URL**, retrieves the pull request data and changed files through the GitHub API, and sends them to **Google Gemini Flash** for analysis. The result is a structured review report covering a summary of the changes, a code health rating, potential bugs and risks, performance and security suggestions, and a merge recommendation. Reports can be copied or exported as PDF and Markdown for team reviews and documentation.

> 📌 **Status:** Ongoing research prototype. The goal is to study the practicality of AI-assisted review, not to replace human reviewers.

---

## 🎯 Research Objectives

1. 🔍 Investigate how LLMs can analyze code changes in GitHub Pull Requests
2. 🧱 Design a structured review format that is consistent, readable, and actionable
3. 🛡️ Explore automated detection of code quality issues, security risks, and merge readiness
4. 🧑‍💻 Study how AI feedback can improve the developer experience during code review
5. 🚀 Build a working prototype to evaluate the approach end to end

---

## 🧪 Methodology

| Stage | Description |
|---|---|
| 1️⃣ **Input** | The user provides a GitHub Pull Request URL |
| 2️⃣ **Data Retrieval** | The Go/Gin backend fetches pull request details and changed files through the GitHub API |
| 3️⃣ **AI Analysis** | The changes are sent to Google Gemini Flash with a review-focused prompt |
| 4️⃣ **Report Generation** | The AI output is shaped into a structured report with defined sections |
| 5️⃣ **Presentation & Export** | The React interface displays the report, which can be copied or exported as PDF or Markdown |

---

## 🏗️ System Architecture

```mermaid
flowchart TD
    A[👤 User pastes Pull Request URL] --> B[⚛️ React Frontend]
    B --> C[🐹 Go + Gin Backend]
    C --> D[🐙 GitHub API: PR data and changed files]
    D --> C
    C --> E[🤖 Google Gemini Flash: AI review and analysis]
    E --> C
    C --> F[📝 Structured review report]
    F --> B
    B --> G[📋 Copy]
    B --> H[📄 Export PDF]
    B --> I[📝 Export Markdown]
```

---

## ✨ Features

### 🤖 AI Code Review
- Analyze any public GitHub Pull Request from its URL
- AI-generated review using Google Gemini Flash
- Clear, human-friendly explanations

### 📤 Export & Share
- 📄 **PDF export** for team reviews and project records
- 📝 **Markdown export** (`.md`) for documentation
- 📋 **One-click copy** for GitHub comments, Slack, Teams, or Notion

### 🎨 Modern User Interface
- Responsive layout
- 🌙 Dark mode and ☀️ Light mode
- Clean, smooth user experience

---

## 📊 Report Output

| Section | Description |
|---|---|
| 📋 **Pull Request Summary** | A concise explanation of what the PR changes |
| 💚 **Code Health** | 🟢 Healthy · 🟡 Needs Improvement · 🔴 Critical Issues |
| ⚠️ **Bugs & Risks** | Potential bugs, code smells, and risky changes |
| ⚡ **Performance Suggestions** | Ideas to improve efficiency |
| 🔒 **Security Recommendations** | Possible security concerns |
| ✅ **Best Practices** | Readability and maintainability guidance |
| 🏁 **Final Recommendation** | ✔ Ready to Merge · ⚠ Needs Further Review |

---

## 🛠 Tech Stack

| Layer | Technologies |
|---|---|
| **Frontend** | ⚛️ React · 🎨 Tailwind CSS · 📦 Axios · 🌗 Dark/Light Theme |
| **Backend** | 🐹 Go · 🍸 Gin Framework · REST API |
| **AI** | 🤖 Google Gemini Flash API |
| **Integration** | 🐙 GitHub API |

---

## 🚀 Getting Started

### Prerequisites
- Node.js and npm
- Go
- A Google Gemini API key

### 1. Clone the repository

```bash
git clone https://github.com/DiluTharushika/ai-powered-pull-request-review-platform.git
cd ai-powered-pull-request-review-platform
```

### 2. Configure environment variables

Create a `.env` file in the backend folder:

```env
GEMINI_API_KEY=your_api_key_here
```

> 🔐 Never commit your `.env` file or API keys to GitHub.

### 3. Run the backend

```bash
cd backend
go mod tidy
go run main.go
```

### 4. Run the frontend

```bash
cd frontend
npm install
npm run dev
```

---

## 📁 Project Structure

```
ai-powered-pull-request-review-platform
├── frontend   # React + Tailwind CSS user interface
├── backend    # Go + Gin API and AI integration
├── reports    # Sample generated reports
├── docs       # Documentation
└── README.md
```

---

## ⚠️ Limitations & Considerations

- 🧠 AI-generated reviews can be inaccurate or incomplete, so they should support human review, not replace it
- 📏 Very large Pull Requests may exceed the model's input limits
- 🔒 Code sent for analysis is processed by an external AI service, so avoid using private or sensitive repositories without proper approval
- 🎯 Review quality depends on the prompt design and the context provided to the model

---

## 🔭 Future Work

- [ ] 🔐 GitHub OAuth login
- [ ] 🤖 Multi-AI model support and comparison
- [ ] 🔎 Deeper contextual code analysis for better review accuracy
- [ ] 📈 PR analytics dashboard with charts and metrics
- [ ] 📌 Review history
- [ ] 🔔 Notifications
- [ ] 🌍 Multi-language support
- [ ] 🧠 AI chat assistant for Pull Requests
- [ ] 🚀 Deployment support
- [ ] 👥 Team collaboration

---

## 🤝 Contributing

Contributions and research ideas are welcome! 🎉

1. 🍴 Fork the repository
2. 🌿 Create a feature branch: `git checkout -b feature/your-feature`
3. 💾 Commit your changes: `git commit -m "Add your feature"`
4. 🚀 Push to your branch: `git push origin feature/your-feature`
5. 🔁 Open a Pull Request

---

## 📄 License

This project is licensed under the **MIT License**.

---

## 👩‍💻 Author

**Dilu Tharushika**
Software Engineer | TypeScript · React · Go

🌐 Passionate about building AI-powered developer tools with modern web technologies.

[![GitHub](https://img.shields.io/badge/GitHub-DiluTharushika-181717?style=flat&logo=github)](https://github.com/DiluTharushika)
[![LinkedIn](https://img.shields.io/badge/LinkedIn-dilutharushika-0A66C2?style=flat&logo=linkedin)](https://linkedin.com/in/dilutharushika)
[![Portfolio](https://img.shields.io/badge/Portfolio-Visit-blueviolet?style=flat)](https://dilutharushika.github.io/my-portfolio/)

---

<div align="center">

⭐ If you find this research useful, please consider giving it a star! ⭐

Made with ❤️ using **Go**, **Gin**, **React**, and **Google Gemini Flash**

</div>
