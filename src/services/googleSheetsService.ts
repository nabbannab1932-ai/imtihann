import { Exam, Submission, StudentCode } from '../types';

const SCRIPT_URL = import.meta.env.VITE_GOOGLE_SCRIPT_URL;

export const googleSheetsService = {
  async getExams(): Promise<Exam[]> {
    if (!SCRIPT_URL) return [];
    try {
      const response = await fetch(`${SCRIPT_URL}?action=getExams`);
      if (!response.ok) throw new Error('Failed to fetch exams');
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching exams:', error);
      return [];
    }
  },

  async getCodes(): Promise<StudentCode[]> {
    if (!SCRIPT_URL) {
      console.warn('Google Script URL is not configured.');
      return [];
    }
    try {
      console.log('Fetching student codes...');
      const response = await fetch(`${SCRIPT_URL}?action=getCodes`);
      if (!response.ok) throw new Error('Failed to fetch codes');
      const data = await response.json();
      console.log('Codes fetched successfully:', data.length);
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching codes:', error);
      return [];
    }
  },

  async getSubmissions(): Promise<Submission[]> {
    if (!SCRIPT_URL) return [];
    try {
      const response = await fetch(`${SCRIPT_URL}?action=getSubmissions`);
      if (!response.ok) throw new Error('Failed to fetch submissions');
      const data = await response.json();
      return Array.isArray(data) ? data : [];
    } catch (error) {
      console.error('Error fetching submissions:', error);
      return [];
    }
  },

  async addExam(exam: Exam): Promise<void> {
    if (!SCRIPT_URL) return;
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'addExam', exam })
    });
  },

  async addSubmission(sub: Submission): Promise<void> {
    if (!SCRIPT_URL) return;
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'addSubmission', sub })
    });
  },

  async addCode(code: StudentCode): Promise<void> {
    if (!SCRIPT_URL) return;
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'addCode', code })
    });
  },

  async updateGrade(submissionId: string, grade: string): Promise<void> {
    if (!SCRIPT_URL) return;
    await fetch(SCRIPT_URL, {
      method: 'POST',
      mode: 'no-cors',
      headers: { 'Content-Type': 'text/plain' },
      body: JSON.stringify({ action: 'updateGrade', submissionId, grade })
    });
  }
};
