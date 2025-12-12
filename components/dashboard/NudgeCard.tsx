'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Card, CardHeader, CardTitle } from '@/components/ui';
import { Lightbulb, AlertTriangle, Trophy, Bell, X } from 'lucide-react';
import type { Nudge } from '@/lib/database.types';

interface NudgeCardProps {
  nudge: Nudge;
  onDismiss?: (id: string) => void;
}

const typeConfig = {
  tip: {
    icon: Lightbulb,
    color: '#6366f1',
    bgColor: 'from-indigo-500/20 to-purple-500/20',
    label: 'Daily Tip',
  },
  warning: {
    icon: AlertTriangle,
    color: '#f59e0b',
    bgColor: 'from-amber-500/20 to-orange-500/20',
    label: 'Heads Up',
  },
  achievement: {
    icon: Trophy,
    color: '#10b981',
    bgColor: 'from-emerald-500/20 to-teal-500/20',
    label: 'Achievement',
  },
  reminder: {
    icon: Bell,
    color: '#0ea5e9',
    bgColor: 'from-blue-500/20 to-cyan-500/20',
    label: 'Reminder',
  },
};

export function NudgeCard({ nudge, onDismiss }: NudgeCardProps) {
  const config = typeConfig[nudge.type];
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      exit={{ opacity: 0, x: 20 }}
      className={`relative overflow-hidden rounded-2xl bg-gradient-to-br ${config.bgColor} border border-white/10 p-4`}
    >
      {/* Dismiss button */}
      {onDismiss && (
        <button
          onClick={() => onDismiss(nudge.id)}
          className="absolute top-3 right-3 p-1 rounded-lg bg-white/10 hover:bg-white/20 transition-colors"
        >
          <X className="w-4 h-4 text-gray-400" />
        </button>
      )}

      <div className="flex gap-4">
        <div
          className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center"
          style={{ backgroundColor: `${config.color}30` }}
        >
          <Icon className="w-5 h-5" style={{ color: config.color }} />
        </div>

        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 mb-1">
            <span
              className="text-xs font-medium px-2 py-0.5 rounded-full"
              style={{
                backgroundColor: `${config.color}20`,
                color: config.color,
              }}
            >
              {config.label}
            </span>
            {nudge.category && (
              <span className="text-xs text-gray-500">{nudge.category}</span>
            )}
          </div>
          <p className="text-white text-sm leading-relaxed">{nudge.message}</p>
        </div>
      </div>
    </motion.div>
  );
}

interface TodayNudgeProps {
  nudge?: string;
  loading?: boolean;
}

export function TodayNudge({ nudge, loading }: TodayNudgeProps) {
  return (
    <Card
      variant="gradient"
      className="bg-gradient-to-br from-indigo-600/30 to-purple-600/30 border-indigo-500/30"
    >
      <CardHeader>
        <div className="flex items-center gap-2">
          <div className="p-2 rounded-xl bg-indigo-500/30">
            <Lightbulb className="w-5 h-5 text-indigo-400" />
          </div>
          <CardTitle>Today&apos;s Financial Nudge</CardTitle>
        </div>
      </CardHeader>

      {loading ? (
        <div className="space-y-2">
          <div className="h-4 bg-white/10 rounded animate-pulse" />
          <div className="h-4 bg-white/10 rounded animate-pulse w-3/4" />
        </div>
      ) : (
        <motion.p
          className="text-gray-300 leading-relaxed"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
        >
          {nudge || "Analyzing your spending patterns to generate personalized advice..."}
        </motion.p>
      )}
    </Card>
  );
}
