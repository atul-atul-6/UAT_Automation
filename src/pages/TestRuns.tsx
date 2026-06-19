import { useState } from "react";
import { useSearchParams } from "react-router";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { ScrollArea } from "@/components/ui/scroll-area";
import { useToast } from "@/hooks/use-toast";
import {
  Play,
  Plus,
  Loader2,
  CheckCircle2,
  XCircle,
  Clock,
  Eye,
  Trash2,
  Video,
  Image,
  ScrollText,
  MonitorPlay,
} from "lucide-react";

export default function TestRuns() {
  const { toast } = useToast();
  const [searchParams] = useSearchParams();
  const preselectedCase = searchParams.get("case");
  const preselectedRun = searchParams.get("run");

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [selectedTestCase, setSelectedTestCase] = useState<string>(preselectedCase || "");
  const [selectedWebsite, setSelectedWebsite] = useState<string>("");
  const [detailRunId, setDetailRunId] = useState<number | null>(
    preselectedRun ? parseInt(preselectedRun) : null
  );
  const [executingRunId, setExecutingRunId] = useState<number | null>(null);

  const utils = trpc.useUtils();

  const { data: testRuns, isLoading } = trpc.testRun.list.useQuery();
  const { data: testCases } = trpc.testCase.list.useQuery();
  const { data: websites } = trpc.website.list.useQuery();
  const { data: runDetail } = trpc.testRun.getById.useQuery(
    { id: detailRunId! },
    { enabled: !!detailRunId }
  );

  const createMutation = trpc.testRun.create.useMutation({
    onSuccess: (data) => {
      utils.testRun.list.invalidate();
      setCreateDialogOpen(false);
      toast({ title: "Test run created" });
      // Auto-execute
      handleExecute(data.id);
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const executeMutation = trpc.testExecution.execute.useMutation({
    onSuccess: (data) => {
      setExecutingRunId(null);
      utils.testRun.list.invalidate();
      utils.testRun.getById.invalidate();
      if (data.success) {
        toast({ title: "Test completed successfully!" });
      } else {
        toast({
          title: "Test completed with failures",
          description: data.error,
          variant: "destructive",
        });
      }
    },
    onError: (err) => {
      setExecutingRunId(null);
      toast({ title: "Execution error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = trpc.testRun.delete.useMutation({
    onSuccess: () => {
      utils.testRun.list.invalidate();
      toast({ title: "Test run deleted" });
    },
  });

  const handleExecute = (runId: number) => {
    setExecutingRunId(runId);
    executeMutation.mutate({ testRunId: runId });
  };

  const handleCreate = () => {
    if (!selectedTestCase || !selectedWebsite) {
      toast({ title: "Please select both test case and website", variant: "destructive" });
      return;
    }
    createMutation.mutate({
      testCaseId: parseInt(selectedTestCase),
      websiteId: parseInt(selectedWebsite),
    });
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "passed":
        return (
          <Badge className="bg-emerald-100 text-emerald-700 dark:bg-emerald-900/20 dark:text-emerald-400">
            <CheckCircle2 className="h-3 w-3 mr-1" />
            Passed
          </Badge>
        );
      case "failed":
        return (
          <Badge variant="destructive">
            <XCircle className="h-3 w-3 mr-1" />
            Failed
          </Badge>
        );
      case "running":
        return (
          <Badge className="bg-amber-100 text-amber-700 dark:bg-amber-900/20 dark:text-amber-400">
            <Loader2 className="h-3 w-3 mr-1 animate-spin" />
            Running
          </Badge>
        );
      case "cancelled":
        return <Badge variant="secondary">Cancelled</Badge>;
      default:
        return (
          <Badge variant="outline">
            <Clock className="h-3 w-3 mr-1" />
            Pending
          </Badge>
        );
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Test Runs
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Execute and monitor test runs
          </p>
        </div>
        <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
          <DialogTrigger asChild>
            <Button className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              New Test Run
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Create Test Run</DialogTitle>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-1.5 block">Test Case *</label>
                <Select value={selectedTestCase} onValueChange={setSelectedTestCase}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a test case..." />
                  </SelectTrigger>
                  <SelectContent>
                    {testCases?.map((tc) => (
                      <SelectItem key={tc.id} value={tc.id.toString()}>
                        {tc.name} ({tc.totalSteps} steps)
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <label className="text-sm font-medium mb-1.5 block">Website *</label>
                <Select value={selectedWebsite} onValueChange={setSelectedWebsite}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select a website..." />
                  </SelectTrigger>
                  <SelectContent>
                    {websites?.map((w) => (
                      <SelectItem key={w.id} value={w.id.toString()}>
                        {w.name} ({w.url})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <Button
                className="w-full bg-emerald-600 hover:bg-emerald-700"
                onClick={handleCreate}
                disabled={createMutation.isPending}
              >
                {createMutation.isPending ? (
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                ) : (
                  <Play className="h-4 w-4 mr-2" />
                )}
                Create & Execute
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Test Runs List */}
      {isLoading ? (
        <div className="space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="h-20 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : testRuns && testRuns.length > 0 ? (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Runs List */}
          <div className="lg:col-span-2 space-y-3">
            {testRuns.map((run) => (
              <Card
                key={run.id}
                className={`border-slate-200 dark:border-slate-800 cursor-pointer transition-all hover:shadow-md ${
                  detailRunId === run.id
                    ? "ring-2 ring-emerald-500 dark:ring-emerald-400"
                    : ""
                }`}
                onClick={() => setDetailRunId(run.id)}
              >
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <div className="p-2 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                        <MonitorPlay className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-semibold text-slate-900 dark:text-white">
                            Run #{run.id}
                          </h3>
                          {getStatusBadge(run.status)}
                        </div>
                        <p className="text-sm text-slate-500 dark:text-slate-400">
                          Test Case #{run.testCaseId} | Website #{run.websiteId}
                          {run.duration && ` | ${(run.duration / 1000).toFixed(1)}s`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {run.status === "pending" && (
                        <Button
                          size="sm"
                          className="bg-emerald-600 hover:bg-emerald-700"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecute(run.id);
                          }}
                          disabled={executingRunId === run.id}
                        >
                          {executingRunId === run.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                      {run.status === "failed" && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={(e) => {
                            e.stopPropagation();
                            handleExecute(run.id);
                          }}
                          disabled={executingRunId === run.id}
                        >
                          {executingRunId === run.id ? (
                            <Loader2 className="h-3.5 w-3.5 animate-spin" />
                          ) : (
                            <Play className="h-3.5 w-3.5" />
                          )}
                        </Button>
                      )}
                      <Button
                        variant="ghost"
                        size="sm"
                        className="text-red-600 hover:text-red-700 hover:bg-red-50"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm("Delete this test run?")) {
                            deleteMutation.mutate({ id: run.id });
                          }
                        }}
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </Button>
                    </div>
                  </div>
                  {/* Progress bar */}
                  {run.totalSteps > 0 && (
                    <div className="mt-3 flex gap-1">
                      {Array.from({ length: Math.min(run.totalSteps, 20) }).map((_, i) => (
                        <div
                          key={i}
                          className={`h-1.5 flex-1 rounded-full ${
                            i < run.passedSteps
                              ? "bg-emerald-500"
                              : i < run.passedSteps + run.failedSteps
                              ? "bg-red-500"
                              : "bg-slate-200 dark:bg-slate-700"
                          }`}
                        />
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>

          {/* Run Detail */}
          <div className="lg:col-span-1">
            {runDetail ? (
              <Card className="border-slate-200 dark:border-slate-800 sticky top-4">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-base">Run #{runDetail.id} Details</CardTitle>
                    {getStatusBadge(runDetail.status)}
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Stats */}
                  <div className="grid grid-cols-3 gap-2">
                    <div className="text-center p-2 bg-emerald-50 dark:bg-emerald-900/20 rounded-lg">
                      <p className="text-lg font-bold text-emerald-600">
                        {runDetail.passedSteps}
                      </p>
                      <p className="text-xs text-emerald-600/70">Passed</p>
                    </div>
                    <div className="text-center p-2 bg-red-50 dark:bg-red-900/20 rounded-lg">
                      <p className="text-lg font-bold text-red-600">
                        {runDetail.failedSteps}
                      </p>
                      <p className="text-xs text-red-600/70">Failed</p>
                    </div>
                    <div className="text-center p-2 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                      <p className="text-lg font-bold text-blue-600">
                        {runDetail.totalSteps}
                      </p>
                      <p className="text-xs text-blue-600/70">Total</p>
                    </div>
                  </div>

                  {/* Video */}
                  {runDetail.videoPath && (
                    <div>
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <Video className="h-4 w-4" />
                        Recording
                      </p>
                      <video
                        src={runDetail.videoPath}
                        controls
                        className="w-full rounded-lg border"
                        preload="metadata"
                      />
                    </div>
                  )}

                  {/* Steps */}
                  {runDetail.steps && runDetail.steps.length > 0 && (
                    <div>
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <ScrollText className="h-4 w-4" />
                        Step Results
                      </p>
                      <ScrollArea className="h-[300px]">
                        <div className="space-y-2">
                          {runDetail.steps.map((step) => (
                            <div
                              key={step.id}
                              className={`p-2 rounded-lg text-sm ${
                                step.status === "passed"
                                  ? "bg-emerald-50 dark:bg-emerald-900/20 border border-emerald-200 dark:border-emerald-800"
                                  : step.status === "failed"
                                  ? "bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800"
                                  : "bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700"
                              }`}
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-medium">
                                  {step.stepNumber}. {step.action}
                                </span>
                                {step.status === "passed" && (
                                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                                )}
                                {step.status === "failed" && (
                                  <XCircle className="h-4 w-4 text-red-600" />
                                )}
                                {step.status === "pending" && (
                                  <Clock className="h-4 w-4 text-slate-400" />
                                )}
                              </div>
                              {step.target && (
                                <p className="text-xs text-slate-500 mt-0.5 truncate">
                                  {step.target}
                                </p>
                              )}
                              {step.errorMessage && (
                                <p className="text-xs text-red-600 mt-1">
                                  {step.errorMessage}
                                </p>
                              )}
                              {/* Screenshots */}
                              {(step.screenshotBefore || step.screenshotAfter) && (
                                <div className="flex gap-2 mt-2">
                                  {step.screenshotBefore && (
                                    <a
                                      href={step.screenshotBefore}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                    >
                                      <Image className="h-3 w-3" />
                                      Before
                                    </a>
                                  )}
                                  {step.screenshotAfter && (
                                    <a
                                      href={step.screenshotAfter}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="text-xs text-blue-600 hover:underline flex items-center gap-1"
                                    >
                                      <Image className="h-3 w-3" />
                                      After
                                    </a>
                                  )}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </ScrollArea>
                    </div>
                  )}

                  {/* Logs */}
                  {runDetail.logs && (
                    <div>
                      <p className="text-sm font-medium mb-2 flex items-center gap-2">
                        <ScrollText className="h-4 w-4" />
                        Logs
                      </p>
                      <ScrollArea className="h-[200px]">
                        <pre className="text-xs bg-slate-950 text-slate-300 p-3 rounded-lg whitespace-pre-wrap">
                          {runDetail.logs}
                        </pre>
                      </ScrollArea>
                    </div>
                  )}
                </CardContent>
              </Card>
            ) : (
              <Card className="border-slate-200 dark:border-slate-800">
                <CardContent className="flex flex-col items-center justify-center py-16">
                  <Eye className="h-12 w-12 text-slate-300 mb-4" />
                  <p className="text-slate-500 dark:text-slate-400 text-center">
                    Select a test run to view details
                  </p>
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      ) : (
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Play className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
              No test runs yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-center max-w-sm mb-4">
              Create a test run to execute your test cases.
            </p>
            <Button
              onClick={() => setCreateDialogOpen(true)}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              New Test Run
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
