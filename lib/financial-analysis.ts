import type { Transaction, VulnerabilityScore } from './database.types';

export interface FinancialMetrics {
  totalIncome: number;
  totalExpenses: number;
  netSavings: number;
  savingsRate: number;
  incomeToExpenseRatio: number;
  averageDailySpend: number;
  spendingByCategory: Record<string, number>;
  topSpendingCategories: { category: string; amount: number; percentage: number }[];
}

export interface VulnerabilityFactors {
  incomeRatioScore: number;
  savingsRateScore: number;
  debtLoadScore: number;
  spendingVolatilityScore: number;
  emergencyFundScore: number;
}

// Calculate financial metrics from transactions
export function calculateFinancialMetrics(
  transactions: Transaction[],
  daysInPeriod: number = 30
): FinancialMetrics {
  const income = transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const expenses = transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const netSavings = income - expenses;
  const savingsRate = income > 0 ? (netSavings / income) * 100 : 0;
  const incomeToExpenseRatio = expenses > 0 ? income / expenses : income > 0 ? 999 : 0;
  const averageDailySpend = expenses / daysInPeriod;

  // Group spending by category
  const spendingByCategory: Record<string, number> = {};
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const category = t.category_id || 'uncategorized';
      spendingByCategory[category] = (spendingByCategory[category] || 0) + Number(t.amount);
    });

  // Get top spending categories
  const sortedCategories = Object.entries(spendingByCategory)
    .sort(([, a], [, b]) => b - a)
    .slice(0, 5)
    .map(([category, amount]) => ({
      category,
      amount,
      percentage: expenses > 0 ? (amount / expenses) * 100 : 0,
    }));

  return {
    totalIncome: income,
    totalExpenses: expenses,
    netSavings,
    savingsRate,
    incomeToExpenseRatio,
    averageDailySpend,
    spendingByCategory,
    topSpendingCategories: sortedCategories,
  };
}

// Calculate spending volatility (standard deviation of daily spending)
export function calculateSpendingVolatility(transactions: Transaction[]): number {
  const expensesByDate: Record<string, number> = {};
  
  transactions
    .filter((t) => t.type === 'expense')
    .forEach((t) => {
      const date = t.transaction_date;
      expensesByDate[date] = (expensesByDate[date] || 0) + Number(t.amount);
    });

  const dailyExpenses = Object.values(expensesByDate);
  if (dailyExpenses.length < 2) return 0;

  const mean = dailyExpenses.reduce((a, b) => a + b, 0) / dailyExpenses.length;
  const squaredDiffs = dailyExpenses.map((x) => Math.pow(x - mean, 2));
  const variance = squaredDiffs.reduce((a, b) => a + b, 0) / dailyExpenses.length;
  
  return Math.sqrt(variance);
}

// Calculate Financial Vulnerability Score (0-100, lower is better/healthier)
export function calculateVulnerabilityScore(
  metrics: FinancialMetrics,
  monthlyIncome: number = 0,
  currentSavings: number = 0
): VulnerabilityFactors & { totalScore: number } {
  // 1. Income to Expense Ratio Score (0-20)
  // Ratio >= 1.5 = 0 (excellent), Ratio < 0.8 = 20 (critical)
  let incomeRatioScore = 0;
  if (metrics.incomeToExpenseRatio < 0.8) incomeRatioScore = 20;
  else if (metrics.incomeToExpenseRatio < 1.0) incomeRatioScore = 15;
  else if (metrics.incomeToExpenseRatio < 1.2) incomeRatioScore = 10;
  else if (metrics.incomeToExpenseRatio < 1.5) incomeRatioScore = 5;
  else incomeRatioScore = 0;

  // 2. Savings Rate Score (0-25)
  // >= 20% = 0, 0% = 25
  let savingsRateScore = 0;
  if (metrics.savingsRate < 0) savingsRateScore = 25;
  else if (metrics.savingsRate < 5) savingsRateScore = 20;
  else if (metrics.savingsRate < 10) savingsRateScore = 15;
  else if (metrics.savingsRate < 15) savingsRateScore = 10;
  else if (metrics.savingsRate < 20) savingsRateScore = 5;
  else savingsRateScore = 0;

  // 3. Debt Load Score (0-20)
  // Based on discretionary spending (entertainment, dining, shopping) ratio
  const discretionaryCategories = ['dining', 'entertainment', 'shopping'];
  const discretionarySpend = Object.entries(metrics.spendingByCategory)
    .filter(([cat]) => discretionaryCategories.some((d) => cat.toLowerCase().includes(d)))
    .reduce((sum, [, amount]) => sum + amount, 0);
  const discretionaryRatio = metrics.totalExpenses > 0 
    ? discretionarySpend / metrics.totalExpenses 
    : 0;
  
  let debtLoadScore = 0;
  if (discretionaryRatio > 0.5) debtLoadScore = 20;
  else if (discretionaryRatio > 0.4) debtLoadScore = 15;
  else if (discretionaryRatio > 0.3) debtLoadScore = 10;
  else if (discretionaryRatio > 0.2) debtLoadScore = 5;
  else debtLoadScore = 0;

  // 4. Spending Volatility Score (0-15)
  // High volatility indicates unpredictable spending patterns
  const avgDailySpend = metrics.averageDailySpend || 1;
  const volatilityCoefficient = calculateSpendingVolatility([]) / avgDailySpend; // Simplified
  let spendingVolatilityScore = Math.min(15, Math.floor(volatilityCoefficient * 5));

  // 5. Emergency Fund Score (0-20)
  // 6+ months = 0, 0 months = 20
  const monthlyExpenses = metrics.totalExpenses;
  const emergencyMonths = monthlyExpenses > 0 ? currentSavings / monthlyExpenses : 6;
  
  let emergencyFundScore = 0;
  if (emergencyMonths < 1) emergencyFundScore = 20;
  else if (emergencyMonths < 2) emergencyFundScore = 15;
  else if (emergencyMonths < 3) emergencyFundScore = 10;
  else if (emergencyMonths < 6) emergencyFundScore = 5;
  else emergencyFundScore = 0;

  const totalScore = 
    incomeRatioScore + 
    savingsRateScore + 
    debtLoadScore + 
    spendingVolatilityScore + 
    emergencyFundScore;

  return {
    incomeRatioScore,
    savingsRateScore,
    debtLoadScore,
    spendingVolatilityScore,
    emergencyFundScore,
    totalScore: Math.min(100, totalScore),
  };
}

// Get risk level from vulnerability score
export function getVulnerabilityLevel(score: number): {
  level: 'healthy' | 'moderate' | 'at-risk' | 'critical';
  color: string;
  label: string;
  description: string;
} {
  if (score <= 25) {
    return {
      level: 'healthy',
      color: '#10b981',
      label: 'Healthy',
      description: 'Your financial health is excellent! Keep up the great habits.',
    };
  } else if (score <= 50) {
    return {
      level: 'moderate',
      color: '#f59e0b',
      label: 'Moderate',
      description: 'Your finances are okay, but there\'s room for improvement.',
    };
  } else if (score <= 75) {
    return {
      level: 'at-risk',
      color: '#f97316',
      label: 'At Risk',
      description: 'Warning: Your spending patterns need attention.',
    };
  } else {
    return {
      level: 'critical',
      color: '#ef4444',
      label: 'Critical',
      description: 'Urgent: Take immediate steps to improve your financial health.',
    };
  }
}

// Generate financial insights based on metrics
export function generateInsights(metrics: FinancialMetrics): string[] {
  const insights: string[] = [];

  if (metrics.savingsRate < 10) {
    insights.push('Your savings rate is below 10%. Try the 50/30/20 rule: 50% needs, 30% wants, 20% savings.');
  }

  if (metrics.incomeToExpenseRatio < 1) {
    insights.push('You\'re spending more than you earn. Review subscriptions and discretionary spending.');
  }

  if (metrics.topSpendingCategories[0]?.percentage > 40) {
    insights.push(`${metrics.topSpendingCategories[0].category} makes up ${metrics.topSpendingCategories[0].percentage.toFixed(0)}% of your spending. Consider setting a budget limit.`);
  }

  if (metrics.averageDailySpend > metrics.totalIncome / 30 * 0.9) {
    insights.push('Your daily spending is very close to your daily income. Build a buffer for emergencies.');
  }

  return insights;
}

// Format currency
export function formatCurrency(amount: number, currency: string = 'USD'): string {
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

// Format percentage
export function formatPercentage(value: number): string {
  return `${value >= 0 ? '+' : ''}${value.toFixed(1)}%`;
}

// Get date range for analysis
export function getDateRange(days: number): { start: Date; end: Date } {
  const end = new Date();
  const start = new Date();
  start.setDate(start.getDate() - days);
  return { start, end };
}
