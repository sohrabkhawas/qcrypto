import type { ChainKey } from './icons';

/* ---------- FAQ and plain-words glossary ---------- */

export const FAQ: [string, string][] = [
  ['Is my crypto in danger today?', 'No. Today’s computers cannot do this. But moving money safely takes time, so it is smart to start early.'],
  ['Will qrypto ever ask for my private key or seed phrase?', 'Never. We only look at public wallet addresses, which are safe to share. Anyone asking for your seed phrase is not us.'],
  ['Which blockchains will you cover?', 'Bitcoin, Ethereum and networks like it (BNB Chain, Base), and Solana first. Tron, XRP, Cardano, Cosmos, Sui and Polkadot follow.'],
  ['How much will it cost?', 'Checking your wallets will be free. Paid plans add instant alerts, Auto-protect and team features.']
];

export const WORDS: [string, string][] = [
  ['Quantum computer', 'A new kind of super-powerful computer. Future ones may be able to work out the secret key behind some crypto wallets.'],
  ['Wallet address', 'The public code you share so people can send you crypto. Safe to share.'],
  ['Private key', 'The secret that lets you spend your crypto. Never share it.'],
  ['The lock (public key)', 'Every wallet has a lock that matches its private key. When the lock is visible on the blockchain, a future quantum computer could study it.'],
  ['High risk', 'The lock has been visible since the wallet was created.'],
  ['At risk', 'The lock became visible when money was sent from the wallet.'],
  ['Safe for now', 'Only a scrambled version of the lock is visible.'],
  ['Future-proof', 'Uses a newer kind of lock that quantum computers are not expected to break.'],
  ['Early warning', 'Alarm wallets that are easier to break than normal ones. If one is emptied, we warn you.'],
  ['Auto-protect', 'A backup move you approve in advance. If a real attack starts, your money moves to safety by itself.']
];

/* ---------- Coming-soon pages ---------- */

export const SOON: Record<string, { title: string; body: string }> = {
  check: { title: 'Wallet check', body: 'Paste any wallet address and see its risk in seconds: high risk, at risk, safe for now or future-proof, with the reason in one sentence and what to do next. Then get a to-do list for all your wallets.' },
  warning: { title: 'Early warning', body: 'We will keep small amounts of crypto in alarm wallets that are easier to break than normal ones. If anyone empties one, attackers are getting stronger, and we warn you before your own wallets are in danger.' },
  protect: { title: 'Auto-protect', body: 'Approve a backup move once, in your own wallet. If a real attack is confirmed, your money moves to a safe wallet by itself. You can practise first. qrypto never sees or holds your keys.' },
  scores: { title: 'Chain scores', body: 'A score out of 100 for how ready each blockchain is to switch to future-proof wallets, updated as upgrades like BIP-360 move forward. Until then, read the latest in News.' }
};

/* ---------- Threat timeline ---------- */

export type ThreatTag = 'AI' | 'Quantum' | 'Both';
export const TAG_COLOR: Record<ThreatTag, string> = { AI: '#7d90ff', Quantum: '#ffa53a', Both: '#ff5a5f' };

export type ArtKind = 'collect' | 'ai' | 'fear' | 'old' | 'keys' | 'race';
export type ThreatItem =
  | { era: string; sub: string }
  | { tag: ThreatTag; art: ArtKind; h: string; p: string; w: string };

export const THREATS: ThreatItem[] = [
  { era: 'Now.', sub: 'Already happening' },
  { tag: 'Both', art: 'collect', h: 'Collect now, break later', p: 'Anyone can copy today’s blockchain data and private messages, then wait for a computer strong enough to unlock them.', w: 'Move money out of wallets whose lock is already visible.' },
  { tag: 'AI', art: 'ai', h: 'AI speeds up code-breaking', p: 'AI now helps find weak spots in encryption. This week one found a new attack on two newer lock types. Experts say it is far too costly to use.', w: 'Pick wallets and apps that update their security quickly.' },
  { era: 'Soon.', sub: 'The next few years' },
  { tag: 'Both', art: 'fear', h: 'Fear moves markets', p: 'Warnings alone can move prices, even when nothing is stolen. Bitcoin fell to its lowest since August 2024 after the December warning.', w: 'Make a plan early, so you never have to act in a panic.' },
  { tag: 'Quantum', art: 'old', h: 'Old coins targeted first', p: 'The first attackers would likely aim at wallets whose lock has been visible for years, such as many of the earliest bitcoins.', w: 'Check which of your wallets show their lock, and move those first.' },
  { era: 'Later.', sub: 'When large quantum computers arrive' },
  { tag: 'Quantum', art: 'keys', h: 'Keys worked out from locks', p: 'A large enough quantum computer could work out a private key from a visible lock, then empty the wallet.', w: 'Switch to future-proof wallets as soon as your blockchain offers them.' },
  { tag: 'Quantum', art: 'race', h: 'Payments raced in transit', p: 'When you send money, your lock shows for a few minutes. A very fast quantum computer might copy your key and send a rival payment first.', w: 'Upgrades that add future-proof signatures close this gap. Keep your wallet app updated.' }
];

/* Small looping SVG pictures for each threat card (decorative). */
export const ART: Record<ArtKind, () => string> = {
  collect: () => {
    let s = '<svg viewBox="0 0 300 120"><rect x="8" y="22" width="62" height="76" rx="12" fill="none" stroke="#ffffff30" stroke-width="2"/><g fill="#ffffff3a"><rect x="20" y="38" width="38" height="5" rx="2"/><rect x="20" y="50" width="28" height="5" rx="2"/><rect x="20" y="62" width="38" height="5" rx="2"/><rect x="20" y="74" width="22" height="5" rx="2"/></g>';
    for (let i = 0; i < 5; i++) s += `<rect class="a-flow" x="76" y="54" width="12" height="12" rx="3" fill="var(--c)" style="animation-delay:${(i * 0.64).toFixed(2)}s"/>`;
    s += '<rect x="222" y="12" width="72" height="96" rx="14" fill="#ffffff08" stroke="var(--c)" stroke-width="2"/>';
    for (let r = 0; r < 4; r++) for (let c = 0; c < 3; c++) s += `<rect class="a-fill" x="${234 + c * 17}" y="${24 + r * 20}" width="13" height="13" rx="3" fill="var(--c)" style="animation-delay:${((r * 3 + c) * 0.4).toFixed(1)}s"/>`;
    return s + '</svg>';
  },
  ai: () => {
    let s = '<svg viewBox="0 0 300 120">';
    for (let c = 0; c < 9; c++) for (let r = 0; r < 4; r++) s += `<rect class="a-cell" x="${12 + c * 31}" y="${6 + r * 28}" width="24" height="22" rx="5" fill="#ffffff12" style="animation-delay:${(c * 0.262 + r * 0.04).toFixed(2)}s"/>`;
    return s + '<rect class="a-scan" x="6" y="0" width="3" height="118" rx="1.5" fill="#7d90ff"/></svg>';
  },
  fear: () => '<svg viewBox="0 0 300 120"><path d="M6 104H294" stroke="#ffffff22" stroke-dasharray="4 6"/><path class="a-draw" d="M8 84L46 70L80 76L116 46L150 54L184 26L214 36L236 98L262 92L290 106" fill="none" stroke="var(--c)" stroke-width="3" stroke-linejoin="round" stroke-linecap="round"/><circle class="a-pulse" cx="290" cy="106" r="5" fill="var(--c)"/></svg>',
  old: () => {
    let s = '<svg viewBox="0 0 300 120"><circle class="a-ring" cx="30" cy="50" r="27" fill="none" stroke="var(--c)" stroke-width="2" stroke-dasharray="5 5"/>';
    for (let i = 0; i < 6; i++) s += `<circle class="a-coin" cx="${30 + i * 48}" cy="50" r="18" fill="#ffffff10" stroke="#ffffff30" stroke-width="2" style="animation-delay:${(i * 0.6).toFixed(1)}s"/><text x="${30 + i * 48}" y="98" text-anchor="middle" fill="#8a91a0" font-family="JetBrains Mono, monospace" font-size="11">${2009 + i}</text>`;
    return s + '</svg>';
  },
  keys: () => {
    let s = '<svg viewBox="0 0 300 120"><path d="M38 50V38a16 16 0 0 1 32 0v12" fill="none" stroke="var(--c)" stroke-width="4" stroke-linecap="round"/><rect x="26" y="50" width="56" height="46" rx="10" fill="color-mix(in srgb,var(--c) 22%,transparent)" stroke="var(--c)" stroke-width="2.5"/><circle cx="54" cy="70" r="5" fill="var(--c)"/><path d="M98 73H150" stroke="#ffffff44" stroke-width="2" stroke-dasharray="5 6"/><path d="M146 67l7 6-7 6" fill="none" stroke="#ffffff66" stroke-width="2"/>';
    const K = [[0, 0], [1, 0], [2, 0], [0, 1], [2, 1], [0, 2], [1, 2], [2, 2], [3, 1], [4, 1], [5, 1], [6, 1], [7, 1], [6, 2], [7, 2]];
    K.forEach((k, i) => { s += `<rect class="a-blk" x="${166 + k[0] * 16}" y="${50 + k[1] * 16}" width="13" height="13" rx="3" fill="var(--c)" style="animation-delay:${(i * 0.12).toFixed(2)}s"/>`; });
    return s + '</svg>';
  },
  race: () => '<svg viewBox="0 0 300 120"><path d="M20 40H282M20 90H282" stroke="#ffffff1f" stroke-width="2"/><path d="M282 18V112" stroke="#ffffff55" stroke-width="2" stroke-dasharray="4 5"/><text x="20" y="22" fill="#9aa1b0" font-family="Inter, sans-serif" font-size="12" font-weight="600">Your payment</text><text x="20" y="116" fill="#ff8a8e" font-family="Inter, sans-serif" font-size="12" font-weight="600">Copy made with your key</text><circle class="a-you" cx="24" cy="40" r="9" fill="#7d90ff"/><circle class="a-thief" cx="24" cy="90" r="9" fill="#ff5a5f"/></svg>'
};

/* ---------- News (newest first). Summaries in our own words, each linked to the original. ---------- */

export type NewsCat = 'Market' | 'Advisory' | 'Research' | 'Industry' | 'Protocol';
export type NewsItem = { date: string; big?: string; cat: NewsCat; ch: ChainKey[]; t: string; s: string; src: string; u: string };

export const NEWS_UPDATED = '4 December 2026';

export const NEWS: NewsItem[] = [
  { date: '4 Dec 2026', big: '04', cat: 'Market', ch: ['btc'], t: 'Bitcoin hovers near a two-year low after the AI and quantum scare', s: 'Bitcoin dropped below $51,000 on Thursday, its lowest price since August 2024, and stayed close to that level on Friday.', src: 'Bloomberg', u: 'https://www.bloomberg.com/news/articles/2026-12-04/bitcoin-hovers-around-two-year-low-after-ai-quantum-panic' },
  { date: '4 Dec 2026', cat: 'Market', ch: [], t: 'Coins with quantum protection rise while the market falls', s: 'Zcash climbed about 24% as traders looked for coins seen as safer from future quantum computers. NEAR also rose.', src: 'Stock Analysis, citing Reuters', u: 'https://stockanalysis.com/news/bitcoin-nears-50000-quantum-safe-tokens-rise/' },
  { date: '3 Dec 2026', cat: 'Industry', ch: [], t: 'Cloudflare moves its post-quantum deadline forward to 2027', s: 'The internet company will upgrade all its products and internal systems by the end of 2027, two years early, citing AI-driven research and the US warning.', src: 'The Crypto Times', u: 'https://www.cryptotimes.io/2026/12/03/cloudflare-speeds-cryptography-overhaul-after-nsas-post-quantum-alert/' },
  { date: '2 Dec 2026', cat: 'Advisory', ch: [], t: 'US security agencies: start upgrading your encryption now', s: 'The NSA, CISA and the White House cyber office said recent AI discoveries affect some encryption in use today. Amazon, Apple, Google, Microsoft and others backed the call.', src: 'CNBC', u: 'https://www.cnbc.com/2026/12/02/nsa-post-quantum-cryptography-ai-risk.html' },
  { date: '1 Dec 2026', cat: 'Research', ch: [], t: 'An AI found a new attack on two “future-proof” lock types', s: 'Anthropic said unreleased Claude models found a new way to attack the maths behind ML-KEM and ML-DSA, two of the new post-quantum standards.', src: 'Axios', u: 'https://www.axios.com/2026/12/01/ai-anthropic-encryption-quantum-agility' },
  { date: '1 Dec 2026', cat: 'Research', ch: [], t: 'Reviewers: the new attack needs “galactic” computing power', s: 'A new group of cryptographers found it needs far more computing than older attacks that are already out of reach, so it is no practical threat today.', src: 'GovInfoSecurity', u: 'https://www.govinfosecurity.com/anthropic-discovers-post-quantum-cryptography-attack-a-33561' },
  { date: '3 Nov 2026', cat: 'Industry', ch: [], t: 'Coinbase CEO: quantum, not AI, is the bigger long-term threat', s: 'Brian Armstrong said powerful quantum computers are a matter of when, not if, as Coinbase starts upgrading its systems.', src: 'The Quantum Insider', u: 'https://thequantuminsider.com/2026/11/03/when-not-if-coinbase-chief-sees-quantum-not-ai-as-the-biggest-threat-to-crypto/' },
  { date: '30 Sep 2026', cat: 'Industry', ch: [], t: 'Cloudflare to issue post-quantum website certificates in early 2027', s: 'Cloudflare plans to become a certificate authority and issue a lighter post-quantum certificate type from the first quarter of 2027.', src: 'Help Net Security', u: 'https://www.helpnetsecurity.com/2026/09/30/cloudflare-certificate-authority-2027/' },
  { date: '15 Apr 2026', cat: 'Protocol', ch: ['btc'], t: 'BIP-361 proposes a phased sunset for old Bitcoin signatures', s: 'The draft would first block payments to quantum-vulnerable addresses, then freeze coins that never move to safer ones. The authors say over a third of bitcoin has a visible lock.', src: 'The Block', u: 'https://www.theblock.co/news/ecosystems/2026-04-15-bitcoin-researchers-propose-phased-sunset-of-legacy-signatures-to-address-quantum-risks-397556' },
  { date: '3 Apr 2026', cat: 'Research', ch: ['btc'], t: 'Google paper: a future machine could crack Bitcoin’s lock in minutes', s: 'Google Quantum AI described a hypothetical 500,000-qubit machine that could break Bitcoin’s signature maths in under nine minutes. No such machine exists today.', src: 'The Quantum Insider', u: 'https://thequantuminsider.com/2026/04/03/coinbase-ceo-addresses-quantum-threat-to-cryptocurrencies/' },
  { date: '14 Jan 2026', cat: 'Industry', ch: [], t: 'Project Eleven raises $20 million to prepare crypto for quantum', s: 'The start-up raised funding to build tools that help digital-asset companies move to quantum-safe security.', src: 'The Quantum Insider', u: 'https://thequantuminsider.com/2026/01/14/project-eleven-raises-20-million-to-prepare-digital-asset-infrastructure-for-the-quantum-era/' }
];

export const NEWS_CATS: ('All' | NewsCat)[] = ['All', 'Market', 'Advisory', 'Research', 'Industry', 'Protocol'];

/* ---------- Expert views. pos = our reading of each source: 0 = act now, 100 = plenty of time. ---------- */

export type Expert = { ini: string; n: string; r: string; inst?: boolean; pos: number; t: string; q?: string; src: string; d: string; u: string };

export const EXPERTS: Expert[] = [
  { ini: 'VB', n: 'Vitalik Buterin', r: 'Co-founder, Ethereum', pos: 7, t: 'Puts the chance of quantum computers breaking today’s crypto before 2030 at about one in five, with 2040 more likely. Ethereum should start preparing now.', q: 'About a 20% chance', src: 'Cointelegraph', d: 'Dec 2025', u: 'https://cointelegraph.com/magazine/why-vitalik-believes-quantum-computing-could-break-ethereum-s-cryptography-sooner-than-expected' },
  { ini: 'CF', n: 'Cloudflare', r: 'Internet infrastructure', inst: true, pos: 15, t: 'Moved its own deadline to be fully post-quantum from 2029 to the end of 2027, citing AI-driven research and the US government warning.', src: 'The Crypto Times', d: '3 Dec 2026', u: 'https://www.cryptotimes.io/2026/12/03/cloudflare-speeds-cryptography-overhaul-after-nsas-post-quantum-alert/' },
  { ini: 'JL', n: 'Jameson Lopp', r: 'Co-founder, Casa', pos: 29, t: 'Sees no near-term quantum threat to Bitcoin, but says changing the protocol and moving everyone’s funds could easily take 5 to 10 years.', q: 'Hope for the best, but prepare for the worst.', src: 'Bitcoinist', d: 'Dec 2025', u: 'https://bitcoinist.com/bitcoins-post-quantum-shift-could-take-a-decade-crypto-exec-says/' },
  { ini: 'BA', n: 'Brian Armstrong', r: 'CEO, Coinbase', pos: 36, t: 'Sees quantum, not AI, as the bigger long-term threat to crypto security, and says Coinbase is upgrading its systems.', q: 'When, not if.', src: 'The Quantum Insider', d: '3 Nov 2026', u: 'https://thequantuminsider.com/2026/11/03/when-not-if-coinbase-chief-sees-quantum-not-ai-as-the-biggest-threat-to-crypto/' },
  { ini: 'BR', n: 'BlackRock', r: 'Asset manager, iShares Bitcoin Trust', inst: true, pos: 52, t: 'Added a detailed warning to its Bitcoin ETF filing that quantum computing could one day make Bitcoin’s cryptography ineffective.', src: 'Cointelegraph', d: 'May 2025', u: 'https://cointelegraph.com/news/blackrock-flags-quantum-computing-as-risk-for-bitcoin-etfs' },
  { ini: 'GS', n: 'Grayscale', r: 'Digital asset manager', inst: true, pos: 72, t: 'Called quantum a “red herring” for crypto prices in 2026, but says most blockchains will eventually need post-quantum upgrades.', src: 'Decrypt', d: 'Dec 2025', u: 'https://decrypt.co/352459/quantum-computing-bitcoin-crypto-prices-2026-grayscale' },
  { ini: 'AB', n: 'Adam Back', r: 'CEO, Blockstream', pos: 91, t: 'Thinks a real quantum threat is probably 20 to 40 years away, yet says Bitcoin should build optional upgrades now, because planned change beats a crisis.', q: 'Preparation is key.', src: 'Cointelegraph', d: 'Apr 2026', u: 'https://cointelegraph.com/news/bitcoiners-should-prepare-quantum-now-adam-back' }
];

export const stance = (p: number): [0 | 1 | 2, string] =>
  p < 25 ? [0, 'Act now'] : p < 60 ? [1, 'Prepare steadily'] : [2, 'Plenty of time, still prepare'];
