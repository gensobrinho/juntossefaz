import { useEffect, useState } from 'react';

const getRemaining = (isoDate: string) => Math.max(0, Date.parse(isoDate) - Date.now());

export function useCountdown(expiresAt: string): string {
  const [remaining, setRemaining] = useState(() => getRemaining(expiresAt));

  useEffect(() => {
    setRemaining(getRemaining(expiresAt));
    const timer = window.setInterval(() => setRemaining(getRemaining(expiresAt)), 1000);
    return () => window.clearInterval(timer);
  }, [expiresAt]);

  const seconds = Math.floor(remaining / 1000);
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${hours > 0 ? `${hours}:` : ''}${pad(minutes)}:${pad(seconds % 60)}`;
}
