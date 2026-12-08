// @vitest-environment jsdom
import { beforeEach, describe, expect, it } from "vitest";
import {
  clearHistory,
  deleteNetwork,
  findNetwork,
  loadHistory,
  loadNetworks,
  rememberNetwork,
  saveCheck,
} from "./storage";

beforeEach(() => {
  window.localStorage.clear();
});

describe("history", () => {
  it("saves a check and loads it back, newest first", () => {
    saveCheck({
      at: "2026-12-08T10:00:00.000Z",
      verdict: "safe",
      verdictTitle: "Looks safe",
      results: [],
    });
    saveCheck({
      at: "2026-12-08T11:00:00.000Z",
      verdict: "care",
      verdictTitle: "Use with care",
      results: [],
    });
    const history = loadHistory();
    expect(history).toHaveLength(2);
    expect(history[0].verdictTitle).toBe("Use with care");
    expect(history[1].verdictTitle).toBe("Looks safe");
    expect(history[0].id).not.toBe(history[1].id);
  });

  it("clears history", () => {
    saveCheck({
      at: "2026-12-08T10:00:00.000Z",
      verdict: "safe",
      verdictTitle: "Looks safe",
      results: [],
    });
    clearHistory();
    expect(loadHistory()).toEqual([]);
  });
});

describe("remembered networks", () => {
  it("remembers a network and finds it again case-insensitively", () => {
    rememberNetwork({
      name: "School Library Wi-Fi",
      verdict: "care",
      verdictTitle: "Use with care",
      at: "2026-12-08T10:00:00.000Z",
    });
    const found = findNetwork("school library wi-fi");
    expect(found?.verdictTitle).toBe("Use with care");
    expect(loadNetworks()).toHaveLength(1);
  });

  it("updates the verdict when the same network is saved again", () => {
    rememberNetwork({
      name: "School Library Wi-Fi",
      verdict: "care",
      verdictTitle: "Use with care",
      at: "2026-12-08T10:00:00.000Z",
    });
    rememberNetwork({
      name: "School Library Wi-Fi",
      verdict: "safe",
      verdictTitle: "Looks safe",
      at: "2026-12-09T10:00:00.000Z",
    });
    const networks = loadNetworks();
    expect(networks).toHaveLength(1);
    expect(networks[0].verdictTitle).toBe("Looks safe");
    expect(networks[0].at).toBe("2026-12-09T10:00:00.000Z");
  });

  it("deletes a remembered network", () => {
    rememberNetwork({
      name: "Cafe Wi-Fi",
      verdict: "avoid",
      verdictTitle: "Avoid sensitive logins",
      at: "2026-12-08T10:00:00.000Z",
    });
    deleteNetwork("Cafe Wi-Fi");
    expect(loadNetworks()).toEqual([]);
    expect(findNetwork("Cafe Wi-Fi")).toBeUndefined();
  });
});
