export type CourseItem = {
  id: number;
  code: string;
  name: string;
  description: string;
  duration_months: number;
  total_modules?: number;
  fee: number | string;
  learning_mode: string;
  image?: string;
  level?: string;
  skills_covered?: string;
  eligibility?: string;
  learning_objectives?: string[];
  learning_outcomes?: string[];
  career_opportunities?: string[];
  projects?: string;
  project_details?: Array<{
    title: string;
    description: string;
    technologies: string[];
    features: string[];
    skills_learned: string[];
  }>;
  certification_details?: string;
  placement_support?: boolean;
  key_tech?: string[];
  modules: Array<{
    id: number;
    title: string;
    description?: string;
    duration_hours?: number;
    learning_objectives?: string[];
    topics?: Array<{
      title: string;
      explanation: string;
      subtopics: string[];
      examples: string[];
      applications: string[];
      exercises: string[];
      interview_questions: string[];
    }>;
    total_topics?: number;
    practical_exercises?: string[];
    assignment?: string;
    completion_criteria?: string;
  }>;
};
