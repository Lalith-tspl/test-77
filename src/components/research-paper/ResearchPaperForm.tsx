"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Loader2, FileText } from "lucide-react";
import { ResearchPaperConfig, DEFAULT_CONFIG, ESSAY_TYPE_INFO, ACADEMIC_LEVEL_INFO } from "@/lib/research-paper/paper-config";
import { motion, AnimatePresence } from "framer-motion";
import { PaperProgressTracker } from "./PaperProgressTracker";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

interface ProgressStep {
  name: string;
  description: string;
  status: 'pending' | 'in-progress' | 'completed' | 'failed';
  progress: number;
}

export function ResearchPaperForm() {
  const [config, setConfig] = useState<ResearchPaperConfig>(DEFAULT_CONFIG);
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedPaper, setGeneratedPaper] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null);
  const [isPreviewMode, setIsPreviewMode] = useState(true);
  
  // Progress tracking
  const [showProgress, setShowProgress] = useState(false);
  const [overallProgress, setOverallProgress] = useState(0);
  const [currentPhase, setCurrentPhase] = useState("");
  const [progressSteps, setProgressSteps] = useState<ProgressStep[]>([
    { name: 'Initializing Deep Research Agent', description: 'Setting up research environment', status: 'pending', progress: 0 },
    { name: 'Searching PubMed Database', description: 'Finding medical research articles', status: 'pending', progress: 0 },
    { name: 'Searching arXiv Repository', description: 'Finding STEM research papers', status: 'pending', progress: 0 },
    { name: 'Web Search Analysis', description: 'Gathering additional sources', status: 'pending', progress: 0 },
    { name: 'Generating Paper Sections', description: 'Writing comprehensive content', status: 'pending', progress: 0 },
    { name: 'Applying Citation Format', description: 'Formatting references and citations', status: 'pending', progress: 0 },
    { name: 'Final Processing', description: 'Validating and formatting output', status: 'pending', progress: 0 },
  ]);

  // Auto-fill topic from localStorage
  useEffect(() => {
    const storedTopic = localStorage.getItem('researchPaperTopic');
    if (storedTopic) {
      setConfig(prev => ({ ...prev, topic: storedTopic }));
      localStorage.removeItem('researchPaperTopic');
    }
  }, []);

  const handleGenerate = async () => {
    if (!config.topic.trim()) return;

    setIsGenerating(true);
    setGeneratedPaper(null);
    setShowProgress(true);
    setOverallProgress(0);

    // Reset progress steps
    setProgressSteps([
      { name: 'Initializing Deep Research Agent', description: 'Setting up research environment', status: 'pending', progress: 0 },
      { name: 'Searching PubMed Database', description: 'Finding medical research articles', status: 'pending', progress: 0 },
      { name: 'Searching arXiv Repository', description: 'Finding STEM research papers', status: 'pending', progress: 0 },
      { name: 'Web Search Analysis', description: 'Gathering additional sources', status: 'pending', progress: 0 },
      { name: 'Generating Paper Sections', description: 'Writing comprehensive content', status: 'pending', progress: 0 },
      { name: 'Applying Citation Format', description: 'Formatting references and citations', status: 'pending', progress: 0 },
      { name: 'Final Processing', description: 'Validating and formatting output', status: 'pending', progress: 0 },
    ]);

    try {
      // Step 1: Initialize
      setCurrentPhase("Initializing Deep Research Agent...");
      setProgressSteps(prev => prev.map((s, i) => i === 0 ? { ...s, status: 'in-progress', progress: 50 } : s));
      setOverallProgress(5);
      await new Promise(resolve => setTimeout(resolve, 800));
      setProgressSteps(prev => prev.map((s, i) => i === 0 ? { ...s, status: 'completed', progress: 100 } : s));
      setOverallProgress(10);

      // Step 2: PubMed Search
      if (config.sources.pubmed) {
        setCurrentPhase("Searching PubMed database for medical research...");
        setProgressSteps(prev => prev.map((s, i) => i === 1 ? { ...s, status: 'in-progress', progress: 30 } : s));
        setOverallProgress(15);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setProgressSteps(prev => prev.map((s, i) => i === 1 ? { ...s, status: 'in-progress', progress: 70 } : s));
        setOverallProgress(20);
        await new Promise(resolve => setTimeout(resolve, 800));
        setProgressSteps(prev => prev.map((s, i) => i === 1 ? { ...s, status: 'completed', progress: 100 } : s));
        setOverallProgress(25);
      } else {
        setProgressSteps(prev => prev.map((s, i) => i === 1 ? { ...s, status: 'completed', progress: 100 } : s));
      }

      // Step 3: arXiv Search
      if (config.sources.arxiv) {
        setCurrentPhase("Searching arXiv for STEM papers...");
        setProgressSteps(prev => prev.map((s, i) => i === 2 ? { ...s, status: 'in-progress', progress: 40 } : s));
        setOverallProgress(30);
        await new Promise(resolve => setTimeout(resolve, 1000));
        setProgressSteps(prev => prev.map((s, i) => i === 2 ? { ...s, status: 'completed', progress: 100 } : s));
        setOverallProgress(35);
      } else {
        setProgressSteps(prev => prev.map((s, i) => i === 2 ? { ...s, status: 'completed', progress: 100 } : s));
      }

      // Step 4: Web Search
      if (config.sources.web) {
        setCurrentPhase("Analyzing web sources...");
        setProgressSteps(prev => prev.map((s, i) => i === 3 ? { ...s, status: 'in-progress', progress: 50 } : s));
        setOverallProgress(40);
        await new Promise(resolve => setTimeout(resolve, 800));
        setProgressSteps(prev => prev.map((s, i) => i === 3 ? { ...s, status: 'completed', progress: 100 } : s));
        setOverallProgress(45);
      } else {
        setProgressSteps(prev => prev.map((s, i) => i === 3 ? { ...s, status: 'completed', progress: 100 } : s));
      }

      // Step 5: Generate Paper (actual API call)
      setCurrentPhase("Generating paper sections with AI...");
      setProgressSteps(prev => prev.map((s, i) => i === 4 ? { ...s, status: 'in-progress', progress: 20 } : s));
      setOverallProgress(50);

      const response = await fetch("/api/research-paper/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(config),
      });

      setProgressSteps(prev => prev.map((s, i) => i === 4 ? { ...s, progress: 60 } : s));
      setOverallProgress(70);

      const data = await response.json();

      setProgressSteps(prev => prev.map((s, i) => i === 4 ? { ...s, status: 'completed', progress: 100 } : s));
      setOverallProgress(80);

      // Step 6: Apply Citations
      setCurrentPhase(`Applying ${config.citationStyle} citation format...`);
      setProgressSteps(prev => prev.map((s, i) => i === 5 ? { ...s, status: 'in-progress', progress: 50 } : s));
      setOverallProgress(85);
      await new Promise(resolve => setTimeout(resolve, 500));
      setProgressSteps(prev => prev.map((s, i) => i === 5 ? { ...s, status: 'completed', progress: 100 } : s));
      setOverallProgress(90);

      // Step 7: Final Processing
      setCurrentPhase("Finalizing paper...");
      setProgressSteps(prev => prev.map((s, i) => i === 6 ? { ...s, status: 'in-progress', progress: 50 } : s));
      setOverallProgress(95);
      await new Promise(resolve => setTimeout(resolve, 500));
      setProgressSteps(prev => prev.map((s, i) => i === 6 ? { ...s, status: 'completed', progress: 100 } : s));
      setOverallProgress(100);

      if (data.success) {
        setGeneratedPaper(data.paper);
        setResult(data);
        setCurrentPhase("Paper generation complete!");
        setTimeout(() => setShowProgress(false), 2000);
      } else {
        alert(`Error: ${data.error || "Failed to generate paper"}`);
        setShowProgress(false);
      }
    } catch (error) {
      console.error("Error:", error);
      alert("Failed to generate paper. Please try again.");
      setShowProgress(false);
    } finally {
      setIsGenerating(false);
    }
  };


  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b border-border bg-card">
        <div className="max-w-6xl mx-auto px-6 py-6">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center">
              <FileText className="w-6 h-6 text-primary" />
            </div>
            <div>
              <h1 className="text-2xl font-bold">Academic Research Paper Generator</h1>
              <p className="text-sm text-muted-foreground">
                Generate professional research papers with proper citations and formatting
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-6xl mx-auto px-6 py-8">
        <div className={`grid grid-cols-1 gap-6 transition-all duration-300 ${generatedPaper ? 'lg:grid-cols-1' : 'lg:grid-cols-3'}`}>
          {/* Configuration Panel - Collapsible */}
          {!generatedPaper && (
            <div className="lg:col-span-1">
              <div className="bg-card border border-border rounded-xl p-6 max-h-[calc(100vh-8rem)] overflow-y-auto">
              <h2 className="text-lg font-semibold mb-4">Paper Configuration</h2>

              {/* Essay Topic */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Essay Topic</label>
                <textarea
                  value={config.topic}
                  onChange={(e) => setConfig({ ...config, topic: e.target.value })}
                  placeholder="Input your essay topic and instructions, or paste a block of text or upload a file to base the essay on."
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background resize-none h-32 text-sm"
                  disabled={isGenerating}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {config.topic.length}/12000
                </p>
              </div>

              {/* Academic Level */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Academic Level</label>
                <select
                  value={config.academicLevel}
                  onChange={(e) => setConfig({ ...config, academicLevel: e.target.value as any })}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm"
                  disabled={isGenerating}
                >
                  {Object.entries(ACADEMIC_LEVEL_INFO).map(([key, info]) => (
                    <option key={key} value={key}>
                      {info.name}
                    </option>
                  ))}
                </select>
              </div>

              {/* Length */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">
                  Length: {config.targetWordCount} words
                </label>
                <input
                  type="range"
                  min="1500"
                  max="10000"
                  step="500"
                  value={config.targetWordCount}
                  onChange={(e) => setConfig({ ...config, targetWordCount: parseInt(e.target.value) })}
                  className="w-full"
                  disabled={isGenerating}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  {config.targetWordCount < 3000 ? "500 - 3000 words" : "3000 - 10000 words"}
                </p>
              </div>

              {/* Citation Style */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Citation Style</label>
                <select
                  value={config.citationStyle}
                  onChange={(e) => setConfig({ ...config, citationStyle: e.target.value as any })}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm"
                  disabled={isGenerating}
                >
                  <option value="APA">APA</option>
                  <option value="MLA">MLA</option>
                  <option value="Chicago">Chicago</option>
                  <option value="Harvard">Harvard</option>
                  <option value="IEEE">IEEE</option>
                  <option value="Vancouver">Vancouver</option>
                </select>
              </div>

              {/* Language */}
              <div className="mb-4">
                <label className="block text-sm font-medium mb-2">Language</label>
                <select
                  value={config.language || "English"}
                  onChange={(e) => setConfig({ ...config, language: e.target.value })}
                  className="w-full px-3 py-2 border border-border rounded-lg bg-background text-sm"
                  disabled={isGenerating}
                >
                  <option value="English">English</option>
                </select>
              </div>

              {/* Sources */}
              <div className="mb-6">
                <label className="block text-sm font-medium mb-2">Research Sources</label>
                <div className="space-y-2">
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.sources.pubmed}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sources: { ...config.sources, pubmed: e.target.checked }
                      })}
                      className="w-4 h-4 rounded border-border"
                      disabled={isGenerating}
                    />
                    <span className="text-sm">PubMed (Medical)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.sources.arxiv}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sources: { ...config.sources, arxiv: e.target.checked }
                      })}
                      className="w-4 h-4 rounded border-border"
                      disabled={isGenerating}
                    />
                    <span className="text-sm">arXiv (STEM)</span>
                  </label>
                  <label className="flex items-center gap-2">
                    <input
                      type="checkbox"
                      checked={config.sources.web}
                      onChange={(e) => setConfig({ 
                        ...config, 
                        sources: { ...config.sources, web: e.target.checked }
                      })}
                      className="w-4 h-4 rounded border-border"
                      disabled={isGenerating}
                    />
                    <span className="text-sm">Web Search</span>
                  </label>
                </div>
              </div>

              {/* Generate Button */}
              <Button
                onClick={handleGenerate}
                disabled={isGenerating || !config.topic.trim()}
                className="w-full gap-2"
                size="lg"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="w-5 h-5 animate-spin" />
                    Generating Paper...
                  </>
                ) : (
                  <>
                    <FileText className="w-5 h-5" />
                    Generate Essay
                  </>
                )}
              </Button>
            </div>
          </div>
          )}

          {/* Preview Panel */}
          <div className={generatedPaper ? "lg:col-span-1" : "lg:col-span-2"}>
            <AnimatePresence mode="wait">
              {showProgress && isGenerating ? (
                <PaperProgressTracker
                  key="progress"
                  topic={config.topic}
                  overallProgress={overallProgress}
                  currentPhase={currentPhase}
                  steps={progressSteps}
                />
              ) : generatedPaper ? (
                <motion.div
                  key="paper"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  className="bg-card border border-border rounded-xl overflow-hidden"
                >
                  {/* Paper Header */}
                  <div className="bg-gradient-to-r from-primary/10 to-primary/5 p-6 border-b border-border">
                    <h2 className="text-xl font-bold mb-2">{config.topic}</h2>
                    <div className="flex items-center gap-6 text-sm text-muted-foreground mb-3">
                      <div>
                        <span className="font-semibold text-foreground">{result?.wordCount || 0}</span> words
                      </div>
                      <div>
                        <span className="font-semibold text-foreground">{result?.referenceCount || 0}</span> references
                      </div>
                      <div>
                        <span className="font-semibold text-foreground">{config.citationStyle}</span> style
                      </div>
                      <div>
                        <span className="font-semibold text-foreground">{config.academicLevel}</span> level
                      </div>
                    </div>
                    
                    {/* Paper Stats */}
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
                      {generatedPaper.length} characters
                    </span>
                  </div>

                  {/* Paper Content */}
                  <div className="p-6 overflow-y-auto" style={{ maxHeight: 'calc(100vh - 20rem)' }}>
                    {isPreviewMode ? (
                      <div className="prose prose-sm dark:prose-invert max-w-none">
                        <ReactMarkdown remarkPlugins={[remarkGfm]}>
                          {generatedPaper}
                        </ReactMarkdown>
                      </div>
                    ) : (
                      <pre className="font-mono text-sm whitespace-pre-wrap">{generatedPaper}</pre>
                    )}
                  </div>

                  {/* Actions - Fixed at bottom */}
                  <div className="bg-background p-4 border-t border-border sticky bottom-0">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-muted-foreground">
                        ✅ Paper generated successfully
                      </p>
                      <div className="flex gap-2">
                        <Button 
                          onClick={async () => {
                            try {
                              const response = await fetch("/api/files/save", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  content: generatedPaper,
                                  title: config.topic,
                                  type: "research-paper"
                                }),
                              });
                              const data = await response.json();
                              if (data.success) {
                                alert("Saved to your files successfully!");
                              } else {
                                throw new Error(data.error);
                              }
                            } catch (error) {
                              console.error("Error saving to files:", error);
                              alert("Failed to save to files. Please try again.");
                            }
                          }}
                          variant="outline" 
                          size="sm"
                          className="gap-2"
                        >
                          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 13h6m-3-3v6m5 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                          </svg>
                          Save to Files
                        </Button>
                        <Button 
                          onClick={async () => {
                            try {
                              const response = await fetch("/api/files/save", {
                                method: "POST",
                                headers: { "Content-Type": "application/json" },
                                body: JSON.stringify({
                                  content: generatedPaper,
                                  title: config.topic,
                                  type: "research-paper"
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
                          }}
                          variant="outline" 
                          size="sm"
                          className="gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          Open in Editor
                        </Button>
                        <Button 
                          onClick={() => {
                            setGeneratedPaper(null);
                            setResult(null);
                            setShowProgress(false);
                          }} 
                          variant="default"
                          size="sm"
                          className="gap-2"
                        >
                          <FileText className="w-4 h-4" />
                          New Paper
                        </Button>
                      </div>
                    </div>
                  </div>
                </motion.div>
              ) : (
                <motion.div
                  key="empty"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="bg-card border border-border rounded-xl p-12 text-center"
                >
                  <div className="w-20 h-20 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-6">
                    <FileText className="w-10 h-10 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-2">Ready to Generate</h3>
                  <p className="text-muted-foreground max-w-md mx-auto">
                    Configure your paper settings on the left and click "Generate Essay" to create a professional academic paper with proper citations.
                  </p>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
