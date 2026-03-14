export interface Exam {
  id: string;
  title: string;
  description: string;
  type: 'daily' | 'weekly';
  questions: Question[];
  duration?: number; // in minutes
  createdAt: number;
}

export interface Question {
  id: string;
  text: string;
  imageUrl?: string;
}

export interface Submission {
  id: string;
  examId: string;
  studentId: string;
  studentName: string;
  solutions: {
    questionId: string;
    imageUrl: string;
  }[];
  submittedAt: number;
  grade?: number;
}

export interface Student {
  id: string;
  name: string;
  code: string;
}

export interface StudentCode {
  id: string;
  code: string;
  studentName?: string;
  createdAt: number;
}
