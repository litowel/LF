import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY || "YOUR_API_KEY"
});

export const geminiService = {
  async analyzeUrl(url: string) {
    const prompt = `Analyze this URL and extract business type, industry, value proposition, ideal customer segments, and a customer discovery plan. URL: ${url}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        tools: [{ googleSearch: {} }],
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            businessType: { type: Type.STRING },
            industry: { type: Type.STRING },
            valueProposition: { type: Type.STRING },
            segments: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  demographics: { type: Type.STRING },
                  interests: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  painPoints: {
                    type: Type.ARRAY,
                    items: { type: Type.STRING },
                  },
                  whereToFind: { type: Type.STRING },
                },
              },
            },
            discoveryPlan: {
              type: Type.OBJECT,
              properties: {
                platforms: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                keywords: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                communities: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
                strategies: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  },

  async generateOutreach(
    platform: string,
    leadDetails: string,
    businessProposition: string,
    goal: string
  ) {
    const prompt = `Generate a personalized, non-spammy outreach message template for a potential lead on ${platform}.
    
    Lead details: ${leadDetails}
    Our Value Proposition: ${businessProposition}
    Goal: ${goal}
    
    Keep the tone natural, authentic, and compliant with platform policies. The message should be short, friendly, and spark a conversation, without being purely sales-driven. Ensure no illegal scraping or aggressive spam language. Return a plain text message.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  },

  async getPlatformRecommendations(industry: string) {
    const prompt = `What are the best platforms and directories for finding leads manually and safely in the following industry: ${industry}? 
    Please return a JSON object with a list of recommended 'sources' containing 'name' and 'strategy'.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            sources: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  strategy: { type: Type.STRING },
                },
              },
            },
          },
        },
      },
    });

    const text = response.text || "{}";
    return JSON.parse(text);
  },

  async generateFirst500Plan(input: string, targetMarket: string) {
    const prompt = `Help the user systematically discover and reach their first 500 potential customers organically, without using illegal scraping or automated spam.

Input/Business description: ${input}
Target Market Context: ${targetMarket || 'Not provided'}

Provide a VERY DETAILED AND ACTIONABLE JSON response adhering perfectly to the schema.
For 'searchQueries', provide 5-10 context-aware queries per platform. Include 'jargonVariations' (industry-specific terms or trending topics) and 'negativeKeywords' (words to exclude to filter out irrelevant results, like -jobs, -hiring).
For 'actionPlan', give a realistic, manual, scaleable system.
For 'content', expand the strategy to include specific 'format' (e.g., short video script, carousel outline), detailed 'scriptOrOutline', and 'postingFrequency' per platform.
For 'adCampaigns', generate 2-3 custom paid advertisement copies (Google Ads, Facebook, etc.) with hyper-targeted audience setups.`;

    const response = await ai.models.generateContent({
      model: "gemini-3.1-pro-preview",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            customerProfiles: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  demographics: { type: Type.STRING },
                  interests: { type: Type.ARRAY, items: { type: Type.STRING } },
                  painPoints: { type: Type.ARRAY, items: { type: Type.STRING } },
                  buyingTriggers: { type: Type.ARRAY, items: { type: Type.STRING } },
                }
              }
            },
            platforms: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING },
                  whyHere: { type: Type.STRING },
                  targetingApproach: { type: Type.STRING }
                }
              }
            },
            searchQueries: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING },
                  queries: { type: Type.ARRAY, items: { type: Type.STRING } },
                  jargonVariations: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Industry-specific terms" },
                  negativeKeywords: { type: Type.ARRAY, items: { type: Type.STRING }, description: "Keywords to exclude e.g. jobs, hiring" }
                }
              }
            },
            actionPlan: {
              type: Type.OBJECT,
              properties: {
                steps: { type: Type.ARRAY, items: { type: Type.STRING } },
                details: { type: Type.STRING }
              }
            },
            outreach: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "e.g., DM, Email, Follow-up" },
                  strategy: { type: Type.STRING },
                  template: { type: Type.STRING }
                }
              }
            },
            content: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  type: { type: Type.STRING, description: "e.g., TikTok, LinkedIn Carousel" },
                  idea: { type: Type.STRING },
                  format: { type: Type.STRING, description: "e.g., short video script, carousel post outline" },
                  scriptOrOutline: { type: Type.STRING },
                  postingFrequency: { type: Type.STRING }
                }
              }
            },
            adCampaigns: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  platform: { type: Type.STRING, description: "e.g., Facebook Ads, Google Search" },
                  targetAudience: { type: Type.STRING },
                  headline: { type: Type.STRING },
                  adCopy: { type: Type.STRING }
                }
              }
            },
            timePlan: {
              type: Type.OBJECT,
              properties: {
                aggressive: { type: Type.STRING, description: "How to reach in 7 days" },
                balanced: { type: Type.STRING, description: "How to reach in 14 days" },
                relaxed: { type: Type.STRING, description: "How to reach in 30 days" }
              }
            },
            dailyGuidance: {
              type: Type.OBJECT,
              properties: {
                task: { type: Type.STRING, description: "A simple daily task summary" },
                checklist: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            }
          }
        }
      }
    });

    let parsed = {};
    try {
      const text = response.text || "{}";
      const cleanedText = text.replace(/^```json\s*/, '').replace(/\s*```$/, '').trim();
      parsed = JSON.parse(cleanedText);
    } catch (e) {
      console.error("Failed to parse JSON response:", e);
    }
    return parsed;
  },

  async generateFollowUp(leadDetails: string, businessProposition: string, previousMessage: string, delayDays: number) {
    const prompt = `Generate a personalized, non-spammy follow-up outreach message based on the previous interaction.
    
    Lead details: ${leadDetails}
    Our Value Proposition: ${businessProposition}
    Previous Message Sent: "${previousMessage}"
    Time passed since previous message: ${delayDays} days
    
    Keep the tone natural, friendly, and non-pushy. Acknowledge the time passed appropriately, and try to re-engage the lead without being purely sales-driven or aggressive. Return a plain text message.`;

    const response = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
    });

    return response.text;
  }
};
