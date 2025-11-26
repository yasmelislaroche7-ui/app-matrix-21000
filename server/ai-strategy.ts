import OpenAI from "openai";

// the newest OpenAI model is "gpt-5" which was released August 7, 2025. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

export async function analyzeMarketForLiquidity(pair: string, currentPrice: string, volatility: number): Promise<string> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are an expert Uniswap V3 liquidity pool AI assistant. Analyze market conditions and provide specific trading recommendations for liquidity provision strategies.",
        },
        {
          role: "user",
          content: `Analyze the ${pair} market:
- Current Price: ${currentPrice}
- Volatility Index: ${volatility}

Provide a specific AI recommendation for liquidity pool optimization on Uniswap V3. Keep response under 100 words.`,
        },
      ],
      max_completion_tokens: 500,
    });

    return response.choices[0].message.content || "Unable to analyze market conditions";
  } catch (error) {
    console.error("AI analysis error:", error);
    return "AI analysis unavailable - using default strategy";
  }
}

export async function generateRebalanceStrategy(pair: string, currentRange: { min: string; max: string }, performance: { apy: string; winRate: string }): Promise<{ action: string; reason: string }> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a Uniswap V3 liquidity management AI. Analyze positions and recommend rebalancing strategies.",
        },
        {
          role: "user",
          content: `Current position for ${pair}:
- Price Range: ${currentRange.min} - ${currentRange.max}
- Current APY: ${performance.apy}%
- Win Rate: ${performance.winRate}%

Recommend ONE specific action (expand range / tighten range / harvest fees / hold) with reasoning.`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 300,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"action":"hold","reason":"Normal market conditions"}');
    return result;
  } catch (error) {
    console.error("Rebalance strategy error:", error);
    return { action: "hold", reason: "AI unavailable - default to hold" };
  }
}

export async function predictOptimalHarvestTiming(feeAccumulated: string, gasPrice: string): Promise<boolean> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5",
      messages: [
        {
          role: "system",
          content: "You are a gas-optimization AI for DeFi. Determine if now is optimal time to harvest fees.",
        },
        {
          role: "user",
          content: `Fee accumulated: ${feeAccumulated} USD
Current gas price: ${gasPrice} gwei

Should we harvest NOW? Respond with JSON: {"shouldHarvest": boolean, "confidence": 0-1}`,
        },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 100,
    });

    const result = JSON.parse(response.choices[0].message.content || '{"shouldHarvest":false}');
    return result.shouldHarvest;
  } catch (error) {
    console.error("Harvest timing error:", error);
    return false;
  }
}
