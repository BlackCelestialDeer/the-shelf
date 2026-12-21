import type { JSX, SVGAttributes } from 'preact';

type P = { size?: number; strokeWidth?: number } & SVGAttributes<SVGSVGElement>;

function Icon({ size = 22, strokeWidth = 1.8, children, ...rest }: P & { children: JSX.Element | JSX.Element[] }) {
  return (
    <svg aria-hidden="true" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width={strokeWidth} stroke-linecap="round" stroke-linejoin="round" style={{ flex: 'none' }} {...rest}>
      {children}
    </svg>
  );
}

export const BookIcon = (p: P) => <Icon {...p}><path d="M12 6.5C10 5 7 4.5 3.5 4.8v13.4c3.5-.3 6.5.2 8.5 1.7 2-1.5 5-2 8.5-1.7V4.8C17 4.5 14 5 12 6.5zM12 6.5v13.4" /></Icon>;
export const HeadphonesIcon = (p: P) => <Icon {...p}><path d="M4 15v-3a8 8 0 0 1 16 0v3" /><path d="M4 15a2 2 0 0 1 2-2h1v7H6a2 2 0 0 1-2-2zM20 15a2 2 0 0 0-2-2h-1v7h1a2 2 0 0 0 2-2z" /></Icon>;
export const CheckIcon = (p: P) => <Icon strokeWidth={2.2} {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></Icon>;
export const PlusIcon = (p: P) => <Icon {...p}><path d="M12 5v14M5 12h14" /></Icon>;
export const ChevronDownIcon = (p: P) => <Icon strokeWidth={2} {...p}><path d="M7 10l5 5 5-5" /></Icon>;
export const ChevronLeftIcon = (p: P) => <Icon strokeWidth={2} {...p}><path d="M15 5l-7 7 7 7" /></Icon>;
export const ChevronRightIcon = (p: P) => <Icon strokeWidth={2} {...p}><path d="M9 5l7 7-7 7" /></Icon>;
export const MoreIcon = (p: P) => <Icon strokeWidth={3} {...p}><path d="M6 12h.01M12 12h.01M18 12h.01" /></Icon>;
export const SearchIcon = (p: P) => <Icon strokeWidth={2} {...p}><circle cx="11" cy="11" r="6.5" /><path d="M20 20l-4.2-4.2" /></Icon>;
export const CloseIcon = (p: P) => <Icon strokeWidth={2} {...p}><path d="M6 6l12 12M18 6L6 18" /></Icon>;
export const SortIcon = (p: P) => <Icon strokeWidth={2} {...p}><path d="M8 4v16M8 4L4.5 7.5M8 4l3.5 3.5M16 20V4M16 20l-3.5-3.5M16 20l3.5-3.5" /></Icon>;
export const ShelfIcon = (p: P) => <Icon {...p}><path d="M5 4v14M9 4v14M13.5 5l3.5 13M3 20h18" /></Icon>;
export const BookmarkIcon = (p: P) => <Icon {...p}><path d="M6.5 4h11v16l-5.5-4-5.5 4z" /></Icon>;
export const GearIcon = (p: P) => <Icon {...p}><circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z" /></Icon>;
export const PlayIcon = (p: P) => <Icon {...p}><path d="M7 5l12 7-12 7z" /></Icon>;

export function FormatIcon({ of, ...p }: Omit<P, 'format'> & { of: 'read' | 'listen' | null }) {
  return of === 'listen' ? <HeadphonesIcon {...p} /> : <BookIcon {...p} />;
}
