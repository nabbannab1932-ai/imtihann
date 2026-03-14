import React from 'react';
import { motion } from 'framer-motion';
import { Calendar, Clock, ChevronLeft, Award } from 'lucide-react';
import { Exam, Submission } from '../types';
import { cn } from '../lib/utils';
import { Trophy } from 'lucide-react';

interface StudentDashboardProps {
  studentName: string;
  exams: Exam[];
  submissions: Submission[];
  onStartExam: (exam: Exam) => void;
  onLogout: () => void;
}

export const StudentDashboard: React.FC<StudentDashboardProps> = ({ studentName, exams, submissions, onStartExam, onLogout }) => {
  return (
    <div className="min-h-screen bg-turquoise-50/30" dir="rtl">
      {/* Top Bar */}
      <header className="bg-white border-b border-turquoise-100 px-4 py-6 sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 bg-turquoise-600 rounded-2xl flex items-center justify-center text-white font-bold text-xl shadow-lg shadow-turquoise-200">
              {studentName[0]}
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900">أهلاً بك، {studentName} 👋</h1>
              <p className="text-slate-500 text-sm font-medium">لديك امتحانات بانتظارك اليوم</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            <motion.button 
              whileHover={{ scale: 1.05, backgroundColor: '#f8fafc' }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="flex items-center gap-2 px-5 py-3 text-slate-500 font-black hover:bg-slate-50 rounded-2xl transition-all border border-slate-100"
            >
              رجوع
            </motion.button>
            <motion.button 
              whileHover={{ scale: 1.05, backgroundColor: '#fef2f2' }}
              whileTap={{ scale: 0.95 }}
              onClick={onLogout}
              className="flex items-center gap-2 px-5 py-3 text-red-500 font-black hover:bg-red-50 rounded-2xl transition-all border border-red-50"
            >
              تسجيل الخروج
            </motion.button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-10 space-y-12">
        {/* Exams Section */}
        <section>
          <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
            <Calendar className="w-8 h-8 text-turquoise-600" /> الامتحانات المتاحة
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {exams.map((exam) => (
              <motion.div
                key={exam.id}
                whileHover={{ y: -6, scale: 1.02 }}
                className="bg-white rounded-[2rem] border border-turquoise-100 p-8 shadow-xl shadow-turquoise-900/5 hover:shadow-turquoise-900/10 transition-all cursor-pointer group relative overflow-hidden"
                onClick={() => onStartExam(exam)}
              >
                <div className="absolute top-0 right-0 w-32 h-32 bg-turquoise-50 rounded-full -mr-16 -mt-16 transition-all group-hover:scale-150" />
                
                <div className="relative">
                  <div className="flex items-start justify-between mb-6">
                    <div className={cn(
                      "px-4 py-1.5 rounded-full text-xs font-black uppercase tracking-wider shadow-sm",
                      exam.type === 'daily' ? "bg-orange-100 text-orange-700" : "bg-turquoise-100 text-turquoise-700"
                    )}>
                      {exam.type === 'daily' ? 'امتحان يومي' : 'امتحان أسبوعي'}
                    </div>
                    {exam.type === 'weekly' && <Award className="w-6 h-6 text-turquoise-500" />}
                  </div>

                  <h3 className="text-xl font-black text-slate-900 mb-3 group-hover:text-turquoise-600 transition-colors">
                    {exam.title}
                  </h3>
                  <p className="text-slate-500 text-sm mb-8 line-clamp-2 font-medium leading-relaxed">
                    {exam.description}
                  </p>

                  <div className="flex items-center justify-between pt-6 border-t border-slate-50">
                    <div className="flex flex-wrap items-center gap-4 text-slate-400 text-xs font-bold">
                      <span className="flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-turquoise-400" /> {new Date(exam.createdAt).toLocaleDateString('ar-EG')}
                      </span>
                      <span className="flex items-center gap-1.5">
                        <Clock className="w-4 h-4 text-turquoise-400" /> {exam.questions.length} أسئلة
                      </span>
                      {exam.duration && (
                        <span className="flex items-center gap-1.5 text-orange-500">
                          <Clock className="w-4 h-4" /> {exam.duration} دقيقة
                        </span>
                      )}
                    </div>
                    <motion.div 
                      whileHover={{ x: -5 }}
                      className="w-12 h-12 bg-turquoise-50 rounded-2xl flex items-center justify-center group-hover:bg-turquoise-600 group-hover:text-white transition-all shadow-sm"
                    >
                      <ChevronLeft className="w-7 h-7" />
                    </motion.div>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

          {exams.length === 0 && (
            <div className="text-center py-12 bg-white rounded-[2rem] border-2 border-dashed border-turquoise-100">
              <div className="w-20 h-20 bg-turquoise-50 rounded-full flex items-center justify-center mx-auto mb-4">
                <Calendar className="w-10 h-10 text-turquoise-300" />
              </div>
              <h3 className="text-xl font-bold text-slate-900">لا توجد امتحانات حالياً</h3>
            </div>
          )}
        </section>

        {/* Results Section */}
        {submissions.length > 0 && (
          <section>
            <h2 className="text-2xl font-black text-slate-900 mb-8 flex items-center gap-3">
              <Trophy className="w-8 h-8 text-yellow-500" /> نتائج امتحاناتك
            </h2>
            <div className="bg-white rounded-[2.5rem] border border-turquoise-100 overflow-hidden shadow-xl shadow-turquoise-900/5">
              <table className="w-full text-right">
                <thead className="bg-slate-50/50">
                  <tr>
                    <th className="px-8 py-6 font-black text-slate-700">الامتحان</th>
                    <th className="px-8 py-6 font-black text-slate-700">الدرجة</th>
                    <th className="px-8 py-6 font-black text-slate-700">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-turquoise-50/30 transition-colors">
                      <td className="px-8 py-6 font-bold text-slate-900">{sub.examId}</td>
                      <td className="px-8 py-6">
                        {sub.grade ? (
                          <span className="bg-green-50 text-green-600 px-4 py-2 rounded-xl font-black text-sm">
                            {sub.grade}
                          </span>
                        ) : (
                          <span className="bg-slate-50 text-slate-400 px-4 py-2 rounded-xl font-black text-sm">
                            قيد المراجعة
                          </span>
                        )}
                      </td>
                      <td className="px-8 py-6 text-slate-500 text-sm font-bold">
                        {new Date(sub.submittedAt).toLocaleDateString('ar-EG')}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}
      </main>
    </div>
  );
};
