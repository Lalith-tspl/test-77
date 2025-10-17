"use client";

import { useState, useEffect, useRef } from "react";
import { 
  Save, 
  Download, 
  Share2, 
  Sparkles,
  FileText,
  Lightbulb,
  Plus,
  Search as SearchIcon,
  Send,
  Undo2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";
import { useSearchParams } from "next/navigation";
import { DiffViewer } from "./DiffViewer";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface QuickAction {
  icon: React.ReactNode;
  label: string;
  action: string;
}

export function MedicalEditor() {
  const searchParams = useSearchParams();
  const fileId = searchParams?.get("fileId");
  
  const [content, setContent] = useState("");
  const [title, setTitle] = useState("Untitled Document");
  const [isSaving, setIsSaving] = useState(false);
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [aiQuery, setAiQuery] = useState("");
  const [aiMessages, setAiMessages] = useState<Array<{role: string, content: string}>>([]);
  const [isAiLoading, setIsAiLoading] = useState(false);
  const [isEditMode, setIsEditMode] = useState(false);
  const editorRef = useRef<HTMLTextAreaElement>(null);
  const aiMessagesEndRef = useRef<HTMLDivElement>(null);
  
  // Diff viewer state
  const [showDiffViewer, setShowDiffViewer] = useState(false);
  const [originalContent, setOriginalContent] = useState("");
  const [suggestedContent, setSuggestedContent] = useState("");
  const [contentHistory, setContentHistory] = useState<string[]>([]);

  const quickActions: QuickAction[] = [
    { icon: <FileText className="w-4 h-4" />, label: "Generate Paper", action: "generate_paper" },
    { icon: <Sparkles className="w-4 h-4" />, label: "Generate Case Study", action: "generate_case_study" },
    { icon: <Lightbulb className="w-4 h-4" />, label: "Continue Writing", action: "continue_writing" },
    { icon: <Lightbulb className="w-4 h-4" />, label: "Improve Section", action: "improve_section" },
    { icon: <SearchIcon className="w-4 h-4" />, label: "Add Citations", action: "add_citations" },
    { icon: <Plus className="w-4 h-4" />, label: "Add Section", action: "add_section" },
  ];

  useEffect(() => {
    if (fileId) {
      loadFile(fileId);
    }
  }, [fileId]);

  useEffect(() => {
    if (aiMessagesEndRef.current) {
      aiMessagesEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [aiMessages]);

  const loadFile = async (id: string) => {
    try {
      const response = await fetch(`/api/files/get/${id}`);
      const data = await response.json();
      setContent(data.content || "");
      setTitle(data.title || "Untitled Document");
    } catch (error) {
      console.error("Error loading file:", error);
    }
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      await fetch("/api/files/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: fileId,
          title,
          content,
          type: "document",
        }),
      });
      setLastSaved(new Date());
    } catch (error) {
      console.error("Error saving:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDownload = () => {
    const htmlContent = `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="utf-8">
          <title>${title}</title>
          <style>
            body { font-family: 'Times New Roman', serif; line-height: 1.6; margin: 2cm; }
            h1 { text-align: center; margin-bottom: 1em; }
            p { text-align: justify; margin-bottom: 1em; }
          </style>
        </head>
        <body>
          <h1>${title}</h1>
          ${content}
        </body>
      </html>
    `;

    const blob = new Blob([htmlContent], { type: 'application/msword' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${title.replace(/\s+/g, '-')}.doc`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handleAiQuery = async () => {
    if (!aiQuery.trim() || isAiLoading) return;

    const userMessage = aiQuery.trim();
    setAiQuery("");
    setAiMessages(prev => [...prev, { role: "user", content: userMessage }]);
    setIsAiLoading(true);

    try {
      const response = await fetch("/api/editor/ai-assist", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          query: userMessage,
          context: content,
        }),
      });

      const data = await response.json();
      
      setAiMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.response || "I can help you with your medical document. What would you like to do?"
      }]);

      // If AI suggests content, show diff viewer
      if (data.suggestedContent) {
        setOriginalContent(content);
        // Determine if this is an add/append request or a full replacement
        const isAddRequest = userMessage.toLowerCase().includes("add") || 
                            userMessage.toLowerCase().includes("continue") ||
                            userMessage.toLowerCase().includes("more");
        
        const newContent = isAddRequest 
          ? content + "\n\n" + data.suggestedContent // Append for add requests
          : data.suggestedContent; // Replace for edit/rewrite requests
        
        setSuggestedContent(newContent);
        setShowDiffViewer(true);
      }
    } catch (error) {
      console.error("Error:", error);
      setAiMessages(prev => [...prev, { 
        role: "assistant", 
        content: "I apologize, but I'm having trouble processing your request. Please try again."
      }]);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleQuickAction = async (action: string) => {
    setIsAiLoading(true);
    setAiMessages(prev => [...prev, { role: "user", content: `Action: ${action}` }]);

    try {
      const response = await fetch("/api/editor/quick-action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
          action,
          context: content,
        }),
      });

      const data = await response.json();
      
      setAiMessages(prev => [...prev, { 
        role: "assistant", 
        content: data.response || "Action completed."
      }]);

      if (data.suggestedContent) {
        setOriginalContent(content);
        // Quick actions should always append new content
        setSuggestedContent(content + "\n\n" + data.suggestedContent);
        setShowDiffViewer(true);
      }
    } catch (error) {
      console.error("Error:", error);
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleAcceptChanges = () => {
    setContentHistory(prev => [...prev, content]);
    setContent(suggestedContent);
    if (editorRef.current) {
      editorRef.current.value = suggestedContent;
    }
    setShowDiffViewer(false);
  };

  const handleRejectChanges = () => {
    setShowDiffViewer(false);
  };

  const handleUndoChange = () => {
    if (contentHistory.length > 0) {
      const previousContent = contentHistory[contentHistory.length - 1];
      if (previousContent !== undefined) {
        setContent(previousContent);
        if (editorRef.current) {
          editorRef.current.value = previousContent;
        }
        setContentHistory(prev => prev.slice(0, -1));
      }
    }
  };

  return (
    <div className="flex h-full overflow-hidden bg-background">
      {/* Main Editor Area */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Top Toolbar */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="border-b border-border bg-background px-4 py-3 flex items-center justify-between"
        >
          <div className="flex items-center gap-4 flex-1">
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="text-lg font-semibold bg-transparent border-none focus:outline-none max-w-md"
              placeholder="Untitled Document"
            />
            {lastSaved && (
              <span className="text-xs text-muted-foreground">
                Saved {lastSaved.toLocaleTimeString()}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              className="gap-2"
              onClick={handleUndoChange}
              disabled={contentHistory.length === 0}
            >
              <Undo2 className="w-4 h-4" />
              Undo
            </Button>
            <Button variant="ghost" size="sm" className="gap-2">
              <FileText className="w-4 h-4" />
              Templates
            </Button>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleSave}
              disabled={isSaving}
              className="gap-2 text-green-600 hover:text-green-700"
            >
              <Save className="w-4 h-4" />
              {isSaving ? "Saving..." : "Save"}
            </Button>
            <Button variant="ghost" size="sm" className="gap-2">
              <Share2 className="w-4 h-4" />
              Share
            </Button>
            <Button variant="ghost" size="sm" className="gap-2" onClick={handleDownload}>
              <Download className="w-4 h-4" />
              Download
            </Button>
          </div>
        </motion.div>

        {/* Editor Content */}
        <div className="flex-1 overflow-y-auto p-8 bg-muted/30">
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.2 }}
            className="max-w-4xl mx-auto bg-card shadow-lg rounded-lg overflow-hidden border border-border"
          >
            {/* Editor/Preview Toggle */}
            <div className="bg-background border-b border-border px-6 py-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Button
                  variant={!isEditMode ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setIsEditMode(false)}
                  className="text-xs"
                >
                  Preview
                </Button>
                <Button
                  variant={isEditMode ? "default" : "ghost"}
                  size="sm"
                  onClick={() => setIsEditMode(true)}
                  className="text-xs"
                >
                  Edit Markdown
                </Button>
              </div>
              <span className="text-xs text-muted-foreground">
                {content.length} characters
              </span>
            </div>

            {/* Content Area */}
            <div className="p-12 min-h-[600px]">
              {isEditMode ? (
                // Edit Mode - Textarea
                <textarea
                  ref={editorRef}
                  value={content}
                  onChange={(e) => setContent(e.target.value)}
                  placeholder="Start writing your medical document in markdown format...

Example:
# Title
## Section
**Bold text** and *italic text*
- Bullet points
1. Numbered lists"
                  className="w-full min-h-[600px] bg-transparent border-none focus:outline-none focus:ring-0 font-mono text-sm resize-none"
                  style={{ minHeight: "600px" }}
                />
              ) : (
                // Preview Mode - Rendered Markdown
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  {content ? (
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {content}
                    </ReactMarkdown>
                  ) : (
                    <div className="text-center py-16">
                      <p className="text-muted-foreground italic">
                        No content yet. Switch to Edit mode or use AI Assistant to generate content.
                      </p>
                    </div>
                  )}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      </div>

      {/* AI Medical Assistant Sidebar */}
      <motion.div 
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        transition={{ delay: 0.3 }}
        className="w-96 border-l border-border bg-card flex flex-col"
      >
        {/* AI Header */}
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Sparkles className="w-5 h-5 text-primary" />
            </div>
            <h2 className="font-semibold">AI Medical Assistant</h2>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="p-4 border-b border-border">
          <h3 className="text-xs font-semibold text-muted-foreground mb-3 uppercase tracking-wide">Quick Actions</h3>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action) => (
              <Button
                key={action.action}
                variant="outline"
                size="sm"
                onClick={() => handleQuickAction(action.action)}
                disabled={isAiLoading}
                className="flex items-center justify-start gap-2 h-auto py-2 px-3 text-xs"
              >
                {action.icon}
                <span className="text-left leading-tight">{action.label}</span>
              </Button>
            ))}
          </div>
        </div>

        {/* AI Chat Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          <AnimatePresence>
            {aiMessages.length === 0 && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-center py-8"
              >
                <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-8 h-8 text-primary" />
                </div>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  💡 <strong>Quick Tips:</strong><br/>
                  • Use Quick Actions above for instant content generation<br/>
                  • Ask me to "edit the introduction" or "add citations"<br/>
                  • Say "change the tone to more formal" to modify text<br/>
                  • I'll show you a diff viewer to review all changes before applying them!
                </p>
              </motion.div>
            )}
            {aiMessages.map((message, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`p-3 rounded-lg ${
                  message.role === "user" 
                    ? "bg-primary text-primary-foreground ml-4" 
                    : "bg-accent mr-4"
                }`}
              >
                {message.role === "assistant" ? (
                  <div className="prose prose-sm dark:prose-invert max-w-none">
                    <ReactMarkdown remarkPlugins={[remarkGfm]}>
                      {message.content}
                    </ReactMarkdown>
                  </div>
                ) : (
                  <p className="text-sm">{message.content}</p>
                )}
              </motion.div>
            ))}
            {isAiLoading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="p-3 rounded-lg bg-accent mr-4"
              >
                <div className="flex gap-1">
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "0ms" }}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "150ms" }}></div>
                  <div className="w-2 h-2 bg-primary rounded-full animate-bounce" style={{ animationDelay: "300ms" }}></div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
          <div ref={aiMessagesEndRef} />
        </div>

        {/* AI Input */}
        <div className="p-4 border-t border-border">
          <div className="relative">
            <input
              type="text"
              placeholder="Ask me anything about your medical document..."
              value={aiQuery}
              onChange={(e) => setAiQuery(e.target.value)}
              onKeyPress={(e) => e.key === "Enter" && handleAiQuery()}
              className="w-full px-4 py-3 pr-12 bg-background border border-border rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/50 text-sm"
              disabled={isAiLoading}
            />
            <button
              onClick={handleAiQuery}
              disabled={isAiLoading || !aiQuery.trim()}
              className="absolute right-2 top-1/2 -translate-y-1/2 p-2 bg-primary text-primary-foreground rounded-md hover:opacity-90 transition disabled:opacity-50"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Press Enter to send • Shift+Enter for new line
          </p>
        </div>
      </motion.div>

      {/* Diff Viewer Modal */}
      {showDiffViewer && (
        <DiffViewer
          originalText={originalContent}
          suggestedText={suggestedContent}
          onAccept={handleAcceptChanges}
          onReject={handleRejectChanges}
          onClose={() => setShowDiffViewer(false)}
        />
      )}
    </div>
  );
}
