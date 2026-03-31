import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApplicationData } from "@/lib/types";
import { Building2, User, Heart } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
}

export default function BusinessTypeStep({ data, updateData, onNext }: Props) {
  const [showPopup, setShowPopup] = useState(false);

  const types = [
    { id: "Company", icon: Building2, label: "Company" },
    { id: "Sole Trader", icon: User, label: "Sole Trader" },
    { id: "Charity", icon: Heart, label: "Charity" },
  ];

  const handleSelect = (id: string) => {
    if (id === "Company" || id === "Charity") {
      setShowPopup(true);
      return;
    }
    updateData({ businessType: id as any });
  };

  return (
    <div className="w-full flex flex-col items-center">
      <div className="grid grid-cols-3 gap-6 mb-12 w-full max-w-2xl px-4 mt-6">
        {types.map((type) => {
          const isSelected = data.businessType === type.id;
          const Icon = type.icon;
          return (
            <button
              key={type.id}
              onClick={() => handleSelect(type.id)}
              className={`flex flex-col items-center justify-center bg-white aspect-square rounded-2xl shadow-[0_2px_10px_-4px_rgba(0,0,0,0.1)] transition-all ${
                isSelected 
                  ? "border-2 border-[#FFD84D] shadow-[0_4px_14px_-4px_rgba(255,216,77,0.4)]" 
                  : "border border-transparent hover:border-gray-200"
              }`}
            >
              <Icon className="w-10 h-10 mb-4 text-gray-800" strokeWidth={1.5} />
              <span className="font-semibold text-gray-900">{type.label}</span>
            </button>
          );
        })}
      </div>

      <Button 
        className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200"
        onClick={onNext} 
        disabled={!data.businessType}
      >
        Continue
      </Button>

      {showPopup && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center bg-black/30 backdrop-blur-sm px-4">
          <div className="bg-white p-8 rounded-[24px] shadow-2xl max-w-sm w-full text-center animate-in fade-in zoom-in-95 duration-200">
            <h3 className="text-2xl font-bold text-gray-900 mb-3">Notice</h3>
            <p className="text-gray-600 mb-8 font-medium">This demonstration flow currently only supports onboarding for Sole Traders.</p>
            <Button 
              className="w-full bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-12 rounded-full"
              onClick={() => setShowPopup(false)}
            >
              Okay, got it
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
