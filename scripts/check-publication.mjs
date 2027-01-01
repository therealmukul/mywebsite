// Run after npm run build. Verify the published files, including image cleanup.
import assert from "node:assert/strict";
import { readFileSync, statSync } from "node:fs";

const read = path => readFileSync("dist" + path, "utf8");
const api = name => JSON.parse(read("/api/" + name + ".json"));
const profile = api("profile");
const index = read("/llms.txt");
const pages = [...read("/sitemap-0.xml").matchAll(/<loc>([^<]+)<\/loc>/g)].map(m => m[1]);
assert(pages.includes(profile.url));
assert(!index.includes("/pacific-65/"));

function checkLinks(text) {
  for (const [, link] of text.matchAll(/\]\((https?:\/\/[^)]+)\)/g)) {
    if (!link.startsWith(profile.url)) continue;
    const { pathname } = new URL(link);
    const path = pathname.endsWith("/") ? pathname + "index.html" : pathname;
    assert(statSync("dist" + path).isFile(), link);
  }
}

checkLinks(index);
for (const url of pages) {
  const html = read(new URL(url).pathname + "index.html");
  assert(html.includes(`rel="canonical" href="${url}"`), url);
  assert.equal(html.match(/<h1\b/g)?.length, 1, url);
  const schema = JSON.parse(html.match(/<script type="application\/ld\+json">(.+?)<\/script>/s)[1]);
  const [person, page] = schema["@graph"];
  assert.equal(person.name, profile.name);
  assert.equal(page.url, url);
  assert.equal(page.author["@id"], person["@id"]);
  const md = html.match(/type="text\/markdown" href="([^"]+)"/)[1];
  assert(index.includes(`(${md})`), md);
  const body = read(new URL(md).pathname);
  assert(body.includes(`(${url})`), url);
  checkLinks(body);
  assert.equal(html.match(/type="application\/rss\+xml"/g)?.length, 2);
}
for (const [name, feed] of [["posts", "/rss.xml"], ["blurbs", "/blurbs/rss.xml"]]) {
  const items = api(name);
  const xml = read(feed);
  assert.equal(xml.match(/<item>/g)?.length ?? 0, items.length);
  for (const item of items) {
    assert(pages.includes(item.url), item.url);
    assert(xml.includes(`<link>${item.url}</link>`), item.url);
    assert(read(new URL(item.markdown).pathname).includes(item.body), item.url);
  }
}
for (const book of api("books")) assert(read("/books.md").includes(book.title));
for (const job of api("work")) assert(read("/work.md").includes(job.role));
console.log(`Verified ${pages.length} public pages, Markdown, JSON, linked assets and feeds.`);
