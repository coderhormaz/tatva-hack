'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Sidebar, Header } from '@/components/layout';
import {
  VulnerabilityScore,
  ScoreBreakdown,
  StatsGrid,
  TodayNudge,
  SpendingTrendChart,
  CategoryPieChart,
  WeeklySpendingChart,
  NudgeCard,
} from '@/components/dashboard';
import { Card, CardHeader, CardTitle, CardSkeleton } from '@/components/ui';
import { calculateFinancialMetrics, calculateVulnerabilityScore } from '@/lib/financial-analysis';
import { RefreshCw, Sparkles } from 'lucide-react';

export default function DashboardPage() {
  const { user } = useAuth();
  const {
    transactions,
    setTransactions,
    categories,
    setCategories,
    nudges,
    setNudges,
    goals,
    setGoals,
    profile,
    setProfile,
    sidebarOpen,
  } = useFinancialStore();

  const [loading, setLoading] = useState(true);
  const [todayNudge, setTodayNudge] = useState<string>('');
  const [nudgeLoading, setNudgeLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      if (!user) return;

      try {
        // Fetch categories
        const { data: categoriesData } = await supabase
          .from('categories')
          .select('*');
        if (categoriesData) setCategories(categoriesData);

        // Fetch transactions (last 90 days)
        const ninetyDaysAgo = new Date();
        ninetyDaysAgo.setDate(ninetyDaysAgo.getDate() - 90);

        const { data: transactionsData } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user.id)
          .gte('transaction_date', ninetyDaysAgo.toISOString().split('T')[0])
          .order('transaction_date', { ascending: false });
        if (transactionsData) setTransactions(transactionsData);

        // Fetch profile
        const { data: profileData } = await supabase
          .from('profiles')
          .select('*')
          .eq('id', user.id)
          .single();
        if (profileData) setProfile(profileData);

        // Fetch nudges
        const { data: nudgesData } = await supabase
          .from('nudges')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false })
          .limit(5);
        if (nudgesData) setNudges(nudgesData);

        // Fetch goals
        const { data: goalsData } = await supabase
          .from('goals')
          .select('*')
          .eq('user_id', user.id);
        if (goalsData) setGoals(goalsData);

      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, setCategories, setTransactions, setProfile, setNudges, setGoals]);

  // Calculate metrics
  const metrics = useMemo(() => {
    if (transactions.length === 0) return null;
    
    // Last 30 days for monthly metrics
    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const monthlyTransactions = transactions.filter(
      (t) => new Date(t.transaction_date) >= thirtyDaysAgo
    );
    
    return calculateFinancialMetrics(monthlyTransactions, 30);
  }, [transactions]);

  // Calculate current savings from goals
  const currentSavings = useMemo(() => {
    return goals.reduce((sum, goal) => sum + Number(goal.current_amount || 0), 0);
  }, [goals]);

  // Calculate vulnerability score
  const vulnerabilityData = useMemo(() => {
    if (!metrics) return null;
    return calculateVulnerabilityScore(
      metrics,
      profile?.monthly_income || metrics.totalIncome,
      currentSavings
    );
  }, [metrics, profile, currentSavings]);

  // Prepare chart data
  const chartData = useMemo(() => {
    if (transactions.length === 0 || categories.length === 0) {
      return { trend: [], categories: [], weekly: [] };
    }

    // Create category lookup
    const categoryMap = categories.reduce((acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    }, {} as Record<string, typeof categories[0]>);

    // Weekly spending data
    const weeklyData: Record<string, number> = {};
    const today = new Date();
    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      const dayName = date.toLocaleDateString('en-US', { weekday: 'short' });
      weeklyData[dayName] = 0;
    }

    // Monthly trend data (last 4 weeks)
    const trendData: { date: string; income: number; expenses: number }[] = [];
    for (let i = 3; i >= 0; i--) {
      const weekStart = new Date(today);
      weekStart.setDate(weekStart.getDate() - (i + 1) * 7);
      const weekEnd = new Date(weekStart);
      weekEnd.setDate(weekEnd.getDate() + 7);

      const weekTransactions = transactions.filter((t) => {
        const tDate = new Date(t.transaction_date);
        return tDate >= weekStart && tDate < weekEnd;
      });

      const income = weekTransactions
        .filter((t) => t.type === 'income')
        .reduce((sum, t) => sum + Number(t.amount), 0);
      const expenses = weekTransactions
        .filter((t) => t.type === 'expense')
        .reduce((sum, t) => sum + Number(t.amount), 0);

      trendData.push({
        date: `Week ${4 - i}`,
        income,
        expenses,
      });
    }

    // Category breakdown
    const categorySpending: Record<string, number> = {};
    transactions
      .filter((t) => t.type === 'expense')
      .forEach((t) => {
        const cat = t.category_id ? categoryMap[t.category_id] : null;
        const catName = cat?.name || 'Other';
        categorySpending[catName] = (categorySpending[catName] || 0) + Number(t.amount);
      });

    const categoryData = Object.entries(categorySpending)
      .sort(([, a], [, b]) => b - a)
      .slice(0, 6)
      .map(([name, value]) => {
        const cat = categories.find((c) => c.name === name);
        return {
          name,
          value,
          color: cat?.color || '#6366f1',
        };
      });

    // Fill weekly data
    transactions
      .filter((t) => {
        const tDate = new Date(t.transaction_date);
        const weekAgo = new Date(today);
        weekAgo.setDate(weekAgo.getDate() - 7);
        return t.type === 'expense' && tDate >= weekAgo;
      })
      .forEach((t) => {
        const dayName = new Date(t.transaction_date).toLocaleDateString('en-US', {
          weekday: 'short',
        });
        if (weeklyData[dayName] !== undefined) {
          weeklyData[dayName] += Number(t.amount);
        }
      });

    const weeklyArray = Object.entries(weeklyData).map(([day, amount]) => ({
      day,
      amount,
    }));

    return {
      trend: trendData,
      categories: categoryData,
      weekly: weeklyArray,
    };
  }, [transactions, categories]);

  // Generate AI nudge
  useEffect(() => {
    const generateNudge = async () => {
      if (!metrics || !vulnerabilityData) return;

      // Get category name from ID
      const topCategoryId = metrics.topSpendingCategories[0]?.category;
      const topCategoryName = topCategoryId 
        ? categories.find(c => c.id === topCategoryId)?.name || 'General Spending'
        : 'General Spending';

      try {
        const response = await fetch('/api/nudge', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            financialData: {
              monthlyIncome: metrics.totalIncome,
              monthlyExpenses: metrics.totalExpenses,
              savingsRate: metrics.savingsRate,
              vulnerabilityScore: vulnerabilityData.totalScore,
              topCategory: topCategoryName,
              trend: metrics.savingsRate > 10 ? 'improving' : 'needs attention',
            },
          }),
        });

        const data = await response.json();
        setTodayNudge(data.nudge);
      } catch (error) {
        setTodayNudge("Review your spending from yesterday - small changes add up to big savings!");
      } finally {
        setNudgeLoading(false);
      }
    };

    if (metrics && vulnerabilityData) {
      generateNudge();
    }
  }, [metrics, vulnerabilityData]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-950">
        <Sidebar />
        <main className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
          <Header />
          <div className="p-6 space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {[...Array(4)].map((_, i) => (
                <CardSkeleton key={i} />
              ))}
            </div>
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-950">
      <Sidebar />
      <main className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
        <Header />

        <div className="p-6 space-y-6">
          {/* Page Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between"
          >
            <div>
              <h1 className="text-2xl font-bold text-white">Financial Dashboard</h1>
              <p className="text-gray-400">
                Welcome back{profile?.full_name ? `, ${profile.full_name}` : ''}! Here&apos;s your financial overview.
              </p>
            </div>
            <button
              onClick={() => window.location.reload()}
              className="p-2 rounded-xl bg-white/5 border border-white/10 text-gray-400 hover:text-white hover:bg-white/10 transition-all"
            >
              <RefreshCw className="w-5 h-5" />
            </button>
          </motion.div>

          {/* Stats Grid */}
          {metrics && (
            <StatsGrid
              income={metrics.totalIncome}
              expenses={metrics.totalExpenses}
              savings={metrics.netSavings}
              savingsRate={metrics.savingsRate}
            />
          )}

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Vulnerability Score */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.2 }}
            >
              <Card variant="glass" className="h-full">
                <CardHeader>
                  <CardTitle>Financial Health Score</CardTitle>
                </CardHeader>
                <div className="flex flex-col items-center py-4">
                  <VulnerabilityScore
                    score={vulnerabilityData?.totalScore || 0}
                    size="md"
                  />
                </div>
                {vulnerabilityData && (
                  <div className="mt-4 pt-4 border-t border-white/10">
                    <p className="text-sm text-gray-400 mb-3">Score Breakdown</p>
                    <ScoreBreakdown factors={vulnerabilityData} />
                  </div>
                )}
              </Card>
            </motion.div>

            {/* Today's Nudge + Recent Nudges */}
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.3 }}
              className="lg:col-span-2 space-y-4"
            >
              <TodayNudge nudge={todayNudge} loading={nudgeLoading} />

              {/* Quick Questions */}
              <Card variant="glass">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Sparkles className="w-5 h-5 text-indigo-400" />
                    Ask AI Coach
                  </CardTitle>
                </CardHeader>
                <div className="flex flex-wrap gap-2">
                  {[
                    'How can I save more?',
                    'Reduce dining costs',
                    'Build emergency fund',
                    'Improve my score',
                  ].map((question) => (
                    <a
                      key={question}
                      href="/insights"
                      className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-full text-gray-300 hover:bg-indigo-500/20 hover:text-indigo-300 hover:border-indigo-500/30 transition-all"
                    >
                      {question}
                    </a>
                  ))}
                </div>
              </Card>
              
              {nudges.length > 0 && (
                <Card variant="glass">
                  <CardHeader>
                    <CardTitle>Recent Insights</CardTitle>
                  </CardHeader>
                  <div className="space-y-3">
                    {nudges.slice(0, 3).map((nudge) => (
                      <NudgeCard key={nudge.id} nudge={nudge} />
                    ))}
                  </div>
                </Card>
              )}
            </motion.div>
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.4 }}
            >
              <SpendingTrendChart data={chartData.trend} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              <CategoryPieChart data={chartData.categories} />
            </motion.div>
          </div>

          {/* Weekly Spending */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <WeeklySpendingChart data={chartData.weekly} />
          </motion.div>
        </div>
      </main>
    </div>
  );
}
