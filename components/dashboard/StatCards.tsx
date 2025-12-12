'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle } from '@/components/ui';
import { formatCurrency } from '@/lib/financial-analysis';
import { TrendingUp, TrendingDown, Wallet, PiggyBank, CreditCard, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface StatCardProps {
  title: string;
  value: number;
  change?: number;
  changeLabel?: string;
  icon: 'wallet' | 'piggy' | 'credit' | 'trending';
  color: string;
  delay?: number;
}

const icons = {
  wallet: Wallet,
  piggy: PiggyBank,
  credit: CreditCard,
  trending: TrendingUp,
};

export function StatCard({
  title,
  value,
  change,
  changeLabel,
  icon,
  color,
  delay = 0,
}: StatCardProps) {
  const Icon = icons[icon];
  const isPositive = change && change >= 0;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.4 }}
    >
      <Card variant="glass" className="relative overflow-hidden group hover:border-white/20 transition-all">
        {/* Background gradient */}
        <div
          className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500"
          style={{
            background: `radial-gradient(circle at top right, ${color}20, transparent 70%)`,
          }}
        />

        <CardHeader>
          <CardTitle className="text-gray-400 text-sm font-medium">{title}</CardTitle>
          <div
            className="p-2 rounded-xl"
            style={{ backgroundColor: `${color}20` }}
          >
            <Icon className="w-5 h-5" style={{ color }} />
          </div>
        </CardHeader>

        <div className="relative">
          <motion.p
            className="text-3xl font-bold text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.2 }}
          >
            {formatCurrency(value)}
          </motion.p>

          {change !== undefined && (
            <div className="flex items-center gap-1 mt-2">
              {isPositive ? (
                <ArrowUpRight className="w-4 h-4 text-emerald-400" />
              ) : (
                <ArrowDownRight className="w-4 h-4 text-red-400" />
              )}
              <span
                className={`text-sm font-medium ${
                  isPositive ? 'text-emerald-400' : 'text-red-400'
                }`}
              >
                {isPositive ? '+' : ''}
                {change.toFixed(1)}%
              </span>
              {changeLabel && (
                <span className="text-gray-500 text-sm">{changeLabel}</span>
              )}
            </div>
          )}
        </div>
      </Card>
    </motion.div>
  );
}

interface StatsGridProps {
  income: number;
  expenses: number;
  savings: number;
  savingsRate: number;
}

export function StatsGrid({ income, expenses, savings, savingsRate }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      <StatCard
        title="Monthly Income"
        value={income}
        change={5.2}
        changeLabel="vs last month"
        icon="wallet"
        color="#10b981"
        delay={0}
      />
      <StatCard
        title="Monthly Expenses"
        value={expenses}
        change={-3.1}
        changeLabel="vs last month"
        icon="credit"
        color="#f59e0b"
        delay={0.1}
      />
      <StatCard
        title="Net Savings"
        value={savings}
        change={savingsRate}
        changeLabel="savings rate"
        icon="piggy"
        color="#6366f1"
        delay={0.2}
      />
      <StatCard
        title="Available Balance"
        value={income - expenses}
        icon="trending"
        color="#0ea5e9"
        delay={0.3}
      />
    </div>
  );
}
