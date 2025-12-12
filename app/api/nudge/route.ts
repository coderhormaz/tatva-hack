import { NextRequest, NextResponse } from 'next/server';

const OPENROUTER_API_URL = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'tngtech/deepseek-r1t-chimera:free';

export async function POST(request: NextRequest) {
  try {
    const { financialData } = await request.json();

    const prompt = `Based on the following financial data, generate ONE short, actionable daily nudge (1-2 sentences) to help improve financial health. Be specific and encouraging.

Financial Data:
- Monthly Income: ₹${financialData.monthlyIncome}
- Monthly Expenses: ₹${financialData.monthlyExpenses}
- Savings Rate: ${financialData.savingsRate?.toFixed(1)}%
- Vulnerability Score: ${financialData.vulnerabilityScore}/100
- Top Spending Category: ${financialData.topCategory}
- Recent Trend: ${financialData.trend}

Generate a nudge that is:
1. Actionable today
2. Related to their specific spending patterns
3. Encouraging, not preachy
4. Under 50 words

Return ONLY the nudge text, nothing else.`;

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
          { role: 'user', content: prompt },
        ],
        temperature: 0.8,
        max_tokens: 150,
      }),
    });

    if (!response.ok) {
      const error = await response.text();
      console.error('OpenRouter API error:', error);
      return NextResponse.json(
        { nudge: "Review your spending from yesterday - small savings add up to big wins!" },
        { status: 200 }
      );
    }

    const data = await response.json();
    let nudge = data.choices[0]?.message?.content || "Take a moment to review your budget today. Small steps lead to big financial wins!";
    
    // Clean up AI response - remove thinking tags and extra content
    nudge = nudge.replace(/<think>[\s\S]*?<\/think>/gi, '').trim();
    nudge = nudge.replace(/^(Alright|Okay|Let me|First|Here's)[^.]*\./i, '').trim();
    nudge = nudge.replace(/\*\*/g, '').trim();
    
    // If response is too long or still has issues, use a clean version
    if (nudge.length > 200 || nudge.includes('UUID') || nudge.includes('user wants')) {
      nudge = "Great job maintaining your savings momentum! Consider setting up an automatic transfer to your savings account to keep the progress going.";
    }
    
    return NextResponse.json({ nudge });
  } catch (error) {
    console.error('Nudge API error:', error);
    return NextResponse.json(
      { nudge: "Today's tip: Before any purchase, ask yourself - do I need this, or just want it?" },
      { status: 200 }
    );
  }
}
