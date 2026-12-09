'use client';

import { useState } from 'react';
import styles from './Codex.module.css';

export default function TeamsForm() {
  const [msg, setMsg] = useState('');

  const onSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const em = form.elements.namedItem('email') as HTMLInputElement;
    const org = form.elements.namedItem('org') as HTMLSelectElement;
    const email = em.value.trim();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setMsg('Please enter a valid work email address.'); em.focus(); return; }
    setMsg('Sending…');
    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ email, orgType: org?.value })
      });
      const data = await res.json();
      if (!res.ok) { setMsg(data.error || 'Could not send that. Please try again.'); return; }
      setMsg('Thanks — we’ll be in touch.');
      form.reset();
    } catch {
      setMsg('Could not reach the server. Please try again shortly.');
    }
  };

  return (
    <form className={styles.teamsForm} onSubmit={onSubmit}>
      <p>Talk to us</p>
      <label htmlFor="teams-email">Work email
        <input id="teams-email" name="email" type="email" placeholder="you@exchange.com" />
      </label>
      <label htmlFor="teams-org">Organisation type
        <select id="teams-org" name="org">
          <option>Exchange or custodian</option>
          <option>Investment fund or treasury</option>
          <option>Wallet app or blockchain team</option>
          <option>Other</option>
        </select>
      </label>
      <button type="submit">Send</button>
      <p className={styles.teamsMsg} role="status">{msg}</p>
    </form>
  );
}
