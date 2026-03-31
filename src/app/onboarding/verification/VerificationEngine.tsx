import { useEffect, useState } from "react";
import { ApplicationData, Gate1Result, Gate2Result, Gate3Result } from "@/lib/types";
import { BrainCircuit } from "lucide-react";
import { motion } from "framer-motion";

interface Props {
  data: ApplicationData;
  gate1Result: Gate1Result | null;
  setGate2Result: (r: Gate2Result) => void;
  setGate3Result: (r: Gate3Result) => void;
  onComplete: () => void;
}

export default function VerificationEngine({ data, gate1Result, setGate2Result, setGate3Result, onComplete }: Props) {
  const [currentAction, setCurrentAction] = useState("Preparing application data...");

  useEffect(() => {
    let isMounted = true;

    async function runVerification() {
      try {
        // Step 1: Platforms (Gate 2)
        setCurrentAction("Reviewing your online presence...");
        
        let gate2Result: Gate2Result;
        if (data.platforms.length > 0) {
          const res2 = await fetch("/api/scrape-platforms", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ 
              platforms: data.platforms,
              businessCategory: data.businessCategory,
              description: data.description,
              applicantName: data.applicantDetails ? `${data.applicantDetails.firstName} ${data.applicantDetails.lastName}` : ""
            })
          });
          gate2Result = await res2.json();
        } else {
          gate2Result = { tier: 'none', passCount: 0, results: [] };
        }
        
        if (!isMounted) return;
        setGate2Result(gate2Result);

        // Early accept logic
        if (gate1Result?.status === 'match' || gate2Result.tier === "high") {
          setCurrentAction("Verified via official registry match!");
          setTimeout(() => {
            if (isMounted) onComplete();
          }, 1500);
          return;
        }

        // Step 2: Semantic (Gate 3)
        setCurrentAction("Assessing business details with AI...");
        const res3 = await fetch("/api/semantic-check", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            ...data,
            vatResult: gate1Result,
            platformResults: gate2Result.results,
            platformPassCount: gate2Result.passCount
          })
        });
        const gate3Result: Gate3Result = await res3.json();
        gate3Result.resolvedAt = 'gate_3'; // Tag where it resolved

        if (!isMounted) return;
        setGate3Result(gate3Result);

        setCurrentAction("Finalizing...");
        setTimeout(() => {
          if (isMounted) onComplete();
        }, 1000);

      } catch (err) {
        console.error("Verification error:", err);
        setCurrentAction("Error during verification. Redirecting...");
        setTimeout(() => {
          if (isMounted) onComplete();
        }, 2000);
      }
    }

    runVerification();
    return () => { isMounted = false; };
  }, [data, gate1Result, setGate2Result, setGate3Result, onComplete]);

  return (
    <div className="flex flex-col items-center justify-center min-h-[50vh] space-y-8 bg-white p-10 rounded-2xl shadow-xl border-0">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ repeat: Infinity, duration: 3, ease: "linear" }}
        className="relative"
      >
        <div className="absolute inset-0 border-4 border-primary/30 rounded-full"></div>
        <div className="w-20 h-20 border-4 border-primary rounded-full border-t-transparent animate-spin"></div>
        <div className="absolute inset-0 flex items-center justify-center">
          <BrainCircuit className="w-8 h-8 text-primary" />
        </div>
      </motion.div>
      <div className="text-center space-y-2">
        <h2 className="text-2xl font-bold text-gray-900">Reviewing your application...</h2>
        <p className="text-gray-500 font-medium animate-pulse">{currentAction}</p>
      </div>
    </div>
  );
}
