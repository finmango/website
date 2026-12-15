// Share: one filled button copies a link that holds every input; under it, a
// list with Save image (a story-sized picture) and whatever the screen adds.
import { useState, type ReactNode } from 'react';
import { shareImage, shareLink, type ShareCard } from '../lib/shareImage';
import { Icon } from './Icon';

export function ShareBar({ card, fileName, children }: { card: ShareCard; fileName: string; children?: ReactNode }) {
  const [msg, setMsg] = useState('');
  const [busy, setBusy] = useState(false);
  const link = async () => {
    const r = await shareLink(location.href, `${card.job} · NextStep`);
    setMsg(r === 'copied' ? 'Link copied. It opens this exact result.' : r === 'failed' ? 'Could not copy. Copy the address bar instead.' : '');
  };
  const image = async () => {
    setBusy(true);
    try {
      const r = await shareImage(card, fileName);
      setMsg(r === 'downloaded' ? 'Image saved. Post it as a story.' : '');
    } catch { setMsg('Could not make the image on this phone.'); }
    setBusy(false);
  };
  return (
    <div className="share thumb-zone">
      <button className="btn-primary" onClick={link}><Icon name="share" size={20} stroke={2} /> Share link</button>
      <div className="list">
        <button className="row" onClick={image} disabled={busy} aria-busy={busy}>
          <span className="row-main">{busy ? 'Making…' : 'Save image'}</span>
          <span className="row-icon"><Icon name="image" size={22} /></span>
        </button>
        {children}
      </div>
      <p className="fine" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}
