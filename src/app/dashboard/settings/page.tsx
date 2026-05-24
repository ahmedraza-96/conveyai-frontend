"use client"

import { useState, useEffect, useRef } from "react"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { motion } from "framer-motion"
import {
  Upload,
  FileText,
  Briefcase,
  Save,
  User,
  Mail,
  AtSign,
  Languages,
  Mic2,
  Play,
  Pause,
  Check,
} from "lucide-react"
import { getUserProfile, updateUserProfile } from "@/lib/api"
import type { InterviewLanguage, UserProfileData } from "@/types/api"
import { INTERVIEW_LANGUAGES } from "@/lib/constants/languages"
import { VOICE_OPTIONS, getVoiceSampleUrl } from "@/lib/constants/voices"

export default function SettingsPage() {
  const router = useRouter()
  const [isLoading, setIsLoading] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [profile, setProfile] = useState<UserProfileData | null>(null)
  const [activeSection, setActiveSection] = useState<"info" | "resume" | "jd">("info")
  const [formData, setFormData] = useState<{
    name: string
    username: string
    email: string
    jobDescription: string
    preferredLanguage: InterviewLanguage
    preferredVoiceId: string
  }>({
    name: "",
    username: "",
    email: "",
    jobDescription: "",
    preferredLanguage: "english",
    preferredVoiceId: "",
  })
  const [resumeFile, setResumeFile] = useState<File | null>(null)
  const [resumeFileName, setResumeFileName] = useState<string>("")
  const [resumeUrl, setResumeUrl] = useState<string>("")
  const [playingVoiceId, setPlayingVoiceId] = useState<string | null>(null)
  const audioRef = useRef<HTMLAudioElement | null>(null)

  // Check authentication and fetch user profile on component mount
  useEffect(() => {
    const token = localStorage.getItem("authToken")
    console.log("Settings auth check - token:", token ? "present" : "missing") // Debug log
    if (!token) {
      router.push("/login")
      return
    }
    fetchUserProfile()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const fetchUserProfile = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const response = await getUserProfile()
      if (response.success && response.data) {
        setProfile(response.data)
        setFormData({
          name: response.data.name,
          username: response.data.username,
          email: response.data.email,
          jobDescription: response.data.jobDescription,
          preferredLanguage: response.data.preferredLanguage || "english",
          preferredVoiceId: response.data.preferredVoiceId || "",
        })
        // Extract filename and URL from resume if available
        setResumeUrl(response.data.resume || "")
        const resumeFileName = response.data.resume
          ? response.data.resume.split('/').pop()?.split('?')[0] || ""
          : ""
        setResumeFileName(resumeFileName)
      } else {
        setError("Failed to load profile data")
      }
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : "Failed to load profile"
      // Check if it's an authentication error (401)
      const isAuthError =
        (err instanceof Error && 'status' in err && (err as Error & { status?: number }).status === 401) ||
        errorMessage.includes("401") ||
        errorMessage.includes("Unauthorized")

      if (isAuthError) {
        router.push("/login")
        return
      }
      // For other errors, just display them without redirecting
      setError(errorMessage)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setSuccess(null)
    setIsSaving(true)

    // Check if any changes were made
    const hasChanges =
      formData.name !== profile?.name ||
      formData.username !== profile?.username ||
      formData.email !== profile?.email ||
      formData.jobDescription !== profile?.jobDescription ||
      formData.preferredLanguage !== (profile?.preferredLanguage || "english") ||
      formData.preferredVoiceId !== (profile?.preferredVoiceId || "") ||
      resumeFile !== null

    if (!hasChanges) {
      setError("No changes detected")
      setIsSaving(false)
      return
    }

    try {
      const updates: {
        name?: string
        username?: string
        email?: string
        jobDescription?: string
        resume?: File
        preferredLanguage?: InterviewLanguage
        preferredVoiceId?: string
      } = {}

      // Only include fields that changed
      if (formData.name !== profile?.name) updates.name = formData.name
      if (formData.username !== profile?.username) updates.username = formData.username
      if (formData.email !== profile?.email) updates.email = formData.email
      if (formData.jobDescription !== profile?.jobDescription) updates.jobDescription = formData.jobDescription
      if (formData.preferredLanguage !== (profile?.preferredLanguage || "english")) {
        updates.preferredLanguage = formData.preferredLanguage
      }
      if (formData.preferredVoiceId !== (profile?.preferredVoiceId || "")) {
        updates.preferredVoiceId = formData.preferredVoiceId
      }
      if (resumeFile) updates.resume = resumeFile

      const response = await updateUserProfile(updates)

      if (response.success) {
        const jdOrResumeChanged = updates.jobDescription !== undefined || updates.resume !== undefined
        setSuccess(
          jdOrResumeChanged
            ? "Profile updated successfully! Your interview preparation Q&A is being regenerated based on your updated profile. Visit the Pre-Interview Prep page to see your personalized questions."
            : "Profile updated successfully!"
        )
        // Refresh profile data
        await fetchUserProfile()
        setResumeFile(null) // Clear the file input
      } else {
        setError(response.message || "Failed to update profile")
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update profile")
    } finally {
      setIsSaving(false)
    }
  }

  const handlePlayVoice = (voiceId: string, sampleUrl: string) => {
    if (playingVoiceId === voiceId) {
      audioRef.current?.pause()
      setPlayingVoiceId(null)
      return
    }
    if (audioRef.current) {
      audioRef.current.pause()
    }
    const audio = new Audio(sampleUrl)
    audio.onended = () => setPlayingVoiceId(null)
    audio.onerror = () => {
      setPlayingVoiceId(null)
      setError(
        "Voice preview is unavailable. Set ELEVENLABS_API_KEY (and AZURE_TTS_KEY/REGION for Urdu voices) in the backend .env to enable previews.",
      )
    }
    audioRef.current = audio
    setPlayingVoiceId(voiceId)
    setError(null)
    audio.play().catch(() => {
      setPlayingVoiceId(null)
      setError(
        "Voice preview is unavailable. Set ELEVENLABS_API_KEY (and AZURE_TTS_KEY/REGION for Urdu voices) in the backend .env to enable previews.",
      )
    })
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setResumeFile(file)
      setResumeFileName(file.name)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-indigo-950 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-slate-600 dark:text-slate-300">Loading your profile...</p>
        </div>
      </div>
    )
  }

  const sections = [
    { id: "info" as const, label: "Basic Info", icon: User },
    { id: "resume" as const, label: "Resume", icon: FileText },
    { id: "jd" as const, label: "Job Description", icon: Briefcase },
  ]

  return (
      <div className="flex-1 flex flex-col overflow-hidden">
        <div className="flex-1 overflow-auto p-4 lg:p-6">
          <div className="max-w-full mx-auto space-y-6">
            {/* Header */}
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3 }}
            >
              <h1 className="text-2xl lg:text-3xl font-bold text-slate-800 dark:text-white mb-1">Settings</h1>
              <p className="text-slate-600 dark:text-slate-300 text-sm">Manage your profile, resume, and job description</p>
            </motion.div>

            {/* Status Messages */}
            {error && (
              <div className="p-3 rounded-md bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 text-sm">
                {error}
              </div>
            )}
            {success && (
              <div className="p-3 rounded-md bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 text-sm">
                {success}
              </div>
            )}

            {/* Sub-section tabs */}
            <div className="flex gap-2 border-b border-slate-200 dark:border-slate-700">
              {sections.map((section) => {
                const Icon = section.icon
                return (
                  <button
                    key={section.id}
                    onClick={() => setActiveSection(section.id)}
                    className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition-colors -mb-px ${
                      activeSection === section.id
                        ? "border-blue-600 text-blue-600 dark:text-blue-400 dark:border-blue-400"
                        : "border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-700 dark:hover:text-slate-300 hover:border-slate-300 dark:hover:border-slate-600"
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    {section.label}
                  </button>
                )
              })}
            </div>

            <form onSubmit={handleSubmit}>
              {/* Basic Info Section */}
              {activeSection === "info" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 lg:p-8 space-y-6">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                          <Label htmlFor="name" className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-2">
                            <User className="w-4 h-4" />
                            Full Name
                          </Label>
                          <Input
                            id="name"
                            placeholder="John Doe"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            required
                            disabled={isSaving}
                            className="h-12 border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-blue-500"
                          />
                        </div>
                        <div className="space-y-2">
                          <Label htmlFor="username" className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-2">
                            <AtSign className="w-4 h-4" />
                            Username
                          </Label>
                          <Input
                            id="username"
                            placeholder="johndoe"
                            value={formData.username}
                            onChange={(e) => setFormData({ ...formData, username: e.target.value })}
                            required
                            disabled={isSaving}
                            className="h-12 border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-blue-500"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="email" className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-2">
                          <Mail className="w-4 h-4" />
                          Email
                        </Label>
                        <Input
                          id="email"
                          type="email"
                          placeholder="john@example.com"
                          value={formData.email}
                          onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                          required
                          disabled={isSaving}
                          className="h-12 border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-blue-500"
                        />
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="preferredLanguage" className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-2">
                          <Languages className="w-4 h-4" />
                          Preferred interview language
                        </Label>
                        <Select
                          value={formData.preferredLanguage}
                          onValueChange={(value) =>
                            setFormData({ ...formData, preferredLanguage: value as InterviewLanguage })
                          }
                          disabled={isSaving}
                        >
                          <SelectTrigger id="preferredLanguage" className="h-12 border-slate-300 dark:border-slate-600">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            {INTERVIEW_LANGUAGES.map((lang) => (
                              <SelectItem key={lang.value} value={lang.value}>
                                <span className="font-medium">{lang.label}</span>
                                {lang.nativeLabel !== lang.label && (
                                  <span className="ml-2 text-slate-500">({lang.nativeLabel})</span>
                                )}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Default language for new practice sessions. You can override this per session. Feedback is always shown in English.
                        </p>
                      </div>
                      <div className="space-y-3">
                        <Label className="text-slate-700 dark:text-slate-200 font-semibold flex items-center gap-2">
                          <Mic2 className="w-4 h-4" />
                          Interviewer voice
                        </Label>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                          {VOICE_OPTIONS.map((voice) => {
                            const isSelected = formData.preferredVoiceId === voice.id
                            const isPlaying = playingVoiceId === voice.id
                            return (
                              <div
                                key={voice.id}
                                role="button"
                                tabIndex={0}
                                onClick={() =>
                                  setFormData({ ...formData, preferredVoiceId: voice.id })
                                }
                                onKeyDown={(e) => {
                                  if (e.key === "Enter" || e.key === " ") {
                                    e.preventDefault()
                                    setFormData({ ...formData, preferredVoiceId: voice.id })
                                  }
                                }}
                                className={`relative flex items-center gap-3 p-3 rounded-lg border-2 cursor-pointer transition-all ${
                                  isSelected
                                    ? "border-blue-500 bg-blue-50/60 dark:bg-blue-900/20"
                                    : "border-slate-200 dark:border-slate-700 hover:border-slate-300 dark:hover:border-slate-600"
                                }`}
                              >
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation()
                                    handlePlayVoice(voice.id, getVoiceSampleUrl(voice.id))
                                  }}
                                  className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-600 to-indigo-600 text-white flex items-center justify-center flex-shrink-0 hover:from-blue-700 hover:to-indigo-700 transition-all shadow-sm"
                                  aria-label={isPlaying ? "Pause sample" : "Play sample"}
                                >
                                  {isPlaying ? (
                                    <Pause className="w-4 h-4" />
                                  ) : (
                                    <Play className="w-4 h-4 ml-0.5" />
                                  )}
                                </button>
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-center gap-2">
                                    <span className="text-sm font-semibold text-slate-800 dark:text-white">
                                      {voice.label}
                                    </span>
                                    <span className="text-[10px] uppercase tracking-wide text-slate-500 dark:text-slate-400">
                                      {voice.gender === "female" ? "F" : "M"}
                                    </span>
                                  </div>
                                  <div className="text-xs text-slate-500 dark:text-slate-400 truncate">
                                    {voice.accent} · {voice.style}
                                  </div>
                                </div>
                                {isSelected && (
                                  <div className="w-5 h-5 rounded-full bg-blue-600 text-white flex items-center justify-center flex-shrink-0">
                                    <Check className="w-3 h-3" />
                                  </div>
                                )}
                              </div>
                            )
                          })}
                        </div>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Pakistani Urdu voices (Uzma, Asad) are used automatically when an interview is in Urdu or Roman Urdu.
                        </p>
                      </div>
                      <Button
                        type="submit"
                        disabled={isSaving}
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
                      >
                        {isSaving ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                            Saving...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Save className="w-5 h-5" />
                            Save Changes
                          </div>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Resume Section */}
              {activeSection === "resume" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 lg:p-8 space-y-4">
                      <div className="flex items-center justify-between">
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          {resumeUrl ? "Your current resume is shown below." : "Upload your resume to get started."}
                        </p>
                        <div>
                          <input
                            id="resume"
                            type="file"
                            accept=".pdf,.doc,.docx"
                            onChange={handleFileChange}
                            disabled={isSaving}
                            className="hidden"
                          />
                          <label
                            htmlFor="resume"
                            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 hover:bg-blue-100 dark:hover:bg-blue-900/50 rounded-lg cursor-pointer transition-colors"
                          >
                            <Upload className="w-4 h-4" />
                            {resumeUrl ? "Update Resume" : "Upload Resume"}
                          </label>
                        </div>
                      </div>

                      {resumeFile && (
                        <div className="flex items-center justify-between p-3 bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-800 rounded-lg">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-green-600" />
                            <span className="text-sm text-green-700 dark:text-green-400 font-medium">New resume selected: {resumeFileName}</span>
                          </div>
                          <Button
                            type="submit"
                            disabled={isSaving}
                            size="sm"
                            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
                          >
                            {isSaving ? (
                              <><div className="animate-spin rounded-full h-3 w-3 border-b-2 border-white mr-2" />Saving...</>
                            ) : (
                              <><Save className="w-3.5 h-3.5 mr-2" />Save</>
                            )}
                          </Button>
                        </div>
                      )}

                      {resumeUrl && !resumeFile ? (
                        <div className="rounded-lg overflow-hidden border border-slate-200 dark:border-slate-700">
                          <iframe
                            src={`https://docs.google.com/gview?url=${encodeURIComponent(resumeUrl)}&embedded=true`}
                            className="w-full h-[calc(100vh-300px)] min-h-[400px]"
                            title="Your Resume"
                          />
                        </div>
                      ) : !resumeFile && (
                        <div className="flex flex-col items-center justify-center py-20 border-2 border-dashed border-slate-300 dark:border-slate-600 rounded-lg">
                          <FileText className="w-12 h-12 text-slate-400 mb-3" />
                          <p className="text-sm text-slate-500 dark:text-slate-400">No resume uploaded yet</p>
                          <p className="text-xs text-slate-400 dark:text-slate-500 mt-1">Upload a PDF, DOC, or DOCX file</p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </motion.div>
              )}

              {/* Job Description Section */}
              {activeSection === "jd" && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ duration: 0.2 }}
                >
                  <Card className="shadow-lg border-0 bg-white/80 dark:bg-slate-800/80 backdrop-blur-sm">
                    <CardContent className="p-6 lg:p-8 space-y-4">
                      <p className="text-sm text-slate-500 dark:text-slate-400">
                        This helps personalize your interview preparation and practice sessions.
                      </p>
                      <textarea
                        id="jobDescription"
                        placeholder="Paste the full job description you're preparing for..."
                        value={formData.jobDescription}
                        onChange={(e) => setFormData({ ...formData, jobDescription: e.target.value })}
                        required
                        disabled={isSaving}
                        className="w-full px-4 py-3 rounded-md border border-slate-300 dark:border-slate-600 focus:border-blue-500 focus:ring-2 focus:ring-blue-500 focus:ring-offset-0 resize-y text-sm text-slate-800 dark:text-white dark:bg-slate-700/50 placeholder:text-slate-400 dark:placeholder:text-slate-500 disabled:opacity-50 disabled:cursor-not-allowed h-[calc(100vh-380px)] min-h-[300px]"
                      />
                      <Button
                        type="submit"
                        disabled={isSaving}
                        className="w-full h-12 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white font-semibold text-lg shadow-lg hover:shadow-xl transition-all"
                      >
                        {isSaving ? (
                          <div className="flex items-center gap-2">
                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white" />
                            Saving...
                          </div>
                        ) : (
                          <div className="flex items-center gap-2">
                            <Save className="w-5 h-5" />
                            Save Changes
                          </div>
                        )}
                      </Button>
                    </CardContent>
                  </Card>
                </motion.div>
              )}
            </form>
          </div>
        </div>
      </div>
  )
}
