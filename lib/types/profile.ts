export type ProjectExperience = {
  name: string;
  description: string;
  role: string;
  techStack: string[];
  outcome?: string;
};

export type InternshipExperience = {
  company: string;
  role: string;
  description: string;
  techStack: string[];
  outcome?: string;
};

export type SkillSet = {
  programming: string[];
  tools: string[];
  softSkills: string[];
};

export type StudentProfileInput = {
  displayName: string;
  school: string;
  major: string;
  grade: string;
  targetCity: string;
  jobType: "实习" | "校招";
  targetRoles: string[];
  targetIndustry: string;
  skills: SkillSet;
  projects: ProjectExperience[];
  internships?: InternshipExperience[];
  resumeStatus: string;
  weeklyStudyHours: number;
};

export type StudentProfileFormValues = {
  displayName: string;
  school: string;
  major: string;
  grade: string;
  targetCity: string;
  jobType: "实习" | "校招";
  targetRoles: string;
  targetIndustry: string;
  programmingSkills: string;
  toolsSkills: string;
  softSkills: string;
  projectName: string;
  projectDescription: string;
  projectRole: string;
  projectTechStack: string;
  projectOutcome: string;
  internshipCompany: string;
  internshipRole: string;
  internshipDescription: string;
  internshipTechStack: string;
  internshipOutcome: string;
  resumeStatus: string;
  weeklyStudyHours: string;
};
