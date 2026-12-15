// NextStep logo: white steps rising into an arrow on a near-black tile, the
// arrow tip in the one accent colour (as CourtTally does with its ball). Next
// to it, the "powered by FinMango" lockup with FinMango's own wordmark.
import { APP_NAME } from '../config';

export function LogoMark({ size = 32 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" focusable="false">
      <rect width="48" height="48" rx="11" fill="var(--mark, #111113)" />
      <g fill="none" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M10 37H18V29H26V21H31" stroke="#fff" />
        <path d="M28 12H38V22M37.5 12.5L30 20" stroke="#4d8dff" />
      </g>
    </svg>
  );
}

export function Logo({ size = 32 }: { size?: number }) {
  return (
    <span className="logo">
      <LogoMark size={size} />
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
