import React, { useState, useEffect } from 'react';
import { StudentLogin } from './components/StudentLogin';
import { StudentDashboard } from './components/StudentDashboard';
import { ExamView } from './components/ExamView';
import { AdminDashboard } from './components/AdminDashboard';
import { AdminLogin } from './components/AdminLogin';
import { Exam, Student, Submission, StudentCode } from './types';
import { googleSheetsService } from './services/googleSheetsService';
import { compressImage } from './lib/imageUtils';

export default function App() {
  const [user, setUser] = useState<Student | null>(() => {
    const saved = localStorage.getItem('student_user');
    try {
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const [isAdmin, setIsAdmin] = useState(() => {
    return localStorage.getItem('is_admin') === 'true';
  });
  const [activeExam, setActiveExam] = useState<Exam | null>(null);
  const [view, setView] = useState<'login' | 'dashboard' | 'exam' | 'admin-login' | 'admin-dashboard'>(() => {
    const savedUser = localStorage.getItem('student_user');
    if (savedUser) return 'dashboard';
    const savedAdmin = localStorage.getItem('is_admin');
    if (savedAdmin === 'true') return 'admin-dashboard';
    return 'login';
  });
  const [exams, setExams] = useState<Exam[]>([]);
  const [submissions, setSubmissions] = useState<Submission[]>([]);
  const [studentCodes, setStudentCodes] = useState<StudentCode[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch data on mount
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [examsData, codesData, subsData] = await Promise.all([
        googleSheetsService.getExams(),
        googleSheetsService.getCodes(),
        googleSheetsService.getSubmissions()
      ]);
      
      setExams(examsData);
      setStudentCodes(codesData);
      setSubmissions(subsData);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const handleLogin = (name: string, code: string) => {
    if (isLoading) return;
    
    const trimmedCode = code.trim();
    const isValidCode = studentCodes.some(c => 
      c.code?.toString().trim().toLowerCase() === trimmedCode.toLowerCase()
    );

    if (isValidCode) {
      const student = { id: Date.now().toString(), name: name.trim(), code: trimmedCode };
      setUser(student);
      localStorage.setItem('student_user', JSON.stringify(student));
      setView('dashboard');
    } else {
      alert('كود الاشتراك غير صحيح، يرجى التأكد من الكود أو مراجعة المعلم.');
    }
  };

  const handleAdminLogin = (code: string) => {
    if (code === '2002') {
      setIsAdmin(true);
      localStorage.setItem('is_admin', 'true');
      setView('admin-dashboard');
    }
  };

  const handleAddCode = async (code: string, name?: string) => {
    const newCode: StudentCode = {
      id: Date.now().toString(),
      code,
      studentName: name,
      createdAt: Date.now()
    };
    
    try {
      await googleSheetsService.addCode(newCode);
      fetchData();
    } catch (error) {
      console.error('Error adding code:', error);
    }
  };

  const handleDeleteCode = async (id: string) => {
    // Note: Deleting from Google Sheets is complex via simple append script
    // For now, we'll just alert that it's not supported in this simple serverless mode
    alert('حذف الأكواد غير مدعوم حالياً في وضع Google Sheets البسيط. يرجى حذف الصف يدوياً من الملف.');
  };

  const handleStartExam = (exam: Exam) => {
    if (!user) return;
    
    // Persistent timer logic
    const timerKey = `exam_start_${user.code}_${exam.id}`;
    let startTime = localStorage.getItem(timerKey);
    
    if (!startTime) {
      startTime = Date.now().toString();
      localStorage.setItem(timerKey, startTime);
    }

    setActiveExam(exam);
    setView('exam');
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve(reader.result as string);
      reader.onerror = error => reject(error);
    });
  };

  const handleSubmitExam = async (solutions: { questionId: string; file: File }[]) => {
    if (!user || !activeExam) return;
    
    setIsLoading(true);
    try {
      const processedSolutions = await Promise.all(
        solutions.map(async s => ({
          questionId: s.questionId,
          imageUrl: await compressImage(s.file)
        }))
      );

      const newSubmission: Submission = {
        id: Date.now().toString(),
        examId: activeExam.id,
        studentId: user.id,
        studentName: user.name,
        solutions: processedSolutions,
        submittedAt: Date.now()
      };

      await googleSheetsService.addSubmission(newSubmission);
      
      // Clear timer on successful submission
      localStorage.removeItem(`exam_start_${user.code}_${activeExam.id}`);
      
      alert('تم إرسال إجاباتك بنجاح! سيتم مراجعتها من قبل المعلم.');
      fetchData();
      setView('dashboard');
      setActiveExam(null);
    } catch (error) {
      console.error('Error submitting exam:', error);
      alert('حدث خطأ أثناء إرسال الإجابات. يرجى التأكد من جودة الإنترنت وحاول مرة أخرى. (ملاحظة: تم ضغط الصور تلقائياً لتسهيل الإرسال)');
    } finally {
      setIsLoading(false);
    }
  };

  const handleAddExam = async (examData: Partial<Exam>) => {
    const newExam: Exam = {
      ...examData as any,
      id: Date.now().toString(),
      createdAt: Date.now()
    };

    try {
      await googleSheetsService.addExam(newExam);
      fetchData();
    } catch (error) {
      console.error('Error adding exam:', error);
    }
  };

  const handleLogout = () => {
    setUser(null);
    setIsAdmin(false);
    localStorage.removeItem('student_user');
    localStorage.removeItem('is_admin');
    setView('login');
  };

  return (
    <div className="min-h-screen font-sans relative">
      {view === 'login' && (
        <StudentLogin 
          onLogin={handleLogin} 
          onAdminLogin={() => setView('admin-login')} 
          isLoading={isLoading}
          onRetry={fetchData}
        />
      )}
      
      {view === 'admin-login' && (
        <AdminLogin 
          onLogin={handleAdminLogin} 
          onBack={() => setView('login')} 
        />
      )}

      {view === 'dashboard' && user && (
        <StudentDashboard 
          studentName={user.name} 
          exams={exams} 
          submissions={submissions.filter(s => s.studentName === user.name)}
          onStartExam={handleStartExam} 
          onLogout={handleLogout}
        />
      )}

      {view === 'exam' && activeExam && user && (
        <ExamView 
          exam={activeExam} 
          studentCode={user.code}
          onBack={() => setView('dashboard')} 
          onSubmit={handleSubmitExam}
        />
      )}

      {view === 'admin-dashboard' && isAdmin && (
        <AdminDashboard 
          exams={exams}
          submissions={submissions}
          studentCodes={studentCodes}
          onAddExam={handleAddExam}
          onAddCode={handleAddCode}
          onDeleteCode={handleDeleteCode}
          onConnectSheets={() => {}} 
          onRefreshData={fetchData}
          onLogout={handleLogout}
        />
      )}
    </div>
  );
}
