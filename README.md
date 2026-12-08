# TruthLens Wi-Fi Guard

**One clear idea:** when a student joins a Wi-Fi network, this app checks the
network and says, in plain language, whether it looks safe — and *why*.

Built for **HIASFEST 2027, Category K — ICT and Technology**, whose theme is
*“Cybersecurity in ensuring safer digital spaces.”* It is a focused rebuild
in the spirit of TruthLens AI: explain the warning signs you find, never
claim a network is “100% safe”, use plain natural sentences, and give honest
guidance instead of scary scores.

## The problem

Students join whatever Wi-Fi is available — at school, in a cafe, at a
friend's house, or a free hotspot with a trustworthy-sounding name. A
network's name proves nothing about who runs it or how it behaves. A badly
behaved network can send students to fake pages, invent answers for website
names, or sit in the middle of their traffic — and most students have no way
to tell the difference before they type a password.

## Who it is for

Secondary-school students with a phone and a school or public Wi-Fi network
in front of them. No accounts, no sign-up, nothing to configure. The student
joins a network, opens the app, and taps one button.

## What it does

1. **Check this network** — one big button runs a suite of real checks over
   the network the student is currently connected to.
2. **A verdict with reasons** — “Looks safe”, “Use with care”, or “Avoid
   sensitive logins”, always with the actual findings listed, and one clear
   line about what to do.
3. **Remembered networks** — the student can save a verdict under a
   network's name (“School Library Wi-Fi”). Next time they type that name,
   the app shows the last verdict and when it was given.
4. **History** — every check is saved on the device, so a network's
   behaviour can be seen over time.
5. **Learn** — four one-minute lessons on public Wi-Fi risk, fake hotspots,
   staying safe on school Wi-Fi, and knowing when to use mobile data
   instead.

Everything is stored on the student's own device (browser local storage).
There are no accounts and no server database. The only server piece is a
tiny probe endpoint the checks use as a known reference point.

## How each check works, in plain language

- **Connection type.** The device reports what kind of connection it is
  using and roughly how fast it is. This sets the scene; it is not a safety
  judgement on its own.
- **Interception check.** The app asks its own server for a page whose
  answer is a fixed, known token. A healthy network delivers that answer
  untouched. If the request is sent somewhere else (a login portal or an
  interceptor), blocked, or the answer comes back changed, the check reports
  exactly that.
- **Address book — known name.** Websites are found through an address book
  system (DNS). The app looks up a well-known name through an independent
  lookup service and confirms a real address comes back.
- **Address book — made-up name.** The app looks up a random name that does
  not exist. An honest address book says “no such name”. If the network
  answers with an address anyway, its address book is inventing answers — a
  sign of tampering, and the strongest warning this app can give.
- **Secure page check.** The app loads a well-known secure (HTTPS) page. If
  it cannot get through, secure pages may struggle or be interfered with on
  this network.

## The verdict rules

The engine is deliberately simple, and every rule can be explained in one
sentence:

1. Any sign of **interception**, or an address book that **answers for a
   made-up name** → **Avoid sensitive logins**.
2. Any other **failed** check, any **caution**, or **too few checks
   completing** to judge properly → **Use with care**.
3. Everything that ran **passed** → **Looks safe** — with the reasons listed,
   because no check can promise a network is completely safe; “looks safe”
   means *we found no warning signs*.

## How to run it

```bash
npm install
npm run dev        # development server
npm run build      # production build
npm start          # run the production build
npm test           # verdict engine + storage tests (vitest)
npm run lint       # eslint
npm run icons      # regenerate the PWA icon PNGs
```

The app is an installable PWA: it ships a web app manifest and a small
service worker that caches the app shell for offline opening. The checks
themselves always run live — a check is never served from cache.

## Architecture, and the Android path

Checks live behind an adapter interface in `lib/probes/`:

- `lib/probes/types.ts` — the `Probe` / `ProbeResult` contract.
- `lib/probes/web.ts` — the browser implementation described above.
- `lib/verdict/engine.ts` — the pure verdict engine. It only ever sees probe
  results, so it does not care where they came from.

A web page cannot read the name of the Wi-Fi network a phone is joined to,
or how that network is encrypted — which is why the student names the
network themselves. An Android wrapper (for example, Capacitor around this
same web app) can supply native probes through the same interface — real
network name, encryption type, signal strength — and the verdict engine,
screens, and lessons work unchanged. See `docs/FLOW.md` for the check flow
as a diagram.

## A note on honesty

The app reports findings, not fears. A caution says what behaved oddly; a
failure says what went wrong; and “Looks safe” always arrives with its
reasons attached. That honesty is the product.
