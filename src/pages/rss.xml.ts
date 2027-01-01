import rss from "@astrojs/rss";
import { SITE, BLOG } from "@consts";
import { feedMetadata, getPosts } from "@lib/publication";
import type { APIRoute } from "astro";

export const GET: APIRoute = async ({ site }) => rss({
  title: `${SITE.NAME} — ${BLOG.TITLE}`,
  description: BLOG.DESCRIPTION,
  site: site!,
  ...feedMetadata("/rss.xml"),
  items: (await getPosts()).map(({ data, slug }) => ({
    title: data.title,
    description: data.description,
    pubDate: data.date,
    customData: `<dc:creator>${SITE.NAME}</dc:creator>`,
    link: `/blog/${slug}/`,
  })),
});
