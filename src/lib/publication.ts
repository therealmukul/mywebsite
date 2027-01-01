import { getCollection } from "astro:content";
import { SITE, HOME, SOCIALS } from "@consts";

export const absolute = (path: string) => new URL(path, import.meta.env.SITE).href;
export const markdownPath = (path: string) => (path.replace(/\/$/, "") || "/index") + ".md";

export const profile = {
  name: SITE.NAME,
  description: HOME.DESCRIPTION,
  url: absolute("/"),
  location: "NYC",
  bio: [
    "I like finding and solving meaningful non-trivial problems at the intersection of research and application. I love building things from zero to one and care deeply about the societal impact of my work.",
    "Outside of work, I read quite a bit, write when the mood strikes, and have a weakness for anything with an engine. I am slowly — very slowly — working towards my pilot's license.",
  ],
  education: [
    { school: "Georgia Institute of Technology", degree: "MS Computer Science — Machine Learning", icon: "/work/gatech.png" },
    { school: "Rensselaer Polytechnic Institute", degree: "BS Computer Science — Minor in Business", icon: "/work/rpi.png" },
  ],
  socials: SOCIALS.map(({ NAME, HREF }) => ({ name: NAME, url: HREF })),
};

export async function getPosts() {
  return (await getCollection("blog", ({ data }) => !data.draft))
    .sort((a, b) => b.data.date.valueOf() - a.data.date.valueOf());
}

export async function getWork() {
  return (await getCollection("work"))
    .sort((a, b) => b.data.dateStart.valueOf() - a.data.dateStart.valueOf());
}

export const person = {
  "@type": "Person",
  "@id": absolute("/#person"),
  name: profile.name,
  url: profile.url,
  description: profile.description,
  homeLocation: { "@type": "City", name: profile.location },
  alumniOf: profile.education.map(e => ({ "@type": "CollegeOrUniversity", name: e.school })),
  sameAs: profile.socials.map(s => s.url),
};

export function feedMetadata(path: string) {
  return {
    xmlns: { atom: "http://www.w3.org/2005/Atom", dc: "http://purl.org/dc/elements/1.1/" },
    customData: `<language>en</language><atom:link href="${absolute(path)}" rel="self" type="application/rss+xml"/>`,
  };
}
