'use client';

import React from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  Wallet,
  TrendingUp,
  Brain,
  Shield,
  Bell,
  Target,
  ArrowRight,
  Sparkles,
  BarChart3,
  PieChart,
  CheckCircle2,
  Star,
} from 'lucide-react';

const features = [
  {
    icon: Brain,
    title: 'AI-Powered Insights',
    description: 'Get personalized financial advice powered by advanced AI that learns your spending patterns.',
    color: '#6366f1',
  },
  {
    icon: Shield,
    title: 'Vulnerability Score',
    description: 'Unique Financial Vulnerability Score helps you understand and improve your financial health.',
    color: '#10b981',
  },
  {
    icon: Bell,
    title: 'Daily Nudges',
    description: 'Receive actionable daily tips and reminders to help you stay on track with your goals.',
    color: '#f59e0b',
  },
  {
    icon: Target,
    title: 'Goal Tracking',
    description: 'Set savings goals and track your progress with visual charts and milestone celebrations.',
    color: '#ec4899',
  },
  {
    icon: BarChart3,
    title: 'Spending Analysis',
    description: 'Detailed breakdown of your spending by category, trends, and patterns over time.',
    color: '#0ea5e9',
  },
  {
    icon: PieChart,
    title: 'Budget Planning',
    description: 'Smart budget recommendations based on your income and spending habits.',
    color: '#8b5cf6',
  },
];

const testimonials = [
  {
    quote: "FinanceAI helped me save ₹2,50,000 in just 3 months by identifying spending patterns I never noticed.",
    author: "Sarah M.",
    role: "Marketing Manager",
  },
  {
    quote: "The vulnerability score was a wake-up call. Now I have a 6-month emergency fund!",
    author: "James K.",
    role: "Software Engineer",
  },
  {
    quote: "Daily nudges keep me accountable. It's like having a personal financial advisor in my pocket.",
    author: "Emily R.",
    role: "Freelance Designer",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-gray-950 text-white overflow-hidden">
      {/* Navigation */}
      <nav className="fixed top-0 left-0 right-0 z-50 bg-gray-950/80 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
                <Wallet className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">FinanceAI</span>
            </div>
            <div className="flex items-center gap-4">
              <Link
                href="/login"
                className="text-gray-400 hover:text-white transition-colors"
              >
                Sign In
              </Link>
              <Link
                href="/signup"
                className="px-4 py-2 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-xl font-medium hover:opacity-90 transition-opacity"
              >
                Get Started
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 px-4">
        {/* Background effects */}
        <div className="absolute inset-0 overflow-hidden pointer-events-none">
          <div className="absolute top-20 left-1/4 w-96 h-96 bg-indigo-500/30 rounded-full blur-[150px]" />
          <div className="absolute bottom-20 right-1/4 w-96 h-96 bg-purple-500/30 rounded-full blur-[150px]" />
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-emerald-500/10 rounded-full blur-[200px]" />
        </div>

        <div className="max-w-7xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-500/20 border border-indigo-500/30 text-indigo-400 mb-8">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI-Powered Financial Coach</span>
            </div>

            <h1 className="text-5xl sm:text-6xl lg:text-7xl font-bold mb-6">
              Take Control of Your
              <span className="block gradient-text">Financial Future</span>
            </h1>

            <p className="text-xl text-gray-400 max-w-2xl mx-auto mb-10">
              Smart AI that analyzes your spending, calculates your Financial Vulnerability Score,
              and delivers personalized daily nudges to help you build wealth.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/signup"
                className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl font-semibold text-lg hover:opacity-90 transition-all shadow-lg shadow-indigo-500/30"
              >
                Start Free Trial
                <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                href="/login"
                className="flex items-center gap-2 px-8 py-4 bg-white/5 border border-white/10 rounded-2xl font-semibold text-lg hover:bg-white/10 transition-all"
              >
                Sign In
              </Link>
            </div>

            {/* Stats */}
            <div className="grid grid-cols-3 gap-8 max-w-xl mx-auto mt-16">
              <div>
                <div className="text-3xl font-bold text-indigo-400">50K+</div>
                <div className="text-sm text-gray-500">Active Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-emerald-400">₹20Cr+</div>
                <div className="text-sm text-gray-500">Saved by Users</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-400">4.9</div>
                <div className="text-sm text-gray-500">User Rating</div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">
              Everything You Need to
              <span className="gradient-text"> Master Your Money</span>
            </h2>
            <p className="text-gray-400 max-w-2xl mx-auto">
              Powerful features designed to help you understand, track, and improve your financial health.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {features.map((feature, index) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-white/5 border border-white/10 hover:border-white/20 transition-all group"
              >
                <div
                  className="w-12 h-12 rounded-xl flex items-center justify-center mb-4"
                  style={{ backgroundColor: `${feature.color}20` }}
                >
                  <feature.icon className="w-6 h-6" style={{ color: feature.color }} />
                </div>
                <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                <p className="text-gray-400">{feature.description}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Vulnerability Score Section */}
      <section className="py-20 px-4 bg-gradient-to-b from-transparent via-indigo-950/20 to-transparent">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
            >
              <h2 className="text-4xl font-bold mb-6">
                Know Your Financial
                <span className="gradient-text"> Vulnerability Score</span>
              </h2>
              <p className="text-gray-400 mb-8">
                Our unique scoring system analyzes multiple factors to give you a comprehensive
                view of your financial health. Lower scores mean healthier finances.
              </p>
              <ul className="space-y-4">
                {[
                  'Income to expense ratio analysis',
                  'Savings rate optimization',
                  'Spending volatility tracking',
                  'Emergency fund assessment',
                  'Personalized improvement tips',
                ].map((item) => (
                  <li key={item} className="flex items-center gap-3">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400" />
                    <span className="text-gray-300">{item}</span>
                  </li>
                ))}
              </ul>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="relative"
            >
              <div className="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-xl">
                {/* Score visualization */}
                <div className="text-center">
                  <div className="relative w-48 h-24 mx-auto mb-4">
                    <svg width="192" height="96" viewBox="0 0 192 96">
                      <path
                        d="M 12 84 A 84 84 0 0 1 180 84"
                        fill="none"
                        stroke="rgba(255,255,255,0.1)"
                        strokeWidth="16"
                        strokeLinecap="round"
                      />
                      <path
                        d="M 12 84 A 84 84 0 0 1 180 84"
                        fill="none"
                        stroke="url(#scoreGradient)"
                        strokeWidth="16"
                        strokeLinecap="round"
                        strokeDasharray="264"
                        strokeDashoffset="66"
                      />
                      <defs>
                        <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                          <stop offset="0%" stopColor="#10b981" />
                          <stop offset="50%" stopColor="#f59e0b" />
                          <stop offset="100%" stopColor="#ef4444" />
                        </linearGradient>
                      </defs>
                    </svg>
                    <div className="absolute inset-0 flex items-end justify-center pb-2">
                      <span className="text-4xl font-bold">32</span>
                      <span className="text-gray-400 ml-1">/100</span>
                    </div>
                  </div>
                  <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-emerald-500/20 text-emerald-400">
                    <Shield className="w-4 h-4" />
                    <span className="font-medium">Healthy</span>
                  </div>
                </div>

                {/* Score breakdown */}
                <div className="mt-8 space-y-4">
                  {[
                    { label: 'Income Ratio', value: 5, max: 20, color: '#10b981' },
                    { label: 'Savings Rate', value: 8, max: 25, color: '#10b981' },
                    { label: 'Spending Stability', value: 10, max: 15, color: '#f59e0b' },
                    { label: 'Emergency Fund', value: 9, max: 20, color: '#f59e0b' },
                  ].map((item) => (
                    <div key={item.label}>
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-gray-400">{item.label}</span>
                        <span className="text-white">{item.value}/{item.max}</span>
                      </div>
                      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
                        <div
                          className="h-full rounded-full transition-all"
                          style={{
                            width: `${(item.value / item.max) * 100}%`,
                            backgroundColor: item.color,
                          }}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="py-20 px-4">
        <div className="max-w-7xl mx-auto">
          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold mb-4">
              Loved by <span className="gradient-text">Thousands</span>
            </h2>
            <p className="text-gray-400">See what our users have to say about FinanceAI</p>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((testimonial, index) => (
              <motion.div
                key={testimonial.author}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className="p-6 rounded-2xl bg-white/5 border border-white/10"
              >
                <div className="flex gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-amber-400 text-amber-400" />
                  ))}
                </div>
                <p className="text-gray-300 mb-4">&ldquo;{testimonial.quote}&rdquo;</p>
                <div>
                  <p className="font-medium">{testimonial.author}</p>
                  <p className="text-sm text-gray-500">{testimonial.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 px-4">
        <div className="max-w-4xl mx-auto">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="relative p-12 rounded-3xl bg-gradient-to-br from-indigo-500/20 to-purple-600/20 border border-indigo-500/30 text-center overflow-hidden"
          >
            <div className="absolute inset-0 bg-gradient-to-br from-indigo-500/10 to-purple-500/10" />
            <div className="relative z-10">
              <h2 className="text-4xl font-bold mb-4">
                Ready to Transform Your Finances?
              </h2>
              <p className="text-gray-300 mb-8 max-w-xl mx-auto">
                Join thousands of users who have improved their financial health with FinanceAI.
                Start your free trial today.
              </p>
              <Link
                href="/signup"
                className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 rounded-2xl font-semibold text-lg hover:bg-gray-100 transition-all"
              >
                Get Started Free
                <ArrowRight className="w-5 h-5" />
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 px-4 border-t border-white/10">
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600">
                <Wallet className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold">FinanceAI</span>
            </div>
            <p className="text-gray-500 text-sm">
              © 2025 FinanceAI. All rights reserved.
            </p>
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <Link href="#" className="hover:text-white transition-colors">Privacy</Link>
              <Link href="#" className="hover:text-white transition-colors">Terms</Link>
              <Link href="#" className="hover:text-white transition-colors">Contact</Link>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
