import { Fragment, useState } from "react";
import { Button } from "@/components/ui/button";
import { Gate1Result, Gate2Result, Gate3Result } from "@/lib/types";
import { Code2, X } from "lucide-react";

interface Props {
  gate1Result: Gate1Result | null;
  gate2Result: Gate2Result | null;
  gate3Result: Gate3Result | null;
}

export default function RationaleModal({ gate1Result, gate2Result, gate3Result }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const [copied, setCopied] = useState(false);

  let rationaleData: any = {};
  
  if (gate2Result?.tier === 'high') {
    rationaleData = {
      outcome: "accept",
      confidence: "high",
      resolvedAt: "gate_2",
      analystBrief: "Application auto-accepted at Gate 2. Multiple active platforms verified. High confidence signal bypassed Gate 3 Semantic Check.",
      flags: [],
      onlinePresenceData: gate2Result
    };
  } else if (gate3Result) {
    rationaleData = {
      ...gate3Result,
      onlinePresenceData: gate2Result
    };
  }

  const jsonString = JSON.stringify(rationaleData, null, 2);

  const handleCopy = () => {
    navigator.clipboard.writeText(jsonString);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Fragment>
      <div className="pt-6 border-t border-gray-100 flex justify-center mt-8">
        <Button 
          variant="ghost" 
          className="text-gray-500 hover:text-gray-900 hover:bg-gray-100 rounded-xl px-4 py-2 flex items-center gap-2"
          onClick={() => setIsOpen(true)}
        >
          <Code2 className="w-5 h-5" />
          <span>View Raw Scraper Payload</span>
        </Button>
      </div>

      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-gray-900/40 backdrop-blur-sm p-4 sm:p-6 transition-opacity">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="flex justify-between items-center p-6 border-b border-gray-100">
              <h2 className="text-xl font-bold tracking-tight text-gray-900">Raw API Output</h2>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-800 transition-colors bg-gray-100 hover:bg-gray-200 p-2 rounded-full"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            
            <div className="bg-slate-900 flex-1 p-6 relative overflow-y-auto w-full">
              <Button 
                size="sm" 
                variant="secondary"
                className="absolute top-4 right-4 h-8 bg-slate-800 text-slate-300 hover:text-white hover:bg-slate-700 border-none rounded-lg"
                onClick={handleCopy}
              >
                {copied ? "Copied!" : "Copy JSON"}
              </Button>
              <pre className="text-sm font-mono text-slate-300 w-full overflow-x-auto pt-8 pb-4">
                <code dangerouslySetInnerHTML={{ 
                  __html: jsonString
                    .replace(/"(.*?)":/g, '<span class="text-blue-400">"$1"</span>:')
                    .replace(/:\s"(.*?)"/g, ': <span class="text-green-400">"$1"</span>')
                }} />
              </pre>
            </div>
          </div>
        </div>
      )}
    </Fragment>
  );
}
