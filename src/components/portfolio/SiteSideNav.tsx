import { useEffect, useState } from 'react';

import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

import { getGameBoyPalette } from './gameboyPalette';

type TSection = 'overview' | 'featured' | 'experience' | 'stats' | 'contact';

const NAV_ITEMS: { id: TSection; label: string }[] = [
  { id: 'overview', label: 'Overview' },
  { id: 'featured', label: 'Featured' },
  { id: 'experience', label: 'Experience' },
  { id: 'stats', label: 'Stats' },
  { id: 'contact', label: 'Contact' },
];

const scrollToSection = (id: string) => {
  document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' });
};

const SiteSideNav = () => {
  const { pointColor, shellStyle } = useSettings();
  const gb = getGameBoyPalette(shellStyle, pointColor.hex);
  const [active, setActive] = useState<TSection>('overview');
  const [items, setItems] = useState(NAV_ITEMS);

  useEffect(() => {
    setItems(NAV_ITEMS.filter(({ id }) => Boolean(document.getElementById(id))));
  }, []);

  useEffect(() => {
    const observers: IntersectionObserver[] = [];

    items.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (!el) return;

      const observer = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActive(id);
        },
        { threshold: 0.25 },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach(o => o.disconnect());
  }, [items]);

  return (
    <nav
      aria-label='Site sections'
      className='fixed top-1/2 left-8 z-40 hidden -translate-y-1/2 flex-col gap-4 xl:flex'
    >
      {items.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => scrollToSection(id)}
          className='group flex items-center gap-2.5 text-left transition-all'
        >
          <span
            className={cn(
              'h-1.5 w-1.5 shrink-0 transition-all duration-200',
              active === id ? 'scale-125' : 'scale-100',
            )}
            style={{ backgroundColor: active === id ? gb.accent : gb.border }}
          />
          <span
            className='pixel-font text-[7px] tracking-wide transition-all duration-200'
            style={{ color: active === id ? gb.accentText : gb.textDim }}
          >
            {label}
          </span>
        </button>
      ))}
    </nav>
  );
};

export default SiteSideNav;
