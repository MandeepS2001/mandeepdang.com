"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { GameFrame, PrimaryButton, useBest } from "./kit";

/** Short, real-looking lines from the kind of code Mandeep writes. */
const SNIPPETS = [
  "const total = items.reduce((sum, item) => sum + item.price, 0);",
  "export async function GET() { return Response.json({ ok: true }); }",
  "gr.addQuery('active', true); gr.orderByDesc('sys_created_on');",
  "SELECT name, COUNT(*) FROM orders GROUP BY name HAVING COUNT(*) > 3;",
  "const [open, setOpen] = useState(false);",
  "git commit -m \"Ship the journey map\" && git push origin main",
  "if (!user) return redirect('/login');",
  "df = df.dropna().groupby('species').mean()",
  "aws s3 cp ./birds s3://birdtag-media --recursive",
  "const owed = friends.filter((f) => f.balance < 0).length;",
];

type Phase = "ready" | "playing" | "done";

export function TypingGame() {
  const [phase, setPhase] = useState<Phase>("ready");
  const [index, setIndex] = useState(0);
  const [typed, setTyped] = useState("");
  const [startedAt, setStartedAt] = useState(0);
  const [result, setResult] = useState<{ wpm: number; acc: number } | null>(null);
  const [mistakes, setMistakes] = useState(0);
  const [best, submitBest] = useBest("typing");
  const inputRef = useRef<HTMLInputElement>(null);

  const target = SNIPPETS[index];

  useEffect(() => {
    if (phase === "playing") inputRef.current?.focus();
  }, [phase]);

  const start = () => {
    setIndex((i) => (i + 1 + Math.floor(Math.random() * (SNIPPETS.length - 1))) % SNIPPETS.length);
    setTyped("");
    setMistakes(0);
    setStartedAt(0);
    setResult(null);
    setPhase("playing");
  };

  const onChange = (value: string) => {
    if (phase !== "playing") return;
    if (!startedAt) setStartedAt(performance.now());
    if (value.length > typed.length) {
      const ch = value[value.length - 1];
      if (ch !== target[value.length - 1]) setMistakes((m) => m + 1);
    }
    setTyped(value);
    if (value === target) {
      const minutes = (performance.now() - (startedAt || performance.now())) / 60000;
      const wpm = Math.round(target.length / 5 / Math.max(minutes, 1 / 600));
      const acc = Math.max(0, Math.round((1 - mistakes / target.length) * 100));
      setResult({ wpm, acc });
      submitBest(wpm);
      setPhase("done");
    }
  };

  const chars = useMemo(
    () =>
      target.split("").map((ch, i) => {
        let cls = "text-paper/35";
        if (i < typed.length) cls = typed[i] === ch ? "text-paper" : "bg-ember/30 text-ember";
        const cursor = i === typed.length && phase === "playing";
        return (
          <span key={i} className={`${cls} ${cursor ? "border-l-2 border-amber -ml-[2px]" : ""}`}>
            {ch}
          </span>
        );
      }),
    [target, typed, phase],
  );

  return (
    <GameFrame
      kicker="Keyboard · one line of code"
      title="Hot keys"
      stats={[
        { label: "WPM", value: result?.wpm ?? "—" },
        { label: "Best", value: best ?? "—" },
      ]}
    >
      <div
        className="relative min-h-[220px] cursor-text rounded-xl border border-white/10 bg-[#050813] p-5"
        onClick={() => inputRef.current?.focus()}
      >
        <p className="font-mono-label mb-4 text-muted">~/mandeep $</p>
        <p className="whitespace-pre-wrap break-words font-mono text-lg leading-relaxed md:text-xl">{chars}</p>
        <input
          ref={inputRef}
          value={typed}
          onChange={(e) => onChange(e.target.value)}
          onPaste={(e) => e.preventDefault()}
          disabled={phase !== "playing"}
          aria-label="Type the line of code"
          autoCapitalize="off"
          autoComplete="off"
          autoCorrect="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full opacity-0"
        />
      </div>
      <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
        <p className="text-sm text-paper/70">
          {phase === "done" && result
            ? `${result.wpm} words a minute at ${result.acc}% accuracy.`
            : phase === "playing"
              ? "The clock starts on your first key. Fix mistakes to finish."
              : "Type the line exactly as shown, symbols and all."}
        </p>
        {phase !== "playing" && (
          <PrimaryButton onClick={start}>{phase === "done" ? "Another line" : "Start typing"}</PrimaryButton>
        )}
      </div>
    </GameFrame>
  );
}
