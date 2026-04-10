import { useState } from "react";
import { motion } from "framer-motion";
import { BookOpen, Sparkles, FileText, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export interface PaperConfig {
  syllabus: string;
  subjectName: string;
  numMCQ: number;
  numShort: number;
  numLong: number;
  difficulty: "Easy" | "Medium" | "Hard";
  duration: string;
}

interface Props {
  onGenerate: (config: PaperConfig) => void;
  isLoading: boolean;
}

export default function QuestionPaperForm({ onGenerate, isLoading }: Props) {
  const [config, setConfig] = useState<PaperConfig>({
    syllabus: "",
    subjectName: "",
    numMCQ: 5,
    numShort: 5,
    numLong: 3,
    difficulty: "Medium",
    duration: "3 Hours",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!config.syllabus.trim() || !config.subjectName.trim()) return;
    onGenerate(config);
  };

  return (
    <motion.form
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: 0.2 }}
      onSubmit={handleSubmit}
      className="space-y-6"
    >
      <div className="rounded-lg border bg-card p-6 shadow-card space-y-5">
        <div className="flex items-center gap-2 text-primary">
          <GraduationCap className="h-5 w-5" />
          <h2 className="font-display text-lg font-semibold">Paper Configuration</h2>
        </div>

        <div className="space-y-2">
          <Label htmlFor="subject" className="font-medium">Subject Name</Label>
          <Input
            id="subject"
            placeholder="e.g. Data Structures & Algorithms"
            value={config.subjectName}
            onChange={(e) => setConfig({ ...config, subjectName: e.target.value })}
            className="bg-background"
          />
        </div>

        <div className="space-y-2">
          <Label htmlFor="syllabus" className="font-medium">
            <span className="flex items-center gap-1.5">
              <BookOpen className="h-4 w-4" />
              Syllabus / Topics
            </span>
          </Label>
          <Textarea
            id="syllabus"
            placeholder="Enter your syllabus topics, one per line...&#10;&#10;e.g.&#10;Arrays and Linked Lists&#10;Trees and Graphs&#10;Sorting and Searching Algorithms&#10;Dynamic Programming"
            value={config.syllabus}
            onChange={(e) => setConfig({ ...config, syllabus: e.target.value })}
            className="min-h-[160px] bg-background resize-y"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label className="font-medium">Difficulty Level</Label>
            <Select
              value={config.difficulty}
              onValueChange={(v) => setConfig({ ...config, difficulty: v as PaperConfig["difficulty"] })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Easy">Easy</SelectItem>
                <SelectItem value="Medium">Medium</SelectItem>
                <SelectItem value="Hard">Hard</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <Label className="font-medium">Duration</Label>
            <Select
              value={config.duration}
              onValueChange={(v) => setConfig({ ...config, duration: v })}
            >
              <SelectTrigger className="bg-background">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="1 Hour">1 Hour</SelectItem>
                <SelectItem value="2 Hours">2 Hours</SelectItem>
                <SelectItem value="3 Hours">3 Hours</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-4">
          <div className="space-y-2">
            <Label className="font-medium flex items-center gap-1">
              <FileText className="h-3.5 w-3.5" /> MCQs
              <span className="text-muted-foreground text-xs">(2 marks)</span>
            </Label>
            <Input
              type="number"
              min={0}
              max={20}
              value={config.numMCQ}
              onChange={(e) => setConfig({ ...config, numMCQ: parseInt(e.target.value) || 0 })}
              className="bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-medium flex items-center gap-1">
              Short
              <span className="text-muted-foreground text-xs">(5 marks)</span>
            </Label>
            <Input
              type="number"
              min={0}
              max={20}
              value={config.numShort}
              onChange={(e) => setConfig({ ...config, numShort: parseInt(e.target.value) || 0 })}
              className="bg-background"
            />
          </div>
          <div className="space-y-2">
            <Label className="font-medium flex items-center gap-1">
              Long
              <span className="text-muted-foreground text-xs">(10 marks)</span>
            </Label>
            <Input
              type="number"
              min={0}
              max={10}
              value={config.numLong}
              onChange={(e) => setConfig({ ...config, numLong: parseInt(e.target.value) || 0 })}
              className="bg-background"
            />
          </div>
        </div>

        <div className="rounded-md bg-secondary/50 px-4 py-3 text-sm text-muted-foreground">
          Total Marks: <span className="font-semibold text-foreground">
            {config.numMCQ * 2 + config.numShort * 5 + config.numLong * 10}
          </span>
        </div>
      </div>

      <Button
        type="submit"
        size="lg"
        disabled={isLoading || !config.syllabus.trim() || !config.subjectName.trim()}
        className="w-full gap-2 font-semibold text-base h-12"
      >
        {isLoading ? (
          <>
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
            Generating Paper...
          </>
        ) : (
          <>
            <Sparkles className="h-4 w-4" />
            Generate Question Paper
          </>
        )}
      </Button>
    </motion.form>
  );
}
