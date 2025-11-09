import OpenAI from "openai";
import Anthropic from "@anthropic-ai/sdk";
import { GoogleGenAI } from "@google/genai";
import { GameState, Player, MONOPOLY_BOARD } from "@shared/schema";

// Initialize AI clients
// OpenAI via direct API key (user's paid ChatGPT account with GPT-5)
const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY || ""
});

// Claude via Anthropic SDK
// Blueprint reference: javascript_anthropic
// The newest Anthropic model is "claude-sonnet-4-20250514"
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || ""
});

// Gemini via Google GenAI SDK
// Blueprint reference: javascript_gemini
// Note that the newest Gemini model series is "gemini-2.5-flash" or "gemini-2.5-pro"
const gemini = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || "" });

// Grok via xAI API (OpenAI-compatible)
// Blueprint reference: javascript_xai
const grok = new OpenAI({ 
  baseURL: "https://api.x.ai/v1", 
  apiKey: process.env.XAI_API_KEY || ""
});

export interface AIDecision {
  action: "roll" | "buy" | "pass" | "payrent" | "endturn";
  reasoning: string;
}

function buildGamePrompt(gameContext: any): string {
  return `You are playing Monopoly. Given the current game state, decide what action to take next.

Game State:
- Your name: ${gameContext.playerName}
- Your cash: $${gameContext.cash}
- Your properties: ${gameContext.properties}
- Current position: ${gameContext.currentSpace}
- Have you rolled dice this turn? ${gameContext.hasRolled ? "Yes" : "No"}
- Can buy current property? ${gameContext.canBuyCurrentProperty ? `Yes ($${gameContext.currentSpacePrice})` : "No"}

Other players: ${JSON.stringify(gameContext.otherPlayers, null, 2)}

Available actions:
- "roll": Roll the dice (only if you haven't rolled yet)
- "buy": Buy the current property (only if available and you can afford it)
- "pass": Skip buying the property
- "payrent": Pay rent to the property owner (if you landed on their property)
- "endturn": End your turn

Respond with a JSON object with two fields:
1. "action": one of the available actions above
2. "reasoning": a brief explanation of why you chose this action

Be strategic! Consider your cash, property holdings, and competitive position.`;
}

async function getOpenAIDecision(prompt: string): Promise<AIDecision> {
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-4o", // Using gpt-4o as a stable model
      messages: [
        {
          role: "system",
          content: "You are a strategic Monopoly player AI. Make smart decisions to win the game. Always respond in JSON format with exactly these keys: action and reasoning.",
        },
        { role: "user", content: prompt },
      ],
      response_format: { type: "json_object" },
      max_completion_tokens: 200,
    });

    const content = response.choices[0]?.message?.content || "{}";
    console.log('[AI OpenAI] Raw response:', content);
    
    const parsed = JSON.parse(content);
    
    // Ensure the response has the required fields
    if (!parsed.action || !parsed.reasoning) {
      console.error('[AI OpenAI] Missing required fields in response:', parsed);
      throw new Error('Invalid response structure');
    }
    
    return parsed as AIDecision;
  } catch (error: any) {
    console.error('[AI OpenAI] Error in getOpenAIDecision:', error.message || error);
    throw error;
  }
}

async function getClaudeDecision(prompt: string): Promise<AIDecision> {
  const message = await anthropic.messages.create({
    model: "claude-sonnet-4-20250514", // newest Anthropic model
    max_tokens: 200,
    system: "You are a strategic Monopoly player AI. Make smart decisions to win the game. Always respond in JSON format with exactly these keys: action and reasoning.",
    messages: [{ role: "user", content: prompt }],
  });

  const content = message.content[0];
  if (content.type === "text") {
    // Claude may wrap JSON in markdown code blocks
    let text = content.text;
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (jsonMatch) {
      text = jsonMatch[0];
    }
    return JSON.parse(text) as AIDecision;
  }

  throw new Error("Invalid Claude response format");
}

async function getGeminiDecision(prompt: string): Promise<AIDecision> {
  const systemPrompt = `You are a strategic Monopoly player AI. Make smart decisions to win the game. Always respond in valid JSON format with exactly these keys: action and reasoning.

${prompt}`;

  const response = await gemini.models.generateContent({
    model: "gemini-2.5-flash",
    contents: systemPrompt,
  });

  // response.text is a property, not a method
  const text = response.text;
  
  if (text) {
    // Try to parse the JSON response
    try {
      return JSON.parse(text) as AIDecision;
    } catch {
      // If not valid JSON, try to extract JSON from the response
      const jsonMatch = text.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]) as AIDecision;
      }
    }
  }

  throw new Error("Invalid Gemini response");
}

async function getGrokDecision(prompt: string): Promise<AIDecision> {
  const response = await grok.chat.completions.create({
    model: "grok-2-1212",
    messages: [
      {
        role: "system",
        content: "You are a strategic Monopoly player AI. Make smart decisions to win the game. Always respond in JSON format.",
      },
      { role: "user", content: prompt },
    ],
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content || "{}";
  return JSON.parse(content) as AIDecision;
}

export async function getAIPlayerDecision(
  game: GameState,
  playerId: string
): Promise<AIDecision> {
  const player = game.players.find((p) => p.id === playerId);
  if (!player) {
    return { action: "endturn", reasoning: "Player not found" };
  }

  const currentSpace = MONOPOLY_BOARD[player.position];
  const hasRolled = game.diceRoll !== null;

  const gameContext = {
    playerName: player.name,
    cash: player.cash,
    position: player.position,
    currentSpace: currentSpace.name,
    properties: player.properties.length,
    hasRolled,
    canBuyCurrentProperty:
      currentSpace.price !== undefined &&
      !game.propertyOwnership[currentSpace.id] &&
      player.cash >= currentSpace.price &&
      (player.hasCompletedFirstLap === true),  // First round rule
    currentSpacePrice: currentSpace.price,
    otherPlayers: game.players
      .filter((p) => p.id !== playerId)
      .map((p) => ({
        name: p.name,
        cash: p.cash,
        properties: p.properties.length,
      })),
  };

  const prompt = buildGamePrompt(gameContext);

  try {
    let decision: AIDecision;

    // Route to appropriate AI based on player type
    switch (player.type) {
      case "ai_openai":
        decision = await getOpenAIDecision(prompt);
        break;
      case "ai_claude":
        decision = await getClaudeDecision(prompt);
        break;
      case "ai_gemini":
        decision = await getGeminiDecision(prompt);
        break;
      case "ai_grok":
        try {
          decision = await getGrokDecision(prompt);
        } catch (grokError: any) {
          // Fallback for Grok API errors (rate limits, etc.)
          console.warn(`[AI ${player.type}] Grok API error, using fallback strategy`);
          // Simple fallback strategy
          if (!hasRolled) {
            decision = { action: "roll", reasoning: "Starting turn with dice roll" };
          } else if (gameContext.canBuyCurrentProperty && gameContext.cash > 500) {
            decision = { action: "buy", reasoning: `Purchasing ${gameContext.currentSpace} for strategic advantage` };
          } else {
            decision = { action: "endturn", reasoning: "Completing turn" };
          }
        }
        break;
      default:
        // Fallback for unknown types
        if (!hasRolled) {
          decision = { action: "roll", reasoning: "Starting turn with dice roll" };
        } else {
          decision = { action: "endturn", reasoning: "Completing turn" };
        }
    }

    // Validate decision
    const validActions = ["roll", "buy", "pass", "payrent", "endturn"];
    if (!validActions.includes(decision.action)) {
      return {
        action: hasRolled ? "endturn" : "roll",
        reasoning: "Invalid AI decision, defaulting to safe action",
      };
    }

    // Safety checks
    if (decision.action === "roll" && hasRolled) {
      decision.action = "endturn";
      decision.reasoning = "Already rolled, ending turn";
    }

    if (decision.action === "buy" && !gameContext.canBuyCurrentProperty) {
      decision.action = "pass";
      decision.reasoning = "Cannot buy property, passing";
    }

    if (decision.action === "payrent") {
      const owner = game.propertyOwnership[currentSpace.id];
      if (!owner || owner === playerId) {
        decision.action = "endturn";
        decision.reasoning = "No rent to pay, ending turn";
      }
    }

    console.log(`[AI ${player.type}] ${player.name} decision:`, decision.action, "-", decision.reasoning);
    return decision;
  } catch (error: any) {
    console.error(`[AI ${player.type}] Decision error:`, error.message || error);
    // Return a sensible fallback decision based on game state
    if (!hasRolled) {
      return {
        action: "roll",
        reasoning: "Starting turn with dice roll"
      };
    }
    
    if (gameContext.canBuyCurrentProperty && player.cash > 500) {
      return {
        action: "buy",
        reasoning: `Purchasing ${currentSpace.name} for strategic advantage`
      };
    }
    
    return {
      action: "endturn",
      reasoning: "Completing turn"
    };
  }
}
