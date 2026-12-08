"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { runAllProbes, webProbes } from "@/lib/probes/web";
import type { ProbeResult } from "@/lib/probes/types";
import { judge, type Verdict } from "@/lib/verdict/engine";
import {
  findNetwork,
  loadNetworks,
  rememberNetwork,
  saveCheck,
  type RememberedNetwork,
} from "@/lib/storage";
import {
  formatDate,
  probeStatusStyles,
  verdictStyles,
  VerdictBadge,
} from "@/components/ui";

type Phase = "idle" | "running" | "done";

export default function HomePage() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [results, setResults] = useState<ProbeResult[]>([]);
  const [verdict, setVerdict] = useState<Verdict | null>(null);
  const [networkName, setNetworkName] = useState("");
  const [savedNote, setSavedNote] = useState<string | null>(null);
  const [knownNames, setKnownNames] = useState<string[]>([]);

  const previous: RememberedNetwork | undefined = useMemo(
    () => (networkName.trim() ? findNetwork(networkName) : undefined),
    // Re-check whenever the name changes or a save just happened.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [networkName, savedNote],
  );

  async function runCheck() {
    setPhase("running");
    setResults([]);
    setVerdict(null);
    setSavedNote(null);
    setKnownNames(loadNetworks().map((n) => n.name));
    const collected = await runAllProbes(webProbes, (result) => {
      setResults((prev) => [...prev, result]);
    });
    const judged = judge(collected);
    setVerdict(judged);
    saveCheck({
      at: new Date().toISOString(),
      verdict: judged.level,
      verdictTitle: judged.title,
      networkName: networkName.trim() || undefined,
      results: collected,
    });
    setPhase("done");
  }

  function saveNetwork() {
    const name = networkName.trim();
    if (!name || !verdict) return;
    const wasKnown = findNetwork(name);
    rememberNetwork({
      name,
      verdict: verdict.level,
      verdictTitle: verdict.title,
      at: new Date().toISOString(),
    });
    setSavedNote(
      wasKnown
        ? `Updated — "${name}" now shows today's verdict.`
        : `Saved — "${name}" is now in My networks.`,
    );
  }

  return (
    <div className="space-y-8">
      <section className="space-y-3 text-center">
        <h1 className="text-3xl font-extrabold leading-tight tracking-tight">
          Is this Wi-Fi safe to use?
        </h1>
        <p className="mx-auto max-w-md text-base text-ink/70">
          Join the network first, then tap the button. We run a few honest
          checks on the network you are using and explain what we find, in
          plain words.
        </p>
      </section>

      <section className="space-y-3">
        <label
          htmlFor="network-name"
          className="block text-sm font-bold text-ink/80"
        >
          Name of the network you joined (if you know it)
        </label>
        <input
          id="network-name"
          type="text"
          value={networkName}
          onChange={(e) => setNetworkName(e.target.value)}
          placeholder="e.g. School Library Wi-Fi"
          list="known-networks"
          className="w-full rounded-xl border-2 border-ink/15 bg-white px-4 py-3 text-base outline-none focus:border-guard"
        />
        <datalist id="known-networks">
          {knownNames.map((name) => (
            <option key={name} value={name} />
          ))}
        </datalist>
        {previous && (
          <p className="rounded-xl bg-guard/10 px-4 py-3 text-sm font-semibold text-guard-dark">
            You have checked a network with this name before. Last time it was
            judged “{previous.verdictTitle}” on {formatDate(previous.at)}.
          </p>
        )}
      </section>

      <button
        type="button"
        onClick={runCheck}
        disabled={phase === "running"}
        className="w-full rounded-2xl bg-guard px-6 py-5 text-xl font-extrabold text-white shadow-[0_6px_0_#0a5c48] transition active:translate-y-1 active:shadow-none disabled:opacity-60"
      >
        {phase === "running"
          ? "Checking this network…"
          : phase === "done"
            ? "Check again"
            : "Check this network"}
      </button>

      {(phase === "running" || results.length > 0) && (
        <section aria-live="polite" className="space-y-3">
          <h2 className="text-lg font-extrabold">The checks</h2>
          <ul className="space-y-2">
            {webProbes.map((probe) => {
              const result = results.find((r) => r.id === probe.id);
              return (
                <li
                  key={probe.id}
                  className="rounded-xl border-2 border-ink/10 bg-white px-4 py-3"
                >
                  <div className="flex items-center justify-between gap-3">
                    <span className="font-bold">{probe.label}</span>
                    {result ? (
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${probeStatusStyles[result.status].classes}`}
                      >
                        {probeStatusStyles[result.status].label}
                      </span>
                    ) : (
                      <span className="rounded-full bg-ink/5 px-2.5 py-0.5 text-xs font-bold text-ink/50">
                        {phase === "running" ? "Running…" : "Waiting"}
                      </span>
                    )}
                  </div>
                  {result && (
                    <p className="mt-1 text-sm text-ink/70">{result.finding}</p>
                  )}
                </li>
              );
            })}
          </ul>
        </section>
      )}

      {phase === "done" && verdict && (
        <section
          className={`space-y-4 rounded-2xl border-2 px-5 py-5 ${verdictStyles[verdict.level].card}`}
        >
          <div className="flex flex-wrap items-center gap-3">
            <h2 className="text-2xl font-extrabold">{verdict.title}</h2>
            <VerdictBadge level={verdict.level} title={verdict.title} />
          </div>
          <div>
            <h3 className="font-extrabold">Why we say this</h3>
            <ul className="mt-1 list-disc space-y-1 pl-5 text-[15px]">
              {verdict.reasons.map((reason, i) => (
                <li key={i}>{reason}</li>
              ))}
            </ul>
          </div>
          <p className="rounded-xl bg-white/70 px-4 py-3 font-semibold">
            {verdict.advice}
          </p>
          <div className="space-y-2">
            {networkName.trim() ? (
              <>
                <button
                  type="button"
                  onClick={saveNetwork}
                  className="w-full rounded-xl bg-ink px-4 py-3 font-bold text-white"
                >
                  Remember “{networkName.trim()}” with this verdict
                </button>
                {savedNote && (
                  <p className="text-center text-sm font-semibold text-guard-dark">
                    {savedNote}
                  </p>
                )}
              </>
            ) : (
              <p className="text-sm text-ink/70">
                Type the network&apos;s name above if you want to remember
                this verdict under that name.
              </p>
            )}
            <p className="text-center text-sm">
              <Link href="/learn" className="font-bold text-guard underline">
                Learn how to stay safe on public Wi-Fi
              </Link>
            </p>
          </div>
        </section>
      )}
    </div>
  );
}
