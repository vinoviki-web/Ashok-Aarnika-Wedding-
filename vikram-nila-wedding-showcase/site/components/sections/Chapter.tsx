import type { CSSProperties, HTMLAttributes, ReactNode } from 'react';
import { chapters } from '@/data/wedding';

/** One chapter of the journey. Tall + pinned by default, so its content stays put while the camera moves. */
export function Chapter({
  i,
  vh = 250,
  sticky = true,
  className = '',
  children,
  ...rest
}: { i: number; vh?: number; sticky?: boolean; className?: string; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  return (
    <section
      id={`chapter-${i}`}
      data-chapter={i}
      data-sticky={sticky ? '1' : '0'}
      aria-label={chapters[i]}
      className={`chapter ${className}`}
      style={sticky ? { height: `${vh}vh` } : undefined}
    >
      {sticky ? (
        <div className="pin" {...rest}>
          {children}
        </div>
      ) : (
        children
      )}
    </section>
  );
}

/** Fades in after `a` and out after `b`, both measured as progress (0…1) through the chapter. */
export const reveal = (a: number, b = 2) => ({ '--a': a, '--b': b }) as CSSProperties;

export const isControl = (t: EventTarget | null) => !!(t as HTMLElement | null)?.closest?.('button,a,input,textarea,select,label,summary,[data-ui]');
