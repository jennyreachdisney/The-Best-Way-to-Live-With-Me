import React, { useState } from 'react';
import { ManualEntry, AnalysisResult } from '../types';
import { analyzeManualEntries } from '../services/geminiService';
import { BrainCircuit, Loader2, X, Quote } from 'lucide-react';

interface GeminiAnalysisProps {
  entries: ManualEntry[];
}

export const GeminiAnalysis: React.FC<GeminiAnalysisProps> = ({ entries }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleAnalyze = async () => {
    if (entries.length === 0) return;
    setLoading(true);
    setError(null);
    setIsOpen(true);
    
    try {
      const analysis = await analyzeManualEntries(entries);
      setResult(analysis);
    } catch (err) {
      setError("분석 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen && entries.length === 0) return null;

  return (
    <>
      {/* Trigger Button */}
      {!isOpen && (
        <div className="fixed bottom-6 right-6 z-40">
           <button
            onClick={handleAnalyze}
            className="group flex items-center gap-2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-5 py-3 rounded-full shadow-lg hover:shadow-xl hover:scale-105 transition-all duration-300"
          >
            <BrainCircuit size={20} className="group-hover:rotate-12 transition-transform" />
            <span className="font-medium">나의 사용법 AI 분석</span>
          </button>
        </div>
      )}

      {/* Modal / Panel */}
      {isOpen && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm z-50 flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-lg overflow-hidden flex flex-col max-h-[90vh]">
            
            {/* Header */}
            <div className="p-5 border-b border-gray-100 flex justify-between items-center bg-gradient-to-r from-indigo-50 to-purple-50">
              <div className="flex items-center gap-2 text-indigo-800">
                <BrainCircuit size={24} />
                <h2 className="text-xl font-bold">AI 분석 리포트</h2>
              </div>
              <button 
                onClick={() => setIsOpen(false)}
                className="text-gray-400 hover:text-gray-600 hover:bg-white/50 rounded-full p-2 transition-colors"
              >
                <X size={20} />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 overflow-y-auto">
              {loading ? (
                <div className="flex flex-col items-center justify-center py-12 text-gray-500 gap-4">
                  <Loader2 size={40} className="animate-spin text-indigo-600" />
                  <p className="text-center text-sm animate-pulse">
                    당신의 사용법을 읽고 있어요...<br/>
                    성향과 패턴을 분석 중입니다.
                  </p>
                </div>
              ) : error ? (
                <div className="text-center py-8 text-red-500 bg-red-50 rounded-lg">
                  <p>{error}</p>
                  <button 
                    onClick={handleAnalyze} 
                    className="mt-4 text-sm underline text-red-700 hover:text-red-900"
                  >
                    다시 시도하기
                  </button>
                </div>
              ) : result ? (
                <div className="space-y-6">
                  {/* Summary */}
                  <div className="bg-indigo-50/50 p-4 rounded-xl border border-indigo-100">
                    <h3 className="text-sm font-bold text-indigo-900 uppercase tracking-wide mb-2">요약</h3>
                    <p className="text-gray-800 leading-relaxed">
                      {result.summary}
                    </p>
                  </div>

                  {/* Keywords */}
                  <div>
                    <h3 className="text-sm font-bold text-gray-500 uppercase tracking-wide mb-3">나를 표현하는 키워드</h3>
                    <div className="flex flex-wrap gap-2">
                      {result.personalityKeywords.map((keyword, idx) => (
                        <span key={idx} className="bg-white border border-indigo-100 text-indigo-600 px-3 py-1.5 rounded-lg shadow-sm text-sm font-medium">
                          #{keyword}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Advice */}
                  <div className="relative">
                    <div className="absolute top-0 left-0 -mt-2 -ml-2 text-indigo-200">
                      <Quote size={32} />
                    </div>
                    <blockquote className="pl-6 pt-2 italic text-gray-600 border-l-4 border-indigo-300">
                      "{result.advice}"
                    </blockquote>
                  </div>
                </div>
              ) : null}
            </div>

            {/* Footer */}
            {result && !loading && (
              <div className="p-4 border-t border-gray-100 bg-gray-50 text-center">
                <p className="text-xs text-gray-400">
                  Gemini 3.0 Flash Preview 모델이 분석했습니다.
                </p>
              </div>
            )}
          </div>
        </div>
      )}
    </>
  );
};