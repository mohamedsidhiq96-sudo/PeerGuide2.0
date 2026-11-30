import { supabase } from '../lib/supabase';
import { profileService } from './profileService';

const isDemoMode = !import.meta.env.VITE_SUPABASE_URL ||
  import.meta.env.VITE_SUPABASE_URL.includes('demo') ||
  import.meta.env.VITE_SUPABASE_ANON_KEY?.includes('demo');

const demoCourses = [
  {
    id: '1',
    title: 'Deploying your app when the deadline is tonight',
    description: 'Environment variables, build failures, redirects, and the exact last-hour checklist.',
    type: 'Web development',
    duration: '14 minutes',
    credits: 8,
    instructor_name: 'Prof. Kim',
    difficulty: 'beginner',
    created_at: new Date().toISOString()
  },
  {
    id: '2',
    title: 'A schema that will not make you cry later',
    description: 'How to sketch the relationship before you open a database client.',
    type: 'Data',
    duration: '11 minutes',
    credits: 6,
    instructor_name: 'Dr. Patel',
    difficulty: 'intermediate',
    created_at: new Date().toISOString()
  },
  {
    id: '3',
    title: 'What to check before calling a model "good"',
    description: 'A practical, no-jargon eval routine for your first student project.',
    type: 'AI / ML',
    duration: '18 minutes',
    credits: 10,
    instructor_name: 'Prof. Chen',
    difficulty: 'advanced',
    created_at: new Date().toISOString()
  }
];

const demoCompletedCourses = ['1']; // User has completed course 1

export const courseService = {
  async fetchCourses() {
    if (isDemoMode) return demoCourses;
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) throw error;
    return data;
  },

  async fetchCourse(id) {
    if (isDemoMode) return demoCourses.find(c => c.id === id);
    const { data, error } = await supabase
      .from('courses')
      .select('*')
      .eq('id', id)
      .single();

    if (error) throw error;
    return data;
  },

  async fetchUserCompletedCourses(userId) {
    if (isDemoMode) return demoCourses.filter(c => demoCompletedCourses.includes(c.id));
    const { data, error } = await supabase
      .from('user_course_completions')
      .select(`
        courses(*)
      `)
      .eq('user_id', userId);

    if (error) throw error;
    return data.map(item => item.courses);
  },

  async completeCourse(userId, courseId, creditsEarned) {
    if (isDemoMode) {
      if (!demoCompletedCourses.includes(courseId)) {
        demoCompletedCourses.push(courseId);
      }
      await profileService.incrementCredits(userId, creditsEarned);
      return { user_id: userId, course_id: courseId, credits_earned: creditsEarned };
    }

    const { data, error } = await supabase
      .from('user_course_completions')
      .insert({
        user_id: userId,
        course_id: courseId,
        credits_earned: creditsEarned,
        completed_at: new Date().toISOString()
      })
      .select()
      .single();

    if (error) throw error;

    await profileService.incrementCredits(userId, creditsEarned);
    return data;
  }
};