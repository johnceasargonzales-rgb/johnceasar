import type { CSSProperties } from 'react';
import type { Scene } from '@/lib/destinations';
import { assetPath } from '@/lib/assetPath';

type Props = { scene: Scene; description: string; className?: string; decorative?: boolean };
const images: Record<Scene, string> = {
  islands: 'hundred-islands', lighthouse: 'cape-bolinao-lighthouse', springs: 'balungao-hot-springs',
};

export function Visual({ scene, description, className = '', decorative = false }: Props) {
  const image = images[scene];
  // Runtime CSS value is generated with the same base path as Next.js navigation.
  // No CSS bundler-relative or hardcoded repository URLs, and no image preloading in low-data mode.
  const small = assetPath(`/photos/${image}-720.webp`);
  const large = assetPath(`/photos/${image}-1280.webp`);
  const style = { '--scene-image': `image-set(url("${small}") 1x, url("${large}") 2x)`, '--scene-fallback': `url("${small}")` } as CSSProperties;
  return (
    <div className={`visual visual--${scene} ${className}`} style={style} role={decorative ? undefined : 'img'} aria-label={decorative ? undefined : description} aria-hidden={decorative ? true : undefined}>
      <span className="visual__low-mark" aria-hidden="true">✺</span>
    </div>
  );
}
