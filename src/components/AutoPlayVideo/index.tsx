import { useEffect, useRef, type ReactNode, type VideoHTMLAttributes } from 'react';

// Plays the video (muted, as browsers require) while it is on screen and pauses
// it when scrolled away. A pause made by the visitor is left alone.
export default function AutoPlayVideo(props: VideoHTMLAttributes<HTMLVideoElement>): ReactNode {
  const ref = useRef<HTMLVideoElement>(null);
  const pausedByScroll = useRef(false);
  const pausedByVisitor = useRef(false);

  useEffect(() => {
    const video = ref.current;
    if (!video || window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      return undefined;
    }
    video.muted = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio >= 0.5) {
          if (!pausedByVisitor.current && !video.ended) {
            video.play().catch(() => {}); // Autoplay blocked: controls still work.
          }
        } else if (!video.paused) {
          pausedByScroll.current = true;
          video.pause();
        }
      },
      { threshold: 0.5 },
    );
    observer.observe(video);
    return () => observer.disconnect();
  }, []);

  return (
    <video
      {...props}
      ref={ref}
      controls
      playsInline
      onPlay={() => {
        pausedByVisitor.current = false;
      }}
      onPause={() => {
        pausedByVisitor.current = !pausedByScroll.current;
        pausedByScroll.current = false;
      }}
    />
  );
}
