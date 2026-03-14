import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { LogIn, Key, GraduationCap, ShieldCheck, ArrowLeft, Sparkles } from 'lucide-react';
import { cn } from '../lib/utils';

interface StudentLoginProps {
  onLogin: (name: string, code: string) => void;
  onAdminLogin: () => void;
  isLoading?: boolean;
  onRetry?: () => void;
}

export const StudentLogin: React.FC<StudentLoginProps> = ({ onLogin, onAdminLogin, isLoading, onRetry }) => {
  const [name, setName] = useState('');
  const [code, setCode] = useState('');
  const [error, setError] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [showRetry, setShowRetry] = useState(false);

  // Show retry button after 5 seconds of loading
  React.useEffect(() => {
    let timer: NodeJS.Timeout;
    if (isLoading) {
      timer = setTimeout(() => setShowRetry(true), 5000);
    } else {
      setShowRetry(false);
    }
    return () => clearTimeout(timer);
  }, [isLoading]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    
    if (!name.trim() || !code.trim()) {
      setError('يرجى إدخال الاسم وكود الاشتراك');
      return;
    }

    setIsSubmitting(true);
    // Add a tiny delay for visual feedback
    setTimeout(() => {
      onLogin(name, code);
      setIsSubmitting(false);
    }, 600);
  };

  const isButtonDisabled = isSubmitting || isLoading;

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f8fafc] relative overflow-hidden p-4 sm:p-6" dir="rtl">
      {/* Decorative Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
        <div className="absolute -top-[10%] -left-[10%] w-[40%] h-[40%] bg-turquoise-100/50 rounded-full blur-[120px]" />
        <div className="absolute -bottom-[10%] -right-[10%] w-[40%] h-[40%] bg-blue-100/50 rounded-full blur-[120px]" />
      </div>

      <motion.div 
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="w-full max-w-[480px] relative z-10"
      >
        {/* Main Card */}
        <div className="bg-white rounded-[2.5rem] shadow-[0_32px_64px_-16px_rgba(0,0,0,0.08)] border border-slate-100 overflow-hidden">
          {/* Top Banner */}
          <div className="h-3 bg-gradient-to-r from-turquoise-400 via-turquoise-600 to-blue-500" />
          
          <div className="p-8 sm:p-12">
            <div className="flex flex-col items-center mb-10">
              <motion.div 
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ delay: 0.2, type: "spring", stiffness: 200 }}
                className="w-20 h-20 bg-turquoise-50 rounded-2xl flex items-center justify-center mb-6 relative"
              >
                <GraduationCap className="w-10 h-10 text-turquoise-600" />
                <motion.div 
                  animate={{ 
                    scale: [1, 1.2, 1],
                    opacity: [0.5, 1, 0.5]
                  }}
                  transition={{ repeat: Infinity, duration: 3 }}
                  className="absolute -top-1 -right-1"
                >
                  <Sparkles className="w-5 h-5 text-yellow-400 fill-yellow-400" />
                </motion.div>
              </motion.div>
              
              <h1 className="text-3xl font-black text-slate-900 mb-2">منصة إمتحان</h1>
              <p className="text-slate-500 font-medium text-center">أهلاً بك مجدداً! سجل دخولك لمتابعة رحلة نجاحك</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-1 flex items-center gap-2">
                  <LogIn className="w-4 h-4 text-turquoise-500" />
                  الاسم الكامل
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-turquoise-500 focus:ring-4 focus:ring-turquoise-500/10 transition-all outline-none text-slate-900 font-bold placeholder:text-slate-400"
                  placeholder="أدخل اسمك الثلاثي"
                />
              </div>

              <div className="space-y-2">
                <label className="text-sm font-bold text-slate-700 mr-1 flex items-center gap-2">
                  <Key className="w-4 h-4 text-turquoise-500" />
                  كود الاشتراك
                </label>
                <input
                  type="text"
                  value={code}
                  onChange={(e) => setCode(e.target.value)}
                  disabled={isSubmitting}
                  className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl focus:bg-white focus:border-turquoise-500 focus:ring-4 focus:ring-turquoise-500/10 transition-all outline-none text-slate-900 font-bold placeholder:text-slate-400"
                  placeholder="أدخل الكود الخاص بك"
                />
              </div>

              <AnimatePresence>
                {error && (
                  <motion.div 
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                    className="bg-red-50 text-red-600 p-4 rounded-xl text-sm font-bold text-center border border-red-100"
                  >
                    {error}
                  </motion.div>
                )}
              </AnimatePresence>

              <motion.button
                whileHover={{ scale: 1.01 }}
                whileTap={{ scale: 0.99 }}
                type="submit"
                disabled={isButtonDisabled}
                className="w-full bg-turquoise-500 text-white font-black py-5 rounded-2xl transition-all shadow-xl shadow-turquoise-200 text-lg relative overflow-hidden group disabled:opacity-70"
              >
                <span className={cn("flex items-center justify-center gap-2 transition-all", isButtonDisabled ? "opacity-0" : "opacity-100")}>
                  {isLoading ? 'جاري التحميل...' : 'دخول للمنصة'}
                  <ArrowLeft className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                </span>
                
                {isButtonDisabled && (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-6 h-6 border-3 border-white/30 border-t-white rounded-full animate-spin" />
                  </div>
                )}
              </motion.button>

              {showRetry && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="text-center"
                >
                  <p className="text-slate-400 text-sm mb-2">يبدو أن التحميل يستغرق وقتاً طويلاً...</p>
                  <button 
                    type="button"
                    onClick={onRetry}
                    className="text-turquoise-600 font-bold hover:underline"
                  >
                    إعادة محاولة الاتصال
                  </button>
                </motion.div>
              )}
            </form>

            <div className="mt-10 pt-8 border-t border-slate-100">
              <button
                type="button"
                onClick={onAdminLogin}
                className="w-full flex items-center justify-center gap-2 text-slate-400 hover:text-turquoise-600 font-bold transition-colors group"
              >
                <ShieldCheck className="w-5 h-5 group-hover:scale-110 transition-transform" />
                <span>دخول المعلم</span>
              </button>
            </div>
          </div>
        </div>

        {/* Footer Info */}
        <p className="text-center mt-8 text-slate-400 text-sm font-medium">
          جميع الحقوق محفوظة © {new Date().getFullYear()} منصة إمتحان التعليمية
        </p>
      </motion.div>
    </div>
  );
};

