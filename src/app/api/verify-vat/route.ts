import { NextResponse } from 'next/server';
import { isAddressMatch, isPostcodeMatch } from '@/lib/levenshtein';

// ─── DEMO MOCK DATA ────────────────────────────────────────────────
// The only VAT number that resolves in this demo is GB987654321.
// It is registered to a sole trader at the address below.
const DEMO_VAT = 'GB987654321';
const DEMO_HMRC_ADDRESS = {
  addressLine1: "36 Factory Lane",
  city: "London",
  postcode: "E14 5RE"
};
// ────────────────────────────────────────────────────────────────────

export async function POST(req: Request) {
  try {
    const { vatNumber, submittedAddress, hmrcAddress: cachedHmrcAddress } = await req.json();

    // ── RULE 1: No VAT provided → Gate 1 fails ──
    if (!vatNumber || vatNumber.trim() === '') {
      return NextResponse.json({ status: 'not_found' });
    }

    const trimmedVat = vatNumber.trim().toUpperCase();

    // ── RULE 3: Any VAT other than GB987654321 → Gate 1 fails ──
    if (trimmedVat !== DEMO_VAT) {
      return NextResponse.json({ status: 'not_found' });
    }

    // ── RULE 2: VAT is GB987654321 → use the demo HMRC address ──
    const hmrcAddress = cachedHmrcAddress || DEMO_HMRC_ADDRESS;

    // Phase 1 (Step 2 → SoleTraderDetails) – return the HMRC address for later comparison
    if (!submittedAddress) {
      return NextResponse.json({ status: 'pending', hmrcAddress });
    }

    // Phase 2 (Step 3 → ResidentialAddress) – compare submitted address to HMRC address
    const pMatch = isPostcodeMatch(submittedAddress.postcode, hmrcAddress.postcode);
    const aMatch = isAddressMatch(submittedAddress.addressLine1, hmrcAddress.addressLine1);

    if (pMatch && aMatch) {
      return NextResponse.json({ status: 'match', hmrcAddress, submittedAddress });
    } else {
      return NextResponse.json({ status: 'mismatch', hmrcAddress, submittedAddress });
    }
  } catch (err: any) {
    return NextResponse.json({ status: 'error', error: err.message, code: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
