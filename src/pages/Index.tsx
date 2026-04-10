import { useState, useCallback } from "react";
import { motion } from "framer-motion";
import { FileText } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import QuestionPaperForm, { PaperConfig } from "@/components/QuestionPaperForm";
import QuestionPaperDisplay from "@/components/QuestionPaperDisplay";

export default function Index() {
  const [paper, setPaper] = useState<string | null>(null);
  const [currentSubject, setCurrentSubject] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();

  const handleGenerate = useCallback(async (config: PaperConfig) => {
    setIsLoading(true);
    setPaper(null);
    setCurrentSubject(config.subjectName);

    try {
      const { data, error } = await supabase.functions.invoke("generate-paper", {
        body: config,
      });

      if (error) throw error;
      if (!data?.paper) throw new Error("No paper returned");

      setPaper(data.paper);
      toast({ title: "Question paper generated!", description: "Scroll down to view your paper." });
    } catch (err: any) {
      console.error(err);
      toast({
        title: "Generation failed",
        description: err.message || "Something went wrong. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  }, [toast]);

  const handleDownloadPDF = useCallback(() => {
    const el = document.getElementById("paper-output");
    if (!el) return;
    const printWindow = window.open("", "_blank");
    if (!printWindow) return;
    printWindow.document.write(`
      <html><head><title>${currentSubject} - Question Paper</title>
      <style>
        body { font-family: 'Georgia', serif; padding: 40px; line-height: 1.7; color: #1a1a2e; max-width: 800px; margin: 0 auto; }
        pre, code { white-space: pre-wrap; }
      </style></head>
      <body><pre style="white-space:pre-wrap;font-family:Georgia,serif;">${el.innerText}</pre></body></html>
    `);
    printWindow.document.close();
    printWindow.print();
  }, [currentSubject]);

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="border-b bg-card/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="container max-w-3xl mx-auto flex items-center gap-3 py-4 px-4">
          <div className="flex items-center justify-center h-9 w-9 rounded-lg bg-primary">
            <FileText className="h-5 w-5 text-primary-foreground" />
          </div>
          <div>
            <h1 className="font-display text-xl font-bold leading-tight">PaperCraft AI</h1>
            <p className="text-xs text-muted-foreground">Intelligent Question Paper Generator</p>
          </div>
        </div>
      </header>

      {/* Hero */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="container max-w-3xl mx-auto px-4 pt-10 pb-6 text-center"
      >
        <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight">
          Generate exam papers{" "}
          <span className="text-accent">in seconds</span>
        </h2>
        <p className="mt-3 text-muted-foreground max-w-lg mx-auto">
          Enter your syllabus, configure the paper structure, and let AI craft a professional question paper ready for print.
        </p>
      </motion.section>

      {/* Main content */}
      <main className="container max-w-3xl mx-auto px-4 pb-16 space-y-10">
        <QuestionPaperForm onGenerate={handleGenerate} isLoading={isLoading} />
        {paper && (
          <QuestionPaperDisplay
            paper={paper}
            subjectName={currentSubject}
            onDownloadPDF={handleDownloadPDF}
          />
        )}
      </main>
    </div>
  );
}
