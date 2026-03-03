import { Suspense, useState, useEffect, useRef, type ReactNode } from "react";

interface LazySectionProps {
  children: ReactNode;
  className?: string;
  /** How far before the viewport to start loading */
  rootMargin?: string;
  /** Minimum placeholder height */
  minHeight?: string;
}

/**
 * Defers rendering of children until the element is near the viewport.
 * Pairs with React.lazy() to avoid loading below-fold chunks + their
 * heavy image imports on initial page load.
 */
const LazySection = ({
  children,
  className = "",
  rootMargin = "300px",
  minHeight = "200px",
}: LazySectionProps) => {
  const [visible, setVisible] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [rootMargin]);

  return (
    <div
      ref={ref}
      className={className}
      style={!visible ? { contentVisibility: "auto", containIntrinsicSize: `0 ${minHeight}` } : undefined}
    >
      {visible ? (
        <Suspense fallback={<div style={{ minHeight }} />}>
          {children}
        </Suspense>
      ) : (
        <div style={{ minHeight }} />
      )}
    </div>
  );
};

export default LazySection;
