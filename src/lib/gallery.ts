import { getImage } from "astro:assets";
import { photos as rawPhotos } from "@lib/photos";

// Pre-generate a 1600px-wide optimized variant for the lightbox
export const photos = await Promise.all(
  rawPhotos.map(async (p) => {
    const lightbox = await getImage({
      src: p.src,
      width: Math.min(1600, p.src.width),
      format: "webp",
      quality: 82,
    });
    return { ...p, caption: p.caption ?? "", lightboxSrc: lightbox.src };
  })
);
