import { motion } from "framer-motion";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";

interface Props {
  paper: string;
  subjectName: string;
  onDownloadPDF: () => void;
}

export default function QuestionPaperDisplay({ paper, subjectName, onDownloadPDF }: Props) {
  const handlePrint = () => window.print();

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-display text-xl font-semibold">Generated Paper</h2>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" onClick={handlePrint} className="gap-1.5">
            <Printer className="h-4 w-4" />
            Print
          </Button>
          <Button size="sm" onClick={onDownloadPDF} className="gap-1.5">
            <Download className="h-4 w-4" />
            Download PDF
          </Button>
        </div>
      </div>

      <div
        id="paper-output"
        className="rounded-lg border bg-card p-8 shadow-card paper-texture print:shadow-none print:border-none"
      >
        <div className="prose prose-sm max-w-none font-body whitespace-pre-wrap leading-relaxed text-card-foreground">
          {paper}
        </div>
      </div>
    </motion.div>
  );
}
