import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApplicationData, Gate1Result } from "@/lib/types";
import { Loader2 } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
  setGate1Result: (r: Gate1Result) => void;
}

export default function SoleTraderDetailsStep({ data, updateData, onNext, setGate1Result }: Props) {
  const [firstName, setFirstName] = useState(data.applicantDetails?.firstName || "");
  const [lastName, setLastName] = useState(data.applicantDetails?.lastName || "");
  
  // Initialize DOB from YYYY-MM-DD if exists
  const initialDob = data.applicantDetails?.dob.split("-") || ["", "", ""];
  const [day, setDay] = useState(initialDob[2] || "");
  const [month, setMonth] = useState(initialDob[1] || "");
  const [year, setYear] = useState(initialDob[0] || "");
  
  const [vatNumber, setVatNumber] = useState(data.applicantDetails?.vatNumber || "");

  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const isFormValid = firstName.trim() !== "" && lastName.trim() !== "" && day.length >= 1 && month.length >= 1 && year.length === 4;

  const handleContinue = async () => {
    // Basic date formatting
    const formattedDay = day.padStart(2, "0");
    const formattedMonth = month.padStart(2, "0");
    const dob = `${year}-${formattedMonth}-${formattedDay}`;

    updateData({ 
      applicantDetails: { firstName, lastName, dob, vatNumber: vatNumber.trim() || undefined } 
    });

    setIsLoading(true);
    setError(null);

    try {
      // Gate 1: HMRC VAT Verification
      // If no VAT provided, the API runs in demo mode and mirrors the user's address
      const res = await fetch("/api/verify-vat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          vatNumber: vatNumber.trim(),
          businessName: `${firstName} ${lastName}`
        })
      });

      const result: Gate1Result = await res.json();
      setGate1Result(result);
      setIsLoading(false);
      onNext();
    } catch (err) {
      setError("Verification failed. Please try again.");
      setIsLoading(false);
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="text-gray-500 mb-6 mt-[-10px] text-[17px]">We need to run some quick checks.</p>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 mb-8 w-full max-w-md">
        <div className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label className="text-gray-500 font-medium text-sm">First name</Label>
              <Input 
                value={firstName} 
                onChange={(e) => setFirstName(e.target.value)} 
                className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
              />
            </div>
            <div className="space-y-2">
              <Label className="text-gray-500 font-medium text-sm">Last name</Label>
              <Input 
                value={lastName} 
                onChange={(e) => setLastName(e.target.value)} 
                className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
              />
            </div>
          </div>

          <div className="space-y-3">
            <Label className="text-gray-900 font-semibold text-sm">Date of birth</Label>
            <div className="grid grid-cols-4 gap-3">
              <div className="space-y-2 col-span-1">
                <Label className="text-gray-500 font-medium text-sm font-normal">Day</Label>
                <Input 
                  placeholder="DD"
                  maxLength={2}
                  value={day} 
                  onChange={(e) => setDay(e.target.value)} 
                  className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm text-center"
                />
              </div>
              <div className="space-y-2 col-span-1">
                <Label className="text-gray-500 font-medium text-sm font-normal">Month</Label>
                <Input 
                  placeholder="MM"
                  maxLength={2}
                  value={month} 
                  onChange={(e) => setMonth(e.target.value)} 
                  className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm text-center"
                />
              </div>
              <div className="space-y-2 col-span-2">
                <Label className="text-gray-500 font-medium text-sm font-normal">Year</Label>
                <Input 
                  placeholder="YYYY"
                  maxLength={4}
                  value={year} 
                  onChange={(e) => setYear(e.target.value)} 
                  className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm text-center"
                />
              </div>
            </div>
          </div>

          <div className="space-y-3 pt-2">
            <Label className="text-gray-900 font-semibold text-sm">VAT Number <span className="text-gray-400 font-normal">(Optional)</span></Label>
            <Input 
              placeholder="e.g. GB123456789"
              value={vatNumber} 
              onChange={(e) => setVatNumber(e.target.value)} 
              className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
            />
            <p className="text-[13px] text-gray-500 font-medium">This is the quickest and easiest way to verify your identity.</p>
          </div>
        </div>
      </div>

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <Button 
        className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200"
        onClick={handleContinue} 
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Continue"}
      </Button>
    </div>
  );
}
