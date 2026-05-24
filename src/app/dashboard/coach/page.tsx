"use client"

import { useState, useEffect, useRef, useCallback } from "react"
import ReactMarkdown from "react-markdown"
import { Button } from "@/components/ui/button"
import {
  MessageSquare,
  Send,
  Plus,
  Trash2,
  X,
  Bot,
  User,
  Loader2,
  Sparkles,
  History,
} from "lucide-react"
import {
  createChatSession,
  getChatSessions,
  getChatSession,
  deleteChatSession,
  sendChatMessageStream,
  sendChatMessage,
} from "@/lib/api"
import type { ChatSession, ChatSessionListItem, ChatMessage } from "@/types/api"

const SUGGESTION_CHIPS = [
  "How did my last interview go?",
  "What should I focus on?",
  "Give me practice questions",
  "Help me improve my weak areas",
]

export default function CoachPage() {
  const [sessions, setSessions] = useState<ChatSessionListItem[]>([])
  const [activeSession, setActiveSession] = useState<ChatSession | null>(null)
  const [messages, setMessages] = useState<ChatMessage[]>([])
  const [input, setInput] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [isStreaming, setIsStreaming] = useState(false)
  const [streamingContent, setStreamingContent] = useState("")
  const [historyOpen, setHistoryOpen] = useState(false)
  const [isLoadingSessions, setIsLoadingSessions] = useState(true)
  const messagesEndRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    loadSessions()
  }, [])

  // Auto-scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" })
  }, [messages, streamingContent])

  const loadSessions = async () => {
    setIsLoadingSessions(true)
    try {
      const res = await getChatSessions()
      if (res.success && res.data) {
        setSessions(res.data.sessions)
      }
    } catch {
      // Silent fail
    } finally {
      setIsLoadingSessions(false)
    }
  }

  const selectSession = async (sessionId: string) => {
    try {
      const res = await getChatSession(sessionId)
      if (res.success && res.data) {
        setActiveSession(res.data.session)
        setMessages(res.data.session.messages || [])
        setHistoryOpen(false)
      }
    } catch {
      // Silent fail
    }
  }

  const handleNewChat = async () => {
    try {
      const res = await createChatSession()
      if (res.success && res.data) {
        setActiveSession(res.data.session)
        setMessages([])
        await loadSessions()
        setHistoryOpen(false)
      }
    } catch {
      // Silent fail
    }
  }

  const handleDeleteSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation()
    try {
      await deleteChatSession(sessionId)
      if (activeSession?._id === sessionId) {
        setActiveSession(null)
        setMessages([])
      }
      await loadSessions()
    } catch {
      // Silent fail
    }
  }

  const handleSend = useCallback(async (messageContent?: string) => {
    const content = messageContent || input.trim()
    if (!content || isStreaming || isLoading) return

    if (!activeSession) {
      // Create a session first
      try {
        const res = await createChatSession()
        if (!res.success || !res.data) return
        setActiveSession(res.data.session)
        // Send message to the new session
        sendToSession(res.data.session._id, content)
        await loadSessions()
      } catch {
        return
      }
    } else {
      sendToSession(activeSession._id, content)
    }

    setInput("")
  }, [input, isStreaming, isLoading, activeSession])

  const sendToSession = async (sessionId: string, content: string) => {
    // Optimistically add user message
    const userMsg: ChatMessage = {
      role: "user",
      content,
      timestamp: new Date().toISOString(),
    }
    setMessages(prev => [...prev, userMsg])
    setIsStreaming(true)
    setStreamingContent("")

    try {
      await sendChatMessageStream(
        sessionId,
        content,
        (chunk) => {
          setStreamingContent(prev => prev + chunk)
        },
        (fullText) => {
          setIsStreaming(false)
          setStreamingContent("")
          const assistantMsg: ChatMessage = {
            role: "assistant",
            content: fullText,
            timestamp: new Date().toISOString(),
          }
          setMessages(prev => [...prev, assistantMsg])
          // Reload sessions to get updated title
          loadSessions()
        },
        () => {
          setIsStreaming(false)
          setStreamingContent("")
          // Fallback to non-streaming
          handleFallbackSend(sessionId, content)
        },
      )
    } catch {
      setIsStreaming(false)
      setStreamingContent("")
      // Fallback to non-streaming
      handleFallbackSend(sessionId, content)
    }
  }

  const handleFallbackSend = async (sessionId: string, content: string) => {
    setIsLoading(true)
    try {
      const res = await sendChatMessage(sessionId, content)
      if (res.success && res.data) {
        const assistantMsg: ChatMessage = {
          role: "assistant",
          content: res.data.assistantMessage.content,
          timestamp: res.data.assistantMessage.timestamp,
        }
        setMessages(prev => [...prev, assistantMsg])
        loadSessions()
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unknown error"
      const errorMsg: ChatMessage = {
        role: "assistant",
        content: `Sorry, I encountered an error: ${message}. Please try again.`,
        timestamp: new Date().toISOString(),
      }
      setMessages(prev => [...prev, errorMsg])
    } finally {
      setIsLoading(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  const isBusy = isStreaming || isLoading

  return (
    <div className="flex h-full relative">
      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Bar */}
        <header className="bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm border-b border-slate-200 dark:border-slate-700 px-4 py-3 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center">
              <Bot className="w-4 h-4 text-white" />
            </div>
            <div>
              <h1 className="font-semibold text-slate-800 dark:text-white text-sm">
                {activeSession?.title || "Convey Coach"}
              </h1>
              <p className="text-xs text-slate-500 dark:text-slate-400">Powered by Gemini</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleNewChat}
              className="text-slate-600 dark:text-slate-300"
            >
              <Plus className="w-4 h-4 mr-1" />
              New Chat
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => { setHistoryOpen(true); loadSessions() }}
              className="text-slate-600 dark:text-slate-300"
            >
              <History className="w-4 h-4 mr-1" />
              History
            </Button>
          </div>
        </header>

        {/* Messages Area */}
        <div className="flex-1 overflow-y-auto px-4 py-6">
          <div className="max-w-full space-y-4">
            {messages.length === 0 && !isStreaming ? (
              /* Welcome State */
              <div className="flex flex-col items-center justify-center h-full min-h-[60vh]">
                <div className="w-16 h-16 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg">
                  <Sparkles className="w-8 h-8 text-white" />
                </div>
                <h2 className="text-2xl font-bold text-slate-800 dark:text-white mb-2">Convey Coach</h2>
                <p className="text-slate-500 dark:text-slate-400 text-center mb-8 max-w-md">
                  I have context about your resume, job description, and interview history.
                  Ask me anything about your interview preparation!
                </p>

                {/* Suggestion Chips */}
                <div className="flex flex-wrap justify-center gap-2 max-w-lg">
                  {SUGGESTION_CHIPS.map((chip) => (
                    <button
                      key={chip}
                      onClick={() => handleSend(chip)}
                      className="px-4 py-2 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-full text-sm text-slate-600 dark:text-slate-300 hover:bg-blue-50 dark:hover:bg-blue-900/30 hover:border-blue-300 dark:hover:border-blue-600 hover:text-blue-700 dark:hover:text-blue-300 transition-colors shadow-sm"
                    >
                      {chip}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              <>
                {messages.map((msg, i) => (
                  <div
                    key={i}
                    className={`flex gap-3 ${msg.role === "user" ? "justify-end" : "justify-start"}`}
                  >
                    {msg.role === "assistant" && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <Bot className="w-4 h-4 text-white" />
                      </div>
                    )}
                    <div
                      className={`
                        max-w-[80%] rounded-2xl px-4 py-3 text-sm
                        ${msg.role === "user"
                          ? "bg-gradient-to-r from-blue-600 to-indigo-600 text-white rounded-br-md"
                          : "bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 rounded-bl-md shadow-sm"
                        }
                      `}
                    >
                      {msg.role === "assistant" ? (
                        <div className="prose prose-sm prose-slate dark:prose-invert max-w-none [&>p]:mb-2 [&>ul]:mb-2 [&>ol]:mb-2 [&>h1]:text-base [&>h2]:text-sm [&>h3]:text-sm">
                          <ReactMarkdown>{msg.content}</ReactMarkdown>
                        </div>
                      ) : (
                        <p className="whitespace-pre-wrap">{msg.content}</p>
                      )}
                    </div>
                    {msg.role === "user" && (
                      <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                        <User className="w-4 h-4 text-white" />
                      </div>
                    )}
                  </div>
                ))}

                {/* Streaming indicator */}
                {isStreaming && streamingContent && (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0 mt-1">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="max-w-[80%] rounded-2xl rounded-bl-md px-4 py-3 text-sm bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-300 shadow-sm">
                      <div className="prose prose-sm prose-slate dark:prose-invert max-w-none [&>p]:mb-2 [&>ul]:mb-2 [&>ol]:mb-2">
                        <ReactMarkdown>{streamingContent}</ReactMarkdown>
                      </div>
                    </div>
                  </div>
                )}

                {/* Typing indicator */}
                {(isStreaming && !streamingContent) || isLoading ? (
                  <div className="flex gap-3 justify-start">
                    <div className="w-8 h-8 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-lg flex items-center justify-center flex-shrink-0">
                      <Bot className="w-4 h-4 text-white" />
                    </div>
                    <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-2xl rounded-bl-md px-4 py-3 shadow-sm">
                      <div className="flex gap-1.5">
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:0ms]" />
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:150ms]" />
                        <div className="w-2 h-2 bg-slate-400 dark:bg-slate-500 rounded-full animate-bounce [animation-delay:300ms]" />
                      </div>
                    </div>
                  </div>
                ) : null}
              </>
            )}
            <div ref={messagesEndRef} />
          </div>
        </div>

        {/* Input Area */}
        <div className="border-t border-slate-200 dark:border-slate-700 bg-white/90 dark:bg-slate-900/90 backdrop-blur-sm px-4 py-3">
          <div className="max-w-full">
            <div className="flex items-end gap-2">
              <div className="flex-1 relative">
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  onKeyDown={handleKeyDown}
                  placeholder="Ask your AI coach anything..."
                  rows={1}
                  className="w-full resize-none rounded-xl border border-slate-300 dark:border-slate-600 bg-white dark:bg-slate-800 px-4 py-3 pr-12 text-sm text-slate-800 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent max-h-32 overflow-y-auto"
                  style={{ minHeight: "44px" }}
                  onInput={(e) => {
                    const target = e.target as HTMLTextAreaElement
                    target.style.height = "auto"
                    target.style.height = Math.min(target.scrollHeight, 128) + "px"
                  }}
                  disabled={isBusy}
                />
              </div>
              <Button
                onClick={() => handleSend()}
                disabled={!input.trim() || isBusy}
                className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-xl h-11 w-11 p-0 flex-shrink-0"
              >
                {isBusy ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Send className="w-4 h-4" />
                )}
              </Button>
            </div>
            <p className="text-xs text-slate-400 dark:text-slate-500 mt-2 text-center">
              Interview Coach uses your profile data to give personalized advice. Press Enter to send, Shift+Enter for new line.
            </p>
          </div>
        </div>
      </div>

      {/* Right Sidebar Overlay */}
      {historyOpen && (
        <div
          className="fixed inset-0 bg-black/30 backdrop-blur-sm z-40"
          onClick={() => setHistoryOpen(false)}
        />
      )}

      {/* Right Sidebar - Chat History */}
      <div
        className={`
          fixed top-0 right-0 h-full w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-700 z-50
          transform transition-transform duration-300 ease-in-out flex flex-col shadow-2xl
          ${historyOpen ? "translate-x-0" : "translate-x-full"}
        `}
      >
        {/* Sidebar Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-700">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-slate-800 dark:text-white">Chat History</h2>
            <button onClick={() => setHistoryOpen(false)} className="p-1 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-lg transition-colors">
              <X className="w-5 h-5 text-slate-500 dark:text-slate-400" />
            </button>
          </div>
          <Button
            onClick={handleNewChat}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white"
            size="sm"
          >
            <Plus className="w-4 h-4 mr-2" />
            New Chat
          </Button>
        </div>

        {/* Session List */}
        <div className="flex-1 overflow-y-auto p-2">
          {isLoadingSessions ? (
            <div className="flex items-center justify-center py-8">
              <Loader2 className="w-5 h-5 animate-spin text-slate-400 dark:text-slate-500" />
            </div>
          ) : sessions.length === 0 ? (
            <p className="text-sm text-slate-400 dark:text-slate-500 text-center py-8">No conversations yet</p>
          ) : (
            sessions.map((session) => (
              <button
                key={session._id}
                onClick={() => selectSession(session._id)}
                className={`
                  w-full text-left px-3 py-2.5 rounded-lg mb-1 group transition-colors flex items-center justify-between
                  ${activeSession?._id === session._id
                    ? "bg-blue-50 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300"
                    : "text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800"
                  }
                `}
              >
                <div className="flex items-center gap-2 min-w-0 flex-1">
                  <MessageSquare className="w-4 h-4 flex-shrink-0" />
                  <span className="text-sm truncate">{session.title}</span>
                </div>
                <button
                  onClick={(e) => handleDeleteSession(e, session._id)}
                  className="opacity-0 group-hover:opacity-100 p-1 hover:bg-red-100 dark:hover:bg-red-900/50 rounded transition-opacity"
                >
                  <Trash2 className="w-3.5 h-3.5 text-red-500" />
                </button>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  )
}
