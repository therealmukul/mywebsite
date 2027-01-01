import type { APIRoute } from "astro";
import { getImage } from "astro:assets";
import { getBlurbs, blurbExcerpt, formatBlurbDate } from "@lib/blurbs";
import { books } from "@lib/books";
import { photos } from "@lib/gallery";
import { press } from "@lib/press";
import { absolute, getPosts, getWork, markdownPath, profile } from "@lib/publication";

const link = (label: string, path: string) => `[${label}](${absolute(path)})`;
const list = (items: string[]) => items.map(item => "- " + item).join("\n");

// Resolve Markdown source images to public assets instead of exposing source paths.
const images = import.meta.glob<{ default: ImageMetadata }>("/src/content/blog/**/images/*");
async function publicBody(body: string, path: string) {
  let text = body.trim().replace(/<!--[\s\S]*?-->/g, "");
  for (const match of text.matchAll(/\]\((\.\/images\/[^)]+)\)/g)) {
    const load = images["/src/content" + path + match[1].slice(2)];
    if (!load) throw new Error(`Missing image ${match[1]} on ${path}`);
    const image = await getImage({ src: (await load()).default, format: "webp" });
    text = text.replace(match[0], `](${absolute(image.src)})`);
  }
  return text.replace(/\]\((\/(?!\/)[^)]*)\)/g, (_, url) => `](${absolute(url)})`);
}

export async function getStaticPaths() {
  const posts = await Promise.all((await getPosts()).map(async ({ slug, data, body }) => {
    const path = `/blog/${slug}/`;
    return {
      title: data.title, description: data.description, date: data.date.toISOString(),
      url: absolute(path), markdown: absolute(markdownPath(path)), body: await publicBody(body, path),
    };
  }));
  const blurbs = await Promise.all((await getBlurbs()).map(async ({ slug, data, body }) => {
    const path = `/blurbs/${slug}/`;
    return {
      date: data.date.toISOString(), tags: data.tags ?? [],
      url: absolute(path), markdown: absolute(markdownPath(path)), body: await publicBody(body, path),
    };
  }));
  const work = (await getWork()).map(({ data, body }) => ({
    company: data.company, role: data.role, url: data.url,
    start: data.dateStart.toISOString().slice(0, 10),
    end: typeof data.dateEnd === "string" ? data.dateEnd : data.dateEnd.toISOString().slice(0, 10),
    description: body.trim().replace(/<!--[\s\S]*?-->/g, ""),
  }));

  const files = new Map<string, string>();
  function page(path: string, title: string, content: string) {
    files.set(markdownPath(path), `# ${title}\n\n${link(profile.name, path)}\n\n${content.trim()}\n`);
  }

  const sections = [
    ["About", "/"], ["Work", "/work/"], ["Writing", "/blog/"],
    ["Blurbs", "/blurbs/"], ["Books I recommend", "/books/"], ["Photos", "/photos/"],
  ];
  const nav = list(sections.map(([label, path]) => link(label, markdownPath(path))));
  const writing = list(posts.map(p => `${link(p.title, p.markdown)}: ${p.description}`));
  const thoughts = list(blurbs.map(b =>
    `${link(formatBlurbDate(new Date(b.date)), b.markdown)}: ${blurbExcerpt(b.body, 100)}`));

  page("/", profile.name, [
    profile.description, ...profile.bio, "## Explore", nav,
    "## Work", list(work.map(w => w.company + " — " + w.role)),
    "## Education", list(profile.education.map(e => e.school + " — " + e.degree)),
    "## Featured in",
    list(press.map(p => link(p.publication + " — " + p.title, p.href))),
    "## Profiles", list(profile.socials.map(s => link(s.name, s.url))),
  ].join("\n\n"));
  page("/blog/", "Writing", writing);
  page("/blurbs/", "Blurbs", blurbs.map(b =>
    `## ${link(formatBlurbDate(new Date(b.date)), b.url)}\n\n${b.body}`).join("\n\n"));
  page("/work/", "Work", work.map(w =>
    `## ${w.company} — ${w.role}\n\n${w.start} – ${w.end}\n\n${w.description}`).join("\n\n"));
  page("/books/", "Books I recommend", list(books.map(b => `${b.title}, ${b.author}`)));
  page("/photos/", "Photos", list(photos.map((p, i) =>
    link([p.caption || "Photo " + (i + 1), p.location, p.date].filter(Boolean).join(" — "), p.lightboxSrc))));
  for (const post of posts) {
    page(new URL(post.url).pathname, post.title, post.date.slice(0, 10) + "\n\n" + post.body);
  }
  for (const b of blurbs) {
    const tags = b.tags.length ? "Tags: " + b.tags.join(", ") + "\n\n" : "";
    page(new URL(b.url).pathname, "Blurb — " + formatBlurbDate(new Date(b.date)), tags + b.body);
  }

  const api = { profile, posts, blurbs, books, work };
  for (const [key, data] of Object.entries(api)) {
    files.set(`/api/${key}.json`, JSON.stringify(data, null, 2) + "\n");
  }
  files.set("/llms.txt", [
    "# " + profile.name, "> " + profile.description, "## Pages", nav,
    "## Writing", writing, "## Blurbs", thoughts, "## JSON",
    list(Object.keys(api).map(key => link(key, `/api/${key}.json`))),
    "## Feeds", list([link("Writing", "/rss.xml"), link("Blurbs", "/blurbs/rss.xml")]),
  ].join("\n\n") + "\n");

  return Array.from(files, ([path, body]) => ({ params: { resource: path.slice(1) }, props: { body } }));
}

export const GET: APIRoute = ({ params, props }) => {
  const type = params.resource?.endsWith(".md") ? "text/markdown"
    : params.resource?.endsWith(".json") ? "application/json" : "text/plain";
  return new Response(props.body, { headers: { "Content-Type": type + "; charset=utf-8" } });
};
