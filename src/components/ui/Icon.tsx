type Name = 'sites' | 'walks' | 'progress' | 'help' | 'close' | 'locate' | 'recenter' | 'plus' | 'minus' | 'chevron' | 'check' | 'directions' | 'heritage' | 'panel';
const paths: Record<Name, string> = {
  heritage: 'M3 9 12 3l9 6H3ZM5 10v9M9 10v9M15 10v9M19 10v9M3 20h18M2 22h20',
  panel: 'M3 5h18v14H3ZM9 5v14',
  sites: 'M10.5 17a6.5 6.5 0 1 0 0-13 6.5 6.5 0 0 0 0 13ZM16 16l4 4',
  walks: 'M5 5h1a3 3 0 0 1 0 6H5a3 3 0 0 0 0 6h12M14 14l3 3-3 3M5 3v4M3 5h4',
  progress: 'M8 4h12v16H4V4h4ZM8 4V2h8v2M8 12l2 2 5-5',
  help: 'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9a2.5 2.5 0 1 1 4 2c-1.5 1-1.5 2-1.5 3M12 17h.01',
  close: 'M6 6l12 12M18 6 6 18',
  locate: 'M12 19a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM12 2v3M12 19v3M2 12h3M19 12h3M12 12h.01',
  recenter: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M12 12h.01',
  plus: 'M12 5v14M5 12h14',
  minus: 'M5 12h14',
  chevron: 'm9 6 6 6-6 6',
  check: 'm5 12 4 4L19 6',
  directions: 'M4 11 12 3l8 8-8 9-8-9ZM9 13v-3h6M13 8l2 2-2 2',
};
export function Icon({ name }: { name: Name }) {
  return <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round"><path d={paths[name]} /></svg>;
}
