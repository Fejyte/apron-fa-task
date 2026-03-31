import { NextResponse } from 'next/server';
import { pollApifyRun } from '@/lib/apifyPoller';
import { PlatformLink, PlatformResult, Gate2Result } from '@/lib/types';

export const maxDuration = 60; // Allow sufficient time for Vercel functions to poll

export async function POST(req: Request) {
  try {
    const { platforms, businessCategory, description, applicantName } = await req.json();
    const token = process.env.APIFY_API_TOKEN;

    if (!token) {
      console.warn('Missing APIFY_API_TOKEN - using simulated mock passing data for all platforms.');
      const simulatedResults: PlatformResult[] = platforms.map((p: PlatformLink) => ({
        platform: p.platform,
        url: p.url,
        passed: true,
        reason: "Simulated passed platform based on mock Apify logic because token is missing.",
        ageStatus: "confirmed",
        accountAgeProxy: "Mock derived age > 3 months",
        lastActivity: new Date().toISOString(),
        rawSignals: { mock: true }
      }));
      return NextResponse.json({
        tier: simulatedResults.length >= 2 ? 'high' : (simulatedResults.length === 1 ? 'medium' : 'none'),
        passCount: simulatedResults.length,
        results: simulatedResults
      });
    }

    const promises = platforms.map(async (p: PlatformLink): Promise<PlatformResult> => {
      try {
        let actorId = "";
        let input = {};
        
        if (p.platform === "Instagram") {
          actorId = "apify~instagram-scraper";
          input = { directUrls: [p.url], resultsType: "details", resultsLimit: 1 };
        } else if (p.platform === "TikTok") {
          actorId = "clockworks~tiktok-scraper";
          // extract handle naive logic (in a real app, robust regex)
          const handle = p.url.split('@')[1]?.split('/')[0] || p.url.split('/').pop();
          input = { profiles: [handle], resultsType: "user", maxItems: 30 };
        } else if (p.platform === "LinkedIn") {
          console.log(`[Gate 2] Dispatching LinkedIn scraper for ${p.url}`);
          actorId = "harvestapi~linkedin-profile-scraper";
          let formattedUrl = p.url.trim();
          if (!formattedUrl.startsWith("http")) {
            formattedUrl = "https://" + formattedUrl;
          }
          input = { urls: [formattedUrl] };
        } else if (p.platform === "Facebook") {
          actorId = "apify~facebook-pages-scraper";
          input = { startUrls: [{ url: p.url }] };
        } else {
          actorId = "apify~rag-web-browser";
          input = { 
            query: p.url,
            maxResults: 1,
            outputFormats: ["markdown"]
          };
        }

        const runRes = await fetch(`https://api.apify.com/v2/acts/${actorId}/runs?token=${token}&memory=1024`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(input)
        });

        if (!runRes.ok) {
          const errBody = await runRes.text();
          throw new Error(`Failed to start actor ${actorId}: ${errBody}`);
        }

        const runData = await runRes.json();
        const items = await pollApifyRun(runData.data.id, token, 45000);
        
        // --- STRICT AI EVALUATION LOGIC FOR GATE 2 ---
        let passed = false;
        let reason = "No data scraped.";
        let ageProxy = null;

        if (items && items.length > 0) {
          const systemPrompt = `You are a rigorous KYC/KYB analyst evaluating raw JSON scraped from an online platform profile.
You MUST output a raw JSON object:
{
  "passed": boolean,
  "reason": "Clear explanation of why it passed or failed.",
  "followerCountEstimate": number,
  "accountAgeProxy": "Explanation of how you inferred age/activity duration"
}

STRICT CRITERIA TO PASS (ALL FOUR MUST BE TRUE):
1. Audience Size: Follower, Subscriber, or Connection count must be strictly > 100.
2. Account Age: You must confidently infer the account is > 3 months old (e.g., look for early post dates, creation dates, or earliest job experience dates).
3. Relevance: The handle, name, or bio MUST logically relate to the provided business details:
   - Applicant Name: ${applicantName}
   - Business Category: ${businessCategory}
   - Business Description: ${description}
4. Recent Activity: The account MUST have shown public activity within the last 1 month (e.g., a recent post, recent activity timestamp, or current ongoing job experience).

If ANY criteria fails, "passed" must be false. Use your best judgment extracting these variables from the nested JSON.`;

          const openAiRes = await fetch("https://api.openai.com/v1/chat/completions", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              "Authorization": `Bearer ${process.env.OPENAI_API_KEY}`
            },
            body: JSON.stringify({
              model: "gpt-4o-mini",
              messages: [
                { role: "system", content: systemPrompt },
                { role: "user", content: JSON.stringify(items[0]).slice(0, 15000) } // Prevent token overflow limits
              ],
              response_format: { type: "json_object" }
            })
          });

          if (openAiRes.ok) {
            const openAiData = await openAiRes.json();
            try {
              const evalResult = JSON.parse(openAiData.choices[0].message.content);
              passed = evalResult.passed;
              reason = evalResult.reason;
              ageProxy = evalResult.accountAgeProxy;
            } catch (e) {
              console.error("Failed to parse OpenAI Gate 2 evaluation", e);
            }
          }
        }
        
        return {
          platform: p.platform,
          url: p.url,
          passed,
          reason,
          ageStatus: passed ? "confirmed" : "unconfirmed",
          accountAgeProxy: ageProxy,
          lastActivity: new Date().toISOString(),
          rawSignals: items && items.length > 0 ? items[0] : {}
        };

      } catch (err: any) {
        console.error(`Error processing ${p.platform}:`, err);
        return {
          platform: p.platform,
          url: p.url,
          passed: false,
          reason: `Failed to scrape - ${err.message}`,
          ageStatus: 'unavailable',
          accountAgeProxy: null,
          lastActivity: null,
          rawSignals: { error: err.message }
        };
      }
    });

    const results = await Promise.all(promises);
    const passCount = results.filter(r => r.passed).length;
    let tier: 'high' | 'medium' | 'none' = 'none';
    
    if (passCount >= 2) tier = 'high';
    else if (passCount === 1) tier = 'medium';

    const gate2Result: Gate2Result = { tier, passCount, results };
    
    return NextResponse.json(gate2Result);
  } catch (err: any) {
    return NextResponse.json({ success: false, error: err.message, code: 'INTERNAL_ERROR' }, { status: 500 });
  }
}
