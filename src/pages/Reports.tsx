import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ScrollArea } from "@/components/ui/scroll-area";
import {
  BarChart3,
  CheckCircle2,
  XCircle,
  Play,
  TrendingUp,
  TrendingDown,
  Activity,
  Calendar,
} from "lucide-react";

export default function Reports() {
  const { data: stats, isLoading: statsLoading } = trpc.testRun.getStats.useQuery();
  const { data: testRuns, isLoading: runsLoading } = trpc.testRun.list.useQuery({ limit: 100 });

  const isLoading = statsLoading || runsLoading;

  // Calculate trends
  const totalRuns = stats?.totalRuns ?? 0;
  const passedRuns = stats?.passedRuns ?? 0;
  const failedRuns = stats?.failedRuns ?? 0;
  const successRate = totalRuns > 0 ? Math.round((passedRuns / totalRuns) * 100) : 0;

  // Group by date
  const runsByDate = testRuns?.reduce((acc, run) => {
    const date = run.createdAt
      ? new Date(run.createdAt).toLocaleDateString()
      : "Unknown";
    if (!acc[date]) acc[date] = { total: 0, passed: 0, failed: 0 };
    acc[date].total++;
    if (run.status === "passed") acc[date].passed++;
    if (run.status === "failed") acc[date].failed++;
    return acc;
  }, {} as Record<string, { total: number; passed: number; failed: number }>);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Test Reports
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Comprehensive test execution reports and analytics
        </p>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Total Executions</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-3xl font-bold text-slate-900 dark:text-white">{totalRuns}</p>
                )}
              </div>
              <div className="p-3 rounded-lg bg-blue-50 dark:bg-blue-900/20">
                <Play className="h-6 w-6 text-blue-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Passed</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-3xl font-bold text-emerald-600">{passedRuns}</p>
                )}
              </div>
              <div className="p-3 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                <CheckCircle2 className="h-6 w-6 text-emerald-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Failed</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <p className="text-3xl font-bold text-red-600">{failedRuns}</p>
                )}
              </div>
              <div className="p-3 rounded-lg bg-red-50 dark:bg-red-900/20">
                <XCircle className="h-6 w-6 text-red-600" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-slate-500 dark:text-slate-400">Success Rate</p>
                {isLoading ? (
                  <Skeleton className="h-8 w-16 mt-2" />
                ) : (
                  <div className="flex items-center gap-2">
                    <p className="text-3xl font-bold text-violet-600">{successRate}%</p>
                    {successRate >= 70 ? (
                      <TrendingUp className="h-5 w-5 text-emerald-500" />
                    ) : (
                      <TrendingDown className="h-5 w-5 text-red-500" />
                    )}
                  </div>
                )}
              </div>
              <div className="p-3 rounded-lg bg-violet-50 dark:bg-violet-900/20">
                <BarChart3 className="h-6 w-6 text-violet-600" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Reports */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Test Runs Table */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              Recent Test Runs
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {testRuns && testRuns.length > 0 ? (
                <div className="space-y-2">
                  {testRuns.map((run) => (
                    <div
                      key={run.id}
                      className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                    >
                      <div className="flex items-center gap-3">
                        <div
                          className={`h-2.5 w-2.5 rounded-full ${
                            run.status === "passed"
                              ? "bg-emerald-500"
                              : run.status === "failed"
                              ? "bg-red-500"
                              : run.status === "running"
                              ? "bg-amber-500"
                              : "bg-slate-400"
                          }`}
                        />
                        <div>
                          <p className="text-sm font-medium text-slate-900 dark:text-white">
                            Run #{run.id}
                          </p>
                          <p className="text-xs text-slate-500">
                            {run.createdAt
                              ? new Date(run.createdAt).toLocaleString()
                              : "N/A"}
                            {run.duration && ` | ${(run.duration / 1000).toFixed(1)}s`}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <div className="text-right">
                          <p className="text-xs text-slate-500">
                            {run.passedSteps}/{run.totalSteps} steps
                          </p>
                        </div>
                        <Badge
                          variant={run.status === "passed" ? "default" : "destructive"}
                          className={
                            run.status === "passed"
                              ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                              : run.status === "failed"
                              ? "bg-red-100 text-red-700 hover:bg-red-100"
                              : ""
                          }
                        >
                          {run.status}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <BarChart3 className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No test runs recorded yet</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>

        {/* Daily Summary */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Calendar className="h-5 w-5 text-emerald-600" />
              Daily Summary
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ScrollArea className="h-[400px]">
              {runsByDate && Object.keys(runsByDate).length > 0 ? (
                <div className="space-y-3">
                  {Object.entries(runsByDate)
                    .sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime())
                    .map(([date, data]) => {
                      const daySuccessRate =
                        data.total > 0
                          ? Math.round((data.passed / data.total) * 100)
                          : 0;
                      return (
                        <div
                          key={date}
                          className="p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50"
                        >
                          <div className="flex items-center justify-between mb-2">
                            <p className="text-sm font-medium text-slate-900 dark:text-white">
                              {date}
                            </p>
                            <Badge
                              className={
                                daySuccessRate >= 80
                                  ? "bg-emerald-100 text-emerald-700"
                                  : daySuccessRate >= 50
                                  ? "bg-amber-100 text-amber-700"
                                  : "bg-red-100 text-red-700"
                              }
                            >
                              {daySuccessRate}%
                            </Badge>
                          </div>
                          <div className="flex gap-1 h-2 rounded-full overflow-hidden">
                            {data.passed > 0 && (
                              <div
                                className="bg-emerald-500 h-full"
                                style={{
                                  width: `${(data.passed / data.total) * 100}%`,
                                }}
                              />
                            )}
                            {data.failed > 0 && (
                              <div
                                className="bg-red-500 h-full"
                                style={{
                                  width: `${(data.failed / data.total) * 100}%`,
                                }}
                              />
                            )}
                          </div>
                          <div className="flex justify-between mt-1">
                            <span className="text-xs text-emerald-600">
                              {data.passed} passed
                            </span>
                            <span className="text-xs text-red-600">
                              {data.failed} failed
                            </span>
                            <span className="text-xs text-slate-500">
                              {data.total} total
                            </span>
                          </div>
                        </div>
                      );
                    })}
                </div>
              ) : (
                <div className="text-center py-8 text-slate-500">
                  <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p>No data available yet</p>
                </div>
              )}
            </ScrollArea>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
