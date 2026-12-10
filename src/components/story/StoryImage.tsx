export function StoryImage({ file = 'liwa-oasis.webp', alt, caption, className = '' }: {
  file?: string
  alt: string
  caption?: string
  className?: string
}) {
  return <figure className={`story-image ${className}`}>
    <img src={`${import.meta.env.BASE_URL}images/${file}`} alt={alt} width="1913" height="822" loading="lazy" />
    {caption && <figcaption>{caption}</figcaption>}
  </figure>
}
