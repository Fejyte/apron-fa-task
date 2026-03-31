import { useState, useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ApplicationData, Gate1Result } from "@/lib/types";
import { Search, ChevronDown, MapPin, Loader2 } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
  gate1Result: Gate1Result | null;
  setGate1Result: (r: Gate1Result) => void;
}

const MOCK_ADDRESSES = [
  { addressLine1: "36 Factory Lane", city: "London", postcode: "E14 5RE" },
  { addressLine1: "12 High Street", city: "Birmingham", postcode: "B1 1AA" },
  { addressLine1: "Flat 1, 10 Example Road", city: "Manchester", postcode: "M1 2AB" },
  { addressLine1: "742 Evergreen Terrace", city: "London", postcode: "N1 2AB" },
  { addressLine1: "221B Baker Street", city: "London", postcode: "NW1 6XE" },
];

export default function ResidentialAddressStep({ data, updateData, onNext, gate1Result, setGate1Result }: Props) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showManual, setShowManual] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);
  
  const [addressLine1, setAddressLine1] = useState(data.residentialAddress?.addressLine1 || "");
  const [city, setCity] = useState(data.residentialAddress?.city || "");
  const [postcode, setPostcode] = useState(data.residentialAddress?.postcode || "");

  const filteredAddresses = MOCK_ADDRESSES.filter(
    (addr) =>
      addr.addressLine1.toLowerCase().includes(searchQuery.toLowerCase()) ||
      addr.postcode.toLowerCase().includes(searchQuery.toLowerCase()) ||
      addr.city.toLowerCase().includes(searchQuery.toLowerCase())
  );

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSelectAddress = (addr: typeof MOCK_ADDRESSES[0]) => {
    setSearchQuery(`${addr.addressLine1}, ${addr.city}, ${addr.postcode}`);
    setAddressLine1(addr.addressLine1);
    setCity(addr.city);
    setPostcode(addr.postcode);
    setShowDropdown(false);
  };

  const isFormValid = showManual 
    ? addressLine1.trim() !== "" && city.trim() !== "" && postcode.trim() !== "" 
    : addressLine1.trim() !== ""; 

  const [isLoading, setIsLoading] = useState(false);

  const handleContinue = async () => {
    updateData({ 
      residentialAddress: { addressLine1, city, postcode } 
    });

    if (gate1Result?.hmrcAddress) {
      setIsLoading(true);
      try {
        const res = await fetch("/api/verify-vat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            vatNumber: data.applicantDetails?.vatNumber,
            submittedAddress: { addressLine1, city, postcode },
            hmrcAddress: gate1Result.hmrcAddress
          })
        });
        const finalGate1Result = await res.json();
        setGate1Result(finalGate1Result);
      } catch (err) {
        console.error("Gate 1 Phase 2 check failed", err);
      }
      setIsLoading(false);
    }

    onNext();
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="text-gray-500 mb-6 mt-[-10px] text-[17px]">What is your personal residential address?</p>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 mb-8 w-full max-w-md">
        {!showManual ? (
          <div className="space-y-4 relative" ref={dropdownRef}>
            <div className="space-y-2">
              <Label className="text-gray-500 font-medium text-sm">Find an address</Label>
              <div className="relative">
                <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <Input 
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery(e.target.value);
                    setShowDropdown(true);
                    setAddressLine1(""); // Reset validation string if they start typing again
                  }}
                  onFocus={() => setShowDropdown(true)}
                  placeholder="E.g. 'E14 5RE' or '36 Factory Lane'"
                  className="pl-11 h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm text-base placeholder:text-gray-400"
                />
              </div>

              {/* Autocomplete Dropdown */}
              {showDropdown && searchQuery.trim() !== "" && (
                <div className="absolute top-[80px] left-0 right-0 bg-white border border-gray-100 rounded-xl shadow-lg z-50 max-h-60 overflow-y-auto">
                  {filteredAddresses.length > 0 ? (
                    <div className="flex flex-col p-2 gap-1">
                      {filteredAddresses.map((addr, idx) => (
                        <button
                          key={idx}
                          onClick={() => handleSelectAddress(addr)}
                          className="flex items-start gap-3 w-full text-left px-3 py-3 hover:bg-[#F5F8FF] rounded-lg transition-colors cursor-pointer"
                        >
                          <MapPin className="w-5 h-5 text-gray-400 mt-0.5 flex-shrink-0" />
                          <div className="flex flex-col">
                            <span className="text-gray-900 font-medium leading-tight">{addr.addressLine1}</span>
                            <span className="text-gray-500 text-sm leading-tight mt-1">{addr.city}, {addr.postcode}</span>
                          </div>
                        </button>
                      ))}
                    </div>
                  ) : (
                    <div className="p-4 text-center text-gray-500 text-sm">
                      No addresses found
                    </div>
                  )}
                </div>
              )}
            </div>
            
            <button 
              onClick={() => setShowManual(true)}
              className="text-[#0066FF] font-semibold text-sm flex items-center hover:underline pt-2"
            >
              Enter address manually <ChevronDown className="w-4 h-4 ml-1" />
            </button>
          </div>
        ) : (
          <div className="space-y-4 fade-in-0 animate-in">
            <div className="space-y-2">
              <Label className="text-gray-500 font-medium text-sm">Address Line 1</Label>
              <Input 
                value={addressLine1} 
                onChange={(e) => setAddressLine1(e.target.value)} 
                className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label className="text-gray-500 font-medium text-sm">City</Label>
                <Input 
                  value={city} 
                  onChange={(e) => setCity(e.target.value)} 
                  className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
                />
              </div>
              <div className="space-y-2">
                <Label className="text-gray-500 font-medium text-sm">Postcode</Label>
                <Input 
                  value={postcode} 
                  onChange={(e) => setPostcode(e.target.value)} 
                  className="h-12 border-gray-200 focus-visible:ring-gray-300 rounded-xl bg-white shadow-sm"
                />
              </div>
            </div>
            <button 
              onClick={() => {
                setShowManual(false);
                setAddressLine1("");
                setCity("");
                setPostcode("");
                setSearchQuery("");
              }}
              className="text-[#0066FF] font-semibold text-sm hover:underline pt-2"
            >
              Return to search
            </button>
          </div>
        )}
      </div>

      <Button 
        className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200 disabled:opacity-50"
        onClick={handleContinue} 
        disabled={!isFormValid || isLoading}
      >
        {isLoading ? <Loader2 className="mr-2 h-5 w-5 animate-spin" /> : "Continue"}
      </Button>
    </div>
  );
}
