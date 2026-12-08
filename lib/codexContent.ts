/* Content for the four codex pages (How it works, News, Expert views, Privacy),
   ported verbatim from the qrypto "night before Q-Day" design. */

import type { ReactNode } from 'react';

export const ROMAN = ['I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI', 'XII'];

export type Hero = { seed: number; kick: string; title: string; lead: string; img: string; alt: string; cap: string; meta?: ReactNode };

export const HOW_HERO: Hero = {
  seed: 7,
  kick: 'I · HOW IT WORKS',
  title: 'How qrypto <em>works</em>',
  lead: 'Crypto wallets are locked with maths that today’s computers cannot break. Quantum computers, helped by fast AI, may one day break some of it. qrypto shows you which of your wallets would be exposed, warns you early, and helps you move before that day comes.',
  img: 'lens',
  alt: 'A scholar’s hand holding a brass magnifying lens over coin purses',
  cap: 'THE LENS · FROM SCENE VI'
};

export const RISK_LEVELS: { cls: 'r-hi' | 'r-mid' | 'r-ok'; tag: string; h: string; p: string }[] = [
  { cls: 'r-hi', tag: 'HIGH RISK', h: 'Key shown from the start', p: 'Some wallet types put the public key on the blockchain the moment they receive coins, including the oldest bitcoin addresses and newer Taproot ones.' },
  { cls: 'r-mid', tag: 'AT RISK', h: 'Key shown when you spent', p: 'Most wallets hide the key until you send from them. Once you have spent from an address, its key is public, and any coins left there are exposed.' },
  { cls: 'r-ok', tag: 'SAFE FOR NOW', h: 'Key still hidden', p: 'Wallets that have only ever received coins keep their key hidden behind a hash. These are much harder targets, as long as they stay unspent.' }
];

export const TOOLS: { img: string; title: string; body: string; alt: string }[] = [
  { img: 'lens', title: 'Wallet check', body: 'Paste a wallet address. No connecting your wallet and no signing. qrypto shows whether each wallet is safe for now, at risk or high risk, and what to do first.', alt: 'A brass lens over coin purses' },
  { img: 'canary', title: 'Canary', body: 'Alarm wallets that an attacker would try to break first, plus a watch for AI-driven attack patterns. If either fires, you hear about it straight away.', alt: 'A canary in a gilded cage' },
  { img: 'coins', title: 'Panic Button', body: 'An escape plan you set up and approve in advance. If a confirmed attack starts, your crypto moves to a safe wallet on its own. qrypto never holds your keys.', alt: 'A cabinet of token medallions' },
  { img: 'starchart', title: 'Intel and chain scores', body: 'Plain-English news on quantum and AI risk, and a readiness score for each blockchain, so you know which chains are preparing and which are not.', alt: 'Astronomers over a chart of token stars' }
];

export const MOVE_STEPS: [string, string][] = [
  ['Check', 'Find out which wallets are high risk, at risk or safe for now.'],
  ['Plan', 'Get a short to-do list: what to move first, and where.'],
  ['Prepare', 'Set up your Panic Button escape plan while things are calm.'],
  ['Move', 'As your chain adds quantum-safe wallets, move step by step, with qrypto checking each move.']
];

export const NEVER_DO: [string, string][] = [
  ['Hold your keys', 'The Panic Button follows your own plan; your keys stay yours.'],
  ['Ask for a seed phrase', 'Never, for any reason, in any channel.'],
  ['Ask you to connect', 'The wallet check only needs a public address.'],
  ['Ask you to send funds', 'Not "for safekeeping", not for "verification", not ever.']
];

/* ---------- For funds and exchanges (merged into How it works) ---------- */

export const TEAMS_BADGE = 'Merged in from the "For teams" page';
export const TEAMS_LEAD = 'Built on the same engine as the four public tools, with the controls and reporting teams need.';
export const TEAMS_FEATURES: string[] = ['Portfolio exposure', 'Deposit-address scoring API', 'Canary feeds', 'Panic Button SDK', 'Chain readiness ratings', 'Advisory'];
export const TEAMS_PROCESS: string[] = ['Exposure review', 'Plan', 'Report'];

/* ---------- News (sourced; summaries are qrypto's own words) ---------- */

export type NewsCat = 'Bitcoin' | 'Ethereum' | 'AI' | 'Policy' | 'Industry';
export type NewsItem = { date: string; cat: NewsCat; title: string; body: string; src: string; url: string };

export const INTEL_HERO: Hero = {
  seed: 23,
  kick: 'III · INTEL',
  title: 'Quantum and AI risk, <em>in order</em>',
  lead: 'What is happening, and what the people building crypto say about it — one dated feed instead of two pages. Every item links to its original report.',
  img: 'telescope',
  alt: 'An astronomer at a brass telescope in a domed observatory at night',
  cap: 'THE OBSERVATORY · SCENE V'
};

export const WALLET_CHECK_HERO: Hero = {
  seed: 41,
  kick: 'II · WALLET CHECK',
  title: 'Is your wallet <em>exposed</em>?',
  lead: 'Scan a wallet you hold for quantum exposure and known threats, or check an address before you pay it. Each flag comes with a plain explanation of why it matters and what to do next.',
  img: 'lens',
  alt: 'A scholar’s hand holding a brass magnifying lens over coin purses',
  cap: 'THE LENS · FROM SCENE VI'
};

export const NEWS: NewsItem[] = [
  { date: '2026-12-07', cat: 'Industry', title: 'Nine firms form a Bitcoin Security Consortium', body: 'Coinbase, BlackRock, Fidelity, Anchorage Digital, ARK Invest, Block, Blockstream, Galaxy and Strategy said they will help fund, test and roll out quantum-resistant signatures. Fortune noted it could not immediately verify the statement.', src: 'Fortune', url: 'https://fortune.com/2026/12/07/bitcoin-report-push-quantum-concerns-blackrock-fidelity' },
  { date: '2026-12-07', cat: 'Bitcoin', title: 'Saylor: prepare, don’t evacuate', body: 'Strategy’s executive chair said nobody has publicly shown that AI or quantum computing can break bitcoin’s signatures. He backs quantum-resistant options but opposes freezing anyone’s coins.', src: 'The Motley Fool', url: 'https://www.fool.com/investing/2026/12/07/billionaire-michael-saylor-just-pushed-back-on-concerns-that-quantum-computing-or-artificial-intelligence-could-break-bitcoin-s-cryptography/' },
  { date: '2026-12-06', cat: 'Industry', title: 'Binance moves customer bitcoin to fresh addresses', body: 'The exchange is moving bitcoin it holds offline for customers to new addresses whose keys have never been public, and is setting aside at least $10 million for post-quantum research.', src: 'Fortune', url: 'https://fortune.com/2026/12/07/bitcoin-report-push-quantum-concerns-blackrock-fidelity' },
  { date: '2026-12-05', cat: 'AI', title: 'OpenAI and Anthropic confirm AI-found cryptography weaknesses', body: 'Researchers at both companies, testing unreleased models, separately found long-standing weaknesses in some internet cryptography and reported them to the US government. They say there is no immediate public threat, that NIST’s post-quantum standards are not affected, and that they are moving their own migration to the first half of 2027.', src: 'OpenAI', url: 'https://openai.com/index/joint-statement-recent-advances-cryptography/' },
  { date: '2026-12-04', cat: 'Bitcoin', title: 'Bitcoin falls below $43,000', body: 'The sell-off took bitcoin to its lowest level in nearly three years. No quantum computer has been publicly shown to be powerful enough to break bitcoin’s cryptography.', src: 'Yahoo Finance', url: 'https://finance.yahoo.com/markets/crypto/article/bitcoin-plunges-below-43000-as-quantum-computing-fears-mount-235705075.html' },
  { date: '2026-12-03', cat: 'Bitcoin', title: 'Bitcoin developers set a January deadline', body: 'Nine developers made post-quantum signatures their top priority and plan to draft proposals by the end of January 2027. They said they know of no concrete attacks.', src: 'Forbes', url: 'https://www.forbes.com/sites/murtuza-merchant/2026/12/07/bitcoin-quantum-panic-splits-crypto-over-the-math-meant-to-save-it/' },
  { date: '2026-12-03', cat: 'Industry', title: 'Coinbase calls a "Code Red"', body: 'Chief executive Brian Armstrong made post-quantum protection the company’s top priority through year-end, while saying there is no immediate threat. He said most bitcoin in Coinbase custody already sits at addresses whose keys are not public.', src: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/news/coinbase-armstrong-code-red-quantum' },
  { date: '2026-12-02', cat: 'Policy', title: 'NSA urges an immediate move to post-quantum cryptography', body: 'The agency told owners of national security systems to speed up the switch. A same-day joint statement from the NSA, CISA and the White House cyber office said recent AI-assisted advances were not an immediate, widespread threat.', src: 'Forbes', url: 'https://www.forbes.com/sites/murtuza-merchant/2026/12/07/bitcoin-quantum-panic-splits-crypto-over-the-math-meant-to-save-it/' },
  { date: '2026-08-10', cat: 'Ethereum', title: 'Ethereum’s updated roadmap puts quantum safety up front', body: 'Vitalik Buterin said the revised "Strawmap" treats quantum safety and strong privacy as core priorities through 2029.', src: 'The Block', url: 'https://theblock.co/news/ecosystems/2026-08-10-vitalik-buterin-privacy-quantum-resistance-front-and-center-ethereum-latest-roadmap-411298' },
  { date: '2026-04-15', cat: 'Bitcoin', title: 'BIP-361 proposes retiring old signature types', body: 'The draft builds on BIP-360. Three years after a quantum-resistant address type activates, it would stop new coins being sent to vulnerable address formats.', src: 'Cointelegraph', url: 'https://cointelegraph.com/news/bitcoin-devs-and-researchers-propose-freezing-quantum-vulnerable-coins-bip-361' },
  { date: '2026-02-26', cat: 'Ethereum', title: 'Buterin maps four areas to make quantum-safe', body: 'His roadmap names validator signatures, data storage, user account signatures and zero-knowledge proofs as the parts of Ethereum that must change.', src: 'Cointelegraph', url: 'https://cointelegraph.com/news/vitalik-proposes-4-fixes-quantum-resistance-roadmap-for-ethereum' },
  { date: '2026-02-11', cat: 'Bitcoin', title: 'BIP-360 joins the official proposal list', body: 'It adds a new output type, Pay-to-Merkle-Root, that removes Taproot’s quantum-vulnerable key path. Being merged documents the proposal; it is still a draft and has not been activated.', src: 'crypto.news', url: 'https://crypto.news/bitcoin-is-going-quantum-proof-inside-bip-360-and-the-migration/' },
  { date: '2024-08-13', cat: 'Policy', title: 'NIST publishes the first post-quantum standards', body: 'FIPS 203, 204 and 205 set out quantum-resistant methods for encryption and digital signatures. NIST urged system administrators to start moving to them as soon as possible.', src: 'NIST', url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' }
];

export const NEWS_CATS: ('All' | NewsCat)[] = ['All', 'Bitcoin', 'Ethereum', 'AI', 'Policy', 'Industry'];
export const NEWS_UPDATED = '8 Dec 2026';

/* ---------- Expert views (public statements; no affiliation) ---------- */

export type ViewKind = 'Act now' | 'Calm, but acting' | 'Institution';
export type ExpertQuote = { name: string; role: string; date: string; view: ViewKind; quote: string; para: string; src: string; url: string };

export const EXPERT_VIEWS: ExpertQuote[] = [
  { name: 'Brian Armstrong', role: 'Co-founder and CEO, Coinbase', date: '3 Dec 2026', view: 'Calm, but acting', quote: 'there is no immediate threat and Coinbase and cryptocurrency are safe', para: 'He still called a company-wide "Code Red" to speed up post-quantum protections.', src: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/news/coinbase-armstrong-code-red-quantum' },
  { name: 'Michael Saylor', role: 'Executive chair, Strategy', date: 'Dec 2026', view: 'Calm, but acting', quote: 'When a hurricane is far offshore, the rational response is to prepare, not evacuate.', para: 'Supports quantum-resistant options for bitcoin; opposes freezing anyone’s coins.', src: 'The Motley Fool', url: 'https://www.fool.com/investing/2026/12/07/billionaire-michael-saylor-just-pushed-back-on-concerns-that-quantum-computing-or-artificial-intelligence-could-break-bitcoin-s-cryptography/' },
  { name: 'Michal Pospieszalski', role: 'AmericanFortress', date: 'Dec 2026', view: 'Act now', quote: 'There’s nothing to harvest now and decrypt later. The exposure is already there.', para: 'On why public blockchains differ from encrypted messages: exposed keys are already public.', src: 'Forbes', url: 'https://www.forbes.com/sites/murtuza-merchant/2026/12/07/bitcoin-quantum-panic-splits-crypto-over-the-math-meant-to-save-it/' },
  { name: 'Adam Back', role: 'CEO, Blockstream', date: 'Apr 2026', view: 'Calm, but acting', quote: 'essentially lab experiments', para: 'His description of today’s quantum computers. He still urged building optional quantum-resistant upgrades now, so holders have time to migrate.', src: 'CoinDesk', url: 'https://www.coindesk.com/tech/2026/04/16/bitcoin-s-quantum-debate-splits-as-adam-back-pushes-optional-upgrades-over-forced-freeze' },
  { name: 'Nic Carter', role: 'Partner, Castle Island Ventures', date: '4 Dec 2026', view: 'Act now', quote: '', para: 'Argues bitcoin has moved too slowly on quantum readiness and blames resistance to faster upgrades for leaving it exposed.', src: 'Cryptopolitan', url: 'https://www.cryptopolitan.com/nic-carter-blames-adam-back-bitcoin-quantum/' },
  { name: 'Vitalik Buterin', role: 'Co-founder, Ethereum', date: 'Feb 2026', view: 'Calm, but acting', quote: 'the chain keeps chugging along', para: 'On what happens if quantum computers arrive suddenly: Ethereum would lose its finality guarantee but keep running, while the roadmap replaces vulnerable cryptography.', src: 'Stocktwits', url: 'https://stocktwits.com/news-articles/markets/cryptocurrency/ethereum-will-keep-chugging-even-if-quantum-computers-arrive-early/cZTGJtORIbF' },
  { name: 'Hunter Beast', role: 'Co-author, BIP-360', date: 'Feb 2026', view: 'Act now', quote: 'a first step in a larger set of quantum-resistance proposals', para: 'On BIP-360: the new output type is a foundation, and full protection will need later upgrades.', src: 'Bitcoin Magazine', url: 'https://bitcoinmagazine.com/news/bitcoin-advances-toward-quantum-resistance' },
  { name: 'OpenAI and Anthropic', role: 'Joint statement', date: '5 Dec 2026', view: 'Institution', quote: '', para: 'Their unreleased models found long-standing weaknesses in some internet cryptography. They say there is no immediate threat, NIST’s post-quantum standards are unaffected, and they back a faster move to them.', src: 'OpenAI', url: 'https://openai.com/index/joint-statement-recent-advances-cryptography/' },
  { name: 'NIST', role: 'US National Institute of Standards and Technology', date: 'Aug 2024', view: 'Institution', quote: '', para: 'Published the first post-quantum standards and encouraged system administrators to begin moving to them as soon as possible, because full integration takes time.', src: 'NIST', url: 'https://www.nist.gov/news-events/news/2024/08/nist-releases-first-3-finalized-post-quantum-encryption-standards' }
];

export const EXPERT_VIEW_KINDS: ('All' | ViewKind)[] = ['All', 'Act now', 'Calm, but acting', 'Institution'];

/* ---------- Privacy (draft) ---------- */

export const PRIVACY_HERO: Hero = {
  seed: 59,
  kick: 'IV · PRIVACY',
  title: 'Privacy, <em>plainly</em>',
  lead: 'We collect as little as we can, never ask for keys, and never sell what we hold. Here is the detail.',
  img: 'lattice',
  alt: 'A glowing cobalt cube being placed inside a gold lattice pavilion',
  cap: 'THE LATTICE · SCENE X'
};

export const PRIVACY_SECTIONS: [string, string][] = [
  ['Who we are', 'qrypto (qrypto.network) is building tools that show crypto holders their exposure to quantum and AI-driven attacks. Before launch, this site only runs a waitlist.'],
  ['What we collect', '<ul><li><b>Waitlist:</b> your email address and the type of holder you say you are.</li><li><b>Site visits:</b> the basic technical records any web host keeps, such as IP address and browser type, for security and reliability.</li><li><b>Wallet check:</b> the public wallet addresses you choose to paste. These are public on the blockchain already. Checking a payment address sends it to a threat-intelligence provider; scanning your own wallet also sends it to public blockchain explorers, to look up its transaction history and balance. No private key, seed phrase or password is ever requested or sent.</li></ul>The wallet check never asks you to connect a wallet or sign anything.'],
  ['How we use it', 'To send you launch news and early-access invitations you asked for, to keep the site secure, and, once tools launch, to show you results for the addresses you check. We do not sell personal information, and we do not use it for advertising.'],
  ['Who we share it with', 'Only service providers that help run the site, such as our hosting and email providers, under contracts that limit what they may do with it. We share information with authorities only when the law requires it.'],
  ['How long we keep it', 'Waitlist details are kept until you unsubscribe or ask us to delete them. Technical records are kept for a short period for security, then deleted.'],
  ['Your choices and rights', 'You can unsubscribe from any email, and ask to see, correct or delete your information. Depending on where you live, laws such as the EU GDPR or India’s Digital Personal Data Protection Act give you further rights, which we will honour.'],
  ['Security', 'We protect information with encryption in transit and limited staff access. No system is perfectly secure, which is why we collect as little as we can.'],
  ['Children', 'qrypto is not meant for anyone under 18, and we do not knowingly collect their information.'],
  ['Changes', 'If this policy changes, we will update the date at the top and, for important changes, tell waitlist members by email.'],
  ['Contact', 'A contact address for privacy requests will be published here before launch.']
];
