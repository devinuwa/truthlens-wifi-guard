"use client";

import { useSyncExternalStore } from "react";
import Link from "next/link";
import {
  deleteNetwork,
  getNetworksServerSnapshot,
  getNetworksSnapshot,
  subscribeStorage,
} from "@/lib/storage";
import { formatDate, VerdictBadge } from "@/components/ui";

export default function NetworksPage() {
  const networks = useSyncExternalStore(
    subscribeStorage,
    getNetworksSnapshot,
    getNetworksServerSnapshot,
  );

  return (
    <div className="space-y-6">
      <section className="space-y-2">
        <h1 className="text-3xl font-extrabold tracking-tight">My networks</h1>
        <p className="text-ink/70">
          Networks you named and saved after a check. They are remembered on
          this device only, so you can recognise them next time you join.
        </p>
      </section>

      {networks.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-ink/20 bg-white px-5 py-8 text-center">
          <p className="font-bold">No saved networks yet.</p>
          <p className="mt-1 text-sm text-ink/70">
            Run a check, type the network&apos;s name, and tap Remember — it
            will appear here with its verdict.
          </p>
          <Link
            href="/"
            className="mt-4 inline-block rounded-xl bg-guard px-5 py-2.5 font-bold text-white"
          >
            Check a network
          </Link>
        </div>
      ) : (
        <ul className="space-y-3">
          {networks.map((network) => (
            <li
              key={network.name}
              className="rounded-2xl border-2 border-ink/10 bg-white px-5 py-4"
            >
              <div className="flex flex-wrap items-center gap-3">
                <h2 className="text-lg font-extrabold">{network.name}</h2>
                <VerdictBadge
                  level={network.verdict}
                  title={network.verdictTitle}
                />
              </div>
              <p className="mt-1 text-sm text-ink/60">
                Last checked {formatDate(network.at)}
              </p>
              <button
                type="button"
                onClick={() => deleteNetwork(network.name)}
                className="mt-3 rounded-lg border-2 border-avoid/30 px-3 py-1.5 text-sm font-bold text-avoid"
              >
                Forget this network
              </button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
