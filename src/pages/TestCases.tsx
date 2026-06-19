import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { Link } from "react-router";
import {
  ClipboardList,
  Search,
  Sparkles,
  Trash2,
  ChevronDown,
  Eye,
  Play,
  Zap,
  Loader2,
} from "lucide-react";

export default function TestCases() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [selectedWebsite, setSelectedWebsite] = useState<string>("all");
  const [aiDialogOpen, setAiDialogOpen] = useState(false);
  const [previewDialogOpen, setPreviewDialogOpen] = useState(false);
  const [functionName, setFunctionName] = useState("");
  const [aiWebsiteId, setAiWebsiteId] = useState<number>(0);
  const [previewData, setPreviewData] = useState<{
    cases: Array<{
      name: string;
      description: string;
      priority: string;
      functionName: string;
      stepCount: number;
      steps: Array<{
        stepNumber: number;
        action: string;
        target: string | null;
        description: string;
        expectedResult: string | null;
      }>;
    }>;
  } | null>(null);

  const utils = trpc.useUtils();

  const { data: testCases, isLoading } = trpc.testCase.list.useQuery(
    selectedWebsite && selectedWebsite !== "all"
      ? { websiteId: parseInt(selectedWebsite) }
      : undefined
  );

  const { data: websites } = trpc.website.list.useQuery();

  const generateMutation = trpc.aiGenerator.generateByFunction.useMutation({
    onSuccess: (data) => {
      utils.testCase.list.invalidate();
      setAiDialogOpen(false);
      setFunctionName("");
      toast({
        title: "Test cases generated!",
        description: `${data.generatedCount} test cases created successfully.`,
      });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = trpc.testCase.delete.useMutation({
    onSuccess: () => {
      utils.testCase.list.invalidate();
      toast({ title: "Test case deleted" });
    },
  });

  const handlePreview = async () => {
    if (!aiWebsiteId || !functionName.trim()) {
      toast({ title: "Please select a website and enter a function name", variant: "destructive" });
      return;
    }
    const result = await utils.aiGenerator.previewByFunction.fetch({
      websiteId: aiWebsiteId,
      functionName,
    });
    setPreviewData(result);
    setPreviewDialogOpen(true);
  };

  const handleGenerate = () => {
    if (!aiWebsiteId || !functionName.trim()) {
      toast({ title: "Please select a website and enter a function name", variant: "destructive" });
      return;
    }
    generateMutation.mutate({ websiteId: aiWebsiteId, functionName });
  };

  const getPriorityColor = (priority: string) => {
    switch (priority) {
      case "critical":
        return "bg-red-100 text-red-700 dark:bg-red-900/20 dark:text-red-400";
      case "high":
        return "bg-orange-100 text-orange-700 dark:bg-orange-900/20 dark:text-orange-400";
      case "medium":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400";
      case "draft":
        return "bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400";
      default:
        return "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-400";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Test Cases
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage and generate test cases for your websites
          </p>
        </div>
        <Dialog open={aiDialogOpen} onOpenChange={setAiDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-violet-600 hover:bg-violet-700">
              <Sparkles className="h-4 w-4 mr-2" />
              AI Generate Tests
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-violet-600" />
                AI Test Case Generator
              </DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="ai-website">Select Website *</Label>
                <Select
                  value={aiWebsiteId.toString()}
                  onValueChange={(v) => setAiWebsiteId(parseInt(v))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a website..." />
                  </SelectTrigger>
                  <SelectContent>
                    {websites?.map((w) => (
                      <SelectItem key={w.id} value={w.id.toString()}>
                        {w.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="function-name">Function Name or Feature *</Label>
                <Input
                  id="function-name"
                  value={functionName}
                  onChange={(e) => setFunctionName(e.target.value)}
                  placeholder="e.g., login, search, checkout, navigation..."
                />
                <p className="text-xs text-slate-500 mt-1">
                  Enter a function name like "login", "search", "form", or "all" for comprehensive tests
                </p>
              </div>
              <div className="flex gap-3">
                <Button
                  variant="outline"
                  className="flex-1"
                  onClick={handlePreview}
                  disabled={!aiWebsiteId || !functionName.trim()}
                >
                  <Eye className="h-4 w-4 mr-2" />
                  Preview
                </Button>
                <Button
                  className="flex-1 bg-violet-600 hover:bg-violet-700"
                  onClick={handleGenerate}
                  disabled={generateMutation.isPending || !aiWebsiteId || !functionName.trim()}
                >
                  {generateMutation.isPending ? (
                    <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  ) : (
                    <Sparkles className="h-4 w-4 mr-2" />
                  )}
                  Generate
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <div className="relative max-w-sm flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <Input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search test cases..."
            className="pl-10"
          />
        </div>
        <Select value={selectedWebsite} onValueChange={setSelectedWebsite}>
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="Filter by website" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Websites</SelectItem>
            {websites?.map((w) => (
              <SelectItem key={w.id} value={w.id.toString()}>
                {w.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {/* Test Cases List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-24 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : testCases && testCases.length > 0 ? (
        <div className="space-y-3">
          {testCases
            .filter(
              (tc) =>
                !search ||
                tc.name.toLowerCase().includes(search.toLowerCase()) ||
                tc.functionName?.toLowerCase().includes(search.toLowerCase())
            )
            .map((testCase) => (
              <Collapsible key={testCase.id}>
                <Card className="border-slate-200 dark:border-slate-800">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="p-2 rounded-lg bg-violet-50 dark:bg-violet-900/20">
                          <ClipboardList className="h-5 w-5 text-violet-600" />
                        </div>
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold text-slate-900 dark:text-white">
                              {testCase.name}
                            </h3>
                            <Badge className={getPriorityColor(testCase.priority)}>
                              {testCase.priority}
                            </Badge>
                            <Badge className={getStatusColor(testCase.status)}>
                              {testCase.status}
                            </Badge>
                            {testCase.isAiGenerated && (
                              <Badge className="bg-violet-100 text-violet-700 dark:bg-violet-900/20 dark:text-violet-400">
                                AI
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-slate-500 dark:text-slate-400 mt-0.5">
                            {testCase.functionName && (
                              <span className="mr-2">Function: {testCase.functionName}</span>
                            )}
                            {testCase.totalSteps} steps
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Link to={`/test-runs?case=${testCase.id}`}>
                          <Button variant="outline" size="sm">
                            <Play className="h-3.5 w-3.5 mr-1" />
                            Run
                          </Button>
                        </Link>
                        <CollapsibleTrigger asChild>
                          <Button variant="ghost" size="sm">
                            <ChevronDown className="h-4 w-4" />
                          </Button>
                        </CollapsibleTrigger>
                        <Button
                          variant="ghost"
                          size="sm"
                          className="text-red-600 hover:text-red-700 hover:bg-red-50"
                          onClick={() => {
                            if (confirm("Delete this test case?")) {
                              deleteMutation.mutate({ id: testCase.id });
                            }
                          }}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                  <CollapsibleContent>
                    <div className="px-4 pb-4 border-t border-slate-100 dark:border-slate-800 pt-3">
                      {testCase.description && (
                        <p className="text-sm text-slate-600 dark:text-slate-400 mb-3">
                          {testCase.description}
                        </p>
                      )}
                      <p className="text-xs text-slate-500">
                        Created: {testCase.createdAt ? new Date(testCase.createdAt).toLocaleDateString() : "N/A"}
                        {" | "}
                        Updated: {testCase.updatedAt ? new Date(testCase.updatedAt).toLocaleDateString() : "N/A"}
                      </p>
                    </div>
                  </CollapsibleContent>
                </Card>
              </Collapsible>
            ))}
        </div>
      ) : (
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <ClipboardList className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
              No test cases yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-center max-w-sm mb-4">
              Use the AI Test Generator to automatically create test cases for your websites.
            </p>
            <Button
              onClick={() => setAiDialogOpen(true)}
              className="bg-violet-600 hover:bg-violet-700"
            >
              <Sparkles className="h-4 w-4 mr-2" />
              Generate Test Cases
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Preview Dialog */}
      <Dialog open={previewDialogOpen} onOpenChange={setPreviewDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Preview Generated Tests</DialogTitle>
          </DialogHeader>
          {previewData && (
            <div className="space-y-4">
              {previewData.cases.map((testCase, i) => (
                <Card key={i} className="border-slate-200 dark:border-slate-800">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-2">
                      <CardTitle className="text-base">{testCase.name}</CardTitle>
                      <Badge className={getPriorityColor(testCase.priority)}>
                        {testCase.priority}
                      </Badge>
                    </div>
                    <p className="text-sm text-slate-500">{testCase.description}</p>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm font-medium mb-2">
                      {testCase.stepCount} Steps:
                    </p>
                    <div className="space-y-2">
                      {testCase.steps.map((step) => (
                        <div
                          key={step.stepNumber}
                          className="flex gap-3 text-sm p-2 rounded bg-slate-50 dark:bg-slate-800"
                        >
                          <span className="font-mono text-xs text-slate-500 w-6">
                            {step.stepNumber}
                          </span>
                          <div>
                            <span className="font-medium">{step.action}</span>
                            {step.target && (
                              <span className="text-slate-500 ml-2">{step.target}</span>
                            )}
                            <p className="text-slate-500 text-xs mt-0.5">
                              {step.description}
                            </p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
              <Button
                className="w-full bg-violet-600 hover:bg-violet-700"
                onClick={() => {
                  setPreviewDialogOpen(false);
                  handleGenerate();
                }}
              >
                <Sparkles className="h-4 w-4 mr-2" />
                Generate These Tests
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
