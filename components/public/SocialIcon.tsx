function IconFrame({ children }: { children: React.ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      fill="none"
      viewBox="0 0 24 24"
      xmlns="http://www.w3.org/2000/svg"
    >
      {children}
    </svg>
  );
}

export function SocialIcon({ label }: { label: string }) {
  if (label === "Facebook") {
    return (
      <IconFrame>
        <path
          d="M14 8.5V6.8c0-1 .7-1.3 1.2-1.3H18V2h-3.1C11.5 2 10 4.1 10 6.6v1.9H7V12h3v10h4V12h3.2l.5-3.5H14Z"
          fill="currentColor"
        />
      </IconFrame>
    );
  }

  if (label === "Instagram") {
    return (
      <IconFrame>
        <rect height="16" rx="4" stroke="currentColor" strokeWidth="2" width="16" x="4" y="4" />
        <circle cx="12" cy="12" r="3.5" stroke="currentColor" strokeWidth="2" />
        <circle cx="17.5" cy="6.5" fill="currentColor" r="1" />
      </IconFrame>
    );
  }

  return (
    <IconFrame>
      <path d="M6.5 9.5V19M6.5 5.5v.1M10.5 19v-9.5M10.5 13.5c.8-2.7 7-3.4 7 1.3V19" stroke="currentColor" strokeLinecap="round" strokeWidth="2.5" />
    </IconFrame>
  );
}
