"use client";

import { useCallback, useState } from "react";
import { ATLAS, type AtlasCountry } from "./flags";
import { GameFrame, PrimaryButton, shuffle, useBest } from "./kit";

const ROUND = 10;

type Kind = "flag" | "capital" | "story";
type Question = { kind: Kind; answer: AtlasCountry; prompt: string; options: AtlasCountry[] };

/** Clues from Mandeep's own story, keyed by country code. */
const STORY: Record<string, string[]> = {
  IN: ["Where chai and curiosity started it all.", "Roots, before the passport got interesting."],
  TT: [
    "Led IT for a restaurant group here — POS systems, gyros and all.",
    "Studied at NESC here while finishing a UK degree.",
  ],
  AU: ["Monash, Melbourne and four seasons in one day.", "Home of the ABBASS and ITSOFT chapters."],
  GB: ["The University of Bedfordshire degree came from here (First-Class Honours)."],
  CW: ["A Dutch Caribbean island just off Venezuela — on the globe as a dot."],
};

function makeQuestion(prevCode?: string): Question {
  const pool = ATLAS.filter((c) => c.code !== prevCode);
  const answer = pool[Math.floor(Math.random() * pool.length)];
  const kinds: Kind[] = ["flag", "flag", "capital"];
  if (STORY[answer.code]) kinds.push("story", "story");
  const kind = kinds[Math.floor(Math.random() * kinds.length)];
  const prompt =
    kind === "flag"
      ? "Whose flag is this?"
      : kind === "capital"
        ? `Its capital is ${answer.capital}.`
        : STORY[answer.code][Math.floor(Math.random() * STORY[answer.code].length)];
  const others = shuffle(ATLAS.filter((c) => c.code !== answer.code)).slice(0, 3);
  return { kind, answer, prompt, options: shuffle([answer, ...others]) };
}

export function AtlasQuizGame() {
  const [q, setQ] = useState<Question | null>(null);
  const [n, setN] = useState(0);
  const [score, setScore] = useState(0);
  const [picked, setPicked] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [best, submitBest] = useBest("atlas");

  const start = useCallback(() => {
    setQ(makeQuestion());
    setN(1);
    setScore(0);
    setPicked(null);
    setDone(false);
  }, []);

  const choose = (c: AtlasCountry) => {
    if (!q || picked) return;
    setPicked(c.code);
    const right = c.code === q.answer.code;
    const nextScore = score + (right ? 1 : 0);
    setScore(nextScore);
    setTimeout(() => {
      if (n >= ROUND) {
        setDone(true);
        submitBest(nextScore);
        return;
      }
      setQ(makeQuestion(q.answer.code));
      setN((x) => x + 1);
      setPicked(null);
    }, right ? 700 : 1300);
  };

  return (
    <GameFrame
      kicker="Quiz · the 21 countries on my globe"
      title="Atlas"
      stats={[
        { label: "Score", value: q ? `${score}/${ROUND}` : "—" },
        { label: "Best", value: best ?? "—" },
      ]}
    >
      {!q || done ? (
        <div className="flex min-h-[340px] flex-col items-center justify-center gap-5 text-center">
          <div className="flex flex-wrap justify-center gap-2 opacity-90">
            {ATLAS.map(({ code, Flag, name }) => (
              <Flag key={code} title={name} className="h-6 w-9 rounded-[3px] shadow" />
            ))}
          </div>
          <p className="font-serif text-3xl text-paper">
            {done ? `${score} out of ${ROUND}` : "Ten questions. Twenty-one countries."}
          </p>
          <p className="max-w-sm text-sm text-paper/70">
            {done
              ? score === ROUND
                ? "Perfect. You could plan my next trip."
                : "Flags, capitals and bits of my story — have another go."
              : "Flags, capitals and bits of my story from every country I'm connected to."}
          </p>
          <PrimaryButton onClick={start}>{done ? "Play again" : "Start"}</PrimaryButton>
        </div>
      ) : (
        <div className="min-h-[340px]">
          <p className="font-mono-label text-muted">
            Question {n} of {ROUND}
          </p>
          <div className="mt-3 flex min-h-[132px] items-center justify-center rounded-xl border border-white/10 bg-panel/70 p-5 text-center">
            {q.kind === "flag" ? (
              <q.answer.Flag className="h-24 w-36 rounded-md shadow-lg" />
            ) : (
              <p className="font-serif text-2xl leading-snug text-paper md:text-3xl">{q.prompt}</p>
            )}
          </div>
          {q.kind === "flag" && <p className="mt-2 text-center text-sm text-muted">{q.prompt}</p>}
          <div className="mt-4 grid gap-2 sm:grid-cols-2">
            {q.options.map((c) => {
              const isAnswer = c.code === q.answer.code;
              const isPicked = c.code === picked;
              let cls = "border-white/10 bg-panel/60 text-paper hover:border-amber/60";
              if (picked && isAnswer) cls = "border-emerald-400/70 bg-emerald-400/15 text-paper";
              else if (picked && isPicked) cls = "border-ember/70 bg-ember/15 text-paper";
              else if (picked) cls = "border-white/5 bg-panel/40 text-paper/45";
              return (
                <button
                  key={c.code}
                  type="button"
                  onClick={() => choose(c)}
                  disabled={!!picked}
                  className={`flex items-center gap-3 rounded-xl border px-4 py-3 text-left transition ${cls}`}
                >
                  {q.kind !== "flag" && <c.Flag className="h-4 w-6 shrink-0 rounded-[2px]" />}
                  <span>{c.name}</span>
                </button>
              );
            })}
          </div>
        </div>
      )}
    </GameFrame>
  );
}
