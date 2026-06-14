import type { AnalysisResult, JobMatch } from "@/lib/types/analysis";
import type { StudentProfileInput } from "@/lib/types/profile";
import { createLocalAnalysisResultId } from "@/lib/storage/analysis";

type DirectionDefinition = {
  title: string;
  aliases: string[];
  skillKeywords: string[];
  priorityGaps: string[];
  improvementSuggestions: string[];
};

const directionDefinitions: DirectionDefinition[] = [
  {
    title: "前端开发",
    aliases: ["前端", "frontend", "web"],
    skillKeywords: ["html", "css", "javascript", "typescript", "react", "vue", "next.js", "next", "tailwind", "组件化", "响应式", "前端工程化"],
    priorityGaps: ["补强组件化设计与状态管理表达", "完善项目部署、性能优化和工程化说明", "准备前端高频面试题与项目讲解"],
    improvementSuggestions: ["补充一个可在线访问的前端项目", "将项目职责改写为“组件设计 + 数据交互 + 结果”结构", "整理目标岗位中的 React、TypeScript、工程化关键词"],
  },
  {
    title: "AI应用开发",
    aliases: ["ai应用", "ai 应用", "人工智能", "大模型", "llm", "openai"],
    skillKeywords: ["python", "openai", "prompt engineering", "prompt", "langchain", "rag", "agent", "fastapi", "向量数据库", "向量", "大模型", "llm"],
    priorityGaps: ["补强大模型调用与结构化输出实践", "补充 RAG 或智能体小项目作为作品证据", "把提示词设计、接口调用和结果评估写进项目亮点"],
    improvementSuggestions: ["做一个可在线体验的 AI 应用小项目", "整理大模型调用、RAG、智能体能力的项目实现说明", "将 AI 能力从“会用工具”升级为“能落地产品功能”"],
  },
  {
    title: "数据分析",
    aliases: ["数据", "分析", "数据分析", "bi"],
    skillKeywords: ["sql", "pandas", "numpy", "tableau", "power bi", "excel", "数据处理", "数据分析", "可视化"],
    priorityGaps: ["补强业务指标拆解能力", "补充 SQL 查询、可视化看板和结论表达", "准备一个可展示的数据分析案例"],
    improvementSuggestions: ["完成一个从数据清洗到结论输出的分析项目", "把分析过程写成“问题 + 指标 + 结论 + 建议”结构", "整理 SQL、Excel、BI 工具关键词"],
  },
  {
    title: "后端开发",
    aliases: ["后端", "backend", "服务端"],
    skillKeywords: ["java", "python", "node.js", "node", "spring boot", "express", "mysql", "postgresql", "redis", "restful", "api"],
    priorityGaps: ["补强接口设计、数据库建模和缓存基础", "补充后端项目的部署与接口文档", "准备数据库、网络和服务端高频基础题"],
    improvementSuggestions: ["完善一个带数据库和 RESTful API 的项目", "补充接口文档、表结构和异常处理说明", "整理 Java、Node.js、数据库等岗位关键词"],
  },
  {
    title: "产品经理",
    aliases: ["产品", "pm", "产品经理"],
    skillKeywords: ["需求分析", "用户调研", "prd", "竞品分析", "figma", "原型", "用户体验"],
    priorityGaps: ["补强需求拆解与 PRD 表达", "补充用户调研和竞品分析材料", "把项目经历转化为产品决策与结果表达"],
    improvementSuggestions: ["产出一份完整 PRD 或产品分析报告", "补充用户画像、流程图和原型图", "整理产品实习岗位的高频能力关键词"],
  },
  {
    title: "测试开发",
    aliases: ["测试", "测试开发", "qa"],
    skillKeywords: ["postman", "jmeter", "playwright", "selenium", "自动化测试", "测试用例", "接口测试"],
    priorityGaps: ["补强自动化测试脚本与测试报告", "补充接口测试、端到端测试和缺陷复盘材料", "准备测试开发岗位的基础工具链表达"],
    improvementSuggestions: ["为现有项目补一套自动化测试用例", "输出测试计划、缺陷记录和测试报告", "整理 Postman、Playwright、Selenium 等工具关键词"],
  },
];

const fallbackDirections = directionDefinitions.map((direction) => direction.title);

export function generateMockAnalysis(
  profile: StudentProfileInput,
  visitorId: string,
  id = createLocalAnalysisResultId(),
): AnalysisResult {
  const directions = resolveDirections(profile);
  const mainSkill = profile.skills.programming[0] ?? "项目实践";
  const projectName = profile.projects[0]?.name ?? "代表项目";
  const internship = profile.internships?.[0];
  const evidenceName = internship?.company ? `${internship.company}${internship.role ? ` ${internship.role}` : ""}` : projectName;
  const jobMatches = directions.map((direction, index) => createJobMatch(direction, index, profile, mainSkill, evidenceName));
  const priorityRole = jobMatches[0];

  return {
    id,
    visitorId,
    source: "mock",
    createdAt: new Date().toISOString(),
    profile,
    profileSummary: {
      headline: `${profile.major}学生，优先发展 ${priorityRole.title}`,
      summary: `${profile.displayName}来自${profile.school}${profile.major}，当前面向${profile.targetCity}的${profile.jobType}机会。画像显示其已有 ${mainSkill} 与 ${evidenceName} 经验，适合围绕“清晰方向 + 项目/实习证据 + 持续补强”推进职业成长。`,
      tags: [
        profile.grade,
        profile.jobType,
        profile.targetCity,
        profile.major,
        ...profile.skills.programming.slice(0, 3),
        internship?.role ?? "",
      ].filter(Boolean),
    },
    jobMatches,
    gapAnalysis: {
      coreSkillsReady: priorityRole.strengths,
      missingSkills: priorityRole.weaknesses,
      priorityGaps: priorityRole.improvementSuggestions,
      riskLevel: "中",
      summary: "当前画像已经具备明确求职起点，下一步重点是把已有技能、项目经历和学习投入转化为更可信的岗位证据。",
    },
    resumeAdvice: {
      experienceRewriteSuggestions: [
        `将“参与${projectName}”改写为“负责${profile.projects[0]?.role ?? "核心模块"}，使用${profile.projects[0]?.techStack.slice(0, 3).join("、") || mainSkill}完成关键功能”。`,
        internship
          ? `将“${internship.company}实习”改写为“在${internship.company}担任${internship.role}，围绕${internship.description}产出${internship.outcome ?? "可验证结果"}”。`
          : "如果后续有实习经历，建议按“业务场景 + 个人职责 + 工具方法 + 结果”补充。",
        "每段经历补充目标、动作、技术栈、结果四个要素。",
        "减少“熟悉、了解”等泛化词，改用具体模块和产出描述。",
      ],
      skillKeywords: Array.from(
        new Set([
          ...profile.skills.programming,
          ...profile.skills.tools,
          ...profile.projects.flatMap((project) => project.techStack),
          ...(profile.internships ?? []).flatMap((item) => item.techStack),
        ]),
      ).slice(0, 10),
      projectHighlights: [
        `${projectName} 可作为主项目，突出业务问题、技术选型和个人贡献。`,
        profile.projects[0]?.outcome
          ? `已有结果描述“${profile.projects[0].outcome}”，建议进一步量化。`
          : "建议补充项目结果，例如用户数、性能提升、上线地址或获奖情况。",
      ],
      riskWarnings: [
        "避免只罗列技术栈，缺少个人职责。",
        "避免项目结果空泛，建议补充可验证产出。",
        "避免目标岗位过多分散，优先选择 1 到 2 个主方向。",
      ],
    },
    roadmap: {
      week1: {
        title: "定位目标岗位与补齐简历证据",
        goals: ["确定主投方向", "整理岗位关键词", "重写项目经历"],
        deliverables: ["一版岗位关键词表", "一版项目经历 STAR 草稿"],
      },
      week2: {
        title: "强化项目展示与工程化细节",
        goals: ["完善项目 README", "补充部署链接", "整理技术难点"],
        deliverables: ["可展示项目页", "技术难点说明文档"],
      },
      week3: {
        title: "准备面试题与作品集",
        goals: ["复盘项目问题", "准备自我介绍", "整理常见面试题"],
        deliverables: ["项目问答清单", "1 分钟自我介绍"],
      },
      week4: {
        title: "集中投递与复盘迭代",
        goals: ["完成第一轮投递", "记录反馈", "优化简历版本"],
        deliverables: ["投递清单", "复盘记录", "第二版简历"],
      },
      practiceProjects: [
        `围绕${priorityRole.title}完善一个可部署项目`,
        "制作个人作品集页面，集中展示项目、技能和联系方式",
      ],
      applicationSuggestions: [
        `优先投递${profile.targetCity}的${profile.jobType}岗位`,
        `用${priorityRole.title}作为主方向，其他方向作为补充选择`,
        "每周复盘投递反馈，持续调整关键词和项目表达",
      ],
    },
    actionPlan: {
      nextActions: [
        "今天完成简历项目经历第一轮改写",
        "本周补充项目部署链接或功能截图",
        "整理 10 个目标岗位 JD 的高频关键词",
      ],
      deliveryPlan: [
        "先投递 5 个方向明确的岗位测试反馈",
        "根据反馈优化简历后扩大投递范围",
      ],
      interviewPreparation: [
        "准备项目背景、技术难点、个人贡献、结果复盘四类问题",
        "围绕短板补 2 到 3 道高频基础题",
      ],
      portfolioSuggestions: [
        "准备一个可访问的项目在线地址",
        "在 README 中补充功能截图、技术栈和部署方式",
      ],
    },
  };
}

function resolveDirections(profile: StudentProfileInput) {
  const rankedDirections = directionDefinitions
    .map((direction, index) => ({
      title: direction.title,
      score: scoreDirection(direction, profile),
      index,
    }))
    .sort((left, right) => right.score - left.score || left.index - right.index);

  const matchedDirections = rankedDirections.filter((direction) => direction.score > 0).map((direction) => direction.title);
  const targetDirections = profile.targetRoles.map((role) => normalizeDirection(role)).filter(Boolean);
  const merged = [...matchedDirections, ...targetDirections, ...fallbackDirections];

  return Array.from(new Set(merged)).slice(0, 3);
}

function scoreDirection(direction: DirectionDefinition, profile: StudentProfileInput) {
  const skillText = normalizeSearchText([...profile.skills.programming, ...profile.skills.tools, ...profile.skills.softSkills].join(" "));
  const targetText = normalizeSearchText(profile.targetRoles.join(" "));
  const projectText = normalizeSearchText(
    profile.projects
      .flatMap((project) => [project.name, project.description, project.role, project.techStack.join(" "), project.outcome ?? ""])
      .join(" "),
  );
  const internshipText = normalizeSearchText(
    (profile.internships ?? [])
      .flatMap((internship) => [
        internship.company,
        internship.role,
        internship.description,
        internship.techStack.join(" "),
        internship.outcome ?? "",
      ])
      .join(" "),
  );
  const backgroundText = normalizeSearchText([profile.major, profile.targetIndustry].join(" "));

  return (
    countMatches(direction.aliases, targetText) * 8 +
    countMatches(direction.skillKeywords, skillText) * 6 +
    countMatches(direction.skillKeywords, projectText) * 4 +
    countMatches(direction.skillKeywords, internshipText) * 4 +
    countMatches([...direction.aliases, ...direction.skillKeywords], backgroundText) * 2
  );
}

function createJobMatch(
  title: string,
  index: number,
  profile: StudentProfileInput,
  mainSkill: string,
  projectName: string,
): JobMatch {
  const direction = getDirectionDefinition(title);
  const evidenceSkills = getEvidenceSkills(direction, profile);
  const skillEvidence = evidenceSkills.length
    ? `已具备 ${evidenceSkills.slice(0, 3).join("、")} 等相关技术基础`
    : `${mainSkill} 可迁移支撑${title}方向的基础要求`;

  return {
    id: `job_${index + 1}`,
    title,
    reason: `${title}与当前技能、项目/实习经历和求职目标存在关联，适合作为${profile.jobType}阶段的${index === 0 ? "优先发展方向" : "可探索方向"}。`,
    strengths: [
      skillEvidence,
      `${projectName} 可继续打磨为${title}方向的项目证据`,
      `${profile.weeklyStudyHours} 小时/周的学习投入能够支撑持续成长`,
    ],
    weaknesses: direction.priorityGaps,
    improvementSuggestions: direction.improvementSuggestions,
  };
}

function getDirectionDefinition(title: string) {
  return directionDefinitions.find((direction) => direction.title === title) ?? directionDefinitions[0];
}

function getEvidenceSkills(direction: DirectionDefinition, profile: StudentProfileInput) {
  const allSkills = Array.from(
    new Set([
      ...profile.skills.programming,
      ...profile.skills.tools,
      ...profile.projects.flatMap((project) => project.techStack),
      ...(profile.internships ?? []).flatMap((internship) => internship.techStack),
    ]),
  );

  return allSkills.filter((skill) => {
    const normalizedSkill = normalizeSearchText(skill);
    return direction.skillKeywords.some((keyword) => includesKeyword(normalizedSkill, keyword));
  });
}

function normalizeDirection(role: string) {
  const text = normalizeSearchText(role);

  if (text.includes("前端") || text.includes("frontend")) {
    return "前端开发";
  }

  if ((text.includes("ai") && text.includes("应用")) || text.includes("人工智能") || text.includes("大模型") || text.includes("openai")) {
    return "AI应用开发";
  }

  if (text.includes("数据") || text.includes("分析") || text.includes("bi")) {
    return "数据分析";
  }

  if (text.includes("后端") || text.includes("backend") || text.includes("服务端")) {
    return "后端开发";
  }

  if (text.includes("产品") || text.includes("pm")) {
    return "产品经理";
  }

  if (text.includes("测试") || text.includes("qa")) {
    return "测试开发";
  }

  return "";
}

function countMatches(keywords: string[], text: string) {
  return keywords.reduce((total, keyword) => total + (includesKeyword(text, keyword) ? 1 : 0), 0);
}

function includesKeyword(text: string, keyword: string) {
  const normalizedKeyword = normalizeSearchText(keyword);

  if (!normalizedKeyword) {
    return false;
  }

  if (/^[a-z0-9.+#\s-]+$/.test(normalizedKeyword) && normalizedKeyword.length <= 3) {
    const escaped = normalizedKeyword.replace(/[.*+?^${}()|[\]\\]/g, "\\$&").replace(/\s+/g, "\\s+");
    return new RegExp(`(^|[^a-z0-9])${escaped}([^a-z0-9]|$)`).test(text);
  }

  return text.includes(normalizedKeyword);
}

function normalizeSearchText(value: string) {
  return value.trim().toLowerCase();
}
