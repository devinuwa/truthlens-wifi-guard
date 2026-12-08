export interface Lesson {
  slug: string;
  title: string;
  minutes: string;
  paragraphs: string[];
}

/**
 * Four short lessons, written in plain language for secondary-school
 * students. Each one reads in about a minute.
 */
export const lessons: Lesson[] = [
  {
    slug: "what-makes-public-wifi-risky",
    title: "What makes public Wi-Fi risky",
    minutes: "1 minute",
    paragraphs: [
      "When you join a Wi-Fi network, everything your phone sends and receives passes through equipment owned by somebody else — the school, a cafe, a stranger. On your home network that somebody is your family. On a public network, you often do not know who it is.",
      "Most websites today scramble what you send, so a stranger usually cannot read your messages directly. The risk is in the gaps: an old or badly made page that does not scramble, a network that sends you to a fake copy of a page, or a hotspot that was set up to watch what people do.",
      "That is why the question is never just \"is this Wi-Fi free?\" The better question is \"does this network behave honestly?\" That is what this app checks: whether the network answers truthfully, leaves your pages alone, and lets secure pages load the way they should.",
    ],
  },
  {
    slug: "what-is-a-fake-hotspot",
    title: "What is a fake hotspot",
    minutes: "1 minute",
    paragraphs: [
      "A fake hotspot is a Wi-Fi network that pretends to be a real one. Anyone can name a hotspot \"School Wi-Fi\" or \"Free Internet\" — the name proves nothing. If you join the fake one, your traffic passes through the hands of the person who made it.",
      "From there, they can watch which websites you visit, send you to copies of pages that look real, and try to collect passwords you type. This trick works because phones happily connect to any network with a familiar name, especially if you have joined one like it before.",
      "Protect yourself by checking the exact name with the owner before you join — ask a teacher or the person at the counter. Turn off the setting that joins open networks automatically, and if a network suddenly asks you to sign in again on a page that looks odd, stop and use your own data instead.",
    ],
  },
  {
    slug: "stay-safe-on-school-wifi",
    title: "How to stay safe on school Wi-Fi",
    minutes: "1 minute",
    paragraphs: [
      "School Wi-Fi is usually run by people who mean well, and it is fine for lessons, research, and homework. A few habits keep it that way. Run a check here when you first join, and again if the network starts behaving strangely, like sending you to pages you did not ask for.",
      "Before you type any password, look for the padlock in the address bar and check the website name is spelled exactly right — fakes often change one letter. Keep your phone and apps updated, because updates close the holes that tricks rely on.",
      "Avoid changing important passwords or opening banking apps on any shared network, school included. Those are better done on your own data or at home. And when you finish, you can tell your phone to forget a network you no longer trust.",
    ],
  },
  {
    slug: "when-to-use-your-own-data",
    title: "When to use your own data instead",
    minutes: "1 minute",
    paragraphs: [
      "Sometimes the safest network is the one in your pocket. If a check here says a network looks risky, or something about it feels wrong — a strange login page, a name that is almost but not quite the school's — that feeling is worth listening to.",
      "Use your own mobile data for anything that matters: signing in to email, opening banking or money apps, changing a password, or reading private messages. Mobile data goes straight through your network provider, with no stranger's equipment in the middle.",
      "Save the public Wi-Fi for things that would not hurt if somebody saw them: reading the news, watching a lesson video, checking the weather. Splitting your activity this way costs little data and removes most of the risk.",
    ],
  },
];
