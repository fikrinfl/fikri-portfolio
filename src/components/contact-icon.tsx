const icons = {
  phone: (
    <path d="M6 3H4a2 2 0 0 0-2 2c0 9.3 7.7 17 17 17a2 2 0 0 0 2-2v-3l-5-2-2 2a15 15 0 0 1-7-7l2-2-2-5Z" />
  ),
  email: (
    <>
      <rect height="15" rx="2" width="20" x="2" y="4.5" />
      <path d="m3 6 9 7 9-7" />
    </>
  ),
  instagram: (
    <>
      <rect height="19" rx="5" width="19" x="2.5" y="2.5" />
      <circle cx="12" cy="12" r="4.5" />
      <circle cx="17.5" cy="6.5" fill="currentColor" r="1" stroke="none" />
    </>
  ),
  linkedin: (
    <path
      d="M3 8h4v13H3zM5 2a2.3 2.3 0 1 0 0 4.6A2.3 2.3 0 0 0 5 2M10 8h4v1.8c.8-1.4 2.2-2.1 3.8-2.1 3.3 0 4.2 2.3 4.2 5.5V21h-4v-7c0-1.7-.4-2.8-1.9-2.8S14 12.4 14 14v7h-4z"
      fill="currentColor"
      stroke="none"
    />
  ),
  behance: (
    <path
      d="M1 5h6c3 0 4.5 1.5 4.5 3.5 0 1.5-.7 2.4-1.9 3 1.7.5 2.5 1.8 2.5 3.4 0 2.7-2 4.1-5 4.1H1zm3 2.4v3.1h2.8c1.2 0 1.8-.5 1.8-1.6 0-1-.7-1.5-1.9-1.5zm0 5.3v3.9h3c1.4 0 2.1-.7 2.1-2s-.7-1.9-2.1-1.9zM15 5h6v1.7h-6zm8 9.7h-7.2c.1 1.5.9 2.5 2.4 2.5 1 0 1.8-.4 2.1-1.2h2.5c-.7 2.2-2.3 3.3-4.7 3.3-3.1 0-5.1-2.2-5.1-5.5 0-3 2-5.4 5.1-5.4 3.4 0 5 2.7 4.9 6.3m-7.2-1.8h4.4c-.2-1.5-.9-2.4-2.1-2.4s-2.1.9-2.3 2.4"
      fill="currentColor"
      fillRule="evenodd"
      stroke="none"
    />
  ),
};

export function ContactIcon({ name }: { name: string }) {
  const icon = icons[name.toLowerCase() as keyof typeof icons];
  if (!icon) {
    return null;
  }
  return (
    <svg
      aria-hidden="true"
      fill="none"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.8"
      viewBox="0 0 24 24"
    >
      {icon}
    </svg>
  );
}
