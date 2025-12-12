'use client';

import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Sidebar, Header } from '@/components/layout';
import { Card, CardHeader, CardTitle, Button, Progress, Badge } from '@/components/ui';
import { AddGoalModal } from '@/components/modals';
import { formatCurrency } from '@/lib/financial-analysis';
import { formatDate } from '@/lib/utils';
import {
  Target,
  Plus,
  Shield,
  Plane,
  Laptop,
  TrendingUp,
  Home,
  Car,
  GraduationCap,
  Heart,
  MoreHorizontal,
  Calendar,
  IndianRupee,
  CheckCircle2,
  Clock,
} from 'lucide-react';
import type { Goal } from '@/lib/database.types';

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  'shield': Shield,
  'plane': Plane,
  'laptop': Laptop,
  'trending-up': TrendingUp,
  'home': Home,
  'car': Car,
  'graduation-cap': GraduationCap,
  'heart': Heart,
  'target': Target,
};

export default function GoalsPage() {
  const { user } = useAuth();
  const { goals, setGoals, sidebarOpen } = useFinancialStore();
  const [loading, setLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);

  // Fetch goals
  useEffect(() => {
    const fetchGoals = async () => {
      if (!user) return;

      try {
        const { data } = await supabase
          .from('goals')
          .select('*')
          .eq('user_id', user.id)
          .order('created_at', { ascending: false });
        
        if (data) setGoals(data);
      } catch (error) {
        console.error('Error fetching goals:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchGoals();
  }, [user, setGoals]);

  // Summary stats
  const stats = {
    totalGoals: goals.length,
    activeGoals: goals.filter((g) => g.status === 'active').length,
    completedGoals: goals.filter((g) => g.status === 'completed').length,
    totalTarget: goals.reduce((sum, g) => sum + Number(g.target_amount), 0),
    totalSaved: goals.reduce((sum, g) => sum + Number(g.current_amount), 0),
  };

  const getIcon = (iconName: string) => {
    return iconMap[iconName] || Target;
  };

  const getProgress = (goal: Goal) => {
    return Math.min((Number(goal.current_amount) / Number(goal.target_amount)) * 100, 100);
  };

  const getDaysRemaining = (deadline: string | null) => {
    if (!deadline) return null;
    const diff = new Date(deadline).getTime() - new Date().getTime();
    return Math.max(0, Math.ceil(diff / (1000 * 60 * 60 * 24)));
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
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Target className="w-6 h-6 text-indigo-400" />
                Savings Goals
              </h1>
              <p className="text-gray-400">Track your progress towards financial goals</p>
            </div>
            <Button variant="gradient" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>
              Add Goal
            </Button>
          </motion.div>

          {/* Summary Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-indigo-500/20">
                  <Target className="w-5 h-5 text-indigo-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Active Goals</p>
                  <p className="text-2xl font-bold text-white">{stats.activeGoals}</p>
                </div>
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-emerald-500/20">
                  <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Completed</p>
                  <p className="text-2xl font-bold text-white">{stats.completedGoals}</p>
                </div>
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-purple-500/20">
                  <IndianRupee className="w-5 h-5 text-purple-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Total Saved</p>
                  <p className="text-2xl font-bold text-white">{formatCurrency(stats.totalSaved)}</p>
                </div>
              </div>
            </Card>
            <Card variant="glass" className="p-4">
              <div className="flex items-center gap-3">
                <div className="p-2 rounded-xl bg-amber-500/20">
                  <TrendingUp className="w-5 h-5 text-amber-400" />
                </div>
                <div>
                  <p className="text-sm text-gray-400">Overall Progress</p>
                  <p className="text-2xl font-bold text-white">
                    {stats.totalTarget > 0
                      ? ((stats.totalSaved / stats.totalTarget) * 100).toFixed(0)
                      : 0}
                    %
                  </p>
                </div>
              </div>
            </Card>
          </div>

          {/* Goals Grid */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {[...Array(4)].map((_, i) => (
                <div key={i} className="h-48 bg-white/5 rounded-2xl animate-pulse" />
              ))}
            </div>
          ) : goals.length === 0 ? (
            <Card variant="glass" className="py-12 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                <Target className="w-8 h-8 text-gray-500" />
              </div>
              <p className="text-gray-400">No savings goals yet</p>
              <p className="text-gray-500 text-sm mt-1 mb-4">
                Create your first goal to start tracking your progress
              </p>
              <Button variant="gradient" icon={<Plus className="w-4 h-4" />} onClick={() => setShowAddModal(true)}>
                Create Goal
              </Button>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {goals.map((goal, index) => {
                const Icon = getIcon(goal.icon);
                const progress = getProgress(goal);
                const daysRemaining = getDaysRemaining(goal.deadline);

                return (
                  <motion.div
                    key={goal.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: index * 0.1 }}
                  >
                    <Card
                      variant="glass"
                      className="relative overflow-hidden hover:border-white/20 transition-all cursor-pointer"
                    >
                      {/* Progress background */}
                      <div
                        className="absolute inset-0 opacity-10"
                        style={{
                          background: `linear-gradient(90deg, ${goal.color} ${progress}%, transparent ${progress}%)`,
                        }}
                      />

                      <div className="relative">
                        <CardHeader>
                          <div className="flex items-center gap-3">
                            <div
                              className="w-12 h-12 rounded-xl flex items-center justify-center"
                              style={{ backgroundColor: `${goal.color}20` }}
                            >
                              <span style={{ color: goal.color }}>
                                <Icon className="w-6 h-6" />
                              </span>
                            </div>
                            <div>
                              <CardTitle>{goal.name}</CardTitle>
                              <Badge
                                variant={
                                  goal.status === 'completed'
                                    ? 'success'
                                    : goal.status === 'paused'
                                    ? 'warning'
                                    : 'info'
                                }
                                size="sm"
                              >
                                {goal.status}
                              </Badge>
                            </div>
                          </div>
                        </CardHeader>

                        {/* Progress */}
                        <div className="mt-4">
                          <div className="flex justify-between text-sm mb-2">
                            <span className="text-gray-400">Progress</span>
                            <span className="text-white font-medium">
                              {progress.toFixed(0)}%
                            </span>
                          </div>
                          <Progress
                            value={Number(goal.current_amount)}
                            max={Number(goal.target_amount)}
                            color={`bg-[${goal.color}]`}
                            size="md"
                          />
                          <div className="flex justify-between text-sm mt-2">
                            <span className="text-white font-medium">
                              {formatCurrency(goal.current_amount)}
                            </span>
                            <span className="text-gray-500">
                              of {formatCurrency(goal.target_amount)}
                            </span>
                          </div>
                        </div>

                        {/* Deadline */}
                        {goal.deadline && (
                          <div className="flex items-center gap-2 mt-4 pt-4 border-t border-white/10">
                            <Calendar className="w-4 h-4 text-gray-500" />
                            <span className="text-sm text-gray-400">
                              {formatDate(goal.deadline)}
                            </span>
                            {daysRemaining !== null && (
                              <span className="ml-auto flex items-center gap-1 text-sm">
                                <Clock className="w-4 h-4" />
                                <span
                                  className={
                                    daysRemaining < 30
                                      ? 'text-amber-400'
                                      : 'text-gray-400'
                                  }
                                >
                                  {daysRemaining} days left
                                </span>
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                    </Card>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>

        {/* Add Goal Modal */}
        <AddGoalModal
          isOpen={showAddModal}
          onClose={() => setShowAddModal(false)}
        />
      </main>
    </div>
  );
}
