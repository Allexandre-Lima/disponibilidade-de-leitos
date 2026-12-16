'use client';
import { useEffect, useState } from 'react';

const base = process.env.NEXT_PUBLIC_BASE_PATH || '';

/**
 * Mostra a logo do hospital quando o arquivo existe em public/logos.
 * Até lá (ou se o arquivo faltar), mostra a sigla e o nome.
 */
export default function Logo({ src, sigla, nome }: { src: string; sigla: string; nome: string }) {
  const [ok, setOk] = useState(false);
  const url = base ? `${base}/${src}` : src;
  useEffect(() => {
    const img = new Image();
    img.onload = () => setOk(img.naturalWidth > 0);
    img.onerror = () => setOk(false);
    img.src = url;
  }, [url]);
  if (ok) {
    return (
      <span className="logo">
        <img src={url} alt={nome} />
      </span>
    );
  }
  return (
    <span className="logo-fallback" role="img" aria-label={nome}>
      <b>{sigla}</b>
      <span>{nome}</span>
    </span>
  );
}
