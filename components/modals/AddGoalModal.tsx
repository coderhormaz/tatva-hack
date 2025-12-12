'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Button, Card } from '@/components/ui';
import { X, Target, IndianRupee, Calendar, Palette } from 'lucide-react';

interface AddGoalModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess?: () => void;
}

const iconOptions = [
  { value: 'shield', label: 'Emergency Fund', color: '#10b981' },
  { value: 'plane', label: 'Travel', color: '#0ea5e9' },
  { value: 'laptop', label: 'Tech', color: '#8b5cf6' },
  { value: 'home', label: 'Home', color: '#f59e0b' },
  { value: 'car', label: 'Vehicle', color: '#ef4444' },
  { value: 'graduation-cap', label: 'Education', color: '#6366f1' },
  { value: 'heart', label: 'Health', color: '#ec4899' },
  { value: 'trending-up', label: 'Investment', color: '#14b8a6' },
  { value: 'target', label: 'Other', color: '#64748b' },
];

const colorOptions = [
  '#10b981', '#0ea5e9', '#8b5cf6', '#f59e0b', '#ef4444',
  '#6366f1', '#ec4899', '#14b8a6', '#f97316', '#84cc16',
];

export function AddGoalModal({ isOpen, onClose, onSuccess }: AddGoalModalProps) {
  const { user } = useAuth();
  const { goals, setGoals } = useFinancialStore();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [formData, setFormData] = useState({
    name: '',
    target_amount: '',
    current_amount: '',
    deadline: '',
    icon: 'target',
    color: '#6366f1',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;

    setError(null);
    setLoading(true);

    try {
      const { data, error: insertError } = await supabase
        .from('goals')
        .insert({
          user_id: user.id,
          name: formData.name,
          target_amount: parseFloat(formData.target_amount),
          current_amount: formData.current_amount ? parseFloat(formData.current_amount) : 0,
          deadline: formData.deadline || null,
          icon: formData.icon,
          color: formData.color,
          status: 'active',
        })
        .select()
        .single();

      if (insertError) throw insertError;

      // Update store
      if (data) {
        setGoals([data, ...goals]);
      }

      // Reset form
      setFormData({
        name: '',
        target_amount: '',
        current_amount: '',
        deadline: '',
        icon: 'target',
        color: '#6366f1',
      });

      onSuccess?.();
      onClose();
    } catch (err: any) {
      setError(err.message || 'Failed to create goal');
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
            className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm"
          />

          {/* Modal */}
          <motion.div
            initial={{ opacity: 0, scale: 0.95, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.95, y: 20 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 overflow-y-auto"
          >
            <Card variant="glass" className="w-full max-w-md p-4 relative max-h-[90vh] overflow-y-auto my-4">
              {/* Header */}
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-lg font-bold text-white flex items-center gap-2">
                  <Target className="w-5 h-5 text-indigo-400" />
                  Create New Goal
                </h2>
                <button
                  onClick={onClose}
                  className="p-1.5 rounded-lg hover:bg-white/10 text-gray-400 hover:text-white transition-all"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSubmit} className="space-y-3">
                {error && (
                  <div className="p-2 rounded-lg bg-red-500/20 border border-red-500/30 text-red-400 text-sm">
                    {error}
                  </div>
                )}

                {/* Goal Name */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Goal Name *</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    placeholder="e.g., Emergency Fund, Vacation"
                  />
                </div>

                {/* Target & Current Amount Row */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Target Amount *</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="1"
                        required
                        value={formData.target_amount}
                        onChange={(e) => setFormData({ ...formData, target_amount: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="10000"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1">Current Saved</label>
                    <div className="relative">
                      <IndianRupee className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                      <input
                        type="number"
                        step="0.01"
                        min="0"
                        value={formData.current_amount}
                        onChange={(e) => setFormData({ ...formData, current_amount: e.target.value })}
                        className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                        placeholder="0"
                      />
                    </div>
                  </div>
                </div>

                {/* Deadline */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Target Date (Optional)</label>
                  <div className="relative">
                    <Calendar className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <input
                      type="date"
                      value={formData.deadline}
                      onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full bg-white/5 border border-white/10 rounded-lg pl-8 pr-3 py-2 text-sm text-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>

                {/* Icon Selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Icon</label>
                  <div className="grid grid-cols-3 gap-1.5">
                    {iconOptions.map((option) => (
                      <button
                        key={option.value}
                        type="button"
                        onClick={() => setFormData({ ...formData, icon: option.value, color: option.color })}
                        className={`py-1.5 px-2 rounded-lg text-xs font-medium transition-all ${
                          formData.icon === option.value
                            ? 'bg-indigo-500/30 text-indigo-400 border border-indigo-500/50'
                            : 'bg-white/5 text-gray-400 border border-white/10 hover:bg-white/10'
                        }`}
                      >
                        {option.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Color Selection */}
                <div>
                  <label className="block text-xs font-medium text-gray-400 mb-1">Color</label>
                  <div className="flex flex-wrap gap-1.5">
                    {colorOptions.map((color) => (
                      <button
                        key={color}
                        type="button"
                        onClick={() => setFormData({ ...formData, color })}
                        className={`w-6 h-6 rounded-md transition-all ${
                          formData.color === color
                            ? 'ring-2 ring-white ring-offset-1 ring-offset-gray-900'
                            : ''
                        }`}
                        style={{ backgroundColor: color }}
                      />
                    ))}
                  </div>
                </div>

                {/* Submit */}
                <div className="flex gap-3 pt-1">
                  <Button
                    type="button"
                    variant="secondary"
                    onClick={onClose}
                    className="flex-1"
                  >
                    Cancel
                  </Button>
                  <Button
                    type="submit"
                    variant="gradient"
                    loading={loading}
                    className="flex-1"
                  >
                    Create Goal
                  </Button>
                </div>
              </form>
            </Card>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
