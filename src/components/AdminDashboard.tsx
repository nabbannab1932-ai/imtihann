import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { 
  Plus, 
  Users, 
  FileText, 
  Settings, 
  Table as TableIcon, 
  Image as ImageIcon,
  Trash2,
  Save,
  ExternalLink,
  Key,
  Trophy
} from 'lucide-react';
import { Exam, Question, Submission, StudentCode } from '../types';
import { cn } from '../lib/utils';
import { googleSheetsService } from '../services/googleSheetsService';

interface AdminDashboardProps {
  exams: Exam[];
  submissions: Submission[];
  studentCodes: StudentCode[];
  onAddExam: (exam: Partial<Exam>) => void;
  onAddCode: (code: string, name?: string) => void;
  onDeleteCode: (id: string) => void;
  onConnectSheets: () => void;
  onRefreshData: () => void;
  onLogout: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ 
  exams, 
  submissions, 
  studentCodes,
  onAddExam,
  onAddCode,
  onDeleteCode,
  onConnectSheets,
  onRefreshData,
  onLogout
}) => {
  const [isAddingExam, setIsAddingExam] = useState(false);
  const [newCode, setNewCode] = useState('');
  const [newCodeName, setNewCodeName] = useState('');
  const [newExam, setNewExam] = useState<Partial<Exam>>({
    title: '',
    description: '',
    type: 'daily',
    duration: 30,
    questions: [{ id: '1', text: '' }]
  });

  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [gradeValue, setGradeValue] = useState<string>('');
  const [activeTab, setActiveTab] = useState<'exams' | 'submissions' | 'codes' | 'results'>('exams');

  const handleGradeSubmit = async () => {
    if (!selectedSubmission || !gradeValue.trim()) return;
    try {
      await googleSheetsService.updateGrade(selectedSubmission.id, gradeValue);
      alert('تم رصد الدرجة بنجاح');
      setSelectedSubmission(null);
      setGradeValue('');
      onRefreshData();
    } catch (error) {
      console.error('Error grading:', error);
      alert('حدث خطأ أثناء رصد الدرجة');
    }
  };

  const handleAddQuestion = () => {
    setNewExam(prev => ({
      ...prev,
      questions: [...(prev.questions || []), { id: Date.now().toString(), text: '' }]
    }));
  };

  const handleSaveExam = () => {
    onAddExam(newExam);
    setIsAddingExam(false);
    setNewExam({ title: '', description: '', type: 'daily', duration: 30, questions: [{ id: '1', text: '' }] });
  };

  return (
    <div className="min-h-screen bg-turquoise-50/30 flex" dir="rtl">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-l border-turquoise-100 flex flex-col shadow-xl z-20">
        <div className="p-8 border-b border-turquoise-50">
          <h1 className="text-2xl font-black text-turquoise-600 tracking-tight">منصة إمتحان</h1>
          <p className="text-slate-400 text-xs font-bold mt-1 uppercase tracking-widest">لوحة التحكم والإدارة</p>
        </div>
        <nav className="flex-1 p-6 space-y-4">
          {[
            { id: 'exams', label: 'الامتحانات', icon: FileText },
            { id: 'submissions', label: 'الإجابات', icon: Users },
            { id: 'codes', label: 'أكواد الطلاب', icon: Key },
            { id: 'results', label: 'بوابة النتائج', icon: Trophy },
            { id: 'settings', label: 'الإعدادات', icon: Settings },
          ].map((item) => (
            <motion.button 
              key={item.id}
              whileHover={{ x: -8 }}
              whileTap={{ scale: 0.95 }}
              onClick={() => setActiveTab(item.id as any)}
              className={cn(
                "w-full flex items-center gap-4 px-6 py-4 rounded-2xl transition-all font-black text-lg outline-none",
                activeTab === item.id 
                  ? "bg-gradient-to-l from-turquoise-600 to-turquoise-500 text-white shadow-xl shadow-turquoise-200" 
                  : "text-slate-400 hover:bg-turquoise-50 hover:text-turquoise-600"
              )}
            >
              <item.icon className={cn("w-6 h-6", activeTab === item.id ? "text-white" : "text-turquoise-400")} /> 
              {item.label}
            </motion.button>
          ))}
        </nav>

        <div className="p-6 border-t border-turquoise-50 space-y-3">
          <motion.button 
            whileHover={{ scale: 1.02, backgroundColor: '#f8fafc' }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 px-5 py-4 rounded-2xl text-slate-500 font-black hover:bg-slate-50 transition-all border border-slate-100 outline-none"
          >
            رجوع للرئيسية
          </motion.button>
          <motion.button 
            whileHover={{ scale: 1.02, backgroundColor: '#fef2f2' }}
            whileTap={{ scale: 0.98 }}
            onClick={onLogout}
            className="w-full flex items-center justify-center gap-3 px-5 py-4 rounded-2xl text-red-500 font-black hover:bg-red-50 transition-all border border-red-50 outline-none"
          >
            تسجيل الخروج
          </motion.button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        {activeTab === 'exams' && (
          <div className="max-w-4xl mx-auto">
            <div className="flex items-center justify-between mb-10">
              <h2 className="text-3xl font-black text-slate-900">إدارة الامتحانات</h2>
              <button 
                onClick={() => setIsAddingExam(true)}
                className="bg-turquoise-600 text-white px-8 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-turquoise-200 hover:bg-turquoise-700 transition-all active:scale-95 outline-none"
              >
                <Plus className="w-6 h-6" /> إضافة امتحان جديد
              </button>
            </div>

            {isAddingExam ? (
              <motion.div 
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-white rounded-[2.5rem] border border-turquoise-100 p-10 shadow-2xl shadow-turquoise-900/5"
              >
                <div className="space-y-8">
                  <div className="grid grid-cols-2 gap-8">
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-3 mr-1">عنوان الامتحان</label>
                      <input 
                        type="text" 
                        value={newExam.title}
                        onChange={(e) => setNewExam(prev => ({ ...prev, title: e.target.value }))}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all font-medium"
                        placeholder="مثلاً: امتحان لغة عربية"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-3 mr-1">نوع الامتحان</label>
                      <select 
                        value={newExam.type}
                        onChange={(e) => setNewExam(prev => ({ ...prev, type: e.target.value as any }))}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all font-bold"
                      >
                        <option value="daily">يومي</option>
                        <option value="weekly">أسبوعي</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-sm font-bold text-slate-700 mb-3 mr-1">مدة الامتحان (بالدقائق)</label>
                      <input 
                        type="number" 
                        value={newExam.duration}
                        onChange={(e) => setNewExam(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                        className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all font-medium"
                        placeholder="مثلاً: 30"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-sm font-bold text-slate-700 mb-3 mr-1">وصف الامتحان</label>
                    <textarea 
                      value={newExam.description}
                      onChange={(e) => setNewExam(prev => ({ ...prev, description: e.target.value }))}
                      className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all h-32 font-medium"
                      placeholder="اكتب وصفاً قصيراً للطلاب..."
                    />
                  </div>

                  <div className="space-y-6">
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-black text-slate-900">الأسئلة</h3>
                      <button 
                        onClick={handleAddQuestion}
                        className="text-turquoise-600 text-sm font-black flex items-center gap-2 hover:bg-turquoise-50 px-4 py-2 rounded-xl transition-all"
                      >
                        <Plus className="w-5 h-5" /> إضافة سؤال
                      </button>
                    </div>
                    {newExam.questions?.map((q, idx) => (
                      <div key={q.id} className="p-6 bg-slate-50 rounded-3xl border border-slate-200 space-y-4 relative group">
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-black text-turquoise-600 bg-turquoise-100 px-3 py-1 rounded-full uppercase tracking-widest">سؤال {idx + 1}</span>
                          <button 
                            onClick={() => {
                              const qs = [...(newExam.questions || [])];
                              qs.splice(idx, 1);
                              setNewExam(prev => ({ ...prev, questions: qs }));
                            }}
                            className="text-red-400 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-5 h-5" />
                          </button>
                        </div>
                        <div className="space-y-4">
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-2 mr-1">نص السؤال</label>
                            <input 
                              type="text"
                              value={q.text}
                              onChange={(e) => {
                                const qs = [...(newExam.questions || [])];
                                qs[idx].text = e.target.value;
                                setNewExam(prev => ({ ...prev, questions: qs }));
                              }}
                              className="w-full px-6 py-4 bg-white border border-slate-200 rounded-2xl outline-none focus:border-turquoise-500 transition-all font-medium"
                              placeholder="اكتب نص السؤال هنا..."
                            />
                          </div>
                          <div>
                            <label className="block text-xs font-bold text-slate-500 mb-2 mr-1">رابط صورة السؤال (اختياري)</label>
                            <div className="relative">
                              <input 
                                type="text"
                                value={q.imageUrl || ''}
                                onChange={(e) => {
                                  const qs = [...(newExam.questions || [])];
                                  qs[idx].imageUrl = e.target.value;
                                  setNewExam(prev => ({ ...prev, questions: qs }));
                                }}
                                className="w-full px-6 py-3 bg-white border border-slate-200 rounded-2xl outline-none focus:border-turquoise-500 transition-all font-medium pr-12"
                                placeholder="ضع رابط الصورة هنا (مثلاً من Google Drive أو Imgur)"
                              />
                              <ImageIcon className="absolute right-4 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-400" />
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="flex items-center gap-6 pt-8">
                    <button 
                      onClick={handleSaveExam}
                      className="bg-turquoise-600 text-white px-10 py-4 rounded-2xl font-bold flex items-center gap-3 shadow-xl shadow-turquoise-200 hover:bg-turquoise-700 transition-all active:scale-95 outline-none"
                    >
                      <Save className="w-6 h-6" /> حفظ الامتحان
                    </button>
                    <button 
                      onClick={() => setIsAddingExam(false)}
                      className="text-slate-500 font-bold px-8 py-4 hover:text-slate-900 transition-colors"
                    >
                      إلغاء
                    </button>
                  </div>
                </div>
              </motion.div>
            ) : (
              <div className="grid grid-cols-1 gap-6">
                {exams.map(exam => (
                  <div key={exam.id} className="bg-white p-8 rounded-[2rem] border border-turquoise-100 flex items-center justify-between shadow-sm hover:shadow-md transition-all">
                    <div className="flex items-center gap-6">
                      <div className="w-14 h-14 bg-turquoise-50 rounded-2xl flex items-center justify-center text-turquoise-600">
                        <FileText className="w-7 h-7" />
                      </div>
                      <div>
                        <h3 className="text-lg font-black text-slate-900 mb-1">{exam.title}</h3>
                        <div className="flex items-center gap-3 text-slate-400 text-xs font-bold">
                          <span className="px-2 py-0.5 bg-slate-100 rounded-md">{exam.type === 'daily' ? 'يومي' : 'أسبوعي'}</span>
                          <span>•</span>
                          <span>{exam.questions.length} أسئلة</span>
                        </div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <button className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-turquoise-600 hover:bg-turquoise-50 rounded-2xl transition-all">
                        <FileText className="w-6 h-6" />
                      </button>
                      <button className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-2xl transition-all">
                        <Trash2 className="w-6 h-6" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {activeTab === 'submissions' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 mb-10">إجابات الطلاب</h2>
            <div className="bg-white rounded-[2.5rem] border border-turquoise-100 overflow-hidden shadow-xl shadow-turquoise-900/5">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-6 font-black text-slate-700">الطالب</th>
                    <th className="px-8 py-6 font-black text-slate-700">الامتحان</th>
                    <th className="px-8 py-6 font-black text-slate-700">التاريخ</th>
                    <th className="px-8 py-6 font-black text-slate-700">الحل</th>
                    <th className="px-8 py-6 font-black text-slate-700">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-turquoise-50/30 transition-colors">
                      <td className="px-8 py-6 font-bold text-slate-900">{sub.studentName}</td>
                      <td className="px-8 py-6 text-slate-600 font-medium">{sub.examId}</td>
                      <td className="px-8 py-6 text-slate-500 text-sm font-bold">
                        {new Date(sub.submittedAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="px-8 py-6">
                        <div className="flex -space-x-3 space-x-reverse">
                          {sub.solutions.map((sol, i) => (
                            <div key={i} className="w-10 h-10 rounded-xl border-2 border-white bg-slate-200 overflow-hidden shadow-sm">
                              {sol.imageUrl ? (
                                <img 
                                  src={sol.imageUrl} 
                                  alt="Solution" 
                                  className="w-full h-full object-cover"
                                  referrerPolicy="no-referrer"
                                />
                              ) : (
                                <ImageIcon className="w-full h-full p-2 text-slate-400" />
                              )}
                            </div>
                          ))}
                        </div>
                      </td>
                      <td className="px-8 py-6">
                        <button 
                          onClick={() => setSelectedSubmission(sub)}
                          className="bg-turquoise-50 text-turquoise-600 px-4 py-2 rounded-xl font-black text-sm hover:bg-turquoise-600 hover:text-white transition-all"
                        >
                          مراجعة
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {submissions.length === 0 && (
                <div className="p-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Users className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-bold text-lg">لا توجد إجابات مرسلة بعد</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'results' && (
          <div className="max-w-5xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 mb-10">بوابة النتائج</h2>
            <div className="bg-white rounded-[2.5rem] border border-turquoise-100 overflow-hidden shadow-xl shadow-turquoise-900/5">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-6 font-black text-slate-700">اسم الطالب</th>
                    <th className="px-8 py-6 font-black text-slate-700">الامتحان</th>
                    <th className="px-8 py-6 font-black text-slate-700">الدرجة</th>
                    <th className="px-8 py-6 font-black text-slate-700">التاريخ</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {submissions.map(sub => (
                    <tr key={sub.id} className="hover:bg-turquoise-50/30 transition-colors">
                      <td className="px-8 py-6 font-bold text-slate-900">{sub.studentName}</td>
                      <td className="px-8 py-6 text-slate-600 font-medium">{sub.examId}</td>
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
              {submissions.length === 0 && (
                <div className="p-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Trophy className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-bold text-lg">لا توجد نتائج مسجلة بعد</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'codes' && (
          <div className="max-w-4xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 mb-10">إدارة أكواد الطلاب</h2>
            
            <div className="bg-white p-10 rounded-[2.5rem] border border-turquoise-100 shadow-xl shadow-turquoise-900/5 mb-10">
              <h3 className="text-lg font-black text-slate-900 mb-6">إضافة كود جديد</h3>
              <div className="flex gap-6">
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-black text-slate-400 mr-1 uppercase">الكود</label>
                  <input 
                    type="text" 
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value)}
                    placeholder="مثلاً: AHMED-123"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all font-bold text-turquoise-600"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <label className="text-xs font-black text-slate-400 mr-1 uppercase">اسم الطالب</label>
                  <input 
                    type="text" 
                    value={newCodeName}
                    onChange={(e) => setNewCodeName(e.target.value)}
                    placeholder="اسم الطالب (اختياري)"
                    className="w-full px-6 py-4 bg-slate-50 border border-slate-200 rounded-2xl outline-none focus:ring-4 focus:ring-turquoise-500/10 focus:border-turquoise-500 transition-all font-medium"
                  />
                </div>
                <div className="flex items-end">
                  <button 
                    onClick={() => {
                      if (newCode) {
                        onAddCode(newCode, newCodeName);
                        setNewCode('');
                        setNewCodeName('');
                      }
                    }}
                    className="bg-turquoise-600 text-white px-10 py-4 rounded-2xl font-bold shadow-xl shadow-turquoise-200 hover:bg-turquoise-700 transition-all active:scale-95 outline-none"
                  >
                    إضافة
                  </button>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-[2.5rem] border border-turquoise-100 overflow-hidden shadow-xl shadow-turquoise-900/5">
              <table className="w-full text-right">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-8 py-6 font-black text-slate-700">الكود</th>
                    <th className="px-8 py-6 font-black text-slate-700">اسم الطالب</th>
                    <th className="px-8 py-6 font-black text-slate-700">تاريخ الإنشاء</th>
                    <th className="px-8 py-6 font-black text-slate-700">الإجراء</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentCodes.map(c => (
                    <tr key={c.id} className="hover:bg-turquoise-50/30 transition-colors">
                      <td className="px-8 py-6 font-mono font-black text-turquoise-600 text-lg">{c.code}</td>
                      <td className="px-8 py-6 text-slate-600 font-bold">{c.studentName || 'غير محدد'}</td>
                      <td className="px-8 py-6 text-slate-500 text-sm font-bold">
                        {new Date(c.createdAt).toLocaleDateString('ar-EG')}
                      </td>
                      <td className="px-8 py-6">
                        <button 
                          onClick={() => onDeleteCode(c.id)}
                          className="w-10 h-10 flex items-center justify-center text-red-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-all"
                        >
                          <Trash2 className="w-5 h-5" />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {studentCodes.length === 0 && (
                <div className="p-24 text-center">
                  <div className="w-20 h-20 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-6">
                    <Key className="w-10 h-10 text-slate-300" />
                  </div>
                  <p className="text-slate-400 font-bold text-lg">لا توجد أكواد مضافة بعد</p>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'settings' && (
          <div className="max-w-2xl mx-auto">
            <h2 className="text-3xl font-black text-slate-900 mb-10">الإعدادات</h2>
            <div className="space-y-8">
              <div className="bg-turquoise-600 p-10 rounded-[2.5rem] text-white shadow-2xl shadow-turquoise-200 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32" />
                <div className="relative">
                  <h3 className="text-2xl font-black mb-4">نظام التخزين</h3>
                  <p className="text-turquoise-50 font-medium leading-relaxed">يتم تخزين جميع إجابات الطلاب وصورهم بشكل آمن في قاعدة البيانات المرتبطة بالمنصة.</p>
                </div>
              </div>
              
              <div className="bg-white p-10 rounded-[2.5rem] border border-turquoise-100 shadow-xl shadow-turquoise-900/5">
                <h3 className="text-xl font-black text-slate-900 mb-4">إدارة الوصول</h3>
                <p className="text-slate-500 font-medium leading-relaxed">يمكنك إدارة من يمكنه دخول الامتحانات من خلال تبويب "أكواد الطلاب" في القائمة الجانبية.</p>
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Submission Review Modal */}
      {selectedSubmission && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-6 bg-slate-900/60 backdrop-blur-sm">
          <motion.div 
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="bg-white w-full max-w-4xl max-h-[90vh] rounded-[2.5rem] shadow-2xl overflow-hidden flex flex-col"
          >
            <div className="p-8 border-b border-slate-100 flex items-center justify-between bg-white sticky top-0 z-10">
              <div>
                <h3 className="text-2xl font-black text-slate-900">{selectedSubmission.studentName}</h3>
                <p className="text-slate-500 font-bold">كود الطالب: {selectedSubmission.studentCode}</p>
              </div>
              <button 
                onClick={() => setSelectedSubmission(null)}
                className="w-12 h-12 flex items-center justify-center text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl transition-all"
              >
                <Plus className="w-8 h-8 rotate-45" />
              </button>
            </div>
            
            <div className="flex-1 overflow-y-auto p-8 space-y-8">
              {/* Grading Section */}
              <div className="bg-slate-50 p-6 rounded-3xl border-2 border-slate-100 space-y-4">
                <h4 className="font-black text-slate-900 flex items-center gap-2">
                  <Trophy className="w-5 h-5 text-yellow-500" /> رصد الدرجة
                </h4>
                <div className="flex gap-4">
                  <input 
                    type="text" 
                    placeholder="أدخل الدرجة (مثلاً: 10/10)"
                    value={gradeValue}
                    onChange={(e) => setGradeValue(e.target.value)}
                    className="flex-1 bg-white border-2 border-slate-200 rounded-2xl px-6 py-3 font-bold focus:border-turquoise-500 outline-none transition-all"
                  />
                  <button 
                    onClick={handleGradeSubmit}
                    className="bg-turquoise-600 text-white px-8 py-3 rounded-2xl font-black hover:bg-turquoise-700 transition-all shadow-lg shadow-turquoise-200 outline-none"
                  >
                    حفظ الدرجة
                  </button>
                </div>
                {selectedSubmission.grade && (
                  <p className="text-sm font-bold text-turquoise-600">الدرجة الحالية: {selectedSubmission.grade}</p>
                )}
              </div>

              {selectedSubmission.solutions.map((sol, idx) => (
                <div key={idx} className="space-y-4">
                  <h4 className="font-black text-turquoise-600 bg-turquoise-50 px-4 py-2 rounded-xl inline-block">
                    سؤال {idx + 1}
                  </h4>
                  <div className="rounded-3xl border-4 border-slate-50 overflow-hidden shadow-lg">
                    <img 
                      src={sol.imageUrl} 
                      alt={`Solution ${idx + 1}`} 
                      className="w-full h-auto"
                      referrerPolicy="no-referrer"
                    />
                  </div>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
};
