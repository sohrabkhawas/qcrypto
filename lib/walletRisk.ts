/* Risk-flag explanations for the GoPlus Labs address_security API.
   Docs: https://docs.gopluslabs.io/reference/addresscontractusingget_1 */

import { CHAINS } from './chains';

export type RiskFlag = {
  key: string;
  label: string;
  why: string;
  how: string;
};

export const RISK_FLAGS: RiskFlag[] = [
  { key: 'honeypot_related_address', label: 'Tied to a honeypot token', why: 'This address created, owns, or is otherwise linked to a honeypot token — one built so buyers can purchase it but can never sell.', how: 'Never buy a token this address created or promotes. If you already hold such a token, do not approve or send it anywhere; assume any funds already spent on it are unrecoverable.' },
  { key: 'phishing_activities', label: 'Linked to phishing', why: 'Security vendors have tied this address to phishing — scams that trick people into signing a transaction or revealing a seed phrase.', how: 'Never send funds, sign a message, or approve a token spend for this address. If you already interacted with it, revoke any token approvals it holds (e.g. via revoke.cash) and move remaining funds to a fresh wallet.' },
  { key: 'blackmail_activities', label: 'Linked to blackmail/extortion', why: 'This address has been reported as a destination for blackmail or extortion payments (e.g. sextortion or ransom demands).', how: 'Do not pay this address under any circumstance. Stop all contact with whoever is demanding payment and report the extortion attempt to local law enforcement.' },
  { key: 'stealing_attack', label: 'Linked to a stealing attack', why: 'This address has been tied to a theft — funds drained from other wallets through a hack, exploit, or stolen private key.', how: 'Treat it as a thief’s wallet. Do not send funds to it. If one of your assets ended up here, contact the exchange it may cash out through and file a report; recovery is unlikely once funds move on-chain.' },
  { key: 'fake_kyc', label: 'Fake KYC', why: 'This address is linked to identity documents or verification submitted that were found to be fraudulent.', how: 'Do not trust any "verified" or "KYC-passed" badge tied to this address. Treat counterparties who point to this address as proof of identity with extra suspicion.' },
  { key: 'malicious_mining_activities', label: 'Malicious mining activity', why: 'This address is associated with unauthorized or malicious cryptocurrency mining, such as cryptojacking campaigns that hijack other people’s computers.', how: 'Do not run software, scripts, or browser extensions that pay out to this address. If a device you control is paying it, scan for and remove cryptojacking malware.' },
  { key: 'darkweb_transactions', label: 'Dark web transactions', why: 'This address has transacted on dark web marketplaces, which are commonly used for illegal goods, stolen data, or money laundering.', how: 'Avoid any transaction with this address. If you received funds from it, keep records — exchanges and compliance teams may flag or freeze funds that trace back to dark web activity.' },
  { key: 'cybercrime', label: 'Linked to cybercrime', why: 'This address is associated with cybercrime more broadly — hacking, malware distribution, or ransomware operations.', how: 'Cut off any transaction, approval, or communication involving this address. If funds you control already passed through it, consider them tainted and expect exchanges to scrutinize or block them.' },
  { key: 'money_laundering', label: 'Money laundering', why: 'This address has been used to move illicit funds through multiple hops or services specifically to obscure their origin.', how: 'Do not route funds through this address. Funds that have touched known laundering addresses are frequently frozen or rejected by exchanges — check your own transaction history if you ever interacted with it.' },
  { key: 'financial_crime', label: 'Financial crime', why: 'This address is tied to broader financial crime, such as fraud, embezzlement, or securities violations.', how: 'Treat any investment, loan, or payment request from this address as fraudulent until proven otherwise. Do not send funds.' },
  { key: 'blacklist_doubt', label: 'Suspected malicious address', why: 'Multiple security vendors flag this address as suspicious, though it has not been tied to one specific confirmed crime.', how: 'Proceed only with caution: verify the counterparty through a second, independent channel before sending any funds, and consider sending a small test amount first.' },
  { key: 'mixer', label: 'Coin mixer', why: 'This is a coin-mixing (tumbling) service address, used to break the on-chain link between a sender and a receiver.', how: 'Avoid interacting with mixers. Funds that have passed through a mixer are often flagged by exchanges and may trigger account reviews or frozen withdrawals, even if your own use was legitimate.' },
  { key: 'sanctioned', label: 'Sanctioned address', why: 'This address appears on a government sanctions list (such as OFAC’s SDN list), typically for ties to state-sponsored hacking, terrorism financing, or sanctions evasion.', how: 'Do not transact with this address under any circumstance — doing so can expose you to legal liability. If you have already sent funds, consult a lawyer and consider disclosing to the relevant regulator.' },
  { key: 'gas_abuse', label: 'Gas fee abuse', why: 'This address has been used to cheat other users out of gas fees, often to mint or claim assets at their expense.', how: 'Do not approve transactions or sign anything that involves this address paying your gas — it is commonly a sign of a drainer scam. Revoke any approvals you have granted it.' },
  { key: 'reinit', label: 'Re-deployable contract', why: 'This is a contract that has been deployed more than once at the same address and can be redeployed again, meaning its code — and therefore its behavior — can change after you have already trusted it.', how: 'Do not assume the contract you reviewed yesterday is the one running today. Re-check the contract’s code immediately before every interaction, and avoid leaving long-term approvals or deposits with it.' },
  { key: 'fake_standard_interface', label: 'Fake standard interface', why: 'This contract advertises a standard interface (such as ERC-20 or ERC-721) but does not actually conform to it — a pattern mostly seen in scam tokens built to behave unexpectedly.', how: 'Do not trust wallet balances or transfer behavior shown for this asset at face value. Avoid approving or trading it until an independent audit confirms standard-conformant behavior.' },
  { key: 'fake_token', label: 'Counterfeit token', why: 'This token impersonates a well-known, mainstream asset (same name or symbol) but is not actually issued by that project.', how: 'Verify the real contract address for the asset you intend to hold directly from the project’s official site or docs, and never trust a token’s name or logo alone.' }
];

export const RISK_FLAG_KEYS = RISK_FLAGS.map((f) => f.key);

export type AddressSecurityResult = Record<string, string | undefined> & {
  data_source?: string;
  contract_address?: string;
  number_of_malicious_contracts_created?: string;
};

/* GoPlus's approval_security endpoint reuses these exact same flag keys in its
   own malicious_behavior[] array, so the same explanations apply there too. */
export function evaluateMaliciousBehavior(behaviors: string[]): RiskFlag[] {
  return RISK_FLAGS.filter((f) => behaviors.includes(f.key));
}

export function evaluateFlags(result: AddressSecurityResult): RiskFlag[] {
  const hits = RISK_FLAGS.filter((f) => result[f.key] === '1');
  const createdMalicious = Number(result.number_of_malicious_contracts_created ?? '0');
  if (createdMalicious > 0) {
    hits.push({
      key: 'number_of_malicious_contracts_created',
      label: `Deployed ${createdMalicious} malicious contract${createdMalicious === 1 ? '' : 's'}`,
      why: `This address has deployed ${createdMalicious} contract${createdMalicious === 1 ? '' : 's'} that security vendors classify as malicious, such as scam tokens or drainer contracts.`,
      how: 'Do not trust other contracts deployed by this same address — the pattern suggests it is run by someone building scams, not a single mistake.'
    });
  }
  return hits;
}

export const CHAIN_OPTIONS: { id: string; label: string }[] = CHAINS
  .filter((c) => c.goplus)
  .map((c) => ({ id: c.goplus!, label: c.label }));
