import { Code2, MessageCircle, User, UserCheck, Wand2 } from "lucide-react"

export const INTERVIEW_TYPES = [
  {
    id: "personalized",
    name: "Resume & JD",
    description: "Tailored to your profile",
    icon: UserCheck,
    color: "indigo",
    bgClass: "bg-indigo-50 dark:bg-indigo-950/50",
    textClass: "text-indigo-600 dark:text-indigo-400",
    borderClass: "border-indigo-200 dark:border-indigo-800",
  },
  {
    id: "custom-instructions",
    name: "Personalized",
    description: "Your rules, your interview",
    icon: Wand2,
    color: "violet",
    bgClass: "bg-violet-50 dark:bg-violet-950/50",
    textClass: "text-violet-600 dark:text-violet-400",
    borderClass: "border-violet-200 dark:border-violet-800",
  },
  {
    id: "topic-based",
    name: "Topic-Based",
    description: "Pick a topic & difficulty",
    icon: Code2,
    color: "blue",
    bgClass: "bg-blue-50 dark:bg-blue-950/50",
    textClass: "text-blue-600 dark:text-blue-400",
    borderClass: "border-blue-200 dark:border-blue-800",
  },
  {
    id: "behavioral",
    name: "Behavioral",
    description: "STAR method & soft skills",
    icon: MessageCircle,
    color: "green",
    bgClass: "bg-green-50 dark:bg-green-950/50",
    textClass: "text-green-600 dark:text-green-400",
    borderClass: "border-green-200 dark:border-green-800",
  },
  {
    id: "avatar",
    name: "Avatar",
    description: "Face-to-face with an AI interviewer",
    icon: User,
    color: "fuchsia",
    bgClass: "bg-fuchsia-50 dark:bg-fuchsia-950/50",
    textClass: "text-fuchsia-600 dark:text-fuchsia-400",
    borderClass: "border-fuchsia-200 dark:border-fuchsia-800",
  },
] as const

export type InterviewTypeId = (typeof INTERVIEW_TYPES)[number]["id"]
