import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Camera, Upload, CheckCircle2, ChevronLeft, ChevronRight, Send, ArrowRight, Plus, X, Trash2, Clock } from 'lucide-react';
import { Exam, Question } from '../types';
import { cn } from '../lib/utils';

interface ExamViewProps {
  exam: Exam;
  studentCode: string;
  onSubmit: (solutions: { questionId: string; file: File }[]) => void;
  onBack: () => void;
}

export const ExamView: React.FC<ExamViewProps> = ({ exam, studentCode, onSubmit, onBack }) => {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [solutions, setSolutions] = useState<{ [key: string]: File[] }>({});
  const [previews, setPreviews] = useState<{ [key: string]: string[] }>({});
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const solutionsRef = useRef(solutions);

  // Initialize persistent timer
  useEffect(() => {
    if (exam.duration) {
      const timerKey = `exam_start_${studentCode}_${exam.id}`;
      const startTimeStr = localStorage.getItem(timerKey);
      
      if (startTimeStr) {
        const startTime = parseInt(startTimeStr);
        const elapsedSeconds = Math.floor((Date.now() - startTime) / 1000);
        const totalDurationSeconds = exam.duration * 60;
        const remaining = Math.max(0, totalDurationSeconds - elapsedSeconds);
        
        setTimeLeft(remaining);
        
        if (remaining <= 0) {
          handleAutoSubmit();
        }
      } else {
        // Fallback if no start time found (shouldn't happen with App.tsx logic)
        setTimeLeft(exam.duration * 60);
      }
    }
  }, [exam.id, exam.duration, studentCode]);

  useEffect(() => {
    if (timeLeft !== null && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft(prev => {
          if (prev === null || prev <= 1) {
            if (timerRef.current) clearInterval(timerRef.current);
            handleAutoSubmit();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [timeLeft === null]); // Only run once when timeLeft is initialized

  const handleAutoSubmit = () => {
    alert('انتهى وقت الامتحان! سيتم إرسال إجاباتك الحالية تلقائياً.');
    const allSolutions: { questionId: string; file: File }[] = [];
    exam.questions.forEach(q => {
      if (solutionsRef.current[q.id]) {
        solutionsRef.current[q.id].forEach(file => {
          allSolutions.push({ questionId: q.id, file });
        });
      }
    });
    onSubmit(allSolutions);
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const currentQuestion = exam.questions[currentQuestionIndex];

  const handleFileChange = (questionId: string, files: FileList | null) => {
    if (files && files.length > 0) {
      const newFiles = Array.from(files);
      setSolutions(prev => ({ 
        ...prev, 
        [questionId]: [...(prev[questionId] || []), ...newFiles] 
      }));

      newFiles.forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setPreviews(prev => ({ 
            ...prev, 
            [questionId]: [...(prev[questionId] || []), reader.result as string] 
          }));
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeImage = (questionId: string, index: number) => {
    setSolutions(prev => ({
      ...prev,
      [questionId]: prev[questionId].filter((_, i) => i !== index)
    }));
    setPreviews(prev => ({
      ...prev,
      [questionId]: prev[questionId].filter((_, i) => i !== index)
    }));
  };

  const isComplete = exam.questions.every(q => solutions[q.id] && solutions[q.id].length > 0);

  const handleSubmit = () => {
    const allSolutions: { questionId: string; file: File }[] = [];
    exam.questions.forEach(q => {
      if (solutions[q.id]) {
        solutions[q.id].forEach(file => {
          allSolutions.push({ questionId: q.id, file });
        });
      }
    });
    onSubmit(allSolutions);
  };

  return (
    <div className="min-h-screen bg-turquoise-50/30 pb-20" dir="rtl">
      {/* Header */}
      <header className="bg-white border-b border-turquoise-100 sticky top-0 z-10 shadow-sm">
        <div className="max-w-3xl mx-auto px-6 h-20 flex items-center justify-between">
          <motion.button 
            whileHover={{ scale: 1.1, x: 5 }}
            whileTap={{ scale: 0.9 }}
            onClick={onBack} 
            className="flex items-center gap-2 text-slate-400 hover:text-turquoise-600 transition-all font-black group"
          >
            <div className="w-12 h-12 bg-slate-50 rounded-2xl flex items-center justify-center group-hover:bg-turquoise-50 transition-all">
              <ArrowRight className="w-6 h-6" />
            </div>
            <span className="hidden sm:inline">رجوع</span>
          </motion.button>
          <h2 className="font-black text-slate-900 text-lg">{exam.title}</h2>
          <div className="flex items-center gap-4">
            {timeLeft !== null && (
              <div className={cn(
                "flex items-center gap-2 px-4 py-2 rounded-2xl border font-black shadow-sm transition-colors",
                timeLeft < 60 ? "bg-red-50 border-red-100 text-red-600 animate-pulse" : "bg-turquoise-50 border-turquoise-100 text-turquoise-600"
              )}>
                <Clock className="w-4 h-4" />
                <span>{formatTime(timeLeft)}</span>
              </div>
            )}
            <div className="text-sm font-black text-turquoise-600 bg-turquoise-50 px-4 py-2 rounded-2xl border border-turquoise-100 shadow-sm">
              {currentQuestionIndex + 1} / {exam.questions.length}
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-6 py-10">
        <motion.div
          key={currentQuestion.id}
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="bg-white rounded-[2.5rem] border border-turquoise-100 p-10 shadow-2xl shadow-turquoise-900/5"
        >
          <div className="flex items-center gap-3 mb-8">
            <motion.span 
              initial={{ rotate: -10 }}
              animate={{ rotate: 0 }}
              className="w-12 h-12 bg-gradient-to-br from-turquoise-600 to-turquoise-700 text-white rounded-2xl flex items-center justify-center font-black shadow-xl shadow-turquoise-200 text-xl"
            >
              {currentQuestionIndex + 1}
            </motion.span>
            <h3 className="text-2xl font-black text-slate-900 leading-relaxed">
              {currentQuestion.text}
            </h3>
          </div>

          {currentQuestion.imageUrl && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="mb-8 rounded-2xl overflow-hidden border border-slate-100 shadow-lg"
            >
              <img 
                src={currentQuestion.imageUrl} 
                alt="Question visual" 
                className="w-full h-auto max-h-[400px] object-contain bg-slate-50"
                referrerPolicy="no-referrer"
              />
            </motion.div>
          )}

          <div className="space-y-6">
            {/* Previews Grid */}
            {previews[currentQuestion.id] && previews[currentQuestion.id].length > 0 && (
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-6">
                {previews[currentQuestion.id].map((preview, idx) => (
                  <motion.div 
                    key={idx}
                    initial={{ opacity: 0, scale: 0.8 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="relative group"
                  >
                    <img src={preview} className="w-full aspect-square object-cover rounded-2xl shadow-md border-2 border-white" alt="Preview" />
                    <button 
                      onClick={() => removeImage(currentQuestion.id, idx)}
                      className="absolute -top-2 -right-2 w-8 h-8 bg-red-500 text-white rounded-full flex items-center justify-center shadow-lg opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Plus className="w-5 h-5 rotate-45" />
                    </button>
                  </motion.div>
                ))}
              </div>
            )}

            <label className="block">
              <span className="text-sm font-black text-slate-700 mb-3 block mr-1">ارفع صور الحل هنا (يمكنك رفع أكثر من صورة)</span>
              <div className={cn(
                "relative border-4 border-dashed rounded-[2rem] p-12 transition-all flex flex-col items-center justify-center gap-4 cursor-pointer group",
                "border-slate-200 hover:border-turquoise-400 hover:bg-turquoise-50"
              )}>
                <input
                  type="file"
                  multiple
                  accept="image/*"
                  className="absolute inset-0 opacity-0 cursor-pointer z-10"
                  onChange={(e) => handleFileChange(currentQuestion.id, e.target.files)}
                />
                
                <div className="w-20 h-20 bg-white rounded-3xl shadow-xl flex items-center justify-center group-hover:scale-110 transition-transform">
                  <Camera className="w-10 h-10 text-turquoise-600" />
                </div>
                <div className="text-center">
                  <span className="text-slate-900 font-black block text-lg mb-1">اضغط هنا لتصوير أو اختيار الصور</span>
                  <span className="text-slate-400 font-bold text-sm">يمكنك اختيار عدة صور لهذا السؤال</span>
                </div>
              </div>
            </label>
          </div>
        </motion.div>

        {/* Navigation */}
        <div className="mt-12 flex items-center justify-between gap-6">
          <motion.button
            whileHover={{ x: 5 }}
            whileTap={{ scale: 0.95 }}
            disabled={currentQuestionIndex === 0}
            onClick={() => setCurrentQuestionIndex(prev => prev - 1)}
            className="flex-1 flex items-center justify-center gap-3 py-5 bg-white border-2 border-turquoise-100 rounded-2xl text-slate-600 disabled:opacity-30 font-black shadow-lg shadow-turquoise-900/5 hover:bg-slate-50 transition-all active:scale-95"
          >
            <ChevronRight className="w-7 h-7" /> السابق
          </motion.button>
          
          {currentQuestionIndex === exam.questions.length - 1 ? (
            <motion.button
              whileHover={{ scale: 1.02, translateY: -2 }}
              whileTap={{ scale: 0.98 }}
              disabled={!isComplete}
              onClick={handleSubmit}
              className="flex-[2] flex items-center justify-center gap-4 py-5 bg-gradient-to-r from-turquoise-600 to-turquoise-700 text-white rounded-2xl font-black shadow-2xl shadow-turquoise-200 disabled:opacity-50 hover:from-turquoise-700 hover:to-turquoise-800 transition-all active:scale-95 text-xl"
            >
              إرسال الامتحان النهائي <Send className="w-7 h-7" />
            </motion.button>
          ) : (
            <motion.button
              whileHover={{ x: -5 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setCurrentQuestionIndex(prev => prev + 1)}
              className="flex-1 flex items-center justify-center gap-3 py-5 bg-gradient-to-r from-turquoise-600 to-turquoise-700 text-white rounded-2xl font-black shadow-2xl shadow-turquoise-200 hover:from-turquoise-700 hover:to-turquoise-800 transition-all active:scale-95"
            >
              السؤال التالي <ChevronLeft className="w-7 h-7" />
            </motion.button>
          )}
        </div>
      </main>
    </div>
  );
};
