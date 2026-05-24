"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion"
import { motion } from "framer-motion"
import { cn } from "@/lib/utils"
import { getLatestInterviewPrep } from "@/lib/api"
import type { InterviewPrepItem } from "@/types/api"
import {
  Search,
  BookOpen,
  Lightbulb,
  FileText,
  Award,
  Zap,
  Loader2,
  AlertCircle,
} from "lucide-react"

// Fallback Q&A samples (used if API fails or no data available)
const fallbackQuestionsData: InterviewPrepItem[] = [
  {
    id: 1,
    category: "Technical",
    question: "How does quicksort partition the array and what is its average time complexity?",
    answer: "Quicksort picks a pivot, partitions items into less/greater halves in O(n), then recurses. Average complexity is O(n log n); worst case O(n\u00b2) if partitions are highly unbalanced.",
    source: "https://www.geeksforgeeks.org/quick-sort/"
  },
  {
    id: 2,
    category: "Behavioral",
    question: "Tell me about a time you disagreed with a teammate. What did you do?",
    answer: "Use STAR: Situation\u2014scope disagreement. Task\u2014align on a design. Action\u2014drafted a short RFC, ran a 30-minute review, compared options with data. Result\u2014simpler design chosen and shipped on time; kept the RFC template for reuse.",
    source: "https://www.indeed.com/career-advice/interviewing/star-method"
  },
  {
    id: 3,
    category: "Technical",
    question: "Design a URL shortener. What components are required and how do you scale it?",
    answer: "Key parts: ID generation (base62/Snowflake), store short\u2192long mapping, HTTP redirects, collision avoidance, caching for hot keys, analytics. Scale via horizontal web tiers, sharded/replicated storage, CDN for redirects, and background cleanup workers.",
    source: "https://roadmap.sh/guides/system-design-interview"
  },
  {
    id: 4,
    category: "Soft Skills",
    question: "How do you handle clarifying questions when requirements are vague?",
    answer: "State assumptions, ask targeted questions on users, scale, constraints, and success metrics, then restate the refined problem to align stakeholders and reduce rework.",
    source: "https://www.interviewbit.com/soft-skills-interview-questions/"
  }
]

// Quick preparation tips (kept concise and actionable)
const quickTips = [
  {
    title: "Research the Company",
    description: "Review mission, product, and recent launches to tailor your answers.",
    icon: Search
  },
  {
    title: "Practice Core Stories",
    description: "Prepare 4\u20136 STAR stories covering impact, conflict, ownership, and learning.",
    icon: FileText
  },
  {
    title: "Clarify Requirements",
    description: "For system/tech questions, restate scope, constraints, and trade-offs first.",
    icon: Award
  },
  {
    title: "Timebox Practice",
    description: "Simulate interviews; 45\u201360 minutes with feedback after each session.",
    icon: Zap
  }
]

export default function PreparationPage() {
  const [questionsData, setQuestionsData] = useState<InterviewPrepItem[]>([])
  const [isLoadingQuestions, setIsLoadingQuestions] = useState(true)
  const [questionsError, setQuestionsError] = useState<string | null>(null)
  const [prepStatus, setPrepStatus] = useState<string | null>(null)
  const pollingRef = useRef<ReturnType<typeof setInterval> | null>(null)

  const stopPolling = useCallback(() => {
    if (pollingRef.current) {
      clearInterval(pollingRef.current)
      pollingRef.current = null
    }
  }, [])

  const fetchInterviewPrep = useCallback(async (isPolling = false) => {
    if (!isPolling) setIsLoadingQuestions(true)
    setQuestionsError(null)
    try {
      const response = await getLatestInterviewPrep()
      const record = response.data?.record

      if (response.success && record) {
        setPrepStatus(record.status)

        if (record.status === "COMPLETED" && record.items?.length > 0) {
          setQuestionsData(record.items)
          stopPolling()
        } else if (record.status === "PROCESSING" || record.status === "PENDING") {
          // Keep polling — don't overwrite existing data if we have some
          if (!isPolling) setQuestionsData([])
        } else if (record.status === "FAILED") {
          setQuestionsData(fallbackQuestionsData)
          setQuestionsError(record.error || "Q&A generation failed. Showing sample questions.")
          stopPolling()
        } else {
          setQuestionsData(fallbackQuestionsData)
          setQuestionsError("No interview prep data available. Showing sample questions.")
          stopPolling()
        }
      } else {
        setPrepStatus(null)
        setQuestionsData(fallbackQuestionsData)
        setQuestionsError("No interview prep data available. Update your job description in Settings to generate personalized Q&A.")
        stopPolling()
      }
    } catch (err) {
      console.error("Failed to fetch interview prep:", err)
      if (!isPolling) {
        setQuestionsData(fallbackQuestionsData)
        setQuestionsError("Failed to load interview prep. Showing sample questions.")
      }
      stopPolling()
    } finally {
      if (!isPolling) setIsLoadingQuestions(false)
    }
  }, [stopPolling])

  useEffect(() => {
    fetchInterviewPrep()
    return () => stopPolling()
  }, [fetchInterviewPrep, stopPolling])

  // Start polling when status is PROCESSING or PENDING
  useEffect(() => {
    if (prepStatus === "PROCESSING" || prepStatus === "PENDING") {
      stopPolling()
      pollingRef.current = setInterval(() => fetchInterviewPrep(true), 5000)
    }
    return () => stopPolling()
  }, [prepStatus, fetchInterviewPrep, stopPolling])

  const isGenerating = prepStatus === "PROCESSING" || prepStatus === "PENDING"

  // Filter questions for Q&A section
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedTopic, setSelectedTopic] = useState("all")

  const filteredQuestions = questionsData.filter(q => {
    const matchesSearch =
      q.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      q.answer.toLowerCase().includes(searchQuery.toLowerCase())
    const matchesTopic =
      selectedTopic === "all" || q.category.toLowerCase() === selectedTopic.toLowerCase()
    return matchesSearch && matchesTopic
  })

  // Get unique categories from questions data
  const topics = ["all", ...Array.from(new Set(questionsData.map(q => q.category)))]

  return (
    <div className="flex-1 flex flex-col overflow-y-auto">
      <div className="max-w-7xl mx-auto space-y-4 lg:space-y-6 p-4 lg:p-6">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="flex-1">
            <div className="inline-flex items-center gap-2 bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-3 py-1 rounded-full text-xs font-medium mb-2">
              <BookOpen className="w-3.5 h-3.5" />
              Learning Hub
            </div>
            <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-white">Interview Preparation</h1>
            <p className="text-slate-600 dark:text-slate-300 mt-1 text-sm lg:text-base">Comprehensive study materials and resources to ace your interviews</p>
          </div>
        </div>

        {/* Quick Tips */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
        >
          <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/50 dark:to-indigo-950/50 border-blue-200 dark:border-blue-800">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-white">
                <Lightbulb className="w-5 h-5 text-blue-600" />
                Quick Preparation Tips
              </CardTitle>
              <CardDescription className="dark:text-slate-400">Essential tips to boost your interview success rate</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {quickTips.map((tip, index) => (
                  <div key={index} className="flex items-start gap-3 p-3 bg-white/50 dark:bg-slate-800/50 rounded-lg">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/50 rounded-lg flex items-center justify-center flex-shrink-0">
                      <tip.icon className="w-4 h-4 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-semibold text-slate-800 dark:text-white text-sm">{tip.title}</h4>
                      <p className="text-xs text-slate-600 dark:text-slate-300 mt-1">{tip.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Questions & Answers Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
        >
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-slate-800 dark:text-white">
                <FileText className="w-5 h-5 text-blue-600" />
                Interview Questions & Answers
              </CardTitle>
              <CardDescription className="dark:text-slate-400">
                Study common interview questions with detailed explanations
              </CardDescription>
            </CardHeader>
            <CardContent>
              {questionsError && (
                <div className={cn(
                  "mb-4 p-3 rounded-md text-sm flex items-start gap-2",
                  prepStatus === "FAILED"
                    ? "bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-700 text-red-700 dark:text-red-300"
                    : "bg-amber-50 dark:bg-amber-900/30 border border-amber-200 dark:border-amber-700 text-amber-700 dark:text-amber-300"
                )}>
                  <AlertCircle className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <span>{questionsError}</span>
                </div>
              )}

              {isLoadingQuestions ? (
                <div className="flex items-center justify-center py-12">
                  <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-slate-600 dark:text-slate-300">Loading interview questions...</p>
                  </div>
                </div>
              ) : isGenerating ? (
                <div className="flex items-center justify-center py-16">
                  <div className="text-center max-w-md">
                    <Loader2 className="w-10 h-10 text-blue-600 animate-spin mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-white mb-2">
                      Generating Your Personalized Q&A
                    </h3>
                    <p className="text-slate-600 dark:text-slate-300 text-sm">
                      Our AI is analyzing your resume and job description to create tailored interview questions. This usually takes 15–30 seconds.
                    </p>
                  </div>
                </div>
              ) : (
                <>
                  <div className="flex flex-col sm:flex-row gap-4 mb-6">
                    <div className="flex-1 relative">
                      <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400 dark:text-slate-500 w-4 h-4" />
                      <Input
                        placeholder="Search questions..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-10"
                      />
                    </div>
                    <Select value={selectedTopic} onValueChange={setSelectedTopic}>
                      <SelectTrigger className="sm:w-[200px]">
                        <SelectValue placeholder="Filter by topic" />
                      </SelectTrigger>
                      <SelectContent>
                        {topics.map(topic => (
                          <SelectItem key={topic} value={topic}>
                            {topic === "all" ? "All" : topic}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {filteredQuestions.length === 0 ? (
                    <div className="text-center py-12">
                      <p className="text-slate-600 dark:text-slate-300">No questions found matching your search criteria.</p>
                    </div>
                  ) : (
                    <Accordion type="single" collapsible className="w-full">
                      {filteredQuestions.map((item) => (
                        <AccordionItem key={item.id} value={`item-${item.id}`}>
                          <AccordionTrigger className="hover:no-underline">
                            <div className="flex items-start text-left w-full">
                              <span className="bg-blue-100 dark:bg-blue-900/50 text-blue-700 dark:text-blue-300 px-2 py-1 rounded text-xs font-semibold mr-3 mt-0.5 flex-shrink-0">
                                {item.category}
                              </span>
                              <span className="flex-1">{item.question}</span>
                            </div>
                          </AccordionTrigger>
                          <AccordionContent>
                            <div className="space-y-3 pt-2">
                              <p className="text-slate-700 dark:text-slate-300 leading-relaxed">{item.answer}</p>
                            </div>
                          </AccordionContent>
                        </AccordionItem>
                      ))}
                    </Accordion>
                  )}
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </div>
  )
}
