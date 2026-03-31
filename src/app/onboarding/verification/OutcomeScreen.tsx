import { ApplicationData, Gate1Result, Gate2Result, Gate3Result } from "@/lib/types";
import { Card, CardContent, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, Clock, XCircle, Check, AlertTriangle } from "lucide-react";
import RationaleModal from "./RationaleDrawer";

interface Props {
  data: ApplicationData;
  gate1Result: Gate1Result | null;
  gate2Result: Gate2Result | null;
  gate3Result: Gate3Result | null;
}

export default function OutcomeScreen({ gate1Result, gate2Result, gate3Result }: Props) {
  let state = "manual_review";
  
  if (gate1Result?.status === 'match') {
    state = "accept_high_g1";
  } else if (gate2Result?.tier === 'high') {
    state = "accept_high_g2";
  } else if (gate3Result?.outcome === 'accept') {
    state = "accept_medium";
  } else if (gate3Result?.outcome === 'reject') {
    state = "reject";
  }

  // Compile positives and negatives
  const positives: string[] = [];
  const negatives: string[] = [];

  // Gate 1 Logic
  if (gate1Result?.status === 'match') {
    positives.push("HMRC Corporation Tax and Address accurately matched.");
  } else if (gate1Result?.status === 'mismatch') {
    negatives.push("HMRC registered address did not match provided address.");
  } else if (gate1Result?.status === 'not_found' || gate1Result?.status === 'error') {
    negatives.push("Failed to match HMRC verification records with provided details.");
  }

  if (state !== "accept_high_g1") {
    // Gate 2 Logic
    if (gate2Result?.tier === 'high') {
      positives.push("Strong online footprint detected (Multiple actively verified business profiles).");
    } else if (gate2Result?.tier === 'medium') {
      positives.push("Moderate online footprint verified (At least 1 active profile).");
    } else {
      negatives.push("Weak or no detectable online business presence across provided links.");
    }

    // Gate 3 Logic
    if (gate3Result?.outcome === 'accept') {
      positives.push("Business description semantic feasibility successfully passed.");
    } else if (gate3Result?.outcome === 'manual_review' || gate3Result?.outcome === 'reject') {
      if (gate3Result.flags && gate3Result.flags.length > 0) {
        gate3Result.flags.forEach(flag => negatives.push(flag));
      } else {
        negatives.push("Semantic feasibility engine flagged potential contextual inconsistencies.");
      }
    } else if (gate2Result?.tier !== 'high') {
       // If we hit manual review before gate 3
       negatives.push("Manual review required to assess systemic risks.");
    }
  }

  const renderHeader = () => {
    switch (state) {
      case "accept_high_g1":
      case "accept_high_g2":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-gray-900">You're verified.</CardTitle>
            <p className="text-gray-500 text-base">We've securely confirmed your business identity. You're ready to start sending payments.</p>
          </div>
        );
      case "accept_medium":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
              <CheckCircle2 className="w-10 h-10 text-green-600" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-gray-900">Application approved.</CardTitle>
            <p className="text-gray-500 text-base">We've reviewed your details. Some transaction limits may apply initially.</p>
          </div>
        );
      case "reject":
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
              <XCircle className="w-10 h-10 text-red-600" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-gray-900">We can't proceed.</CardTitle>
            <p className="text-gray-500 text-base">We're unable to verify your business at this time. Contact support if you think this is an error.</p>
          </div>
        );
      case "manual_review":
      default:
        return (
          <div className="text-center space-y-4">
            <div className="mx-auto w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mb-6 shadow-sm">
              <Clock className="w-10 h-10 text-blue-600" />
            </div>
            <CardTitle className="text-3xl font-bold tracking-tight text-gray-900">We're reviewing.</CardTitle>
            <p className="text-gray-500 text-base">Our team will look over your details and get back to you within 1 business day.</p>
          </div>
        );
    }
  };

  const getConfidenceBadge = () => {
    if (state === "accept_high_g1" || state === "accept_high_g2") {
      return (
        <span className="inline-block px-3 py-1 rounded-full bg-green-50 text-green-700 text-xs font-bold uppercase tracking-wide border border-green-200">
          High confidence
        </span>
      );
    } else if (state === "accept_medium") {
      return (
        <span className="inline-block px-3 py-1 rounded-full bg-[#FFD84D]/20 text-amber-800 text-xs font-bold uppercase tracking-wide border border-[#FFD84D]/40">
          Medium confidence
        </span>
      );
    } else if (state === "reject") {
      return (
        <span className="inline-block px-3 py-1 rounded-full bg-red-50 text-red-700 text-xs font-bold uppercase tracking-wide border border-red-200">
          Rejected
        </span>
      );
    }
    return null;
  };

  let resolvedAtGate = "Gate 3 (Semantic Feasibility Engine)";
  let analystBullets = gate3Result?.analystBrief?.split('. ').filter(Boolean).map(s => s + (s.endsWith('.') ? '' : '.')) || ["Manual review ongoing."];

  if (state === "accept_high_g1") {
    resolvedAtGate = "Gate 1 (HMRC Validation Engine)";
    analystBullets = ["Application auto-accepted at Gate 1", "HMRC VAT Details exactly matched official registry", "Bypassed Gate 2 and Gate 3 checks"];
  } else if (state === "accept_high_g2") {
    resolvedAtGate = "Gate 2 (Online Footprint Validation)";
    analystBullets = ["Application auto-accepted at Gate 2", "Multiple active platforms strictly verified", "High confidence signal bypassed Gate 3 Semantic Check"];
  }

  return (
    <Card className="w-full border-0 shadow-2xl rounded-3xl bg-white overflow-hidden relative">
      <div className={`h-2 w-full absolute top-0 left-0 ${
        state.startsWith("accept") ? "bg-green-500" : state === "reject" ? "bg-red-500" : "bg-[#FFD84D]"
      }`} />
      
      <CardContent className="pt-12 pb-8 px-4 sm:px-8">
        {renderHeader()}

        <div className="mt-10 border-t border-gray-100 pt-8">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-bold text-gray-900">Verification Summary</h3>
            {getConfidenceBadge()}
          </div>
          
          <div className="mb-6 p-4 bg-gray-50 rounded-xl border border-gray-100">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">Resolved At</span>
              <span className="text-xs font-semibold text-gray-900 bg-white px-2 py-1 rounded shadow-sm border border-gray-200">{resolvedAtGate}</span>
            </div>
            
            <div className="space-y-2">
              <span className="text-xs font-bold uppercase text-gray-500 tracking-wider">Decision rationale</span>
              <ul className="list-disc pl-4 space-y-1">
                {analystBullets.map((bullet, idx) => (
                  <li key={idx} className="text-sm text-gray-700 font-medium">{bullet}</li>
                ))}
              </ul>
            </div>
          </div>

          <div className="space-y-6">
            {positives.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-green-700 flex items-center gap-2">
                  <Check className="w-4 h-4" /> Positive Signals
                </h4>
                <ul className="space-y-3">
                  {positives.map((text, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700 bg-green-50/50 p-3 rounded-xl border border-green-100/50">
                      <div className="w-1.5 h-1.5 rounded-full bg-green-500 mt-1.5 shrink-0" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {negatives.length > 0 && (
              <div className="space-y-3">
                <h4 className="text-sm font-semibold uppercase tracking-wider text-amber-700 flex items-center gap-2 mt-2">
                  <AlertTriangle className="w-4 h-4" /> Risk Flags
                </h4>
                <ul className="space-y-3">
                  {negatives.map((text, i) => (
                    <li key={i} className="flex gap-3 text-sm text-gray-700 bg-amber-50/50 p-3 rounded-xl border border-amber-100/50">
                      <div className="w-1.5 h-1.5 rounded-full bg-amber-500 mt-1.5 shrink-0" />
                      <span>{text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>
        </div>

        <RationaleModal gate1Result={gate1Result} gate2Result={gate2Result} gate3Result={gate3Result} />
      </CardContent>
    </Card>
  );
}
