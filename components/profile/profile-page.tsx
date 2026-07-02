"use client";

import {
  BadgeCheck,
  BookOpen,
  BriefcaseBusiness,
  Building2,
  ClipboardList,
  FileText,
  GraduationCap,
  Hammer,
  Loader2,
  Send,
  Sparkles,
  UserRound,
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import { useForm, type FieldErrors, type UseFormRegister } from "react-hook-form";
import { ResumeImportPanel } from "@/components/profile/resume-import-panel";
import { Button } from "@/components/ui/button";
import { generateMockAnalysis } from "@/lib/mock/analyze";
import { studentProfileFormSchema, normalizeProfileForm } from "@/lib/schemas/profile";
import {
  getOrCreateVisitorId,
  saveAnalysisStorageStatus,
  saveLatestAnalysisResultId,
  saveLatestProfile,
  saveMockAnalysisResult,
} from "@/lib/storage/analysis";
import { saveAnalysisToSupabase } from "@/lib/supabase/analysis";
import type { AnalysisResult } from "@/lib/types/analysis";
import type { AnalysisStorageStatus } from "@/lib/storage/analysis";
import type { StudentProfileFormValues, StudentProfileInput } from "@/lib/types/profile";

type AnalyzeApiResponse = {
  result: AnalysisResult;
  analysisResultId: string;
  source: AnalysisResult["source"];
  fallbackUsed: boolean;
  fallbackReason?: string;
  persisted: boolean;
};

const defaultValues: StudentProfileFormValues = {
  displayName: "",
  school: "",
  major: "",
  grade: "",
  targetCity: "",
  jobType: "实习",
  targetRoles: "",
  targetIndustry: "",
  programmingSkills: "",
  toolsSkills: "",
  softSkills: "",
  projectName: "",
  projectDescription: "",
  projectRole: "",
  projectTechStack: "",
  projectOutcome: "",
  internshipCompany: "",
  internshipRole: "",
  internshipDescription: "",
  internshipTechStack: "",
  internshipOutcome: "",
  resumeStatus: "",
  weeklyStudyHours: "10",
};

const skillGroups = [
  {
    title: "前端开发",
    skills: ["HTML", "CSS", "JavaScript", "TypeScript", "React", "Vue", "Next.js", "Tailwind CSS", "组件化开发", "响应式布局", "前端工程化"],
  },
  {
    title: "后端开发",
    skills: ["Java", "Python", "Node.js", "Spring Boot", "Express", "MySQL", "PostgreSQL", "Redis", "RESTful API"],
  },
  {
    title: "AI应用开发",
    skills: ["Python", "OpenAI API", "Prompt Engineering", "LangChain", "RAG", "Agent", "FastAPI", "向量数据库"],
  },
  {
    title: "数据分析",
    skills: ["SQL", "Pandas", "NumPy", "Tableau", "Power BI", "Excel"],
  },
  {
    title: "产品经理",
    skills: ["需求分析", "用户调研", "PRD", "竞品分析", "Figma"],
  },
  {
    title: "测试开发",
    skills: ["Postman", "JMeter", "Playwright", "Selenium", "自动化测试"],
  },
];

const gradeOptions = ["大一", "大二", "大三", "大四", "研一", "研二", "研三"];
const jobTypeOptions: StudentProfileFormValues["jobType"][] = ["实习", "校招"];

const demoProfileValues: StudentProfileFormValues = {
  displayName: "小林",
  school: "深圳大学",
  major: "软件工程",
  grade: "大三",
  targetCity: "深圳",
  jobType: "实习",
  targetRoles: "AI应用开发、前端开发",
  targetIndustry: "互联网 / AI 产品",
  programmingSkills: "Python、OpenAI API、LangChain、React、Next.js、TypeScript",
  toolsSkills: "Git、Vercel、Supabase、Figma",
  softSkills: "沟通协作、需求拆解、复盘总结",
  projectName: "NOVA 职业成长助手",
  projectDescription: "面向大学生求职场景，基于学生画像生成岗位方向、简历建议和学习路径。",
  projectRole: "负责学生画像表单、智能分析流程和结果展示页面。",
  projectTechStack: "Next.js、TypeScript、Tailwind CSS、智能分析服务",
  projectOutcome: "完成当前版本，支持画像填写、报告生成和历史记录展示。",
  internshipCompany: "校园 AI 实践项目组",
  internshipRole: "AI 产品开发实践成员",
  internshipDescription: "围绕大学生求职场景完成需求拆解、页面开发、智能分析流程设计和求职建议整理。",
  internshipTechStack: "Next.js、TypeScript、Tailwind CSS、智能分析服务、Supabase",
  internshipOutcome: "形成可部署版本，能够支撑首页介绍、画像填写、报告生成和历史记录展示。",
  resumeStatus: "项目经历有内容，但表达还不够量化，不知道如何突出 AI 应用开发能力。",
  weeklyStudyHours: "12",
};

export function ProfilePage() {
  const router = useRouter();
  const [profilePreview, setProfilePreview] = useState<StudentProfileInput | null>(null);
  const [submitMessage, setSubmitMessage] = useState<string | null>(null);
  const [programmingSkillText, setProgrammingSkillText] = useState(defaultValues.programmingSkills);
  const [selectedProgrammingSkills, setSelectedProgrammingSkills] = useState<string[]>([]);
  const {
    register,
    handleSubmit,
    setError,
    clearErrors,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm<StudentProfileFormValues>({
    defaultValues,
  });

  const programmingSkillsRegistration = register("programmingSkills");

  useEffect(() => {
    function handleFillDemoProfile() {
      fillDemoProfile();
    }

    function handleGenerateDemoProfile() {
      void generateDemoProfile();
    }

    window.addEventListener("nova:fill-demo-profile", handleFillDemoProfile);
    window.addEventListener("nova:generate-demo-profile", handleGenerateDemoProfile);

    return () => {
      window.removeEventListener("nova:fill-demo-profile", handleFillDemoProfile);
      window.removeEventListener("nova:generate-demo-profile", handleGenerateDemoProfile);
    };
  }, []);

  function syncProgrammingSkills(value: string) {
    setProgrammingSkillText(value);
    setSelectedProgrammingSkills(splitSkillText(value));
    setValue("programmingSkills", value, {
      shouldDirty: true,
      shouldTouch: true,
      shouldValidate: true,
    });
  }

  function toggleProgrammingSkill(skill: string) {
    const hasSkill = selectedProgrammingSkills.includes(skill);
    const nextSkills = hasSkill
      ? selectedProgrammingSkills.filter((item) => item !== skill)
      : [...selectedProgrammingSkills, skill];

    syncProgrammingSkills(formatSkillText(nextSkills));
  }

  function applyProfileDraft(values: StudentProfileFormValues, message?: string) {
    Object.entries(values).forEach(([field, value]) => {
      setValue(field as keyof StudentProfileFormValues, value, {
        shouldDirty: true,
        shouldTouch: true,
        shouldValidate: true,
      });
    });

    syncProgrammingSkills(values.programmingSkills);
    clearErrors();
    setProfilePreview(null);

    if (message) {
      setSubmitMessage(message);
    }
  }

  function fillDemoProfile() {
    applyProfileDraft(demoProfileValues, "NOVA 已填入一份示例画像，你可以直接点击生成职业成长方案。");
  }

  async function generateDemoProfile() {
    applyProfileDraft(demoProfileValues);
    await generateCareerPlan(demoProfileValues);
  }

  function handleResumeApply(values: StudentProfileFormValues) {
    applyProfileDraft(values, "NOVA 已从简历识别并填入画像，你可以检查后生成职业成长方案。");
  }

  async function handleResumeGenerate(values: StudentProfileFormValues) {
    applyProfileDraft(values);
    await generateCareerPlan(values);
  }

  async function onSubmit(values: StudentProfileFormValues) {
    await generateCareerPlan(values);
  }

  async function generateCareerPlan(values: StudentProfileFormValues) {
    clearErrors();
    setSubmitMessage(null);

    const parsed = studentProfileFormSchema.safeParse(values);

    if (!parsed.success) {
      parsed.error.issues.forEach((issue) => {
        const field = issue.path[0];

        if (typeof field === "string") {
          setError(field as keyof StudentProfileFormValues, {
            type: "manual",
            message: issue.message,
          });
        }
      });
      setProfilePreview(null);
      return;
    }

    const structuredProfile = normalizeProfileForm(parsed.data);

    try {
      const visitorId = getOrCreateVisitorId();
      saveLatestProfile(structuredProfile);
      const analysisResponse = await requestCareerAnalysis(structuredProfile, visitorId);
      const { analysisResult, storageStatus } = await persistAnalysisResult(
        structuredProfile,
        analysisResponse.result,
      );

      saveMockAnalysisResult(analysisResult);
      saveLatestAnalysisResultId(analysisResult.id);
      saveAnalysisStorageStatus(analysisResult.id, storageStatus);

      setProfilePreview(structuredProfile);
      setSubmitMessage(buildSubmitMessage(analysisResponse.fallbackUsed, storageStatus));
      router.push(`/result?id=${analysisResult.id}`);
    } catch (error) {
      try {
        const visitorId = getOrCreateVisitorId();
        const fallbackResult = generateMockAnalysis(structuredProfile, visitorId);
        const { analysisResult, storageStatus } = await persistAnalysisResult(structuredProfile, fallbackResult);

        saveLatestProfile(structuredProfile);
        saveMockAnalysisResult(analysisResult);
        saveLatestAnalysisResultId(analysisResult.id);
        saveAnalysisStorageStatus(analysisResult.id, storageStatus);
        setProfilePreview(structuredProfile);
        setSubmitMessage(buildSubmitMessage(true, storageStatus));
        router.push(`/result?id=${analysisResult.id}`);
      } catch {
        console.error("Local fallback failed.", error);
        setProfilePreview(null);
        setSubmitMessage("浏览器本地保存失败，请稍后重试。");
      }
    }
  }

  return (
    <main className="flex-1">
      <section className="mx-auto w-full max-w-6xl px-6 py-10 md:py-12">
        <div className="grid gap-6 lg:grid-cols-[0.9fr_1.6fr]">
          <aside className="tech-panel tech-grid h-fit rounded-lg p-6 text-white lg:sticky lg:top-24">
            <div className="relative inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-sm text-cyan-50">
              <span className="signal-dot" />
              <Sparkles className="h-4 w-4" />
              画像工作台
            </div>
            <h1 className="relative mt-6 text-3xl font-semibold leading-tight tracking-normal">
              填写学生画像，生成职业成长起点
            </h1>
            <p className="relative mt-4 text-sm leading-7 text-slate-300">
              这一步收集结构化信息：学校专业、目标岗位、技能能力、项目/实习经历和简历现状。后续会基于这份画像生成岗位匹配、简历建议和学习路径。
            </p>

            <div className="data-strip relative mt-6 h-2 rounded-full bg-white/10" />

            <div className="relative mt-8 grid gap-3">
              <ProfileSignal icon={GraduationCap} title="学生背景" text="用于判断当前阶段和求职场景" />
              <ProfileSignal icon={BriefcaseBusiness} title="岗位目标" text="用于收敛 3 个推荐方向" />
              <ProfileSignal icon={Hammer} title="项目与技能" text="用于提炼优势和能力短板" />
            </div>
          </aside>

          <form onSubmit={handleSubmit(onSubmit)} className="grid gap-5">
            <ResumeImportPanel
              disabled={isSubmitting}
              onApply={handleResumeApply}
              onGenerate={handleResumeGenerate}
            />

            <FormSection
              icon={UserRound}
              title="基本信息"
              description="先建立学生的基础背景，方便后续生成更贴近阶段的建议。"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="称呼" placeholder="例如：小林" field="displayName" register={register} errors={errors} />
                <TextField label="学校" placeholder="例如：深圳大学" field="school" register={register} errors={errors} />
                <TextField label="专业" placeholder="例如：软件工程" field="major" register={register} errors={errors} />
                <SelectField label="年级" field="grade" register={register} errors={errors} options={gradeOptions} />
              </div>
            </FormSection>

            <FormSection
              icon={BriefcaseBusiness}
              title="求职目标"
              description="明确当前求职场景和目标方向，后续岗位匹配会围绕这里展开。"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <SelectField label="求职类型" field="jobType" register={register} errors={errors} options={jobTypeOptions} />
                <TextField label="目标城市" placeholder="例如：深圳 / 广州 / 上海" field="targetCity" register={register} errors={errors} />
                <TextField
                  label="目标岗位方向"
                  placeholder="例如：前端开发、AI 应用开发、数据分析"
                  field="targetRoles"
                  register={register}
                  errors={errors}
                  className="md:col-span-2"
                />
                <TextField
                  label="期望行业"
                  placeholder="例如：互联网、AI 产品、企业服务"
                  field="targetIndustry"
                  register={register}
                  errors={errors}
                  className="md:col-span-2"
                />
              </div>
            </FormSection>

            <FormSection
              icon={BadgeCheck}
              title="技能能力"
              description="用逗号或换行分隔技能，方便后续转换为结构化画像。"
            >
              <div className="mb-5 rounded-lg border border-[#d4af37]/18 bg-[#d4af37]/[0.08] p-4">
                <div className="flex flex-col gap-1 md:flex-row md:items-end md:justify-between">
                  <div>
                    <p className="text-sm font-semibold text-foreground">技能标签助手</p>
                    <p className="mt-1 text-xs leading-5 text-muted">
                      点击标签会写入“编程 / 专业技能”，再次点击取消；仍可在下方继续自定义补充。
                    </p>
                  </div>
                  <span className="text-xs font-medium text-primary">{selectedProgrammingSkills.length} 项已选择</span>
                </div>

                {selectedProgrammingSkills.length > 0 ? (
                  <div className="mt-3 rounded-md border border-[#d4af37]/18 bg-black/20 px-3 py-2 text-xs leading-6 text-[#d9cfb2]">
                    <span className="font-semibold text-primary">已写入：</span>
                    {selectedProgrammingSkills.join("、")}
                  </div>
                ) : null}

                <div className="mt-4 grid gap-4 lg:grid-cols-2">
                  {skillGroups.map((group) => (
                    <div key={group.title} className="rounded-md border border-[#d4af37]/16 bg-black/20 p-3 shadow-sm">
                      <p className="text-xs font-semibold text-[#a9904a]">{group.title}</p>
                      <div className="mt-3 flex flex-wrap gap-2">
                        {group.skills.map((skill) => {
                          const selected = selectedProgrammingSkills.includes(skill);

                          return (
                            <button
                              key={`${group.title}-${skill}`}
                              type="button"
                              aria-pressed={selected}
                              onPointerDown={(event) => {
                                event.preventDefault();
                                toggleProgrammingSkill(skill);
                              }}
                              onClick={(event) => {
                                if (event.detail === 0) {
                                  toggleProgrammingSkill(skill);
                                }
                              }}
                              className={
                                selected
                                  ? "cursor-pointer rounded-full border border-primary bg-primary px-3 py-1.5 text-xs font-medium text-primary-foreground shadow-sm transition hover:bg-[#f2d675]"
                                  : "cursor-pointer rounded-full border border-[#d4af37]/18 bg-white/[0.045] px-3 py-1.5 text-xs font-medium text-[#cfc3a3] transition hover:border-primary hover:bg-[#d4af37]/10 hover:text-[#f8f1df]"
                              }
                            >
                              {skill}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="grid gap-4 md:grid-cols-2">
                <label>
                  <span className="text-sm font-medium text-foreground">编程 / 专业技能</span>
                  <textarea
                    className="mt-2 min-h-28 w-full resize-y rounded-md border border-border bg-black/25 px-3 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-[#6f6341] focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
                    placeholder="点击上方技能标签，或手动输入：TypeScript、React、Next.js、Python、SQL"
                    {...programmingSkillsRegistration}
                    value={programmingSkillText}
                    onChange={(event) => {
                      syncProgrammingSkills(event.target.value);
                    }}
                  />
                  <FieldError message={errors.programmingSkills?.message} />
                </label>
                <TextareaField
                  label="工具 / 平台能力"
                  placeholder="例如：Git、Figma、Vercel、Supabase、Notion"
                  field="toolsSkills"
                  register={register}
                  errors={errors}
                />
                <TextareaField
                  label="软技能"
                  placeholder="例如：沟通协作、需求拆解、英文阅读、复盘总结"
                  field="softSkills"
                  register={register}
                  errors={errors}
                  className="md:col-span-2"
                />
              </div>
            </FormSection>

            <FormSection
              icon={BookOpen}
              title="项目经历"
              description="优先填写最能代表你能力的一个项目，后续任务会基于它生成简历建议。"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <TextField label="项目名称" placeholder="例如：校园二手交易平台" field="projectName" register={register} errors={errors} />
                <TextField label="项目技术栈" placeholder="例如：Next.js、Tailwind、Supabase" field="projectTechStack" register={register} errors={errors} />
                <TextareaField
                  label="项目描述"
                  placeholder="项目解决了什么问题？主要功能是什么？"
                  field="projectDescription"
                  register={register}
                  errors={errors}
                  className="md:col-span-2"
                />
                <TextareaField
                  label="你的职责"
                  placeholder="你负责哪些模块？做了哪些关键实现？"
                  field="projectRole"
                  register={register}
                  errors={errors}
                />
                <TextareaField
                  label="项目结果"
                  placeholder="例如：完成课程项目、支持 50+ 测试用户、部署上线"
                  field="projectOutcome"
                  register={register}
                  errors={errors}
                />
              </div>
            </FormSection>

            <FormSection
              icon={Building2}
              title="实习经历"
              description="如果有实习、实验室、社团项目或真实业务实践，可以补充在这里；没有也可以留空。"
            >
              <div className="grid gap-4 md:grid-cols-2">
                <TextField
                  label="公司 / 组织"
                  placeholder="例如：校园 AI 实践项目组"
                  field="internshipCompany"
                  register={register}
                  errors={errors}
                />
                <TextField
                  label="岗位 / 角色"
                  placeholder="例如：AI 产品开发实践成员"
                  field="internshipRole"
                  register={register}
                  errors={errors}
                />
                <TextareaField
                  label="实习工作内容"
                  placeholder="你参与了什么业务或任务？负责哪些模块？"
                  field="internshipDescription"
                  register={register}
                  errors={errors}
                  className="md:col-span-2"
                />
                <TextField
                  label="使用技术 / 工具"
                  placeholder="例如：React、SQL、Figma、Postman"
                  field="internshipTechStack"
                  register={register}
                  errors={errors}
                />
                <TextareaField
                  label="实习成果"
                  placeholder="例如：完成某模块上线、提升处理效率、输出分析报告"
                  field="internshipOutcome"
                  register={register}
                  errors={errors}
                />
              </div>
            </FormSection>

            <FormSection
              icon={FileText}
              title="简历现状"
              description="描述你目前简历最不满意的地方，系统会在后续任务中给出改写方向。"
            >
              <div className="grid gap-4 md:grid-cols-[1.4fr_0.6fr]">
                <TextareaField
                  label="当前简历问题"
                  placeholder="例如：项目描述比较空泛，缺少量化结果，不知道怎么突出技术能力"
                  field="resumeStatus"
                  register={register}
                  errors={errors}
                />
                <TextField
                  label="每周可投入学习时间"
                  placeholder="例如：10"
                  field="weeklyStudyHours"
                  register={register}
                  errors={errors}
                />
              </div>
            </FormSection>

            <div className="surface-lift rounded-lg p-5">
              <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
                <div>
                  <p className="text-base font-semibold text-foreground">准备生成职业成长方案</p>
                  <p className="mt-1 text-sm text-muted">提交后会根据画像生成岗位方向、简历建议和学习路径；服务繁忙时也会先给出可查看的基础建议。</p>
                </div>
                <Button type="submit" className="gap-2" disabled={isSubmitting}>
                  {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  生成我的职业成长方案
                </Button>
              </div>

              {submitMessage ? (
                <div className="mt-4 rounded-md border border-[#d4af37]/22 bg-[#d4af37]/10 px-4 py-3 text-sm text-[#f2d675]">
                  {submitMessage}
                </div>
              ) : null}

              {profilePreview ? (
                <div className="mt-4 rounded-md border border-border bg-surface-soft p-4">
                  <div className="flex items-center gap-2 text-sm font-semibold text-foreground">
                    <ClipboardList className="h-4 w-4 text-primary" />
                    结构化画像预览
                  </div>
                  <dl className="mt-3 grid gap-3 text-sm md:grid-cols-2">
                    <PreviewItem label="目标方向" value={profilePreview.targetRoles.join("、")} />
                    <PreviewItem label="技能能力" value={profilePreview.skills.programming.join("、")} />
                    <PreviewItem label="项目经历" value={profilePreview.projects[0]?.name ?? "-"} />
                    <PreviewItem label="实习经历" value={profilePreview.internships?.[0]?.company ?? "-"} />
                    <PreviewItem label="每周学习" value={`${profilePreview.weeklyStudyHours} 小时`} />
                  </dl>
                </div>
              ) : null}
            </div>
          </form>
        </div>
      </section>
    </main>
  );
}

async function requestCareerAnalysis(profile: StudentProfileInput, visitorId: string): Promise<AnalyzeApiResponse> {
  const response = await fetch("/api/analyze", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ profile, visitorId }),
  });

  if (!response.ok) {
    throw new Error(`Analyze API failed: ${response.status}`);
  }

  const payload = (await response.json()) as AnalyzeApiResponse;

  if (!payload.result?.id) {
    throw new Error("Analyze API returned invalid result.");
  }

  return payload;
}

async function persistAnalysisResult(profile: StudentProfileInput, result: AnalysisResult) {
  try {
    const remoteResult = await saveAnalysisToSupabase(profile, result);

    if (remoteResult) {
      return {
        analysisResult: remoteResult,
        storageStatus: "cloud" as AnalysisStorageStatus,
      };
    }
  } catch (error) {
    console.warn("Supabase browser save failed; using local history fallback.", error);
  }

  return {
    analysisResult: result,
    storageStatus: "local" as AnalysisStorageStatus,
  };
}

function buildSubmitMessage(fallbackUsed: boolean, storageStatus: AnalysisStorageStatus) {
  if (fallbackUsed && storageStatus === "cloud") {
    return "分析服务响应较慢，已生成基础建议并保存到云端历史记录。";
  }

  if (fallbackUsed) {
    return "分析服务响应较慢，已生成基础建议，并使用本地历史记录兜底。";
  }

  if (storageStatus === "cloud") {
    return "职业成长方案已生成，并保存到云端历史记录。";
  }

  return "职业成长方案已生成，并保存到本地历史记录兜底。";
}

function splitSkillText(value = "") {
  const uniqueSkills = new Set<string>();

  value
    .split(/[,，、\n]/)
    .map((item) => item.trim())
    .filter(Boolean)
    .forEach((item) => uniqueSkills.add(item));

  return Array.from(uniqueSkills);
}

function formatSkillText(skills: string[]) {
  return skills.join("、");
}

function ProfileSignal({
  icon: Icon,
  title,
  text,
}: {
  icon: typeof GraduationCap;
  title: string;
  text: string;
}) {
  return (
    <div className="rounded-md border border-white/10 bg-white/10 p-4">
      <div className="flex items-center gap-3">
        <div className="flex h-9 w-9 items-center justify-center rounded-md bg-[#d4af37] text-[#151006]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <p className="text-sm font-semibold">{title}</p>
          <p className="mt-1 text-xs text-slate-300">{text}</p>
        </div>
      </div>
    </div>
  );
}

function FormSection({
  icon: Icon,
  title,
  description,
  children,
}: {
  icon: typeof UserRound;
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  return (
    <section className="surface-lift rounded-lg p-5 md:p-6">
      <div className="mb-5 flex gap-4">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-[#d4af37] text-[#151006]">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-foreground">{title}</h2>
          <p className="mt-1 text-sm leading-6 text-muted">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

type FieldName = keyof StudentProfileFormValues;

function TextField({
  label,
  placeholder,
  field,
  register,
  errors,
  className,
}: {
  label: string;
  placeholder: string;
  field: FieldName;
  register: UseFormRegister<StudentProfileFormValues>;
  errors: FieldErrors<StudentProfileFormValues>;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="text-sm font-medium text-foreground">{label}</span>
      <input
        className="mt-2 min-h-11 w-full rounded-md border border-border bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition placeholder:text-[#6f6341] focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
        placeholder={placeholder}
        {...register(field)}
      />
      <FieldError message={errors[field]?.message} />
    </label>
  );
}

function SelectField({
  label,
  field,
  options,
  register,
  errors,
}: {
  label: string;
  field: FieldName;
  options: string[];
  register: UseFormRegister<StudentProfileFormValues>;
  errors: FieldErrors<StudentProfileFormValues>;
}) {
  return (
    <label>
      <span className="text-sm font-medium text-foreground">{label}</span>
      <select
        className="mt-2 min-h-11 w-full rounded-md border border-border bg-black/25 px-3 py-2 text-sm text-foreground outline-none transition focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
        {...register(field)}
      >
        <option value="">请选择</option>
        {options.map((option) => (
          <option key={option} value={option}>
            {option}
          </option>
        ))}
      </select>
      <FieldError message={errors[field]?.message} />
    </label>
  );
}

function TextareaField({
  label,
  placeholder,
  field,
  register,
  errors,
  className,
}: {
  label: string;
  placeholder: string;
  field: FieldName;
  register: UseFormRegister<StudentProfileFormValues>;
  errors: FieldErrors<StudentProfileFormValues>;
  className?: string;
}) {
  return (
    <label className={className}>
      <span className="text-sm font-medium text-foreground">{label}</span>
      <textarea
        className="mt-2 min-h-28 w-full resize-y rounded-md border border-border bg-black/25 px-3 py-3 text-sm leading-6 text-foreground outline-none transition placeholder:text-[#6f6341] focus:border-primary focus:ring-2 focus:ring-[#d4af37]/20"
        placeholder={placeholder}
        {...register(field)}
      />
      <FieldError message={errors[field]?.message} />
    </label>
  );
}

function FieldError({ message }: { message?: string }) {
  if (!message) {
    return null;
  }

  return <p className="mt-2 text-xs font-medium text-red-600">{message}</p>;
}

function PreviewItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs text-muted">{label}</dt>
      <dd className="mt-1 font-medium text-foreground">{value || "-"}</dd>
    </div>
  );
}
