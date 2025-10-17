"use client";

import { usePresentationState } from "@/states/presentation-state";
import { FileText, BookOpen, Search, MessageSquare, History, Users, Send, Bot, User } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState, useRef, useEffect } from "react";

interface Message {
  role: "user" | "assistant";
  content: string;
}

export function HomePage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const router = useRouter();
  const { setPresentationInput } = usePresentationState();

  // Try to detect an intent to create a presentation and extract a topic
  const parsePresentationIntent = (text: string): string | null => {
    const lower = text.toLowerCase();
    const intent = /(generate|create|make)\s+(a\s+)?(ppt|powerpoint|presentation)/i.test(lower);
    if (!intent) return null;
    // extract topic after "on" or "about"
    const onMatch = /(?:on|about)\s+(.+)$/i.exec(text);
    if (onMatch && onMatch[1]) return onMatch[1].trim();
    // otherwise use the remaining words after the keyword
    const after = text.replace(/^(.*?(ppt|powerpoint|presentation)\s*)/i, "").trim();
    return after || "Untitled Topic";
  };

  // Detect research paper intent
  const parseResearchIntent = (text: string): string | null => {
    const lower = text.toLowerCase();
    const intent = /(generate|create|write|make)\s+(a\s+)?(research\s+paper|paper|essay|article)/i.test(lower);
    if (!intent) return null;
    // extract topic after "on" or "about"
    const onMatch = /(?:on|about)\s+(.+)$/i.exec(text);
    if (onMatch && onMatch[1]) return onMatch[1].trim();
    // otherwise use the remaining words after the keyword
    const after = text.replace(/^(.*?(research\s+paper|paper|essay|article)\s*)/i, "").trim();
    return after || null;
  };

  // Detect deep research intent
  const parseDeepResearchIntent = (text: string): string | null => {
    const lower = text.toLowerCase();
    const intent = /(deep\s+research|comprehensive\s+research|research\s+report|detailed\s+research)/i.test(lower);
    if (!intent) return null;
    // extract topic after "on" or "about"
    const onMatch = /(?:on|about)\s+(.+)$/i.exec(text);
    if (onMatch && onMatch[1]) return onMatch[1].trim();
    // otherwise use the remaining words after the keyword
    const after = text.replace(/^(.*?(deep\s+research|comprehensive\s+research|research\s+report|detailed\s+research)\s*)/i, "").trim();
    return after || null;
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async () => {
    if (!searchQuery.trim() || isLoading) return;

    const userMessage = searchQuery.trim();
    setSearchQuery("");

    // Add user message
    setMessages(prev => [...prev, { role: "user", content: userMessage }]);

    // Check for presentation intent
    const presentationTopic = parsePresentationIntent(userMessage);
    if (presentationTopic) {
      setPresentationInput(presentationTopic);
      router.push("/presentation");
      return;
    }

    // Check for deep research intent (check this first as it's more specific)
    const deepResearchTopic = parseDeepResearchIntent(userMessage);
    if (deepResearchTopic) {
      // Store the topic in localStorage and redirect
      localStorage.setItem('deepResearchQuery', deepResearchTopic);
      router.push("/deep-research");
      return;
    }

    // Check for research paper intent
    const researchTopic = parseResearchIntent(userMessage);
    if (researchTopic) {
      // Store the topic in localStorage and redirect
      localStorage.setItem('researchPaperTopic', researchTopic);
      router.push("/research-paper");
      return;
    }

    // Normal chat - no special intent detected
    setIsLoading(true);

    try {
      // Call your AI API here
      const response = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          message: userMessage,
          history: messages 
        }),
      });

      const data = await response.json();
      
      // Add AI response
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.response || "I'm here to help with medical research and documentation. How can I assist you today?"
      }]);
    } catch (error) {
      console.error("Error:", error);
      setMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble connecting right now. Please try again."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  return (
    <div className="flex flex-col h-full overflow-hidden bg-background">
      {/* Header */}
      <header className="px-8 py-6 flex items-start justify-between border-b border-border bg-background">
        <div className="flex items-center gap-4 flex-1">
          <div className="w-14 h-14 rounded-xl bg-gradient-to-br from-primary/20 to-primary/10 flex items-center justify-center shadow-sm flex-shrink-0">
            <svg
              width="32"
              height="32"
              viewBox="0 0 32 32"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
            >
              <circle cx="16" cy="16" r="15" className="fill-primary/10" />
              <path
                d="M16 6V26M10 16H22"
                className="stroke-primary"
                strokeWidth="2.5"
                strokeLinecap="round"
              />
              <path
                d="M12 10C13 11 15 11 16 10C17 11 19 11 20 10"
                className="stroke-primary"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <path
                d="M12 22C13 21 15 21 16 22C17 21 19 21 20 22"
                className="stroke-primary"
                strokeWidth="1.5"
                strokeLinecap="round"
                opacity="0.7"
              />
              <line
                x1="13"
                y1="13"
                x2="19"
                y2="13"
                className="stroke-primary"
                strokeWidth="1"
                opacity="0.5"
              />
              <line
                x1="13"
                y1="19"
                x2="19"
                y2="19"
                className="stroke-primary"
                strokeWidth="1"
                opacity="0.5"
              />
            </svg>
          </div>
          <div className="flex-1">
            <h1 className="mb-2 text-3xl font-bold bg-gradient-to-r from-primary to-primary/70 bg-clip-text text-transparent">
              Welcome to BioDocsAI
            </h1>
            <p className="max-w-2xl text-muted-foreground">
              Start a conversation with our specialized medical AI agents. Ask questions, request documents, or get help with medical research and documentation.
            </p>
          </div>
        </div>
      </header>

      {/* Content Area */}
      <div className="flex-1 overflow-y-auto px-8 py-8">
        <div className="max-w-6xl mx-auto">
          {/* Chat Messages - Show when there are messages */}
          {messages.length > 0 && (
            <div className="mb-8 space-y-4">
              {messages.map((message, index) => (
                <div
                  key={index}
                  className={`flex gap-3 ${message.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  {message.role === "assistant" && (
                    <div className="w-8 h-8 rounded-full border border-border bg-card flex items-center justify-center flex-shrink-0">
                      <Bot className="w-5 h-5" />
                    </div>
                  )}
                  <div
                    className={`max-w-2xl rounded-xl px-5 py-3 ${
                      message.role === "user"
                        ? "bg-foreground text-background"
                        : "bg-card border border-border"
                    }`}
                  >
                    <p className="text-sm leading-relaxed whitespace-pre-wrap">{message.content}</p>
                  </div>
                  {message.role === "user" && (
                    <div className="w-8 h-8 rounded-full border border-border flex items-center justify-center flex-shrink-0">
                      <User className="w-5 h-5" />
                    </div>
                  )}
                </div>
              ))}
              {isLoading && (
                <div className="flex gap-3 justify-start">
                  <div className="w-8 h-8 rounded-full border border-border bg-card flex items-center justify-center flex-shrink-0">
                    <Bot className="w-5 h-5" />
                  </div>
                  <div className="bg-card border border-border rounded-xl px-5 py-3">
                    {/* Account moved to sidebar */}
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                    <div className="w-2 h-2 bg-muted-foreground rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                  </div>
                </div>
              )}
              <div ref={messagesEndRef} />
            </div>
          )}

          {/* Feature Cards - Show when no messages */}
          {messages.length === 0 && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            {/* Create Presentations */}
            <Link href="/presentation">
              <div className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-all cursor-pointer group">
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold mb-2 tracking-tight">Create Presentations</h3>
                <p className="text-sm">Generate professional medical presentations.</p>
              </div>
            </Link>

            {/* Research Papers */}
            <Link href="/research-paper">
              <div className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-all cursor-pointer group">
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <BookOpen className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold mb-2 tracking-tight">Research Papers</h3>
                <p className="text-sm">Write academic papers with citations.</p>
              </div>
            </Link>

            {/* Deep Research */}
            <Link href="/deep-research">
              <div className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-all cursor-pointer group">
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <Search className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold mb-2 tracking-tight">Deep Research</h3>
                <p className="text-sm">Comprehensive medical research reports.</p>
              </div>
            </Link>

            {/* Medical Editor */}
            <Link href="/editor">
              <div className="bg-card rounded-xl p-6 border border-border hover:shadow-md transition-all cursor-pointer group">
                <div className="w-14 h-14 rounded-xl border border-border flex items-center justify-center mb-4 group-hover:scale-105 transition-transform">
                  <FileText className="w-7 h-7" />
                </div>
                <h3 className="text-xl font-semibold mb-2 tracking-tight">Medical Editor</h3>
                <p className="text-sm">AI-powered document editor.</p>
              </div>
            </Link>
          </div>
          )}

          {/* Search Bar - Always visible */}
          <div className="bg-card rounded-xl p-5 border border-border">
            <div className="relative">
              <input
                type="text"
                placeholder="Ask me anything about medical topics, request documents, or chat with your knowledge bases..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onKeyPress={handleKeyPress}
                className="w-full px-5 py-4 pr-14 bg-transparent border-none focus:outline-none text-sm"
              />
              <button 
                onClick={handleSendMessage}
                disabled={isLoading || !searchQuery.trim()}
                className="absolute right-3 top-1/2 -translate-y-1/2 border border-border bg-card text-foreground p-3 rounded-lg hover:bg-accent transition disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <Send className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
