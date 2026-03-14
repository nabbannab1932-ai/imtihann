import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { ShieldCheck, Lock, ArrowRight } from 'lucide-react';

interface AdminLoginProps {
  onLogin: (code: string) => void;
  onBack: () => void;
}

export const AdminLogin: React.FC<AdminLoginProps> = ({ onLogin, onBack }) => {
  const [code, setCode] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (code === '2002') {
      onLogin(code);
    } else {
      setError('رمز الدخول غير صحيح');
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-turquoise-950 relative overflow-hidden p-4" dir="rtl">
      {/* Background Pattern */}
      <div className="absolute inset-0 z-0 opacity-10">
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[800px] bg-turquoise-500 rounded-full filter blur-[120px]"></div>
      </div>

      <motion.div 
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md bg-slate-900/80 backdrop-blur-2xl rounded-[3rem] shadow-2xl p-12 border border-slate-800 relative z-10"
      >
        <div className="text-center mb-10">
          <div className="w-24 h-24 bg-turquoise-500/10 rounded-full flex items-center justify-center mx-auto mb-6 border border-turquoise-500/20 shadow-inner">
            <ShieldCheck className="w-12 h-12 text-turquoise-400" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">دخول المعلم</h1>
          <p className="text-slate-400 font-medium">يرجى إدخال رمز الحماية للوصول للوحة التحكم</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          <div>
            <div className="relative">
              <input
                type="password"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                className="w-full px-6 py-5 bg-slate-800 border border-slate-700 rounded-3xl text-white text-center text-3xl tracking-[0.8em] focus:ring-4 focus:ring-turquoise-500/20 focus:border-turquoise-500 transition-all outline-none font-bold"
                placeholder="••••"
                maxLength={4}
              />
              <Lock className="absolute right-6 top-1/2 -translate-y-1/2 w-6 h-6 text-slate-500" />
            </div>
            {error && <p className="text-red-400 text-sm mt-4 text-center font-bold">{error}</p>}
          </div>

          <div className="space-y-4">
            <button
              type="submit"
              className="w-full bg-turquoise-500 hover:bg-turquoise-400 text-white font-bold py-5 rounded-3xl transition-all shadow-xl shadow-turquoise-900/40 active:scale-[0.98] flex items-center justify-center gap-3 text-lg"
            >
              تأكيد الدخول <ArrowRight className="w-6 h-6 rotate-180" />
            </button>

            <button
              type="button"
              onClick={onBack}
              className="w-full text-slate-400 font-bold py-3 hover:text-white transition-colors flex items-center justify-center gap-2"
            >
              <ArrowRight className="w-5 h-5" /> العودة لصفحة الطلاب
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};
