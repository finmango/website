// NextStep logo (rising steps into an arrow, in the Lagoon gradient) and the
// "powered by FinMango" lockup with FinMango's own wordmark.
import { useId } from 'react';
import { APP_NAME } from '../config';

export function LogoMark({ size = 32 }: { size?: number }) {
  const id = useId();
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <defs>
        <linearGradient id={id} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#0f766e" />
          <stop offset="1" stopColor="#1d4ed8" />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${id})`} />
      <g fill="none" stroke="#fff" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 37H18V29H26V21H33" />
        <path d="M28 12H38V22" />
        <path d="M37.5 12.5L30 20" />
      </g>
    </svg>
  );
}

export function Logo() {
  return (
    <span className="logo">
      <LogoMark />
      <span className="logo-word">{APP_NAME}</span>
    </span>
  );
}

const brand = (file: string) => `${import.meta.env.BASE_URL}brand/${file}`;

export function PoweredBy() {
  return (
    <a className="powered" href="https://www.finmango.org/" aria-label="Powered by FinMango">
      <span aria-hidden="true">powered by</span>
      <picture>
        <source srcSet={brand('finmango-on-dark.png')} media="(prefers-color-scheme: dark)" />
        <img src={brand('finmango-black.png')} alt="" width={64} height={25} />
      </picture>
    </a>
  );
}
