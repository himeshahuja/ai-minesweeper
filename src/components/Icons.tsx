export function Flag() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <path d="M6 3v18" stroke="currentColor" strokeWidth="2" strokeLinecap="square" />
      <path d="M7 4h11l-3 4 3 4H7z" fill="currentColor" />
    </svg>
  );
}

export function Mine() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="6" fill="currentColor" />
      <path
        d="M12 2.5v4M12 17.5v4M2.5 12h4M17.5 12h4M5.3 5.3l2.8 2.8M15.9 15.9l2.8 2.8M5.3 18.7l2.8-2.8M15.9 8.1l2.8-2.8"
        stroke="currentColor" strokeWidth="2" strokeLinecap="square"
      />
    </svg>
  );
}
