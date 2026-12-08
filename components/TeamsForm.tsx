'use client';

import { useState } from 'react';
import styles from './Codex.module.css';

export default function TeamsForm() {
  const [msg, setMsg] = useState('');

  const onSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const em = e.currentTarget.elements.namedItem('email') as HTMLInputElement;
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em.value.trim())) { setMsg('Please enter a valid work email address.'); em.focus(); return; }
    setMsg('Prototype: this form isn’t connected yet, so nothing was sent.');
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
