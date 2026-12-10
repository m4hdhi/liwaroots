export function StoryImage({ file, alt, caption, className = '' }: {
  file: string
  alt: string
  caption?: string
  className?: string
}) {
  return <figure className={`story-image ${className}`}>
    <img src={`${import.meta.env.BASE_URL}images/${file}`} alt={alt} width="1200" height="800" loading="lazy" decoding="async" />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
