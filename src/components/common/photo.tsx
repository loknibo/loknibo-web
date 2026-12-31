import type { ComponentProps } from "react";

import { useTranslation } from "react-i18next";

import { type PhotoName, photos } from "@/lib/photography";

type PhotoProps = Omit<ComponentProps<"img">, "src" | "srcSet" | "alt" | "width" | "height"> & {
  name: PhotoName;
  sizes: string;
  priority?: boolean;
  decorative?: boolean;
};

// Responsive photo from the interim photography manifest. Width and height are
// always set so the browser reserves space before the image loads. Above-the-fold
// images pass `priority`; everything else loads lazily.
export function Photo({ name, sizes, priority = false, decorative = false, ...props }: PhotoProps) {
  const { t } = useTranslation("common");
  const asset = photos[name];

  return (
    <img
      alt={decorative ? "" : t(`photos.${name}`)}
      decoding="async"
      fetchPriority={priority ? "high" : undefined}
      height={asset.height}
      loading={priority ? "eager" : "lazy"}
      sizes={sizes}
      src={asset.src}
      srcSet={`${asset.srcSmall} 480w, ${asset.src} ${asset.width}w`}
      width={asset.width}
      {...props}
    />
  );
}
