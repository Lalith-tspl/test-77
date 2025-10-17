"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Download, Copy, Check, ExternalLink } from "lucide-react";
import { Button } from "@/components/ui/button";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface Source {
  title: string;
  url: string;
  snippet: string;
  pmid?: string;
}

interface ReportViewerProps {
  markdown: string;
  topic: string;
  wordCount: number;
  pmidCount: number;
  reportId?: string;
  sources?: Source[];
}

export function ReportViewer({
  markdown,
  topic,
  wordCount,
  pmidCount,
  reportId,
  sources = []
}: ReportViewerProps) {
  const [copied, setCopied] = useState(false);
  const [showSources, setShowSources] = useState(true);
  const [isPreviewMode, setIsPreviewMode] = useState(true);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(markdown);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };


  const handleOpenInEditor = async () => {
    try {
      // Save to files first
      const response = await fetch("/api/files/save", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: markdown,
          title: topic,
          type: "deep-research"
        }),
      });
      const data = await response.json();
      if (data.success && data.fileId) {
        window.location.href = `/editor?fileId=${data.fileId}`;
      } else {
        throw new Error(data.error || "Failed to save");
      }
    } catch (error) {
      console.error("Error opening in editor:", error);
      alert("Failed to open in editor. Please try again.");
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border rounded-xl overflow-hidden"
    >
      {/* Header */}
      <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b border-border">
        <h2 className="text-2xl font-bold mb-2">Research Report: {topic}</h2>
        <div className="flex items-center gap-6 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">{wordCount.toLocaleString()}</span>
            <span>words</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-semibold text-foreground">{pmidCount}</span>
            <span>references</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 bg-green-500 rounded-full" />
            <span>Saved to Files</span>
          </div>
        </div>
      </div>

      {/* Preview/Markdown Toggle */}
      <div className="bg-background border-b border-border px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Button
            variant={isPreviewMode ? "default" : "ghost"}
            size="sm"
            onClick={() => setIsPreviewMode(true)}
            className="text-xs"
          >
            Preview
          </Button>
          <Button
            variant={!isPreviewMode ? "default" : "ghost"}
            size="sm"
            onClick={() => setIsPreviewMode(false)}
            className="text-xs"
          >
            Markdown
          </Button>
        </div>
        <span className="text-xs text-muted-foreground">
          {markdown.length} characters
        </span>
      </div>

      {/* Content Area with Sidebar */}
      <div className="flex">
        {/* Main Content */}
        <div className="flex-1 p-6 max-h-[600px] overflow-y-auto">
          {isPreviewMode ? (
            <div className="prose prose-sm dark:prose-invert max-w-none
              [&_h1]:font-bold [&_h1]:text-3xl [&_h1]:mb-4
              [&_h2]:font-bold [&_h2]:text-2xl [&_h2]:mb-3 [&_h2]:mt-6
              [&_h3]:font-bold [&_h3]:text-xl [&_h3]:mb-2 [&_h3]:mt-4
              [&_p]:font-normal [&_p]:text-base [&_p]:leading-relaxed
              [&_li]:font-normal [&_li]:text-base
              [&_strong]:font-semibold
            ">
              <ReactMarkdown remarkPlugins={[remarkGfm]}>
                {markdown}
              </ReactMarkdown>
            </div>
          ) : (
            <pre className="font-mono text-sm whitespace-pre-wrap">{markdown}</pre>
          )}
        </div>

        {/* Sources Sidebar */}
        {sources.length > 0 && showSources && (
          <div className="w-80 border-l border-border bg-background/50 p-4 max-h-[600px] overflow-y-auto">
            <div className="flex items-center justify-between mb-4">
              <h3 className="font-semibold text-sm">Sources • {sources.length}</h3>
              <button
                onClick={() => setShowSources(false)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Hide
              </button>
            </div>
            
            <div className="space-y-3">
              {sources.map((source, index) => (
                <a
                  key={index}
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-3 rounded-lg border border-border hover:border-primary/50 hover:bg-primary/5 transition-all group"
                >
                  <div className="flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0 mt-0.5">
                      <span className="text-xs font-semibold text-primary">{index + 1}</span>
                    </div>
                    <div className="flex-1 min-w-0">
                      <h4 className="text-sm font-medium text-foreground group-hover:text-primary line-clamp-2 mb-1">
                        {source.title}
                      </h4>
                      <p className="text-xs text-muted-foreground line-clamp-2 mb-2">
                        {source.snippet}
                      </p>
                      <div className="flex items-center gap-1 text-xs text-muted-foreground">
                        <ExternalLink className="w-3 h-3" />
                        <span className="truncate">
                          {source.url.includes('pubmed') ? 'PubMed' : 'Source'}
                        </span>
                      </div>
                    </div>
                  </div>
                </a>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Actions */}
      <div className="bg-background p-4 border-t border-border flex items-center justify-between">
        <div className="flex items-center gap-4">
          <p className="text-sm text-muted-foreground">
            ✅ Report saved automatically to your files
          </p>
          {!showSources && sources.length > 0 && (
            <button
              onClick={() => setShowSources(true)}
              className="text-sm text-primary hover:underline"
            >
              Show {sources.length} sources
            </button>
          )}
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleCopy}
            className="gap-2"
          >
            {copied ? (
              <>
                <Check className="w-4 h-4" />
                Copied!
              </>
            ) : (
              <>
                <Copy className="w-4 h-4" />
                Copy
              </>
            )}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={handleOpenInEditor}
            className="gap-2"
          >
            <ExternalLink className="w-4 h-4" />
            Open in Editor
          </Button>
        </div>
      </div>
    </motion.div>
  );
}
