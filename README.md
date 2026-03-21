# 🎬 CineBot — Your Cinephile AI Companion

> *"From Kubrick to Kurosawa, cult classics to box office hits."*

**Live Demo:** [cinebot-drab.vercel.app](https://cinebot-drab.vercel.app)   
**Built for:** Thinkly Labs — Software Engineering Assignment

---

## What I Built

CineBot is a purpose-built movie chatbot that feels like talking to that one friend who has seen *everything*. It's not a generic AI wrapper — it's a cinephile companion with a distinct personality, cinematic UI, deep movie knowledge, and real-time web search for the latest releases.

Ask it anything:
- Full movie reviews with ratings (latest 2025-26 releases included)
- Recommendations by mood, genre, language, or director
- Plot explanations and ending breakdowns
- Cast, crew, trivia, and behind-the-scenes facts
- Bollywood, Hollywood, South Indian, Korean, French — all of cinema

---

## Why Movies?

Cinema is universal. Everyone has a favourite film, a hot take on a director, or a movie they want to understand better. I wanted to build something I'd actually use — not a demo, but a real tool. Movies also have rich enough depth (genres, eras, languages, theory) to make the bot feel genuinely knowledgeable rather than shallow.

---

## The Experience I Designed

The assignment said *"the experience you design around it is the actual assignment"* — so I focused on that first.

**Empty State:** The first thing a user sees is a cinematic hero with a popcorn icon, "Lights. Camera. Ask anything." headline, and four suggestion chips to reduce blank-slate paralysis and get users into a conversation immediately.

**Loading State:** Instead of a generic spinner, the bot shows "Rolling film..." with bouncing gold dots — thematic and on-brand.

**Error State:** If the API fails, a red-styled 🎞️ "Projector jammed! Try again." message appears — still cinematic, never generic.

**Home Reset:** Clicking the CineBot logo from anywhere in the conversation resets to the empty state — no page reload needed.

**Markdown Rendering:** Bot responses render bold text, lists, and structured reviews properly using `react-markdown` with custom gold styling for emphasis.

---

## UI Design Decisions

- **Dark theater aesthetic** — near-black background (#0a0a0a) mimics a cinema
- **Gold accent color** (#e8c84a) — warm, cinematic, premium feel
- **Film grain overlay** — subtle SVG noise texture adds tactile depth
- **Typography** — Playfair Display for headings (editorial, classic) + Lora for chat (readable, warm)
- **Responsive** — works cleanly on mobile and desktop

---

## Tech Stack

| Layer | Tech |
|---|---|
| Framework | Next.js 14 (App Router) |
| Styling | Tailwind CSS |
| Language | TypeScript |
| AI Model | Groq API (Llama 3.3 70B) |
| Web Search | Tavily API (real-time movie data) |
| Markdown | react-markdown |
| Deploy | Vercel |

---

## How Real-Time Search Works

CineBot uses **Tavily API** to search the web in real-time when needed. For latest releases, box office data, or recent reviews — Tavily fetches live results from IMDb, news sites, and review platforms. For classic movies and general queries, the bot answers directly from its knowledge base without unnecessary search calls.

---

## Run Locally

```bash
git clone https://github.com/sumitkumar2552/cinebot
cd cinebot
npm install
```

Create `.env.local`:
```
GROQ_API_KEY=your_groq_api_key_here
TAVILY_API_KEY=your_tavily_api_key_here
```

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000)

---

## AI Tools Used

Built with Claude (Anthropic) for code generation and UI design direction. All prompts were written by me with specific design goals — component structure, state handling, theming, and UX decisions were directed and reviewed manually.
