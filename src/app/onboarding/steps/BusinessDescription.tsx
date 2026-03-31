import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { ApplicationData } from "@/lib/types";
import { ChevronRight } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const TURNOVER_OPTIONS = [
  "<10k",
  "10-50k",
  "50-90k",
  "90-250k",
  "200-500k",
  "500k-1m",
  "1m+"
];

export default function BusinessDescriptionStep({ data, updateData, onNext, onPrev }: Props) {
  const [description, setDescription] = useState(data.description || "");
  const [turnover, setTurnover] = useState(data.annualTurnover || "");

  const isFormValid = description.trim().length >= 10 && turnover !== "";

  const handleContinue = () => {
    updateData({ description: description.trim(), annualTurnover: turnover });
    onNext();
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="text-gray-500 mb-6 mt-[-10px] text-[17px] text-center max-w-sm">
        Tell us a bit about what you do and your expected revenue.
      </p>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 mb-8 w-full max-w-md">
        <div className="space-y-6">
          <div className="space-y-3">
            <Label className="text-gray-900 font-semibold text-sm">Brief description</Label>
            <textarea
              placeholder="e.g., I provide freelance graphic design services for local businesses..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              className="w-full border border-gray-200 focus:outline-none focus:ring-2 focus:ring-gray-200 focus:border-gray-300 rounded-xl bg-white shadow-sm p-4 text-[15px] resize-none transition-all placeholder:text-gray-400"
            />
            <p className="text-[13px] text-gray-500 font-medium">Please provide at least 10 characters.</p>
          </div>

          <div className="space-y-3 pt-2 border-t border-gray-100">
            <Label className="text-gray-900 font-semibold text-sm">Annual turnover</Label>
            <div className="grid grid-cols-1 gap-3">
              {TURNOVER_OPTIONS.map((option) => (
                <button
                  key={option}
                  onClick={() => setTurnover(option)}
                  className={`flex items-center justify-between p-4 rounded-xl border-2 text-left transition-all duration-200 ${
                    turnover === option
                      ? "border-black bg-gray-50 shadow-sm"
                      : "border-gray-100 hover:border-gray-200 bg-white"
                  }`}
                >
                  <span className={`font-semibold text-[15px] ${turnover === option ? "text-black" : "text-gray-700"}`}>
                    {option}
                  </span>
                  <div
                    className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${
                      turnover === option ? "border-black" : "border-gray-300"
                    }`}
                  >
                    {turnover === option && <div className="w-2.5 h-2.5 rounded-full bg-black"></div>}
                  </div>
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      <Button
        className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200 flex items-center justify-center gap-2 group"
        onClick={handleContinue}
        disabled={!isFormValid}
      >
        Continue
        <ChevronRight className="w-5 h-5 transition-transform group-hover:translate-x-1" strokeWidth={2.5} />
      </Button>
    </div>
  );
}
