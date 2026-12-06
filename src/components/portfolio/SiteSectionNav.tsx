import { useEffect, useState } from 'react';

import { useSettings } from '@/stores/useSettings';
import { cn } from '@/utils/classNames';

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

const SiteSectionNav = () => {
  const { pointColor, themeMode } = useSettings();
  const isDark = themeMode === 'dark';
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
        { threshold: 0.3 },
      );
      observer.observe(el);
      observers.push(observer);
    });

    return () => observers.forEach(o => o.disconnect());
  }, [items]);

  return (
    <nav
      aria-label='Site sections'
      className={cn(
        'flex items-center gap-0.5 overflow-x-auto px-1 scrollbar-none',
        '[-webkit-overflow-scrolling:touch]',
      )}
    >
      {items.map(({ id, label }) => (
        <button
          key={id}
          onClick={() => scrollToSection(id)}
          className={cn(
            'shrink-0 whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold transition-all',
            active === id
              ? 'text-white'
              : isDark
                ? 'text-white/45 hover:text-white/75'
                : 'text-black/40 hover:text-black/65',
          )}
          style={active === id ? { backgroundColor: pointColor.hex } : {}}
        >
          {label}
        </button>
      ))}
    </nav>
  );
};

export default SiteSectionNav;
