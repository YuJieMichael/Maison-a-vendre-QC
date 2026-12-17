const sizes = '(max-width: 456px) 92vw, (max-width: 660px) 420px, (max-width: 912px) calc(44vw - 21px), 380px';
const mobile = '(max-width: 660px)';
const srcSet = (format: 'avif' | 'webp', wide = false) => [480, 768, 1024]
  .map(width => `/newsletter/montreal-greystone-${wide ? 'panorama-' : ''}${width}.${format} ${width}w`).join(', ');

export function preloadNewsletterPhoto() {
  if (document.getElementById('newsletter-photo-preload')) return;
  const preload = document.createElement('link');
  preload.id = 'newsletter-photo-preload';
  preload.rel = 'preload';
  preload.as = 'image';
  preload.type = 'image/avif';
  preload.imageSrcset = srcSet('avif', matchMedia(mobile).matches);
  preload.imageSizes = sizes;
  document.head.append(preload);
}

export function NewsletterPhoto() {
  return (
    <picture className="newsletter-visual" aria-hidden="true">
      <source media={mobile} type="image/avif" srcSet={srcSet('avif', true)} sizes={sizes} />
      <source media={mobile} type="image/webp" srcSet={srcSet('webp', true)} sizes={sizes} />
      <source type="image/avif" srcSet={srcSet('avif')} sizes={sizes} />
      <img src="/newsletter/montreal-greystone-480.webp" srcSet={srcSet('webp')} sizes={sizes}
        width={1024} height={1536} alt="" decoding="async" />
    </picture>
  );
}
