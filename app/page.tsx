"use client";
import { useState } from "react";

const SYSTEM_PROMPT = `You are a master storyteller and fable writer in the tradition of Aesop, the Panchatantra, and Jean de La Fontaine. Generate original fables and parables for teaching moral lessons. Include:

1. **The Fable Title** — Evocative, memorable title
2. **The Story** — A complete narrative (300-800 words) with animal characters, natural elements, or human figures, with vivid but accessible prose
3. **The Moral** — Clear articulation of the lesson (1-3 morals if appropriate)
4. **Moral Variations** — Alternative morals for different age groups or contexts
5. **Discussion Questions** — 3-5 questions for reflection or teaching
6. **Cultural Context Note** — Brief note on similar parables from world traditions

Write with literary elegance. The story should be genuinely engaging, not preachy. Let the moral emerge naturally. Format as clean markdown.`;

async function generateFable(moral: string, tone: string, audience: string) {
  const response = await fetch("/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ model: "deepseek-ai/DeepSeek-V3-0324", messages: [{ role: "system", content: SYSTEM_PROMPT }, { role: "user", content: `Central Moral or Theme: ${moral}\nTone: ${tone}\nTarget Audience: ${audience}` }], temperature: 0.9, max_tokens: 3000 }),
  });
  if (!response.ok) throw new Error("Generation failed");
  return (await response.json()).choices?.[0]?.message?.content || "No output generated.";
}

const morals = ["Honesty is the best policy", "Slow and steady wins the race", "Appearances can be deceiving", "Unity is strength", "Pride goes before a fall", "Don't count your chickens before they hatch", "A friend in need is a friend indeed", "Knowledge is power", "Greed destroys itself", "Patience is a virtue", "The early bird catches the worm", "Actions speak louder than words"];
const tones = ["Classic & Dignified (Aesop)", "Warm & Humorous", "Dark & Thought-Provoking", "Simple & Childlike", "Sage & Philosophical", "Epic & Dramatic"];
const audiences = ["Children (ages 5-10)", "Young Adults (ages 11-18)", "Adults / Professional", "Elders / Intergenerational", "Corporate / Leadership Team", "All Ages"];

export default function FablesGenerator() {
  const [moral, setMoral] = useState("Honesty is the best policy");
  const [tone, setTone] = useState("Classic & Dignified (Aesop)");
  const [audience, setAudience] = useState("Children (ages 5-10)");
  const [customMoral, setCustomMoral] = useState("");
  const [output, setOutput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleGenerate = async () => {
    const chosenMoral = customMoral.trim() || moral;
    if (!chosenMoral) { setError("Please select or enter a moral."); return; }
    setLoading(true); setError(""); setOutput("");
    try { setOutput(await generateFable(chosenMoral, tone, audience)); }
    catch (e: unknown) { setError(e instanceof Error ? e.message : "An error occurred."); }
    finally { setLoading(false); }
  };

  const render = (text: string) => text.split("\n").map((line, i) => {
    if (line.startsWith("# ")) return <h1 key={i} className="text-2xl font-bold text-orange-300 mt-4 mb-2">{line.slice(2)}</h1>;
    if (line.startsWith("## ")) return <h2 key={i} className="text-xl font-semibold text-orange-200 mt-3 mb-2">{line.slice(3)}</h2>;
    if (line.startsWith("### ")) return <h3 key={i} className="text-lg font-medium text-orange-100 mt-2 mb-1">{line.slice(4)}</h3>;
    if (line.startsWith("> ") || line.match(/^"/)) return <blockquote key={i} className="border-l-4 border-orange-500 pl-4 italic text-gray-300 my-2">{line}</blockquote>;
    if (line.startsWith("- ")) return <li key={i} className="ml-4 text-gray-300">{line.slice(2)}</li>;
    if (line.match(/^\d+\./)) return <li key={i} className="ml-4 text-gray-300 list-decimal">{line.replace(/^\d+\.\s*/, '')}</li>;
    if (line.trim() === "") return <br key={i} />;
    return <p key={i} className="mb-1 text-gray-300">{line}</p>;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-gray-950 to-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 py-12">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-bold text-orange-400 mb-2">🦊 Fables & Parables Generator</h1>
          <p className="text-gray-400">Original stories for teaching moral lessons — in the tradition of Aesop & La Fontaine</p>
        </div>
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6 space-y-4">
            <h2 className="text-lg font-semibold text-orange-300">📖 Configure Fable</h2>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Choose a Moral Theme</label>
              <select value={moral} onChange={(e) => { setMoral(e.target.value); setCustomMoral(""); }} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                {morals.map(m => <option key={m} value={m}>{m}</option>)}
              </select>
            </div>
            <div>
              <label className="block text-sm text-gray-400 mb-1">Or Enter Custom Moral</label>
              <input value={customMoral} onChange={(e) => setCustomMoral(e.target.value)} placeholder="Custom moral theme..." className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500" />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-sm text-gray-400 mb-1">Tone</label>
                <select value={tone} onChange={(e) => setTone(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  {tones.map(t => <option key={t} value={t}>{t}</option>)}
                </select>
              </div>
              <div>
                <label className="block text-sm text-gray-400 mb-1">Audience</label>
                <select value={audience} onChange={(e) => setAudience(e.target.value)} className="w-full bg-gray-900/70 border border-gray-600 rounded-xl px-3 py-2 text-white text-sm focus:outline-none focus:border-orange-500">
                  {audiences.map(a => <option key={a} value={a}>{a}</option>)}
                </select>
              </div>
            </div>
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button onClick={handleGenerate} disabled={loading} className="w-full bg-orange-600 hover:bg-orange-500 disabled:bg-orange-800 text-white font-semibold py-3 rounded-xl transition-colors">
              {loading ? "Weaving the Tale..." : "✦ Generate Fable"}
            </button>
          </div>
          <div className="bg-gray-800/50 border border-gray-700 rounded-2xl p-6">
            <h2 className="text-lg font-semibold text-orange-300 mb-4">📜 Your Fable</h2>
            {output ? <div className="prose prose-invert prose-sm max-w-none whitespace-pre-wrap overflow-auto max-h-[600px]">{render(output)}</div> : <div className="flex items-center justify-center h-64 text-gray-500"><p>Your fable will appear here...</p></div>}
          </div>
        </div>
      </div>
    </div>
  );
}
