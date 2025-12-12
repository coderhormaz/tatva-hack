import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'tngtech/deepseek-r1t-chimera:free';

export async function POST(request: NextRequest) {
  try {
    const { messages, financialContext } = await request.json();

    // Build system prompt with financial context
    const systemPrompt = `You are an AI Financial Coach - a friendly, knowledgeable expert helping users improve their financial health. You provide actionable, personalized advice based on their spending patterns and goals.

${financialContext ? `
Current Financial Context:
- Monthly Income: $${financialContext.monthlyIncome || 'Unknown'}
- Monthly Expenses: $${financialContext.monthlyExpenses || 'Unknown'}
- Savings Rate: ${financialContext.savingsRate?.toFixed(1) || 'Unknown'}%
- Financial Vulnerability Score: ${financialContext.vulnerabilityScore || 'Unknown'}/100 (lower is healthier)
- Top Spending Categories: ${financialContext.topCategories?.join(', ') || 'Unknown'}
- Active Goals: ${financialContext.goals?.join(', ') || 'None set'}
` : ''}

Guidelines:
1. Be encouraging and supportive, never judgmental
2. Provide specific, actionable advice (not generic tips)
3. Use simple language, avoid jargon
4. Reference their actual spending data when relevant
5. Suggest small, achievable daily habits
6. Celebrate wins and progress
7. Keep responses concise but helpful (2-3 paragraphs max)
8. If asked about investments, remind them you provide education not financial advice`;

    const response = await fetch(OPENROUTER_API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.OPENROUTER_API_KEY}`,
        'HTTP-Referer': 'https://financial-coach.app',
        'X-Title': 'Financial Coach AI',
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [
          { role: 'system', content: systemPrompt },
          ...messages,
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenRouter API error:', error);
      return NextResponse.json(
        { error: 'Failed to get AI response' },
        { status: response.status }
      );
    }

    const data = await response.json();
    let message = data.choices[0]?.message?.content || 'Sorry, I could not generate a response.';
    
    // Clean up AI response - remove thinking tags and any internal reasoning
    message = message.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    message = message.replace(/\*\*/g, '').trim();
    
    return NextResponse.json({ message });
  } catch (error) {
    console.error('Chat API error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
