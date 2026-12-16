'use client';
import { useEffect, useState } from 'react';
import { checkPwned } from '@/lib/hibp';

/**
 * Checks the password against Have I Been Pwned as the user types, 600 ms after
 * they stop. Only the first five characters of its SHA-1 hash leave the
 * browser. `pwned` is undefined until a check has finished.
 */
export function usePwnedCheck(password: string) {
  const [result, setResult] = useState<{ for: string; pwned: boolean } | null>(null);

  useEffect(() => {
    if (password.length < 8) return;
    let cancelled = false;
    const t = setTimeout(async () => {
      const pwned = await checkPwned(password);
      if (!cancelled) setResult({ for: password, pwned });
    }, 600);
    return () => {
      cancelled = true;
      clearTimeout(t);
    };
  }, [password]);

  const current = result && result.for === password ? result.pwned : undefined;
  return {
    pwned: password.length >= 8 ? current : undefined,
    checking: password.length >= 8 && current === undefined,
  };
}
