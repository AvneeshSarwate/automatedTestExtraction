// Learned from: ho-a (mobile phone typed in many styles — "(312) 555-0142", "312.555.0187", "+1 773 555 0199",
// "1-847-555-0122", "6305550123" — always sent as "+13125550142"). Pattern class: phone numbers normalized to E.164
// by the client (libphonenumber-style) with a North-American default country. A registered 1-arg fn, so the core
// input/correlate explainers try it automatically.
import type { Heuristic } from '../../engine/heuristic.ts';
import { registerFn } from '../../engine/expr.ts';

const ID = 'learned.lib.phone-e164';

export function e164Nanp(s: string): string | undefined {
  if (!/^[\s()+.\-\d]+$/.test(s)) return undefined; // only phone punctuation
  const digits = s.replace(/\D/g, '');
  if (s.trim().startsWith('+')) return digits.length >= 8 && digits.length <= 15 ? '+' + digits : undefined;
  if (digits.length === 10) return '+1' + digits;
  if (digits.length === 11 && digits.startsWith('1')) return '+' + digits;
  return undefined;
}

export const heuristic: Heuristic = {
  id: ID,
  version: 1,
  kind: 'library',
  description: 'Registers e164Nanp: a phone number typed with any punctuation normalized to E.164 ("+<country><number>"), defaulting to country code 1 for 10-digit numbers.',
  register() {
    registerFn({ name: 'e164Nanp', arity: 1, heuristic: ID, description: 'phone → E.164, default country +1', apply: ([s]) => e164Nanp(s) });
  },
  fixtures: [
    {
      name: 'mixed phone styles → E.164',
      runs: [
        { value: '+13125550142', inputs: { phone: '(312) 555-0142' } },
        { value: '+17735550199', inputs: { phone: '+1 773 555 0199' } },
        { value: '+18475550122', inputs: { phone: '1-847-555-0122' } },
      ],
      expect: 'e164Nanp(input.phone)',
    },
    {
      name: 'different number is not a reformat',
      runs: [
        { value: '+13125550143', inputs: { phone: '(312) 555-0142' } },
        { value: '+17735550100', inputs: { phone: '+1 773 555 0199' } },
      ],
      expect: null,
    },
  ],
};
