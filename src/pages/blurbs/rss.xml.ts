import { feedMetadata } from "@lib/publication";
import rss from "@astrojs/rss";
import { BLURBS, SITE } from "@consts";
import { getBlurbs, blurbExcerpt } from "@lib/blurbs";

type Context = {
  site: string
}

export async function GET(context: Context) {
  const blurbs = await getBlurbs();
  return rss({
    title: `${SITE.NAME} — ${BLURBS.TITLE}`,
    description: BLURBS.DESCRIPTION,
    site: context.site,
    ...feedMetadata("/blurbs/rss.xml"),
    items: blurbs.map((b) => ({
      customData: `<dc:creator>${SITE.NAME}</dc:creator>`,
      categories: b.data.tags,
      title: blurbExcerpt(b.body, 80),
      description: blurbExcerpt(b.body, 1000),
      pubDate: b.data.date,
      link: `/blurbs/${b.slug}/`,
    })),
  });
}
