/* Content for the homepage scroll-film (Film.tsx). Twelve clips, sunset to dawn,
   each flying into the next scene; the thirteenth scene holds on a drawn night sky. */

export type Layout = 'left' | 'right' | 'center' | 'split' | 'top';

export type Scene = {
  ch: number;
  time: string;
  tag: string;
  layout: Layout;
  h: string;
  p: string;
  soon?: boolean;
  act?: 'hint' | 'faq' | 'form';
  foot?: boolean;
  still?: boolean;
  len?: number;
  leave?: number;
  arrive?: number;
};

export const CHAPTERS = ['THE LEDGER', 'THE THREATS', 'THE TOOLS', 'DAWN', 'QUESTIONS', 'JOIN'];

export const FILM_FAQ: [string, string][] = [
  ['What is Q-Day?', 'The day a quantum computer becomes strong enough to break the locks most crypto wallets use today. No one knows exactly when it will come.'],
  ['Is my crypto at risk today?', 'Not from quantum computers yet. But wallets whose public key is already on the ledger would be the first targets, and moving takes time, so it is worth knowing where you stand early.'],
  ['What does AI have to do with it?', 'AI lets attackers read the whole ledger, find targets and act far faster than people can. qrypto watches for AI-driven attack patterns as well as quantum ones.'],
  ['Does qrypto hold my keys?', 'No. The wallet check only needs a public address, and the Panic Button follows a plan you set up and approve. qrypto never holds your keys.'],
  ['Which blockchains are covered?', 'Major chains, including Bitcoin, Ethereum, Solana and Tron, with more added over time.'],
  ['What will it cost?', 'The wallet check will be free. Pricing for Canary, the Panic Button and chain scores goes to the waitlist first.']
];

/* Each of scenes 1-12 plays clip N (0-indexed), which flies from that scene into the next;
   scene 13 (index 12) holds on the final sky. */
export const SCENES: Scene[] = [
  { ch: 0, time: 'SUNSET', tag: 'THE KEY', layout: 'left', h: 'Your crypto is only as safe as its <em>key</em>.', p: 'Every wallet is locked by a private key. Today’s computers can’t break it. qrypto helps keep it that way.', act: 'hint' },
  { ch: 0, time: 'DUSK', tag: 'THE LEDGER', layout: 'split', h: 'The ledger never forgets.', p: 'A blockchain is public forever. Many wallets have already written their public key there, for any person or machine to read.' },
  { ch: 1, time: 'NIGHT', tag: 'QUANTUM', layout: 'center', h: 'A new kind of computer is coming.', p: 'Quantum computers solve some maths problems that ordinary computers can’t. Some of that maths is what locks crypto wallets.' },
  { ch: 1, time: 'NIGHT', tag: 'AI', layout: 'split', h: 'AI makes attackers <em>faster</em>.', p: 'AI can read the whole ledger, list every exposed wallet and strike in seconds. qrypto watches for these AI-driven attacks, so you are not left reacting by hand.' },
  { ch: 1, time: 'MIDNIGHT', tag: 'Q-DAY', layout: 'top', h: 'On Q-Day, exposed keys can be cracked.', p: 'A strong enough quantum computer, guided by fast AI, could work out the private key behind an exposed wallet and empty it.' },
  { ch: 2, time: 'NIGHT', tag: 'WALLET CHECK', layout: 'left', soon: true, h: 'Check your wallets.', p: 'Paste a wallet address. No connecting, no signing. qrypto shows which wallets are safe, at risk or high risk, and what to do first.' },
  { ch: 2, time: 'NIGHT', tag: 'CANARY', layout: 'right', soon: true, h: 'Hear it <em>first</em>.', p: 'qrypto keeps alarm wallets that attackers would break first, and watches for AI-driven attack patterns. If either fires, you’re warned straight away.' },
  { ch: 2, time: 'NIGHT', tag: 'PANIC BUTTON', layout: 'left', soon: true, h: 'Your money moves before they do.', p: 'Set up an escape plan in advance. If a real attack starts, your crypto moves to a safe wallet on its own. qrypto never holds your keys.' },
  { ch: 2, time: 'LATE NIGHT', tag: 'INTEL AND SCORES', layout: 'center', soon: true, h: 'Know which chains are ready.', p: 'Plain-English news on quantum and AI risk, and a readiness score for every blockchain.' },
  { ch: 3, time: 'BEFORE DAWN', tag: 'MOVING TO SAFETY', layout: 'top', h: 'Move to quantum-safe, step by step.', p: 'As blockchains add quantum-safe wallets, qrypto shows what to move first and guides each step.' },
  { ch: 3, time: 'DAWN', tag: 'THE MORNING AFTER', layout: 'right', h: 'The night passes. The keys <em>hold</em>.', p: 'That is the whole idea: know early, hear it first, and move to safety before Q-Day.' },
  { ch: 4, time: 'MORNING', tag: 'QUESTIONS', layout: 'left', h: 'Asked before <em>Q-Day</em>.', p: 'Plain answers to what people ask us most.', act: 'faq', len: 3, leave: 0.62, arrive: 0.3 },
  { ch: 5, time: 'MORNING', tag: 'THE WAITLIST', layout: 'left', h: 'Be ready before it’s <em>needed</em>.', p: 'Join the waitlist and we’ll tell you when the wallet check opens. Funds, exchanges and wallet teams can ask for early access.', act: 'form', foot: true, len: 1.6, still: true }
];

export const CLIPS = 12;
export const FRAMES_PER_CLIP = 76; // 1600 x 900 webp, 15fps
export const SHEETS_PER_CLIP = Math.ceil(FRAMES_PER_CLIP / 4); // 4 frames per 2x2 sheet
