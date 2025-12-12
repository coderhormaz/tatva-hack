'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { useFinancialStore } from '@/lib/store';
import { Sidebar, Header } from '@/components/layout';
import { Card, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import {
  Bell,
  BellOff,
  Clock,
  Calendar,
  DollarSign,
  TrendingUp,
  AlertTriangle,
  Settings,
  Smartphone,
  Mail,
  MessageSquare,
  Construction,
} from 'lucide-react';

const reminderTypes = [
  {
    id: 'bill_due',
    title: 'Bill Due Reminders',
    description: 'Get notified before bills are due',
    icon: Calendar,
    color: '#ef4444',
    enabled: false,
  },
  {
    id: 'budget_alert',
    title: 'Budget Alerts',
    description: 'Alert when spending exceeds category limits',
    icon: AlertTriangle,
    color: '#f59e0b',
    enabled: false,
  },
  {
    id: 'savings_goal',
    title: 'Savings Goal Updates',
    description: 'Weekly progress updates on your goals',
    icon: TrendingUp,
    color: '#10b981',
    enabled: false,
  },
  {
    id: 'daily_nudge',
    title: 'Daily Financial Nudge',
    description: 'Daily tips to improve your financial health',
    icon: DollarSign,
    color: '#6366f1',
    enabled: false,
  },
  {
    id: 'unusual_spending',
    title: 'Unusual Spending Detection',
    description: 'Alert for transactions outside your normal patterns',
    icon: Bell,
    color: '#8b5cf6',
    enabled: false,
  },
];

const deliveryChannels = [
  {
    id: 'push',
    title: 'Push Notifications',
    description: 'Receive alerts on your device',
    icon: Smartphone,
    enabled: false,
  },
  {
    id: 'email',
    title: 'Email Notifications',
    description: 'Get summaries in your inbox',
    icon: Mail,
    enabled: false,
  },
  {
    id: 'sms',
    title: 'SMS Alerts',
    description: 'Critical alerts via text message',
    icon: MessageSquare,
    enabled: false,
  },
];

export default function RemindersPage() {
  const { sidebarOpen } = useFinancialStore();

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
          >
            <h1 className="text-2xl font-bold text-white flex items-center gap-2">
              <Bell className="w-6 h-6 text-indigo-400" />
              Reminders & Notifications
            </h1>
            <p className="text-gray-400">Manage your financial alerts and reminders</p>
          </motion.div>

          {/* Coming Soon Banner */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
          >
            <Card
              variant="gradient"
              className="bg-gradient-to-br from-amber-500/20 to-orange-500/20 border-amber-500/30"
            >
              <div className="flex flex-col md:flex-row items-center gap-6">
                <div className="p-4 rounded-2xl bg-amber-500/20">
                  <Construction className="w-12 h-12 text-amber-400" />
                </div>
                <div className="flex-1 text-center md:text-left">
                  <h2 className="text-xl font-bold text-white mb-2">
                    🚧 Notifications Coming Soon!
                  </h2>
                  <p className="text-gray-300 mb-4">
                    We&apos;re working hard to bring you smart financial notifications. 
                    Soon you&apos;ll be able to receive timely alerts about bills, budgets, 
                    and personalized financial nudges to keep you on track.
                  </p>
                  <div className="flex flex-wrap justify-center md:justify-start gap-2">
                    <Badge variant="warning" size="md">In Development</Badge>
                    <Badge variant="info" size="md">Q1 2025</Badge>
                  </div>
                </div>
              </div>
            </Card>
          </motion.div>

          {/* Reminder Types Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Clock className="w-5 h-5 text-gray-400" />
                  Reminder Types (Preview)
                </CardTitle>
              </CardHeader>

              <div className="space-y-3">
                {reminderTypes.map((reminder, index) => {
                  const Icon = reminder.icon;
                  return (
                    <motion.div
                      key={reminder.id}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.3 + index * 0.05 }}
                      className="flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 opacity-60"
                    >
                      <div className="flex items-center gap-4">
                        <div
                          className="w-10 h-10 rounded-xl flex items-center justify-center"
                          style={{ backgroundColor: `${reminder.color}20` }}
                        >
                          <Icon className="w-5 h-5" style={{ color: reminder.color }} />
                        </div>
                        <div>
                          <p className="text-white font-medium">{reminder.title}</p>
                          <p className="text-gray-500 text-sm">{reminder.description}</p>
                        </div>
                      </div>

                      {/* Disabled Toggle */}
                      <div className="flex items-center gap-3">
                        <Badge variant="default" size="sm">Coming Soon</Badge>
                        <button
                          disabled
                          className="relative w-12 h-6 rounded-full bg-white/10 cursor-not-allowed"
                        >
                          <div className="absolute left-1 top-1 w-4 h-4 rounded-full bg-gray-500 transition-transform" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Delivery Channels Preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card variant="glass">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Settings className="w-5 h-5 text-gray-400" />
                  Delivery Channels (Preview)
                </CardTitle>
              </CardHeader>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {deliveryChannels.map((channel, index) => {
                  const Icon = channel.icon;
                  return (
                    <motion.div
                      key={channel.id}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: 0.5 + index * 0.1 }}
                      className="p-4 rounded-xl bg-white/5 border border-white/10 opacity-60"
                    >
                      <div className="flex items-center gap-3 mb-3">
                        <div className="p-2 rounded-lg bg-white/10">
                          <Icon className="w-5 h-5 text-gray-400" />
                        </div>
                        <div>
                          <p className="text-white font-medium">{channel.title}</p>
                        </div>
                      </div>
                      <p className="text-gray-500 text-sm mb-4">{channel.description}</p>
                      <Button variant="secondary" size="sm" disabled className="w-full">
                        <BellOff className="w-4 h-4 mr-2" />
                        Not Available
                      </Button>
                    </motion.div>
                  );
                })}
              </div>
            </Card>
          </motion.div>

          {/* Request Feature */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card variant="glass" className="text-center py-8">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-indigo-500/20 flex items-center justify-center">
                <Bell className="w-8 h-8 text-indigo-400" />
              </div>
              <h3 className="text-lg font-semibold text-white mb-2">
                Want notifications sooner?
              </h3>
              <p className="text-gray-400 max-w-md mx-auto mb-4">
                Let us know which notification features are most important to you, 
                and we&apos;ll prioritize them in our development roadmap.
              </p>
              <Button variant="gradient" disabled>
                Request Feature (Coming Soon)
              </Button>
            </Card>
          </motion.div>
        </div>
      </main>
    </div>
  );
}
