"use client";

import { useState, useSyncExternalStore } from "react";
import Link from "next/link";
import {
  clearHistory,
  getHistoryServerSnapshot,
  getHistorySnapshot,
  subscribeStorage,
} from "@/lib/storage";
import { formatDateTime, probeStatusStyles, VerdictBadge } from "@/components/ui";

export default function HistoryPage() {
  const history = useSyncExternalStore(
    subscribeStorage,
    getHistorySnapshot,
    getHistoryServerSnapshot,
  );
  const [confirmingClear, setConfirmingClear] = useState(false);

  function handleClear() {
    if (!confirmingClear) {
      setConfirmingClear(true);
      return;
    }
    clearHistory();
    setConfirmingClear(false);
  }

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">History</h1>
        <p className="text-ink/70">
          Every check you run is saved here, on this device only, so you can
          see how a network behaved over time.
        </p>
      </section>

      {history.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-white px-5 py-8 text-center">
          <p className="font-bold">No checks yet.</p>
          <p className="mt-1 text-sm text-ink/70">
            Your first check will appear here with its verdict and findings.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-guard px-5 py-2.5 font-bold text-white"
          >
            Run your first check
          </Link>
        </div>
      ) : (
        <>
          <ul className="space-y-3">
            {history.map((check) => {
              const problems = check.results.filter(
                (r) => r.status === "fail" || r.status === "caution",
              );
              return (
                <li
                  key={check.id}
                  className="rounded-2xl border-2 border-ink/10 bg-white px-5 py-4"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <VerdictBadge
                      level={check.verdict}
                      title={check.verdictTitle}
                    />
                    <span className="text-sm font-semibold text-ink/60">
                      {formatDateTime(check.at)}
                    </span>
                  </div>
                  {check.networkName && (
                    <p className="mt-2 font-bold">{check.networkName}</p>
                  )}
                  <p className="mt-1 text-sm text-ink/70">
                    {problems.length === 0
                      ? "Every check that ran passed."
                      : problems
                          .map(
                            (r) =>
                              `${r.label}: ${probeStatusStyles[r.status].label.toLowerCase()}`,
                          )
                          .join(" · ")}
                  </p>
                </li>
              );
            })}
          </ul>
          <button
            type="button"
            onClick={handleClear}
            className={`w-full rounded-xl px-4 py-3 font-bold ${
              confirmingClear
                ? "bg-avoid text-white"
                : "border-2 border-avoid/30 text-avoid"
            }`}
          >
            {confirmingClear
              ? "Tap again to clear all history"
              : "Clear history"}
          </button>
        </>
      )}
    </div>
  );
}
