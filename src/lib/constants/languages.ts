import type { InterviewLanguage } from "@/types/api"

export interface LanguageOption {
  value: InterviewLanguage
  label: string
  nativeLabel: string
  description: string
}

export const INTERVIEW_LANGUAGES: LanguageOption[] = [
  {
    value: "english",
    label: "English",
    nativeLabel: "English",
    description: "Conduct the interview in English",
  },
  {
    value: "urdu",
    label: "Urdu",
    nativeLabel: "اردو",
    description: "Speak in Urdu, transcript in Nastaliq script",
  },
  {
    value: "roman_urdu",
    label: "Roman Urdu",
    nativeLabel: "Roman Urdu",
    description: "Speak in Urdu, transcript in Latin script",
  },
]

export const isUrduLanguage = (language?: string): boolean =>
  language === "urdu" || language === "roman_urdu"

export const isNastaliqLanguage = (language?: string): boolean =>
  language === "urdu"
