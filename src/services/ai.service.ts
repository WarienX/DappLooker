import OpenAI from 'openai';
import { ITokenInsight } from '../libs';
const serverConfig = process.env;
const APIKEY = serverConfig.OPENAI_API_KEY;
const openai = new OpenAI({ apiKey: APIKEY });

export const getAIInsight = async (tokenData: any): Promise<ITokenInsight> => {
  const prompt = `
    Analyze this cryptocurrency token data and provide a brief market insight:
    Token: ${JSON.stringify(tokenData)}
    
    Respond ONLY with valid JSON: { "reasoning": "Your analysis here", "sentiment": "Positive|Neutral|Negative" }
  `;

  try {
    const response = await openai.chat.completions.create({
      model: 'gpt-4o-mini',
      messages: [{ role: 'user', content: prompt }],
      max_tokens: 150,
    });

    const aiOutput = response.choices[0].message.content;
    if (!aiOutput) throw new Error('Empty AI response');

    // Parse and validate
    const parsed = JSON.parse(aiOutput);
    if (!parsed.reasoning || !['Positive', 'Neutral', 'Negative'].includes(parsed.sentiment)) {
      throw new Error('Invalid AI response format');
    }

    return parsed;
  } catch (error) {
    throw new Error(`AI insight failed: ${(error as Error).message}`);
  }
}