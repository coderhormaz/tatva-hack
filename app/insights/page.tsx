'use client';

import React, { useState, useRef, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { supabase } from '@/lib/supabase';
import { useFinancialStore } from '@/lib/store';
import { useAuth } from '@/components/providers';
import { Sidebar, Header } from '@/components/layout';
import { Card, CardHeader, CardTitle, Button } from '@/components/ui';
import { calculateFinancialMetrics, calculateVulnerabilityScore } from '@/lib/financial-analysis';
import { Send, Bot, User, Sparkles, RefreshCw, Lightbulb } from 'lucide-react';

interface Message {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: Date;
}

const suggestedQuestions = [
  "How can I reduce my dining expenses?",
  "What's the best way to build an emergency fund?",
  "Am I spending too much on subscriptions?",
  "How can I improve my financial health score?",
  "Give me tips to save ₹40,000 this month",
];

export default function InsightsPage() {
  const { user } = useAuth();
  const { transactions, categories, profile, sidebarOpen } = useFinancialStore();
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Calculate financial context for AI
  const financialContext = useMemo(() => {
    if (transactions.length === 0) return null;

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
    
    const monthlyTransactions = transactions.filter(
      (t) => new Date(t.transaction_date) >= thirtyDaysAgo
    );
    
    const metrics = calculateFinancialMetrics(monthlyTransactions, 30);
    const vulnerability = calculateVulnerabilityScore(metrics, profile?.monthly_income || 0, 0);

    // Get category names
    const categoryMap = categories.reduce((acc, cat) => {
      acc[cat.id] = cat.name;
      return acc;
    }, {} as Record<string, string>);

    const topCategories = metrics.topSpendingCategories
      .slice(0, 3)
      .map((c) => categoryMap[c.category] || c.category);

    return {
      monthlyIncome: metrics.totalIncome,
      monthlyExpenses: metrics.totalExpenses,
      savingsRate: metrics.savingsRate,
      vulnerabilityScore: vulnerability.totalScore,
      topCategories,
      goals: [], // Could fetch actual goals
    };
  }, [transactions, categories, profile]);

  // Initial greeting
  useEffect(() => {
    if (messages.length === 0) {
      setMessages([
        {
          id: '1',
          role: 'assistant',
          content: `Hello! 👋 I'm your AI Financial Coach. I've analyzed your spending patterns and I'm here to help you make smarter money decisions.

${financialContext ? `Based on your recent activity:
• Your savings rate is ${financialContext.savingsRate.toFixed(1)}%
• Financial Health Score: ${financialContext.vulnerabilityScore}/100
• Top spending: ${financialContext.topCategories.join(', ')}` : 'Upload some transactions and I can give you personalized advice!'}

What would you like to know about your finances?`,
          timestamp: new Date(),
        },
      ]);
    }
  }, [financialContext]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = async (content: string) => {
    if (!content.trim() || loading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: content.trim(),
      timestamp: new Date(),
    };

    setMessages((prev) => [...prev, userMessage]);
    setInput('');
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage].map((m) => ({
            role: m.role,
            content: m.content,
          })),
          financialContext,
        }),
      });

      const data = await response.json();

      const assistantMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: data.message || "I'm sorry, I couldn't process that. Please try again.",
        timestamp: new Date(),
      };

      setMessages((prev) => [...prev, assistantMessage]);
    } catch (error) {
      const errorMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: "I'm having trouble connecting right now. Please try again in a moment.",
        timestamp: new Date(),
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendMessage(input);
  };

  const clearChat = () => {
    setMessages([]);
  };

  return (
    <div className="min-h-screen bg-gray-950">
      <Sidebar />
      <main className={`transition-all duration-300 ${sidebarOpen ? 'lg:ml-[280px]' : ''}`}>
        <Header />

        <div className="p-6 h-[calc(100vh-80px)] flex flex-col">
          {/* Page Title */}
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center justify-between mb-6"
          >
            <div>
              <h1 className="text-2xl font-bold text-white flex items-center gap-2">
                <Sparkles className="w-6 h-6 text-indigo-400" />
                AI Financial Coach
              </h1>
              <p className="text-gray-400">Get personalized advice based on your spending patterns</p>
            </div>
            <Button variant="ghost" onClick={clearChat} icon={<RefreshCw className="w-4 h-4" />}>
              New Chat
            </Button>
          </motion.div>

          {/* Chat Container */}
          <Card variant="glass" className="flex-1 flex flex-col overflow-hidden">
            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              <AnimatePresence>
                {messages.map((message) => (
                  <motion.div
                    key={message.id}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0 }}
                    className={`flex gap-3 ${
                      message.role === 'user' ? 'flex-row-reverse' : ''
                    }`}
                  >
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0 ${
                        message.role === 'assistant'
                          ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                          : 'bg-white/10'
                      }`}
                    >
                      {message.role === 'assistant' ? (
                        <Bot className="w-4 h-4 text-white" />
                      ) : (
                        <User className="w-4 h-4 text-gray-400" />
                      )}
                    </div>
                    <div
                      className={`max-w-[80%] rounded-2xl px-4 py-3 ${
                        message.role === 'assistant'
                          ? 'bg-white/5 border border-white/10'
                          : 'bg-indigo-500/20 border border-indigo-500/30'
                      }`}
                    >
                      <p className="text-white whitespace-pre-wrap">{message.content}</p>
                      <p className="text-xs text-gray-500 mt-2">
                        {message.timestamp.toLocaleTimeString([], {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                  </motion.div>
                ))}
              </AnimatePresence>

              {/* Loading indicator */}
              {loading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex gap-3"
                >
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                    <Bot className="w-4 h-4 text-white" />
                  </div>
                  <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3">
                    <div className="flex gap-1">
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                      <div className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                    </div>
                  </div>
                </motion.div>
              )}

              <div ref={messagesEndRef} />
            </div>

            {/* Suggested Questions */}
            {messages.length <= 1 && (
              <div className="px-4 pb-4">
                <p className="text-sm text-gray-400 mb-2 flex items-center gap-2">
                  <Lightbulb className="w-4 h-4" />
                  Suggested questions
                </p>
                <div className="flex flex-wrap gap-2">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      onClick={() => sendMessage(question)}
                      className="px-3 py-1.5 text-sm bg-white/5 border border-white/10 rounded-full text-gray-300 hover:bg-white/10 hover:text-white transition-all"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Input */}
            <form onSubmit={handleSubmit} className="p-4 border-t border-white/10">
              <div className="flex gap-3">
                <input
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about your finances..."
                  className="flex-1 bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  disabled={loading}
                />
                <Button
                  type="submit"
                  variant="gradient"
                  disabled={!input.trim() || loading}
                  icon={<Send className="w-4 h-4" />}
                >
                  Send
                </Button>
              </div>
            </form>
          </Card>
        </div>
      </main>
    </div>
  );
}
