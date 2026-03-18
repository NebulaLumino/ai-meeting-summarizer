"use client";

import { useState } from "react";

type Summary = {
  overview: string;
  keyPoints: string[];
  actionItems: { task: string; owner: string; deadline: string }[];
  decisions: string[];
};

export default function Home() {
  const [notes, setNotes] = useState("");
  const [isSummarizing, setIsSummarizing] = useState(false);
  const [summary, setSummary] = useState<Summary | null>(null);

  const handleSummarize = async () => {
    if (!notes.trim() || isSummarizing) return;
    setIsSummarizing(true);
    try {
      const res = await fetch("/api/summarize", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ notes }),
      });
      const data = await res.json();
      setSummary(data.summary);
    } catch (err) {
      console.error(err);
    } finally {
      setIsSummarizing(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto p-6">
      <header className="mb-6">
        <h1 className="text-3xl font-bold bg-gradient-to-r from-cyan-400 to-blue-500 bg-clip-text text-transparent">
          AI Meeting Summarizer
        </h1>
        <p className="text-zinc-400 mt-1">Paste meeting notes → Get instant summary + action items</p>
      </header>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Input */}
        <div className="space-y-4">
          <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
            <h3 className="font-medium mb-2 text-zinc-300">Meeting Notes</h3>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Paste your meeting notes or transcript here..."
              className="w-full h-80 bg-zinc-800 border border-zinc-700 rounded-lg p-3 focus:outline-none focus:border-cyan-500 resize-none text-sm"
            />
          </div>
          <button
            onClick={handleSummarize}
            disabled={isSummarizing || !notes.trim()}
            className="w-full bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 px-6 py-3 rounded-xl font-medium transition-colors"
          >
            {isSummarizing ? "Summarizing..." : "Summarize Meeting"}
          </button>
        </div>

        {/* Output */}
        <div className="space-y-4">
          {summary ? (
            <>
              {/* Overview */}
              <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
                <h3 className="font-medium mb-2 text-cyan-400">📋 Overview</h3>
                <p className="text-zinc-300 text-sm">{summary.overview}</p>
              </div>

              {/* Key Points */}
              <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
                <h3 className="font-medium mb-2 text-blue-400">🎯 Key Points</h3>
                <ul className="space-y-2">
                  {summary.keyPoints.map((point, i) => (
                    <li key={i} className="text-sm text-zinc-300 flex gap-2">
                      <span className="text-blue-400">•</span>
                      {point}
                    </li>
                  ))}
                </ul>
              </div>

              {/* Action Items */}
              <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
                <h3 className="font-medium mb-2 text-yellow-400">✅ Action Items</h3>
                {summary.actionItems.length === 0 ? (
                  <p className="text-zinc-500 text-sm">No action items found</p>
                ) : (
                  <ul className="space-y-2">
                    {summary.actionItems.map((item, i) => (
                      <li key={i} className="text-sm bg-yellow-500/10 rounded-lg p-2">
                        <span className="text-yellow-400">{item.task}</span>
                        {item.owner && <span className="text-zinc-500"> — {item.owner}</span>}
                        {item.deadline && <span className="text-zinc-600"> (due: {item.deadline})</span>}
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Decisions */}
              {summary.decisions.length > 0 && (
                <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-4">
                  <h3 className="font-medium mb-2 text-green-400">🔒 Decisions Made</h3>
                  <ul className="space-y-1">
                    {summary.decisions.map((d, i) => (
                      <li key={i} className="text-sm text-green-300">✓ {d}</li>
                    ))}
                  </ul>
                </div>
              )}
            </>
          ) : (
            <div className="bg-zinc-900 rounded-xl border border-zinc-800 p-8 text-center text-zinc-500 h-full flex flex-col justify-center">
              <p className="text-lg mb-2">No summary yet</p>
              <p className="text-sm">Paste meeting notes and click Summarize</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
