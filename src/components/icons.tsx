import type { SVGProps } from 'react';

export function Logo(props: SVGProps<SVGSVGElement>) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      {...props}
    >
      <path d="M11 20A7 7 0 0 1 4 13" />
      <path d="M11 20A7 7 0 0 0 18 13" />
      <path d="M11 20V4" />
      <path d="M4 13C4 13 4 12 4 11C4 8.791 5.791 7 8 7" />
      <path d="M18 13C18 13 18 12 18 11C18 8.791 16.209 7 14 7" />
    </svg>
  );
}
