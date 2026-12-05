import { motion, useReducedMotion } from 'motion/react';

interface RevealTitleProps {
  text: string;
  as?: 'h1' | 'h2' | 'h3';
  id?: string;
  className?: string;
  replayKey?: string;
}

export function RevealTitle({
  text,
  as = 'h2',
  id,
  className = '',
  replayKey = '',
}: RevealTitleProps) {
  const prefersReducedMotion = useReducedMotion();
  const words = text.trim().split(/\s+/);
  const Tag = as;

  const titleGradientClasses =
    'bg-gradient-to-r from-slate-900 via-teal-800 to-teal-700 dark:from-slate-50 dark:via-teal-200 dark:to-teal-400 bg-clip-text text-transparent';

  if (prefersReducedMotion) {
    return (
      <Tag id={id} className={`${className} ${titleGradientClasses}`}>
        {text}
      </Tag>
    );
  }

  return (
    <Tag id={id} className={`${className} text-balance`} aria-label={text}>
      <span
        key={`${replayKey}-${text}`}
        aria-hidden="true"
        className="inline-flex flex-wrap gap-x-[0.28em] gap-y-0.5"
      >
        {words.map((word, index) => (
          <motion.span
            key={`${index}-${word}`}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{
              duration: 0.42,
              delay: Math.min(index * 0.055, 0.55),
              ease: [0.16, 1, 0.3, 1],
            }}
            className={`inline-block pb-[0.06em] will-change-transform ${titleGradientClasses}`}
          >
            {word}
          </motion.span>
        ))}
      </span>
    </Tag>
  );
}
