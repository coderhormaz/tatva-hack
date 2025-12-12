'use client';

import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Sidebar, Header } from '@/components/layout';
import { Card, CardHeader, CardTitle, Button, Badge } from '@/components/ui';
import { AddReminderModal } from '@/components/modals';
import { formatCurrency } from '@/lib/financial-analysis';
import { formatDate } from '@/lib/utils';
import {
  Bell,
  BellOff,
  Clock,
  Calendar,
  IndianRupee,
  TrendingUp,
  AlertTriangle,
  Plus,
  Trash2,
  Edit2,
  CheckCircle2,
  History,
  ToggleLeft,
  ToggleRight,
  Repeat,
  Sparkles,
} from 'lucide-react';
import type { Reminder, NotificationHistory } from '@/lib/database.types';
import type { LucideIcon } from 'lucide-react';

const reminderTypeConfig: Record<string, { icon: LucideIcon; color: string; label: string }> = {
  bill_due: { icon: Calendar, color: '#ef4444', label: 'Bill Due' },
  budget_alert: { icon: AlertTriangle, color: '#f59e0b', label: 'Budget Alert' },
  savings_goal: { icon: TrendingUp, color: '#10b981', label: 'Savings Goal' },
  daily_nudge: { icon: Sparkles, color: '#6366f1', label: 'Daily Nudge' },
  custom: { icon: Bell, color: '#8b5cf6', label: 'Custom' },
  system: { icon: Bell, color: '#6b7280', label: 'System' },
};

const frequencyLabels: Record<string, string> = {
  once: 'One Time',
  daily: 'Daily',
  weekly: 'Weekly',
  monthly: 'Monthly',
};

export default function RemindersPage() {
  const { user } = useAuth();
  const { sidebarOpen } = useFinancialStore();
  const [reminders, setReminders] = useState<Reminder[]>([]);
  const [notifications, setNotifications] = useState<NotificationHistory[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingReminder, setEditingReminder] = useState<Reminder | null>(null);
  const [activeTab, setActiveTab] = useState<'reminders' | 'history'>('reminders');

  const fetchData = async () => {
    if (!user) return;
    setLoading(true);
    try {
      // Fetch reminders
      const { data: remindersData } = await supabase
        .from('reminders')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false });
      if (remindersData) setReminders(remindersData);

      // Fetch notification history
      const { data: historyData } = await supabase
        .from('notification_history')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: false })
        .limit(50);
      if (historyData) setNotifications(historyData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [user]);

  const handleToggleReminder = async (reminder: Reminder) => {
    try {
      const { error } = await supabase
        .from('reminders')
        .update({ is_enabled: !reminder.is_enabled })
        .eq('id', reminder.id);

      if (error) throw error;

      // Log to history
      await supabase.from('notification_history').insert({
        user_id: user!.id,
        reminder_id: reminder.id,
        title: reminder.is_enabled ? 'Reminder Disabled' : 'Reminder Enabled',
        message: `${reminder.title} has been ${reminder.is_enabled ? 'disabled' : 'enabled'}`,
        type: 'system',
        status: 'read',
      });

      fetchData();
    } catch (error) {
      console.error('Error toggling reminder:', error);
    }
  };

  const handleDeleteReminder = async (reminder: Reminder) => {
    if (!confirm('Are you sure you want to delete this reminder?')) return;

    try {
      const { error } = await supabase
        .from('reminders')
        .delete()
        .eq('id', reminder.id);

      if (error) throw error;

      // Log to history
      await supabase.from('notification_history').insert({
        user_id: user!.id,
        title: 'Reminder Deleted',
        message: `${reminder.title} has been deleted`,
        type: 'system',
        status: 'read',
      });

      fetchData();
    } catch (error) {
      console.error('Error deleting reminder:', error);
    }
  };

  const handleMarkAsRead = async (notification: NotificationHistory) => {
    try {
      await supabase
        .from('notification_history')
        .update({ status: 'read', read_at: new Date().toISOString() })
        .eq('id', notification.id);
      fetchData();
    } catch (error) {
      console.error('Error marking as read:', error);
    }
  };

  const handleDismissNotification = async (notification: NotificationHistory) => {
    try {
      await supabase
        .from('notification_history')
        .update({ status: 'dismissed' })
        .eq('id', notification.id);
      fetchData();
    } catch (error) {
      console.error('Error dismissing notification:', error);
    }
  };

  const handleClearHistory = async () => {
    if (!confirm('Are you sure you want to clear all notification history?')) return;
    try {
      await supabase
        .from('notification_history')
        .delete()
        .eq('user_id', user!.id);
      fetchData();
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const stats = {
    total: reminders.length,
    active: reminders.filter((r) => r.is_enabled).length,
    unread: notifications.filter((n) => n.status === 'pending' || n.status === 'sent').length,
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
            className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Bell className="w-6 h-6 text-indigo-400" />
                Reminders & Notifications
              </h1>
              <p className="text-gray-400">Manage your financial alerts and reminders</p>
            </div>
            <Button
              variant="gradient"
              onClick={() => {
                setEditingReminder(null);
                setShowModal(true);
              }}
            >
              <Plus className="w-4 h-4 mr-2" />
              Add Reminder
            </Button>
          </motion.div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.2 }}
            >
              <Card variant="glass" className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/20">
                    <Bell className="w-5 h-5 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Total Reminders</p>
                    <p className="text-2xl font-bold text-white">{stats.total}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.25 }}
            >
              <Card variant="glass" className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-emerald-500/20">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">Active</p>
                    <p className="text-2xl font-bold text-white">{stats.active}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3 }}
            >
              <Card variant="glass" className="p-4">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-amber-500/20">
                    <History className="w-5 h-5 text-amber-400" />
                  </div>
                  <div>
                    <p className="text-sm text-gray-400">History Entries</p>
                    <p className="text-2xl font-bold text-white">{notifications.length}</p>
                  </div>
                </div>
              </Card>
            </motion.div>
          </div>

          {/* Tabs */}
          <div className="flex gap-2 border-b border-white/10 pb-2">
            <button
              onClick={() => setActiveTab('reminders')}
              className={`px-4 py-2 rounded-t-lg font-medium transition-all ${
                activeTab === 'reminders'
                  ? 'bg-white/10 text-white border-b-2 border-indigo-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <Bell className="w-4 h-4 inline mr-2" />
              My Reminders ({reminders.length})
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`px-4 py-2 rounded-t-lg font-medium transition-all ${
                activeTab === 'history'
                  ? 'bg-white/10 text-white border-b-2 border-indigo-500'
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              <History className="w-4 h-4 inline mr-2" />
              Notification History ({notifications.length})
            </button>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            {activeTab === 'reminders' ? (
              <motion.div
                key="reminders"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card variant="glass">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      <Clock className="w-5 h-5 text-gray-400" />
                      Your Reminders
                    </CardTitle>
                  </CardHeader>

                  {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                  ) : reminders.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                        <Bell className="w-8 h-8 text-gray-600" />
                      </div>
                      <p className="text-gray-400 mb-4">No reminders yet</p>
                      <Button
                        variant="secondary"
                        onClick={() => {
                          setEditingReminder(null);
                          setShowModal(true);
                        }}
                      >
                        <Plus className="w-4 h-4 mr-2" />
                        Create Your First Reminder
                      </Button>
                    </div>
                  ) : (
                    <div className="space-y-3">
                      {reminders.map((reminder, index) => {
                        const config = reminderTypeConfig[reminder.type];
                        const Icon = config.icon;
                        return (
                          <motion.div
                            key={reminder.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.05 }}
                            className={`flex items-center justify-between p-4 rounded-xl bg-white/5 border border-white/10 ${
                              !reminder.is_enabled ? 'opacity-50' : ''
                            }`}
                          >
                            <div className="flex items-center gap-4">
                              <div
                                className="w-10 h-10 rounded-xl flex items-center justify-center"
                                style={{ backgroundColor: `${config.color}20` }}
                              >
                                <Icon className="w-5 h-5" style={{ color: config.color }} />
                              </div>
                              <div>
                                <p className="text-white font-medium">{reminder.title}</p>
                                <div className="flex flex-wrap items-center gap-2 text-sm text-gray-500">
                                  <Badge
                                    variant={reminder.is_enabled ? 'success' : 'default'}
                                    size="sm"
                                  >
                                    {config.label}
                                  </Badge>
                                  <span className="flex items-center gap-1">
                                    <Repeat className="w-3 h-3" />
                                    {frequencyLabels[reminder.frequency]}
                                  </span>
                                  {reminder.due_date && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {formatDate(new Date(reminder.due_date))}
                                    </span>
                                  )}
                                  {reminder.amount && (
                                    <span className="flex items-center gap-1">
                                      <IndianRupee className="w-3 h-3" />
                                      {formatCurrency(reminder.amount)}
                                    </span>
                                  )}
                                </div>
                                {reminder.description && (
                                  <p className="text-gray-500 text-sm mt-1">{reminder.description}</p>
                                )}
                              </div>
                            </div>

                            <div className="flex items-center gap-2">
                              {/* Toggle */}
                              <button
                                onClick={() => handleToggleReminder(reminder)}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                                title={reminder.is_enabled ? 'Disable' : 'Enable'}
                              >
                                {reminder.is_enabled ? (
                                  <ToggleRight className="w-6 h-6 text-emerald-400" />
                                ) : (
                                  <ToggleLeft className="w-6 h-6 text-gray-500" />
                                )}
                              </button>
                              {/* Edit */}
                              <button
                                onClick={() => {
                                  setEditingReminder(reminder);
                                  setShowModal(true);
                                }}
                                className="p-2 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-white"
                                title="Edit"
                              >
                                <Edit2 className="w-4 h-4" />
                              </button>
                              {/* Delete */}
                              <button
                                onClick={() => handleDeleteReminder(reminder)}
                                className="p-2 rounded-lg hover:bg-red-500/20 transition-colors text-gray-400 hover:text-red-400"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </motion.div>
            ) : (
              <motion.div
                key="history"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
              >
                <Card variant="glass">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <CardTitle className="flex items-center gap-2">
                      <History className="w-5 h-5 text-gray-400" />
                      Notification History
                    </CardTitle>
                    {notifications.length > 0 && (
                      <Button variant="ghost" size="sm" onClick={handleClearHistory}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Clear All
                      </Button>
                    )}
                  </CardHeader>

                  {loading ? (
                    <div className="p-8 text-center text-gray-400">Loading...</div>
                  ) : notifications.length === 0 ? (
                    <div className="p-8 text-center">
                      <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-white/5 flex items-center justify-center">
                        <History className="w-8 h-8 text-gray-600" />
                      </div>
                      <p className="text-gray-400">No notification history yet</p>
                      <p className="text-gray-500 text-sm mt-2">
                        History will appear as you create and manage reminders
                      </p>
                    </div>
                  ) : (
                    <div className="space-y-2 max-h-[500px] overflow-y-auto">
                      {notifications.map((notification, index) => {
                        const config = reminderTypeConfig[notification.type] || reminderTypeConfig.system;
                        const Icon = config.icon;
                        const isUnread = notification.status === 'pending' || notification.status === 'sent';
                        return (
                          <motion.div
                            key={notification.id}
                            initial={{ opacity: 0, x: -20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: index * 0.03 }}
                            className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${
                              isUnread ? 'bg-indigo-500/10 border border-indigo-500/30' : 'bg-white/5 border border-white/5'
                            } ${notification.status === 'dismissed' ? 'opacity-50' : ''}`}
                          >
                            <div
                              className="w-8 h-8 rounded-lg flex items-center justify-center flex-shrink-0 mt-1"
                              style={{ backgroundColor: `${config.color}20` }}
                            >
                              <Icon className="w-4 h-4" style={{ color: config.color }} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2">
                                <p className={`font-medium ${isUnread ? 'text-white' : 'text-gray-300'}`}>
                                  {notification.title}
                                </p>
                                {isUnread && (
                                  <span className="w-2 h-2 rounded-full bg-indigo-500" />
                                )}
                              </div>
                              <p className="text-gray-500 text-sm truncate">{notification.message}</p>
                              <p className="text-gray-600 text-xs mt-1">
                                {formatDate(new Date(notification.created_at))}
                              </p>
                            </div>
                            <div className="flex gap-1">
                              {isUnread && (
                                <button
                                  onClick={() => handleMarkAsRead(notification)}
                                  className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-emerald-400"
                                  title="Mark as read"
                                >
                                  <CheckCircle2 className="w-4 h-4" />
                                </button>
                              )}
                              {notification.status !== 'dismissed' && (
                                <button
                                  onClick={() => handleDismissNotification(notification)}
                                  className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-gray-400 hover:text-gray-300"
                                  title="Dismiss"
                                >
                                  <BellOff className="w-4 h-4" />
                                </button>
                              )}
                            </div>
                          </motion.div>
                        );
                      })}
                    </div>
                  )}
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </main>

      {/* Add/Edit Reminder Modal */}
      <AddReminderModal
        isOpen={showModal}
        onClose={() => {
          setShowModal(false);
          setEditingReminder(null);
        }}
        onSuccess={fetchData}
        editReminder={editingReminder}
      />
    </div>
  );
}
