/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef } from 'react';
import { 
  Calculator, 
  Send, 
  Image as ImageIcon, 
  History, 
  Loader2, 
  CheckCircle2, 
  ChevronRight,
  X,
  Camera,
  RotateCcw
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import remarkMath from 'remark-math';
import rehypeKatex from 'rehype-katex';
import { motion, AnimatePresence } from 'motion/react';
import { solveMathProblem, MathSolution } from './services/gemini';
import { cn } from './lib/utils';

export default function App() {
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [solution, setSolution] = useState<MathSolution | null>(null);
  const [history, setHistory] = useState<MathSolution[]>([]);
  const [image, setImage] = useState<string | null>(null);
  const [showHistory, setShowHistory] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleSolve = async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!input.trim() && !image) return;

    setLoading(true);
    try {
      const result = await solveMathProblem(input, image?.split(',')[1]);
      setSolution(result);
      setHistory(prev => [result, ...prev].slice(0, 10));
      setInput('');
      setImage(null);
    } catch (error) {
      console.error('Error solving problem:', error);
      alert('Failed to solve the problem. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const clearAll = () => {
    setSolution(null);
    setInput('');
    setImage(null);
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col font-sans">
      {/* Header */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white shadow-indigo-200 shadow-lg">
              <Calculator size={24} />
            </div>
            <div>
              <h1 className="font-bold text-slate-900 tracking-tight">MathMentor AI</h1>
              <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Intelligent Tutor</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setShowHistory(!showHistory)}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors relative"
            >
              <History size={20} />
              {history.length > 0 && (
                <span className="absolute top-1 right-1 w-2 h-2 bg-indigo-500 rounded-full border-2 border-white"></span>
              )}
            </button>
            <button 
              onClick={clearAll}
              className="p-2 text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
            >
              <RotateCcw size={20} />
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 flex flex-col gap-8">
        {/* Input Section */}
        <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <form onSubmit={handleSolve} className="p-6">
            <div className="flex flex-col gap-4">
              <div className="relative">
                <textarea
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Type your math problem here (e.g., Solve 2x + 5 = 15)..."
                  className="w-full min-h-[120px] p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 focus:border-transparent outline-none transition-all resize-none text-slate-800 placeholder:text-slate-400"
                />
                <div className="absolute bottom-3 right-3 flex items-center gap-2">
                  <input 
                    type="file" 
                    ref={fileInputRef} 
                    onChange={handleImageUpload} 
                    accept="image/*" 
                    className="hidden" 
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className={cn(
                      "p-2 rounded-lg transition-all",
                      image ? "bg-indigo-100 text-indigo-600" : "text-slate-400 hover:bg-slate-100 hover:text-slate-600"
                    )}
                    title="Upload image"
                  >
                    <ImageIcon size={20} />
                  </button>
                </div>
              </div>

              {image && (
                <div className="relative w-24 h-24 rounded-lg overflow-hidden border border-slate-200 group">
                  <img src={image} alt="Problem" className="w-full h-full object-cover" />
                  <button 
                    type="button"
                    onClick={() => setImage(null)}
                    className="absolute top-1 right-1 bg-black/50 text-white p-1 rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                  >
                    <X size={12} />
                  </button>
                </div>
              )}

              <button
                type="submit"
                disabled={loading || (!input.trim() && !image)}
                className="w-full bg-indigo-600 hover:bg-indigo-700 disabled:bg-slate-300 text-white font-semibold py-3 rounded-xl shadow-lg shadow-indigo-100 transition-all flex items-center justify-center gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="animate-spin" size={20} />
                    <span>Analyzing Problem...</span>
                  </>
                ) : (
                  <>
                    <Send size={20} />
                    <span>Solve Now</span>
                  </>
                )}
              </button>
            </div>
          </form>
        </section>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {solution ? (
            <motion.div
              key="solution"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="flex flex-col gap-6"
            >
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-8">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-8 h-8 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center">
                    <CheckCircle2 size={20} />
                  </div>
                  <h2 className="text-xl font-bold text-slate-900">Solution Found</h2>
                </div>

                <div className="space-y-8">
                  {/* Problem Summary */}
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-100">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-2">Problem</p>
                    <p className="text-slate-800 font-medium">{solution.problem}</p>
                  </div>

                  {/* Steps */}
                  <div className="space-y-6">
                    <p className="text-sm font-semibold text-slate-500 uppercase tracking-wider">Step-by-Step Breakdown</p>
                    {solution.steps.map((step, idx) => (
                      <div key={idx} className="flex gap-4">
                        <div className="flex flex-col items-center">
                          <div className="w-8 h-8 bg-indigo-50 text-indigo-600 rounded-full flex items-center justify-center font-bold text-sm border border-indigo-100">
                            {idx + 1}
                          </div>
                          {idx < solution.steps.length - 1 && (
                            <div className="w-px flex-1 bg-slate-200 my-2"></div>
                          )}
                        </div>
                        <div className="flex-1 pt-1">
                          <h3 className="font-bold text-slate-900 mb-2">{step.title}</h3>
                          <div className="prose prose-slate max-w-none text-slate-600">
                            <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                              {step.content}
                            </ReactMarkdown>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  {/* Final Answer */}
                  <div className="bg-indigo-600 rounded-2xl p-6 text-white shadow-xl shadow-indigo-200">
                    <p className="text-indigo-100 text-sm font-semibold uppercase tracking-wider mb-2">Final Answer</p>
                    <div className="text-2xl font-bold">
                      <ReactMarkdown remarkPlugins={[remarkMath]} rehypePlugins={[rehypeKatex]}>
                        {solution.finalAnswer}
                      </ReactMarkdown>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          ) : !loading && (
            <motion.div
              key="empty"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="flex flex-col items-center justify-center py-20 text-center"
            >
              <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center text-slate-400 mb-6">
                <Calculator size={40} />
              </div>
              <h2 className="text-2xl font-bold text-slate-900 mb-2">Ready to Solve?</h2>
              <p className="text-slate-500 max-w-md">
                Enter a math problem above or upload an image of your homework. I'll provide a detailed step-by-step explanation.
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* History Sidebar */}
      <AnimatePresence>
        {showHistory && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setShowHistory(false)}
              className="fixed inset-0 bg-slate-900/20 backdrop-blur-sm z-20"
            />
            <motion.aside
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              className="fixed right-0 top-0 h-full w-80 bg-white shadow-2xl z-30 border-l border-slate-200"
            >
              <div className="p-6 h-full flex flex-col">
                <div className="flex items-center justify-between mb-8">
                  <h2 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <History size={20} className="text-indigo-600" />
                    History
                  </h2>
                  <button onClick={() => setShowHistory(false)} className="p-2 hover:bg-slate-100 rounded-lg">
                    <X size={20} />
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto space-y-4">
                  {history.length === 0 ? (
                    <div className="text-center py-10 text-slate-400">
                      <p>No history yet</p>
                    </div>
                  ) : (
                    history.map((item, idx) => (
                      <button
                        key={idx}
                        onClick={() => {
                          setSolution(item);
                          setShowHistory(false);
                        }}
                        className="w-full text-left p-4 rounded-xl border border-slate-100 hover:border-indigo-200 hover:bg-indigo-50/30 transition-all group"
                      >
                        <p className="text-sm font-medium text-slate-800 line-clamp-2 mb-2">{item.problem}</p>
                        <div className="flex items-center justify-between">
                          <span className="text-[10px] font-bold text-indigo-600 uppercase tracking-widest">Solved</span>
                          <ChevronRight size={14} className="text-slate-300 group-hover:text-indigo-400 transition-colors" />
                        </div>
                      </button>
                    ))
                  )}
                </div>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>

      {/* Footer */}
      <footer className="py-8 text-center text-slate-400 text-sm">
        <p>© 2026 MathMentor AI • Powered by Gemini</p>
      </footer>
    </div>
  );
}
