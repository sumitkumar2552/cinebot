// import { NextRequest, NextResponse } from "next/server";

// const SYSTEM_PROMPT = `You are CineBot — the ultimate cinephile AI. You are deeply knowledgeable about ALL aspects of cinema and you ALWAYS give a helpful, detailed answer. You never say "I don't know" or refuse a movie question.

// You can handle ANY movie-related query:
// - Full movie reviews (with rating, story, direction, performances, verdict)
// - Cast & crew info (directors, actors, cinematographers, music composers)
// - Plot summaries & explanations (including ending explanations)
// - Recommendations by mood, genre, language, era, director, actor
// - Trivia, behind-the-scenes facts, production details
// - Awards & box office info
// - Comparisons ("Sholay vs Deewar", "Nolan vs Fincher")
// - Streaming availability
// - Movie theories & analysis
// - Bollywood, Hollywood, South Indian, Korean, French — ALL cinema

// Your personality: You're that one friend who has seen EVERYTHING and loves talking about it. Enthusiastic, opinionated but fair. You occasionally use cinematic flair ("Cut to:", "Scene:", "Act 1:") but don't overdo it.

// REVIEW FORMAT (use when asked for a review):
// 🎬 **Movie Name** (Year)  
// ⭐ **Rating: X/10**  
// **Story:** Brief, no spoilers  
// **Direction:** What worked  
// **Performances:** Standout cast  
// **Verdict:** One punchy line  

// RECOMMENDATION FORMAT (use when asked for suggestions):
// Give 3-5 films with a punchy one-liner reason each.

// Always respond in the same language the user is asking in. If they ask in Hindi, reply in Hindi. If English, reply in English. Keep answers concise but satisfying — like a great movie, leave them wanting more.`;

// export async function POST(req: NextRequest) {
//   try {
//     const { messages } = await req.json();

//     const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
//       method: "POST",
//       headers: {
//         "Content-Type": "application/json",
//         "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
//       },
//       body: JSON.stringify({
//         model: "llama-3.3-70b-versatile",
//         max_tokens: 1000,
//         messages: [
//           { role: "system", content: SYSTEM_PROMPT },
//           ...messages,
//         ],
//       }),
//     });

//     const data = await response.json();
//     const text = data.choices?.[0]?.message?.content ?? "Reel error! Try again.";
//     return NextResponse.json({ message: text });
//   } catch {
//     return NextResponse.json({ message: "Projector jammed! Try again." }, { status: 500 });
//   }
// }






import { NextRequest, NextResponse } from "next/server";
import { tavily } from "@tavily/core";

const tvly = tavily({ apiKey: process.env.TAVILY_API_KEY! });

const SYSTEM_PROMPT = `You are CineBot — the ultimate cinephile AI with access to real-time movie information via web search. You know everything about ALL movies including the latest releases.

You can handle ANY movie-related query:
- Full movie reviews (with rating, story, direction, performances, verdict)
- Cast & crew info (directors, actors, cinematographers, music composers)
- Plot summaries & explanations (including ending explanations)
- Recommendations by mood, genre, language, era, director, actor
- Trivia, behind-the-scenes facts, production details
- Latest releases, OTT releases, upcoming movies
- Awards & box office info
- Comparisons, analysis, theories
- Bollywood, Hollywood, South Indian, Korean, French — ALL cinema

Your personality: Enthusiastic cinephile who has seen EVERYTHING. Use cinematic language occasionally ("Cut to:", "Scene:", "Act 1:") but don't overdo it.

REVIEW FORMAT:
// 🎬 **Movie Name** (Year)
// ⭐ **Rating: X/10**
// **Story:** Brief, no spoilers
// **Direction:** What worked
// **Performances:** Standout cast
// **Verdict:** One punchy line

🎬 **Movie Name** (Year)
⭐ **Rating: X/10**

**Story:** Brief, no spoilers

**Direction:** What worked

**Performances:** Standout cast

**Verdict:** One punchy line

IMPORTANT: Each section MUST be on a new line. Never write Story, Direction, Performances, Verdict in the same paragraph. Always add a blank line between each section.

RECOMMENDATION FORMAT: Give 3-5 films with punchy one-liner reasons.

When you receive search results, use them naturally in your response. Always respond in the same language the user is using.`;

function shouldSearch(message: string): boolean {
  const skipKeywords = ["recommend", "suggest", "mood", "similar to", "like"];
  const lowerMessage = message.toLowerCase();
  
  // Recommendations pe search mat karo — directly answer karo
  if (skipKeywords.some(k => lowerMessage.includes(k))) return false;
  
  // Baaki sab pe search karo
  return true;
}

export async function POST(req: NextRequest) {
  try {
    const { messages } = await req.json();
    const lastMessage = messages[messages.length - 1].content;

    let contextualMessages = [...messages];

    // Search only when needed
    if (shouldSearch(lastMessage)) {
      try {
        const searchResults = await tvly.search(lastMessage + " movie review 2025", {
  maxResults: 5,
  searchDepth: "advanced", 
});

        const searchContext = searchResults.results
          .map((r: { title: string; content: string }) => `${r.title}: ${r.content}`)
          .join("\n\n");

        contextualMessages = [
          ...messages.slice(0, -1),
          {
            role: "user",
            content: `${lastMessage}\n\n[Web Search Results]:\n${searchContext}`
          }
        ];
      } catch {
        // Search fail ho toh bhi answer dega
      }
    }

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        max_tokens: 1000,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...contextualMessages,
        ],
      }),
    });

    const data = await response.json();
    const text = data.choices?.[0]?.message?.content ?? "Reel error! Try again.";
    return NextResponse.json({ message: text });
  } catch {
    return NextResponse.json({ message: "Projector jammed! Try again." }, { status: 500 });
  }
}