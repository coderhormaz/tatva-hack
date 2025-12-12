import { NextRequest, NextResponse } from 'next/server';
import { createClient } from '@supabase/supabase-js';
import { generateMockTransactions, generateMockGoals, generateMockNudges } from '@/lib/mock-data';

export async function POST(request: NextRequest) {
  try {
    const { userId, monthlyIncome = 5000 } = await request.json();
    
    if (!userId) {
      return NextResponse.json({ error: 'User ID required' }, { status: 400 });
    }

    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
    );

    // Get categories
    const { data: categories } = await supabase
      .from('categories')
      .select('*');

    if (!categories || categories.length === 0) {
      return NextResponse.json({ error: 'Categories not found' }, { status: 500 });
    }

    // Create category lookup by name
    const categoryLookup = categories.reduce((acc: Record<string, string>, cat: { name: string; id: string }) => {
      acc[cat.name.toLowerCase()] = cat.id;
      return acc;
    }, {} as Record<string, string>);

    // Generate mock transactions
    const mockTransactions = generateMockTransactions(monthlyIncome);
    
    // Convert to database format
    const today = new Date();
    const transactions = mockTransactions.map((t) => {
      const transactionDate = new Date(today);
      transactionDate.setDate(transactionDate.getDate() - t.daysAgo);
      
      return {
        user_id: userId,
        category_id: categoryLookup[t.category_name.toLowerCase()] || null,
        amount: t.amount,
        description: t.description,
        merchant: t.merchant,
        transaction_date: transactionDate.toISOString().split('T')[0],
        type: t.type,
      };
    });

    // Insert transactions
    const { error: transactionError } = await supabase
      .from('transactions')
      .insert(transactions as any);

    if (transactionError) {
      console.error('Transaction insert error:', transactionError);
      return NextResponse.json({ error: 'Failed to seed transactions' }, { status: 500 });
    }

    // Insert mock goals
    const mockGoals = generateMockGoals();
    const goals = mockGoals.map((g) => ({
      user_id: userId,
      name: g.name,
      target_amount: g.target_amount,
      current_amount: g.current_amount,
      deadline: g.deadline,
      icon: g.icon,
      color: g.color,
      status: 'active' as const,
    }));

    const { error: goalsError } = await supabase
      .from('goals')
      .insert(goals as any);

    if (goalsError) {
      console.error('Goals insert error:', goalsError);
    }

    // Insert mock nudges
    const mockNudges = generateMockNudges();
    const nudges = mockNudges.map((n) => ({
      user_id: userId,
      message: n.message,
      type: n.type,
      category: n.category,
      is_read: false,
    }));

    const { error: nudgesError } = await supabase
      .from('nudges')
      .insert(nudges as any);

    if (nudgesError) {
      console.error('Nudges insert error:', nudgesError);
    }

    // Update profile with monthly income
    const { error: profileError } = await supabase
      .from('profiles')
      .update({ 
        monthly_income: monthlyIncome,
        monthly_budget: monthlyIncome * 0.8,
      } as any)
      .eq('id', userId);

    if (profileError) {
      console.error('Profile update error:', profileError);
    }

    return NextResponse.json({ 
      success: true,
      transactionsSeeded: transactions.length,
      goalsSeeded: goals.length,
      nudgesSeeded: nudges.length,
    });
  } catch (error) {
    console.error('Seed API error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}
