'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/components/providers';
import { Button } from '@/components/ui';
import { X, Bell, Calendar, Clock, FileText, IndianRupee, Repeat } from 'lucide-react';
import type { Reminder } from '@/lib/database.types';

interface AddReminderModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editReminder?: Reminder | null;
}

const reminderTypes = [
  { value: 'bill_due', label: 'Bill Due', color: '#ef4444' },
  { value: 'budget_alert', label: 'Budget Alert', color: '#f59e0b' },
  { value: 'savings_goal', label: 'Savings Goal', color: '#10b981' },
  { value: 'daily_nudge', label: 'Daily Nudge', color: '#6366f1' },
  { value: 'custom', label: 'Custom', color: '#8b5cf6' },
];

const frequencies = [
  { value: 'once', label: 'One Time' },
  { value: 'daily', label: 'Daily' },
  { value: 'weekly', label: 'Weekly' },
  { value: 'monthly', label: 'Monthly' },
];

export function AddReminderModal({ isOpen, onClose, onSuccess, editReminder }: AddReminderModalProps) {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    title: editReminder?.title || '',
    description: editReminder?.description || '',
    type: editReminder?.type || 'custom',
    frequency: editReminder?.frequency || 'once',
    amount: editReminder?.amount?.toString() || '',
    due_date: editReminder?.due_date || '',
    time_of_day: editReminder?.time_of_day?.slice(0, 5) || '09:00',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setLoading(true);
    try {
      const reminderData = {
        user_id: user.id,
        title: formData.title,
        description: formData.description || null,
        type: formData.type as Reminder['type'],
        frequency: formData.frequency as Reminder['frequency'],
        amount: formData.amount ? parseFloat(formData.amount) : null,
        due_date: formData.due_date || null,
        time_of_day: formData.time_of_day + ':00',
        is_enabled: true,
      };

      if (editReminder) {
        const { error } = await supabase
          .from('reminders')
          .update(reminderData)
          .eq('id', editReminder.id);
        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('reminders')
          .insert(reminderData);
        if (error) throw error;
      }

      // Create a notification history entry
      await supabase.from('notification_history').insert({
        user_id: user.id,
        title: editReminder ? 'Reminder Updated' : 'New Reminder Created',
        message: `${formData.title} has been ${editReminder ? 'updated' : 'created'}`,
        type: 'system',
        status: 'read',
      });

      onSuccess();
      onClose();
      setFormData({
        title: '',
        description: '',
        type: 'custom',
        frequency: 'once',
        amount: '',
        due_date: '',
        time_of_day: '09:00',
      });
    } catch (error) {
      console.error('Error saving reminder:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4"
          >
            <div className="w-full max-w-lg bg-gray-900 rounded-2xl border border-white/10 shadow-2xl overflow-hidden">
              {/* Header */}
              <div className="flex items-center justify-between p-6 border-b border-white/10">
                <div className="flex items-center gap-3">
                  <div className="p-2 rounded-xl bg-indigo-500/20">
                    <Bell className="w-5 h-5 text-indigo-400" />
                  </div>
                  <h2 className="text-xl font-semibold text-white">
                    {editReminder ? 'Edit Reminder' : 'Add Reminder'}
                  </h2>
                </div>
                <button
                  onClick={onClose}
                  className="p-2 rounded-lg hover:bg-white/10 transition-colors"
                >
                  <X className="w-5 h-5 text-gray-400" />
                </button>
              </div>

              {/* Form */}
              <form onSubmit={handleSubmit} className="p-6 space-y-5">
                {/* Title */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Title *
                  </label>
                  <div className="relative">
                    <FileText className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="e.g., Rent Payment Due"
                    />
                  </div>
                </div>

                {/* Type */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Type *
                  </label>
                  <div className="grid grid-cols-3 gap-2">
                    {reminderTypes.map((type) => (
                      <button
                        key={type.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, type: type.value as Reminder['type'] })}
                        className={`p-2 rounded-xl text-sm font-medium transition-all ${
                          formData.type === type.value
                            ? 'bg-white/20 border-2'
                            : 'bg-white/5 border border-white/10 hover:bg-white/10'
                        }`}
                        style={{
                          borderColor: formData.type === type.value ? type.color : undefined,
                          color: formData.type === type.value ? type.color : '#9ca3af',
                        }}
                      >
                        {type.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Frequency */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    <Repeat className="w-4 h-4 inline mr-1" />
                    Frequency
                  </label>
                  <div className="grid grid-cols-4 gap-2">
                    {frequencies.map((freq) => (
                      <button
                        key={freq.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, frequency: freq.value as Reminder['frequency'] })}
                        className={`p-2 rounded-xl text-sm font-medium transition-all ${
                          formData.frequency === freq.value
                            ? 'bg-indigo-500/20 border-indigo-500 text-indigo-400'
                            : 'bg-white/5 border-white/10 text-gray-400 hover:bg-white/10'
                        } border`}
                      >
                        {freq.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Amount (Optional) */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Amount (Optional)
                  </label>
                  <div className="relative">
                    <IndianRupee className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      value={formData.amount}
                      onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                      className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      placeholder="0.00"
                    />
                  </div>
                </div>

                {/* Due Date & Time */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Due Date
                    </label>
                    <div className="relative">
                      <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="date"
                        value={formData.due_date}
                        onChange={(e) => setFormData({ ...formData, due_date: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-400 mb-2">
                      Time
                    </label>
                    <div className="relative">
                      <Clock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                      <input
                        type="time"
                        value={formData.time_of_day}
                        onChange={(e) => setFormData({ ...formData, time_of_day: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-xl pl-10 pr-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                      />
                    </div>
                  </div>
                </div>

                {/* Description */}
                <div>
                  <label className="block text-sm font-medium text-gray-400 mb-2">
                    Description (Optional)
                  </label>
                  <textarea
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                    rows={3}
                    className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-2.5 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500 resize-none"
                    placeholder="Add any additional notes..."
                  />
                </div>

                {/* Actions */}
                <div className="flex gap-3 pt-2">
                  <Button
                    type="button"
                    variant="secondary"
                    className="flex-1"
                    onClick={onClose}
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="gradient"
                    className="flex-1"
                    disabled={loading}
                  >
                    {loading ? 'Saving...' : editReminder ? 'Update Reminder' : 'Create Reminder'}
                  </Button>
                </div>
              </form>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
