'use client';

import { useState, type FormEvent } from 'react';
import Lattice from './Lattice';

/*
  The waitlist form is not connected to a backend yet, so it says so honestly.
  To connect it, add a route handler (for example app/api/join/route.ts) that stores the email
  with your email provider, then POST to it from onSubmit below.
*/
export default function Join() {
  const [msg, setMsg] = useState('We never ask for your keys, seed phrase or passwords.');
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setMsg('Thanks. Sign-ups are not connected yet, so nothing was sent. Early access opens soon at qrypto.network.');
  };
  return (
    <section className="join band" id="join">
      <Lattice cx={0.5} cy={0.5} k={0.7} />
      <div className="wrap">
        <h2 className="rv">Be first in.</h2>
        <p className="rv d1" style={{ color: '#b9bfcc', fontSize: 19, marginTop: 16 }}>Early members get a free full check of their wallets.</p>
        <form className="jf rv d2" onSubmit={submit}>
          <label htmlFor="em" style={{ position: 'absolute', left: -9999 }}>Email</label>
          <input id="em" type="email" required placeholder="Your email" autoComplete="email" />
          <button className="btn pri" type="submit" style={{ minHeight: 52 }}>Join early access</button>
        </form>
        <p className="sm" role="status" style={{ color: '#9aa1b0', marginTop: 14 }}>{msg}</p>
      </div>
    </section>
  );
}
