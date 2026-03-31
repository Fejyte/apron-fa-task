"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ApplicationData, Gate1Result, Gate2Result, Gate3Result } from "@/lib/types";
import { ChevronLeft, X } from "lucide-react";

import BusinessTypeStep from "./steps/BusinessType";
import SoleTraderDetailsStep from "./steps/SoleTraderDetails";
import BusinessDescriptionStep from "./steps/BusinessDescription";
import ResidentialAddressStep from "./steps/ResidentialAddress";
import BusinessCategoryStep from "./steps/BusinessCategory";
import SendMoneyStep from "./steps/SendMoney";
import OnlinePresenceStep from "./steps/OnlinePresence";
import VerificationEngine from "./verification/VerificationEngine";
import OutcomeScreen from "./verification/OutcomeScreen";

export default function OnboardingFlow() {
  const [step, setStep] = useState(1);
  const [data, setData] = useState<ApplicationData>({
    businessType: null,
    applicantDetails: null,
    residentialAddress: null,
    businessCategory: null,
    businessSubcategory: null,
    description: null,
    annualTurnover: null,
    sendMoneyCountries: [],
    monthlyVolume: null,
    platforms: [],
  });
  
  const [gate1Result, setGate1Result] = useState<Gate1Result | null>(null);
  const [gate2Result, setGate2Result] = useState<Gate2Result | null>(null);
  const [gate3Result, setGate3Result] = useState<Gate3Result | null>(null);

  const nextStep = () => {
    setStep((s) => {
      // Skip Online Presence (7) and jump to Verification Engine (8) if HMRC verified.
      if (s === 6 && gate1Result?.status === 'match') return 8;
      return s + 1;
    });
  };

  const prevStep = () => {
    setStep((s) => {
      // If returning from Verification Engine (8) and we originally skipped (7), go back to (6).
      if (s === 8 && gate1Result?.status === 'match') return 6;
      return Math.max(1, s - 1);
    });
  };

  const updateData = (updates: Partial<ApplicationData>) => {
    setData((prev) => ({ ...prev, ...updates }));
  };

  const titles: Record<number, string> = {
    1: "How would you describe your business?",
    2: "Sole Trader details",
    3: "Business description",
    4: "Residential address",
    5: "Business Category",
    6: "Where will you send money?",
    7: "Online presence",
  };

  const renderStep = () => {
    switch (step) {
      case 1:
        return <BusinessTypeStep data={data} updateData={updateData} onNext={nextStep} />;
      case 2:
        return <SoleTraderDetailsStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} setGate1Result={setGate1Result} />;
      case 3:
        return <BusinessDescriptionStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} />;
      case 4:
        return <ResidentialAddressStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} gate1Result={gate1Result} setGate1Result={setGate1Result} />;
      case 5:
        return <BusinessCategoryStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} />;
      case 6:
        return <SendMoneyStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} />;
      case 7:
        return <OnlinePresenceStep data={data} updateData={updateData} onNext={nextStep} onPrev={prevStep} />;
      case 8:
        return <VerificationEngine data={data} gate1Result={gate1Result} setGate2Result={setGate2Result} setGate3Result={setGate3Result} onComplete={nextStep} />;
      case 9:
        return <OutcomeScreen data={data} gate1Result={gate1Result} gate2Result={gate2Result} gate3Result={gate3Result} />;
      default:
        return null;
    }
  };

  return (
    <div className="min-h-screen bg-[#FDFCF8] text-gray-900 flex flex-col items-center py-6 px-4 sm:px-6 lg:px-8 font-sans">
      {step < 8 && (
        <div className="w-full max-w-2xl px-4 py-8 mb-2">
          <div className="flex items-start justify-between relative">
            <button 
              onClick={step > 1 ? prevStep : undefined} 
              className={`p-1.5 rounded-full border-2 border-gray-100 text-gray-300 hover:text-gray-600 hover:bg-gray-50 flex-shrink-0 ${step === 1 ? 'invisible' : ''}`}
            >
              <ChevronLeft className="w-8 h-8" strokeWidth={1.5} />
            </button>
            
            <div className="flex flex-col items-center flex-1 mx-4 mt-1">
              <h1 className="text-[34px] leading-tight font-semibold text-gray-900 mb-4 tracking-tight text-center">
                {titles[step]}
              </h1>
              <div className="w-16 bg-gray-200 rounded-full h-1.5 overflow-hidden">
                <div
                  className="bg-[#0066FF] h-1.5 rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${(step / 7) * 100}%` }}
                ></div>
              </div>
            </div>

            <button className="p-1.5 rounded-full border-2 border-gray-100 text-gray-300 hover:text-gray-500 hover:bg-gray-50 flex-shrink-0">
              <X className="w-8 h-8" strokeWidth={1.5} />
            </button>
          </div>
        </div>
      )}
      
      <div className="w-full max-w-xl relative">
        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={{ opacity: 0, x: 15 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -15 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="flex flex-col items-center"
          >
            {renderStep()}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
