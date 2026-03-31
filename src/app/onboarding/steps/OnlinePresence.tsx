import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Check, ArrowLeft, Globe2, AlertCircle } from "lucide-react";
import { ApplicationData, PlatformLink } from "@/lib/types";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const PLATFORM_OPTIONS = [
  "Instagram",
  "Facebook",
  "TikTok",
  "LinkedIn",
  "Business website",
  "Fiverr",
  "Jobs / booking platform"
];

export default function OnlinePresenceStep({ data, updateData, onNext, onPrev }: Props) {
  const [subStep, setSubStep] = useState<"A" | "B">("A");
  const [selectedPlatforms, setSelectedPlatforms] = useState<string[]>(
    data.platforms.map((p) => p.platform)
  );
  
  // Local state for URLs
  const [urls, setUrls] = useState<Record<string, string>>(() => {
    const init: Record<string, string> = {};
    data.platforms.forEach((p) => init[p.platform] = p.url);
    return init;
  });

  const togglePlatform = (p: string) => {
    setSelectedPlatforms((prev) => 
      prev.includes(p) ? prev.filter((x) => x !== p) : [...prev, p]
    );
  };

  const handleUrlChange = (p: string, url: string) => {
    setUrls(prev => ({ ...prev, [p]: url }));
  };

  const goSubStepB = () => {
    setSubStep("B");
  };

  const goBackSubStepA = () => {
    setSubStep("A");
  };

  const isSubStepBValid = selectedPlatforms.every(p => urls[p] && urls[p].trim() !== "");

  const handleContinue = () => {
    const finalLinks: PlatformLink[] = selectedPlatforms.map(p => ({
      platform: p,
      url: urls[p].trim()
    }));
    updateData({ platforms: finalLinks });
    onNext();
  };

  if (subStep === "B") {
    return (
      <Card className="w-full border-0 shadow-xl rounded-2xl bg-white">
        <CardHeader className="pb-4 relative">
          <button onClick={goBackSubStepA} className="absolute left-6 top-6 text-gray-400 hover:text-gray-600 transition-colors">
            <ArrowLeft className="w-5 h-5" />
          </button>
          <div className="mt-6 pt-2 mb-2">
            <Globe2 className="w-10 h-10 text-primary" />
          </div>
          <CardTitle className="text-2xl font-bold tracking-tight text-gray-900">Add your profile links</CardTitle>
          <CardDescription className="text-base text-gray-500">Please provide the direct URL for each platform you selected.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          {selectedPlatforms.map(p => {
            let placeholder = "https://...";
            if (p === "Instagram") placeholder = "https://instagram.com/yourbusiness";
            if (p === "LinkedIn") placeholder = "https://linkedin.com/company/yourbusiness";
            if (p === "Facebook") placeholder = "https://facebook.com/yourbusiness";
            
            return (
              <div key={p} className="space-y-2">
                <label className="text-sm font-semibold text-gray-700">{p}</label>
                <Input 
                  placeholder={placeholder}
                  value={urls[p] || ""}
                  onChange={(e) => handleUrlChange(p, e.target.value)}
                  className="h-12 bg-gray-50 border-gray-200 focus-visible:ring-primary rounded-xl"
                />
              </div>
            );
          })}

          <div className="pt-6">
            <Button 
              className="w-full text-gray-900 font-semibold text-lg h-14 rounded-xl shadow-sm hover:opacity-90 transition-opacity" 
              onClick={handleContinue} 
              disabled={!isSubStepBValid}
            >
              Finish and submit
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full border-0 shadow-xl rounded-2xl bg-white">
      <CardHeader className="pb-4 relative">
        <button onClick={onPrev} className="absolute left-6 top-6 text-gray-400 hover:text-gray-600 transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </button>
        <CardTitle className="text-2xl font-bold tracking-tight text-gray-900 mt-6 pt-2">Online presence</CardTitle>
        <CardDescription className="text-base text-gray-500">
          Select all the platforms where your business is active online.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-5">
        <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3 text-sm text-gray-800">
          <AlertCircle className="w-5 h-5 text-amber-500 shrink-0" />
          <p className="font-medium text-amber-900">The more you provide, the faster and easier your verification will be.</p>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {PLATFORM_OPTIONS.map((p) => {
            const isSelected = selectedPlatforms.includes(p);
            return (
              <div 
                key={p}
                onClick={() => togglePlatform(p)}
                className={`col-span-1 p-4 rounded-xl border-2 cursor-pointer transition-all flex items-center justify-between min-h-[72px] ${
                  isSelected ? "border-primary bg-[#FFD84D]/10" : "border-gray-100 bg-gray-50 hover:border-gray-200"
                }`}
              >
                <span className={`font-medium ${isSelected ? "text-gray-900" : "text-gray-600"}`}>
                  {p}
                </span>
                {isSelected && <Check className="w-5 h-5 text-primary" />}
              </div>
            );
          })}
        </div>

        <div className="pt-6">
          <Button 
            className="w-full text-gray-900 font-semibold text-lg h-14 rounded-xl shadow-sm hover:opacity-90 transition-opacity" 
            onClick={goSubStepB} 
            disabled={selectedPlatforms.length === 0}
          >
            Continue
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
