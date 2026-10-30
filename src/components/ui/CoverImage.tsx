import Image from "next/image";

function canOptimize(src: string) {
  return src.startsWith("/") || src.startsWith("https://images.unsplash.com/");
}

export function CoverImage({
  src,
  alt = "",
  priority = false,
  sizes,
  className = "",
}: {
  src: string;
  alt?: string;
  priority?: boolean;
  sizes: string;
  className?: string;
}) {
  if (!src) return null;

  if (!canOptimize(src)) {
    return (
      // Arbitrary admin URLs are not in the image allowlist.
      // eslint-disable-next-line @next/next/no-img-element
      <img src={src} alt={alt} className={`absolute inset-0 h-full w-full object-cover ${className}`} />
    );
  }

  return (
    <Image
      src={src}
      alt={alt}
      fill
      priority={priority}
      sizes={sizes}
      className={`object-cover ${className}`}
    />
  );
}
