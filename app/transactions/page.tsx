'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Sidebar, Header } from '@/components/layout';
import { Card, CardHeader, CardTitle, Badge, Button } from '@/components/ui';
import { AddTransactionModal } from '@/components/modals';
import { formatCurrency } from '@/lib/financial-analysis';
import { formatDate, formatRelativeDate } from '@/lib/utils';
import {
  Search,
  Filter,
  ChevronDown,
  ArrowUpRight,
  ArrowDownRight,
  ShoppingCart,
  Utensils,
  Car,
  Zap,
  Tv,
  ShoppingBag,
  Heart,
  CreditCard,
  BookOpen,
  Plane,
  Home,
  Shield,
  Smile,
  Gift,
  PiggyBank,
  MoreHorizontal,
  Briefcase,
  Laptop,
  TrendingUp,
  PlusCircle,
  Plus,
} from 'lucide-react';
import type { Transaction, Category } from '@/lib/database.types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'shopping-cart': ShoppingCart,
  'utensils': Utensils,
  'car': Car,
  'zap': Zap,
  'tv': Tv,
  'shopping-bag': ShoppingBag,
  'heart': Heart,
  'credit-card': CreditCard,
  'book-open': BookOpen,
  'plane': Plane,
  'home': Home,
  'shield': Shield,
  'smile': Smile,
  'gift': Gift,
  'piggy-bank': PiggyBank,
  'more-horizontal': MoreHorizontal,
  'briefcase': Briefcase,
  'laptop': Laptop,
  'trending-up': TrendingUp,
  'plus-circle': PlusCircle,
};

export default function TransactionsPage() {
  const { user } = useAuth();
  const { transactions, setTransactions, categories, setCategories, sidebarOpen } = useFinancialStore();
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedType, setSelectedType] = useState<'all' | 'income' | 'expense'>('all');
  const [showFilters, setShowFilters] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);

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

        // Fetch all transactions
        const { data: transactionsData } = await supabase
          .from('transactions')
          .select('*')
          .eq('user_id', user.id)
          .order('transaction_date', { ascending: false });
        if (transactionsData) setTransactions(transactionsData);
      } catch (error) {
        console.error('Error fetching data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [user, setCategories, setTransactions]);

  // Create category lookup
  const categoryMap = useMemo(() => {
    return categories.reduce((acc, cat) => {
      acc[cat.id] = cat;
      return acc;
    }, {} as Record<string, Category>);
  }, [categories]);

  // Filter transactions
  const filteredTransactions = useMemo(() => {
    return transactions.filter((t) => {
      // Search filter
      if (searchQuery) {
        const query = searchQuery.toLowerCase();
        const matchesMerchant = t.merchant?.toLowerCase().includes(query);
        const matchesDescription = t.description?.toLowerCase().includes(query);
        const cat = t.category_id ? categoryMap[t.category_id] : null;
        const matchesCategory = cat?.name.toLowerCase().includes(query);
        if (!matchesMerchant && !matchesDescription && !matchesCategory) {
          return false;
        }
      }

      // Category filter
      if (selectedCategory !== 'all' && t.category_id !== selectedCategory) {
        return false;
      }

      // Type filter
      if (selectedType !== 'all' && t.type !== selectedType) {
        return false;
      }

      return true;
    });
  }, [transactions, searchQuery, selectedCategory, selectedType, categoryMap]);

  // Group by date
  const groupedTransactions = useMemo(() => {
    const groups: Record<string, Transaction[]> = {};
    filteredTransactions.forEach((t) => {
      const date = t.transaction_date;
      if (!groups[date]) groups[date] = [];
      groups[date].push(t);
    });
    return Object.entries(groups).sort(([a], [b]) => b.localeCompare(a));
  }, [filteredTransactions]);

  // Summary stats
  const summary = useMemo(() => {
    const income = filteredTransactions
      .filter((t) => t.type === 'income')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    const expenses = filteredTransactions
      .filter((t) => t.type === 'expense')
      .reduce((sum, t) => sum + Number(t.amount), 0);
    return { income, expenses, net: income - expenses };
  }, [filteredTransactions]);

  const getIcon = (iconName: string) => {
    return iconMap[iconName] || MoreHorizontal;
  };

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
              <h1 className="text-2xl font-bold text-white">Transactions</h1>
              <p className="text-gray-400">Track and analyze your spending history</p>
            </div>
            <Button
              variant="gradient"
              icon={<Plus className="w-4 h-4" />}
              onClick={() => setShowAddModal(true)}
            >
              Add Transaction
            </Button>
          </motion.div>

          {/* Summary Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <ArrowUpRight className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Income</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(summary.income)}</p>
                </div>
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-red-500/20">
                  <ArrowDownRight className="w-5 h-5 text-red-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Expenses</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(summary.expenses)}</p>
                </div>
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className={`p-2 rounded-xl ${summary.net >= 0 ? 'bg-indigo-500/20' : 'bg-amber-500/20'}`}>
                  <TrendingUp className={`w-5 h-5 ${summary.net >= 0 ? 'text-indigo-400' : 'text-amber-400'}`} />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Net Balance</p>
                  <p className="text-xl font-bold text-white">{formatCurrency(summary.net)}</p>
                </div>
              </div>
            </Card>
          </div>

          {/* Search & Filters */}
          <Card variant="glass" className="p-4">
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Search transactions..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              {/* Filter toggle */}
              <Button
                variant="secondary"
                onClick={() => setShowFilters(!showFilters)}
                icon={<Filter className="w-4 h-4" />}
              >
                Filters
                <ChevronDown className={`w-4 h-4 transition-transform ${showFilters ? 'rotate-180' : ''}`} />
              </Button>
            </div>

            {/* Expanded Filters */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="overflow-hidden"
                >
                  <div className="pt-4 mt-4 border-t border-white/10 flex flex-wrap gap-4">
                    {/* Type filter */}
                    <div>
                      <label className="text-sm text-gray-400 mb-2 block">Type</label>
                      <div className="flex gap-2">
                        {['all', 'income', 'expense'].map((type) => (
                          <button
                            key={type}
                            onClick={() => setSelectedType(type as typeof selectedType)}
                            className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-all ${
                              selectedType === type
                                ? 'bg-indigo-500/30 text-indigo-400 border border-indigo-500/50'
                                : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                            }`}
                          >
                            {type.charAt(0).toUpperCase() + type.slice(1)}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Category filter */}
                    <div>
                      <label className="text-sm text-gray-400 mb-2 block">Category</label>
                      <select
                        value={selectedCategory}
                        onChange={(e) => setSelectedCategory(e.target.value)}
                        className="bg-white/5 border border-white/10 rounded-lg px-3 py-1.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      >
                        <option value="all">All Categories</option>
                        {categories.map((cat) => (
                          <option key={cat.id} value={cat.id}>
                            {cat.name}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </Card>

          {/* Transactions List */}
          <Card variant="glass">
            <CardHeader>
              <CardTitle>
                {filteredTransactions.length} Transaction{filteredTransactions.length !== 1 ? 's' : ''}
              </CardTitle>
            </CardHeader>

            {loading ? (
              <div className="space-y-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-white/5 rounded-xl animate-pulse" />
                ))}
              </div>
            ) : groupedTransactions.length === 0 ? (
              <div className="text-center py-12">
                <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                  <CreditCard className="w-8 h-8 text-gray-500" />
                </div>
                <p className="text-gray-400">No transactions found</p>
                <p className="text-gray-500 text-sm mt-1">Try adjusting your filters</p>
              </div>
            ) : (
              <div className="space-y-6">
                {groupedTransactions.map(([date, dayTransactions]) => (
                  <div key={date}>
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-sm font-medium text-gray-400">
                        {formatRelativeDate(date)} • {formatDate(date)}
                      </p>
                      <p className="text-sm text-gray-500">
                        {dayTransactions.length} transaction{dayTransactions.length !== 1 ? 's' : ''}
                      </p>
                    </div>
                    <div className="space-y-2">
                      {dayTransactions.map((transaction, idx) => {
                        const category = transaction.category_id
                          ? categoryMap[transaction.category_id]
                          : null;
                        const Icon = category ? getIcon(category.icon) : MoreHorizontal;
                        const isExpense = transaction.type === 'expense';

                        return (
                          <motion.div
                            key={transaction.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: idx * 0.05 }}
                            className="flex items-center gap-4 p-4 rounded-xl bg-white/5 hover:bg-white/10 transition-all cursor-pointer"
                          >
                            <div
                              className="w-10 h-10 rounded-xl flex items-center justify-center flex-shrink-0"
                              style={{
                                backgroundColor: category
                                  ? `${category.color}20`
                                  : 'rgba(255,255,255,0.1)',
                              }}
                            >
                              <Icon
                                className="w-5 h-5"
                                style={{ color: category?.color || '#9ca3af' }}
                              />
                            </div>

                            <div className="flex-1 min-w-0">
                              <p className="text-white font-medium truncate">
                                {transaction.merchant || transaction.description || 'Transaction'}
                              </p>
                              <p className="text-gray-500 text-sm truncate">
                                {category?.name || 'Uncategorized'}
                                {transaction.description && transaction.merchant && (
                                  <> • {transaction.description}</>
                                )}
                              </p>
                            </div>

                            <div className="text-right">
                              <p
                                className={`font-semibold ${
                                  isExpense ? 'text-red-400' : 'text-emerald-400'
                                }`}
                              >
                                {isExpense ? '-' : '+'}
                                {formatCurrency(transaction.amount)}
                              </p>
                              <Badge
                                variant={isExpense ? 'danger' : 'success'}
                                size="sm"
                              >
                                {transaction.type}
                              </Badge>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        {/* Add Transaction Modal */}
        <AddTransactionModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
        />
      </main>
    </div>
  );
}
