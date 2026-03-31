import { useState } from "react";
import { Button } from "@/components/ui/button";
import { ApplicationData } from "@/lib/types";
import { ChevronRight } from "lucide-react";

interface Props {
  data: ApplicationData;
  updateData: (d: Partial<ApplicationData>) => void;
  onNext: () => void;
  onPrev: () => void;
}

const CATEGORIES = [
  {
    id: "finance",
    title: "Financial services, products or holding companies",
    subcategories: ["Financial consulting", "Accounting", "Tax or audit"]
  },
  {
    id: "food",
    title: "Restaurants, food, beverages or tobacco",
    subcategories: ["Restaurant", "Cafe", "Food delivery"]
  },
  {
    id: "health",
    title: "Health, fitness or personal care",
    subcategories: ["Gym", "Pharmacy", "Personal training"]
  },
  {
    id: "realestate",
    title: "Real estate or construction",
    subcategories: ["Construction", "Real estate agency", "Property management"]
  },
  {
    id: "consulting",
    title: "Consulting, IT or business services",
    subcategories: [
      "Artificial Intelligence",
      "Cloud computing",
      "Coaching & training",
      "Company establishment or formation service",
      "Data processing and hosting",
      "IT consulting",
      "IT infrastructure",
      "IT security",
      "Legal services",
      "Management consulting",
      "Other consulting"
    ]
  },
  {
    id: "design",
    title: "Design, marketing or communication",
    subcategories: ["Graphic design", "Digital marketing", "PR agency"]
  }
];

export default function BusinessCategoryStep({ data, updateData, onNext }: Props) {
  const [selectedCategory, setSelectedCategory] = useState<string | null>(
    CATEGORIES.find(c => c.title === data.businessCategory)?.id || null
  );
  const [selectedSub, setSelectedSub] = useState<string | null>(data.businessSubcategory || null);

  const activeCategory = CATEGORIES.find(c => c.id === selectedCategory);

  const handleContinue = () => {
    if (activeCategory && selectedSub) {
      updateData({ 
        businessCategory: activeCategory.title, 
        businessSubcategory: selectedSub 
      });
      onNext();
    }
  };

  return (
    <div className="w-full flex flex-col items-center">
      <p className="text-gray-500 mb-6 mt-[-10px] text-[17px]">Which category best describes your business?</p>

      <div className="bg-white rounded-2xl border border-gray-100 shadow-[0_4px_20px_-4px_rgba(0,0,0,0.05)] mb-8 w-full max-w-4xl overflow-hidden flex h-[500px]">
        {/* Left Column: Categories */}
        <div className="w-1/2 border-r border-gray-100 flex flex-col">
          <div className="p-6 pb-2">
            <h2 className="text-xl font-bold text-gray-900">Category</h2>
            <p className="text-xs font-semibold tracking-wider text-gray-400 mt-6 uppercase">Popular</p>
          </div>
          <div className="overflow-y-auto px-4 pb-6 custom-scrollbar flex-1">
            <div className="space-y-1">
              {CATEGORIES.map((cat) => {
                const isSelected = selectedCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => {
                      setSelectedCategory(cat.id);
                      setSelectedSub(null); // reset sub on category change
                    }}
                    className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm transition-colors ${
                      isSelected 
                        ? "bg-[#E6F0FF] text-gray-900 font-medium" 
                        : "text-gray-700 hover:bg-gray-50"
                    }`}
                  >
                    <span className="truncate pr-4">{cat.title}</span>
                    {!isSelected && <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />}
                  </button>
                );
              })}
            </div>
            
            <div className="p-2 pt-6">
              <p className="text-xs font-semibold tracking-wider text-gray-400 uppercase mb-2 ml-2">Other</p>
              <button className="w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <span className="truncate pr-4">Education or learning</span>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </button>
              <button className="w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <span className="truncate pr-4">Entertainment, arts or photography</span>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </button>
              <button className="w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm text-gray-700 hover:bg-gray-50 transition-colors">
                <span className="truncate pr-4">Non-profit, charity or political organisations</span>
                <ChevronRight className="w-4 h-4 text-gray-300 flex-shrink-0" />
              </button>
            </div>
          </div>
        </div>

        {/* Right Column: Sub-categories */}
        <div className="w-1/2 flex flex-col bg-gray-50/30">
          <div className="p-6 pb-2">
            <h2 className="text-xl font-bold text-gray-900">Sub-category</h2>
            {selectedCategory && (
              <p className="text-xs font-semibold tracking-wider text-gray-400 mt-6 uppercase">Options</p>
            )}
          </div>
          <div className="overflow-y-auto px-4 pb-6 custom-scrollbar flex-1">
            {!selectedCategory ? (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Select a category first
              </div>
            ) : (
              <div className="space-y-1">
                {activeCategory?.subcategories.map((sub) => {
                  const isSelected = selectedSub === sub;
                  return (
                    <button
                      key={sub}
                      onClick={() => setSelectedSub(sub)}
                      className={`w-full flex items-center justify-between text-left px-4 py-3 rounded-xl text-sm transition-colors ${
                        isSelected 
                          ? "bg-[#E6F0FF] text-gray-900 font-medium" 
                          : "text-gray-700 hover:bg-gray-100/50"
                      }`}
                    >
                      <span className="truncate pr-4">{sub}</span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="fixed bottom-10 left-0 right-0 flex justify-center z-10 pointer-events-none">
        <Button 
          className="w-full max-w-sm bg-[#FFD84D] hover:bg-[#F2CC48] text-black font-extrabold tracking-wide uppercase h-14 rounded-full text-base transition-colors duration-200 pointer-events-auto shadow-2xl"
          onClick={handleContinue} 
          disabled={!selectedCategory || !selectedSub}
        >
          Continue
        </Button>
      </div>
    </div>
  );
}
