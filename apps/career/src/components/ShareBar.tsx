// Share: copy a link that holds every input, or save a story-sized image.
import { useState } from 'react';
import { shareImage, shareLink, type ShareCard } from '../lib/shareImage';
import { Icon } from './Icon';

export function ShareBar({ card, fileName }: { card: ShareCard; fileName: string }) {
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
    <div className="share">
      <div className="share-row">
        <button className="btn-ghost" onClick={link}><Icon name="share" size={20} /> Share link</button>
        <button className="btn-ghost" onClick={image} disabled={busy} aria-busy={busy}><Icon name="image" size={20} /> {busy ? 'Making…' : 'Save image'}</button>
      </div>
      <p className="fine" role="status" aria-live="polite">{msg}</p>
    </div>
  );
}
