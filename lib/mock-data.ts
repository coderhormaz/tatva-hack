// Mock data generator for 90 days of transactions
// This will be used to seed the database for new users

export interface MockTransaction {
  amount: number;
  description: string;
  merchant: string;
  category_name: string;
  type: 'income' | 'expense';
  daysAgo: number;
}

const merchants = {
  groceries: ['Whole Foods', 'Trader Joe\'s', 'Safeway', 'Costco', 'Target', 'Walmart'],
  dining: ['Chipotle', 'Starbucks', 'McDonald\'s', 'Olive Garden', 'Local Restaurant', 'DoorDash', 'Uber Eats'],
  transportation: ['Shell Gas', 'Chevron', 'Uber', 'Lyft', 'Metro Transit', 'Parking'],
  utilities: ['Electric Company', 'Water Utility', 'Internet Provider', 'Phone Bill', 'Gas Company'],
  entertainment: ['Netflix', 'Spotify', 'AMC Theaters', 'Steam', 'PlayStation Store', 'Concert Venue'],
  shopping: ['Amazon', 'Best Buy', 'Nike', 'Apple Store', 'IKEA', 'Nordstrom'],
  healthcare: ['CVS Pharmacy', 'Walgreens', 'Doctor Visit', 'Dental Office', 'Vision Center'],
  subscriptions: ['Gym Membership', 'Cloud Storage', 'News Subscription', 'Software License'],
  housing: ['Rent Payment', 'Property Management', 'Home Repair'],
  insurance: ['Auto Insurance', 'Health Insurance', 'Life Insurance'],
};

const incomeDescriptions = [
  { description: 'Salary Deposit', merchant: 'Employer Inc.', category: 'Salary' },
  { description: 'Freelance Payment', merchant: 'Client Corp', category: 'Freelance' },
  { description: 'Investment Dividend', merchant: 'Vanguard', category: 'Investments' },
  { description: 'Side Gig Income', merchant: 'Various', category: 'Other Income' },
];

function randomBetween(min: number, max: number): number {
  return Math.random() * (max - min) + min;
}

function pickRandom<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

export function generateMockTransactions(monthlyIncome: number = 5000): MockTransaction[] {
  const transactions: MockTransaction[] = [];
  
  // Generate 90 days of transactions
  for (let daysAgo = 0; daysAgo < 90; daysAgo++) {
    // Bi-weekly salary (every 14 days)
    if (daysAgo % 14 === 0) {
      transactions.push({
        amount: monthlyIncome / 2,
        description: 'Salary Deposit',
        merchant: 'Employer Inc.',
        category_name: 'Salary',
        type: 'income',
        daysAgo,
      });
    }

    // Occasional freelance income (1-2 times per month)
    if (daysAgo % 30 === 15 && Math.random() > 0.5) {
      transactions.push({
        amount: randomBetween(200, 800),
        description: 'Freelance Payment',
        merchant: 'Client Corp',
        category_name: 'Freelance',
        type: 'income',
        daysAgo,
      });
    }

    // Daily expenses
    // Groceries (2-3 times per week)
    if (Math.random() > 0.6) {
      transactions.push({
        amount: randomBetween(30, 150),
        description: 'Grocery Shopping',
        merchant: pickRandom(merchants.groceries),
        category_name: 'Groceries',
        type: 'expense',
        daysAgo,
      });
    }

    // Dining (3-5 times per week)
    if (Math.random() > 0.4) {
      transactions.push({
        amount: randomBetween(8, 60),
        description: 'Food & Drinks',
        merchant: pickRandom(merchants.dining),
        category_name: 'Dining',
        type: 'expense',
        daysAgo,
      });
    }

    // Transportation (daily)
    if (Math.random() > 0.3) {
      transactions.push({
        amount: randomBetween(5, 50),
        description: 'Transportation',
        merchant: pickRandom(merchants.transportation),
        category_name: 'Transportation',
        type: 'expense',
        daysAgo,
      });
    }

    // Entertainment (2-3 times per week)
    if (Math.random() > 0.7) {
      transactions.push({
        amount: randomBetween(10, 80),
        description: 'Entertainment',
        merchant: pickRandom(merchants.entertainment),
        category_name: 'Entertainment',
        type: 'expense',
        daysAgo,
      });
    }

    // Shopping (1-2 times per week)
    if (Math.random() > 0.85) {
      transactions.push({
        amount: randomBetween(20, 200),
        description: 'Shopping',
        merchant: pickRandom(merchants.shopping),
        category_name: 'Shopping',
        type: 'expense',
        daysAgo,
      });
    }

    // Monthly bills (around the 1st of the month)
    if (daysAgo % 30 === 1) {
      // Rent
      transactions.push({
        amount: monthlyIncome * 0.3,
        description: 'Monthly Rent',
        merchant: 'Property Management',
        category_name: 'Housing',
        type: 'expense',
        daysAgo,
      });

      // Utilities
      transactions.push({
        amount: randomBetween(100, 200),
        description: 'Electric Bill',
        merchant: 'Electric Company',
        category_name: 'Utilities',
        type: 'expense',
        daysAgo,
      });

      transactions.push({
        amount: randomBetween(50, 100),
        description: 'Internet Bill',
        merchant: 'Internet Provider',
        category_name: 'Utilities',
        type: 'expense',
        daysAgo,
      });

      transactions.push({
        amount: randomBetween(60, 100),
        description: 'Phone Bill',
        merchant: 'Phone Carrier',
        category_name: 'Utilities',
        type: 'expense',
        daysAgo,
      });

      // Subscriptions
      transactions.push({
        amount: 15.99,
        description: 'Netflix Subscription',
        merchant: 'Netflix',
        category_name: 'Subscriptions',
        type: 'expense',
        daysAgo,
      });

      transactions.push({
        amount: 9.99,
        description: 'Spotify Premium',
        merchant: 'Spotify',
        category_name: 'Subscriptions',
        type: 'expense',
        daysAgo,
      });

      transactions.push({
        amount: 50,
        description: 'Gym Membership',
        merchant: 'Fitness Center',
        category_name: 'Subscriptions',
        type: 'expense',
        daysAgo,
      });

      // Insurance
      transactions.push({
        amount: randomBetween(100, 200),
        description: 'Auto Insurance',
        merchant: 'Insurance Co.',
        category_name: 'Insurance',
        type: 'expense',
        daysAgo,
      });
    }

    // Healthcare (occasional)
    if (daysAgo % 30 === 10 && Math.random() > 0.7) {
      transactions.push({
        amount: randomBetween(20, 100),
        description: 'Pharmacy',
        merchant: pickRandom(merchants.healthcare),
        category_name: 'Healthcare',
        type: 'expense',
        daysAgo,
      });
    }
  }

  return transactions;
}

// Generate mock goals
export interface MockGoal {
  name: string;
  target_amount: number;
  current_amount: number;
  deadline: string;
  icon: string;
  color: string;
}

export function generateMockGoals(): MockGoal[] {
  const today = new Date();
  
  return [
    {
      name: 'Emergency Fund',
      target_amount: 10000,
      current_amount: 3500,
      deadline: new Date(today.getFullYear(), today.getMonth() + 6, 1).toISOString().split('T')[0],
      icon: 'shield',
      color: '#10b981',
    },
    {
      name: 'Vacation to Japan',
      target_amount: 5000,
      current_amount: 1200,
      deadline: new Date(today.getFullYear() + 1, 3, 1).toISOString().split('T')[0],
      icon: 'plane',
      color: '#0ea5e9',
    },
    {
      name: 'New Laptop',
      target_amount: 2000,
      current_amount: 800,
      deadline: new Date(today.getFullYear(), today.getMonth() + 3, 1).toISOString().split('T')[0],
      icon: 'laptop',
      color: '#8b5cf6',
    },
    {
      name: 'Investment Portfolio',
      target_amount: 15000,
      current_amount: 4500,
      deadline: new Date(today.getFullYear() + 2, 0, 1).toISOString().split('T')[0],
      icon: 'trending-up',
      color: '#f59e0b',
    },
  ];
}

// Generate sample nudges
export interface MockNudge {
  message: string;
  type: 'tip' | 'warning' | 'achievement' | 'reminder';
  category: string | null;
}

export function generateMockNudges(): MockNudge[] {
  return [
    {
      message: "You've spent 15% more on dining out this week compared to last week. Try cooking at home twice this week to save around ₹3,000.",
      type: 'tip',
      category: 'Dining',
    },
    {
      message: "Great job! You're on track to hit your Emergency Fund goal by next month if you maintain this savings rate.",
      type: 'achievement',
      category: 'Savings',
    },
    {
      message: "Your subscription costs increased by ₹2,000 this month. Review your subscriptions to identify any you're not using.",
      type: 'warning',
      category: 'Subscriptions',
    },
    {
      message: "Consider the 24-hour rule: Wait 24 hours before making non-essential purchases over ₹4,000 to avoid impulse buying.",
      type: 'tip',
      category: null,
    },
    {
      message: "Your utility bills are ₹2,500 higher than average. Small changes like turning off lights can save up to ₹8,000/year.",
      type: 'tip',
      category: 'Utilities',
    },
  ];
}
