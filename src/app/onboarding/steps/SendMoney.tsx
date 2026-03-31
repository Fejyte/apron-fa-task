import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApplicationData } from "@/lib/types";
import { X, Plus, Search } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const AVAILABLE_COUNTRIES = [
  "United Kingdom", "United States", "Afghanistan", "Albania", "Algeria", "Andorra", "Angola", "Antigua and Barbuda", "Argentina", "Armenia", "Australia", "Austria", "Azerbaijan", "Bahamas", "Bahrain", "Bangladesh", "Barbados", "Belarus", "Belgium", "Belize", "Benin", "Bhutan", "Bolivia", "Bosnia and Herzegovina", "Botswana", "Brazil", "Brunei", "Bulgaria", "Burkina Faso", "Burundi", "Cabo Verde", "Cambodia", "Cameroon", "Canada", "Central African Republic", "Chad", "Chile", "China", "Colombia", "Comoros", "Congo (Congo-Brazzaville)", "Costa Rica", "Croatia", "Cuba", "Cyprus", "Czechia", "Democratic Republic of the Congo", "Denmark", "Djibouti", "Dominica", "Dominican Republic", "Ecuador", "Egypt", "El Salvador", "Equatorial Guinea", "Eritrea", "Estonia", "Eswatini", "Ethiopia", "Fiji", "Finland", "France", "Gabon", "Gambia", "Georgia", "Germany", "Ghana", "Greece", "Grenada", "Guatemala", "Guinea", "Guinea-Bissau", "Guyana", "Haiti", "Honduras", "Hungary", "Iceland", "India", "Indonesia", "Iran", "Iraq", "Ireland", "Israel", "Italy", "Jamaica", "Japan", "Jordan", "Kazakhstan", "Kenya", "Kiribati", "Kuwait", "Kyrgyzstan", "Laos", "Latvia", "Lebanon", "Lesotho", "Liberia", "Libya", "Liechtenstein", "Lithuania", "Luxembourg", "Madagascar", "Malawi", "Malaysia", "Maldives", "Mali", "Malta", "Marshall Islands", "Mauritania", "Mauritius", "Mexico", "Micronesia", "Moldova", "Monaco", "Mongolia", "Montenegro", "Morocco", "Mozambique", "Myanmar", "Namibia", "Nauru", "Nepal", "Netherlands", "New Zealand", "Nicaragua", "Niger", "Nigeria", "North Korea", "North Macedonia", "Norway", "Oman", "Pakistan", "Palau", "Panama", "Papua New Guinea", "Paraguay", "Peru", "Philippines", "Poland", "Portugal", "Qatar", "Romania", "Russia", "Rwanda", "Saint Kitts and Nevis", "Saint Lucia", "Saint Vincent and the Grenadines", "Samoa", "San Marino", "Sao Tome and Principe", "Saudi Arabia", "Senegal", "Serbia", "Seychelles", "Sierra Leone", "Singapore", "Slovakia", "Slovenia", "Solomon Islands", "Somalia", "South Africa", "South Korea", "South Sudan", "Spain", "Sri Lanka", "Sudan", "Suriname", "Sweden", "Switzerland", "Syria", "Taiwan", "Tajikistan", "Tanzania", "Thailand", "Timor-Leste", "Togo", "Tonga", "Trinidad and Tobago", "Tunisia", "Turkey", "Turkmenistan", "Tuvalu", "Uganda", "Ukraine", "United Arab Emirates", "Uruguay", "Uzbekistan", "Vanuatu", "Vatican City", "Venezuela", "Vietnam", "Yemen", "Zambia", "Zimbabwe"
];

export default function SendMoneyStep({ data, updateData, onNext }: Props) {
  const [countries, setCountries] = useState<string[]>(
    data.sendMoneyCountries.length > 0 ? data.sendMoneyCountries : []
  );
  const [isAdding, setIsAdding] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const removeCountry = (c: string) => {
    setCountries(countries.filter(country => country !== c));
  };

  const addCountry = (c: string) => {
    if (!countries.includes(c)) {
      setCountries([...countries, c]);
    }
    setIsAdding(false);
    setSearchTerm("");
  };

  const handleContinue = () => {
    updateData({ 
      sendMoneyCountries: countries 
    });
    onNext();
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="text-gray-500 mb-6 mt-[-10px] text-[17px] text-center px-6">
        Give us your best guess. Add countries you&apos;ll probably send money to.
      </p>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] p-6 mb-8 w-full max-w-md min-h-[220px]">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Countries</h2>
        
        <div className="flex flex-wrap gap-2 items-center">
          {countries.map(country => (
            <div 
              key={country} 
              className="px-4 py-2 bg-[#DDF0FF] hover:bg-[#cde7ff] transition-colors rounded-full flex items-center gap-2 group cursor-pointer"
              onClick={() => removeCountry(country)}
            >
              <span className="text-sm font-semibold text-gray-900">{country}</span>
              <X className="w-4 h-4 text-gray-900 opacity-60 group-hover:opacity-100" strokeWidth={2.5} />
            </div>
          ))}

          {!isAdding ? (
            <button 
              onClick={() => setIsAdding(true)}
              className="px-4 py-2 bg-white border border-gray-200 hover:border-[#DDF0FF] hover:bg-[#f5fbff] transition-colors rounded-full flex items-center gap-2 text-sm font-semibold text-gray-700"
            >
              <Plus className="w-4 h-4 text-gray-500" strokeWidth={2.5} />
              Add country
            </button>
          ) : (
            <div className="w-full mt-4 flex flex-col gap-2 p-2 border border-gray-100 rounded-xl bg-white shadow-sm overflow-hidden z-10 transition-all">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input 
                  type="text" 
                  placeholder="Search countries..." 
                  className="w-full text-sm pl-9 pr-3 py-2.5 border border-gray-200 rounded-lg outline-none focus:border-[#DDF0FF] focus:ring-2 focus:ring-[#DDF0FF] transition-all"
                  value={searchTerm}
                  onChange={e => setSearchTerm(e.target.value)}
                  autoFocus
                />
              </div>
              <div className="flex flex-col gap-1 overflow-y-auto max-h-48 pr-1 mt-1">
                {AVAILABLE_COUNTRIES
                  .filter(c => !countries.includes(c))
                  .filter(c => c.toLowerCase().includes(searchTerm.toLowerCase()))
                  .map(c => (
                  <button
                    key={c}
                    onClick={() => addCountry(c)}
                    className="text-left px-3 py-2.5 hover:bg-[#F5F8FF] rounded-lg text-sm text-gray-700 font-medium transition-colors"
                  >
                    {c}
                  </button>
                ))}
                
                {AVAILABLE_COUNTRIES.filter(c => !countries.includes(c) && c.toLowerCase().includes(searchTerm.toLowerCase())).length === 0 && (
                  <div className="px-3 py-4 text-center text-sm text-gray-500">
                    No countries found
                  </div>
                )}
              </div>
              <Button variant="ghost" className="text-xs text-gray-500 font-medium hover:bg-gray-100 mt-1 h-8" onClick={() => { setIsAdding(false); setSearchTerm(""); }}>Cancel</Button>
            </div>
          )}
        </div>
      </div>

      <Button 
        className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200 disabled:opacity-50"
        onClick={handleContinue} 
        disabled={countries.length === 0}
      >
        Continue
      </Button>
    </div>
  );
}
