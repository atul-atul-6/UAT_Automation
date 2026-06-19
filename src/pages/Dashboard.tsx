import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "react-router";
import {
  Play,
  Globe,
  ClipboardList,
  CheckCircle2,
  XCircle,
  TrendingUp,
  Clock,
  ArrowRight,
  Activity,
  Zap,
} from "lucide-react";

export default function Dashboard() {
  const { data: stats, isLoading } = trpc.testRun.getStats.useQuery();

  const statCards = [
    {
      title: "Total Test Runs",
      value: stats?.totalRuns ?? 0,
      icon: Play,
      color: "text-blue-600",
      bgColor: "bg-blue-50 dark:bg-blue-900/20",
      link: "/test-runs",
    },
    {
      title: "Passed Tests",
      value: stats?.passedRuns ?? 0,
      icon: CheckCircle2,
      color: "text-emerald-600",
      bgColor: "bg-emerald-50 dark:bg-emerald-900/20",
      link: "/reports",
    },
    {
      title: "Failed Tests",
      value: stats?.failedRuns ?? 0,
      icon: XCircle,
      color: "text-red-600",
      bgColor: "bg-red-50 dark:bg-red-900/20",
      link: "/reports",
    },
    {
      title: "Success Rate",
      value: `${stats?.successRate ?? 0}%`,
      icon: TrendingUp,
      color: "text-violet-600",
      bgColor: "bg-violet-50 dark:bg-violet-900/20",
      link: "/reports",
    },
  ];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Dashboard
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Overview of your UAT testing activities
          </p>
        </div>
        <div className="flex gap-3">
          <Button asChild variant="outline">
            <Link to="/websites">
              <Globe className="h-4 w-4 mr-2" />
              Add Website
            </Link>
          </Button>
          <Button asChild className="bg-emerald-600 hover:bg-emerald-700">
            <Link to="/test-cases">
              <Zap className="h-4 w-4 mr-2" />
              Generate Tests
            </Link>
          </Button>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link key={stat.title} to={stat.link}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer border-slate-200 dark:border-slate-800">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-medium text-slate-500 dark:text-slate-400">
                        {stat.title}
                      </p>
                      {isLoading ? (
                        <Skeleton className="h-8 w-16 mt-2" />
                      ) : (
                        <p className="text-3xl font-bold text-slate-900 dark:text-white mt-2">
                          {stat.value}
                        </p>
                      )}
                    </div>
                    <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                      <Icon className={`h-6 w-6 ${stat.color}`} />
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          );
        })}
      </div>

      {/* Secondary Stats & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Stats */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Activity className="h-5 w-5 text-emerald-600" />
              System Overview
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {isLoading ? (
              Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-12 w-full" />
              ))
            ) : (
              <>
                <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <Globe className="h-5 w-5 text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Websites Monitored
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {stats?.totalWebsites ?? 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <ClipboardList className="h-5 w-5 text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Total Test Cases
                    </span>
                  </div>
                  <span className="font-semibold text-slate-900 dark:text-white">
                    {stats?.totalTestCases ?? 0}
                  </span>
                </div>
                <div className="flex items-center justify-between py-2 border-b border-slate-100 dark:border-slate-800">
                  <div className="flex items-center gap-3">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Success Rate
                    </span>
                  </div>
                  <span className="font-semibold text-emerald-600">
                    {stats?.successRate ?? 0}%
                  </span>
                </div>
                <div className="flex items-center justify-between py-2">
                  <div className="flex items-center gap-3">
                    <Clock className="h-5 w-5 text-slate-400" />
                    <span className="text-sm text-slate-600 dark:text-slate-400">
                      Running Tests
                    </span>
                  </div>
                  <span className="font-semibold text-amber-600">
                    {stats?.runningRuns ?? 0}
                  </span>
                </div>
              </>
            )}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Zap className="h-5 w-5 text-amber-600" />
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/websites">
                <Globe className="h-4 w-4 mr-2" />
                Add New Website
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/test-cases">
                <ClipboardList className="h-4 w-4 mr-2" />
                Manage Test Cases
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/test-runs">
                <Play className="h-4 w-4 mr-2" />
                View Test Runs
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
            <Button asChild variant="outline" className="w-full justify-start">
              <Link to="/reports">
                <TrendingUp className="h-4 w-4 mr-2" />
                View Reports
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        {/* Recent Test Runs */}
        <Card className="border-slate-200 dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5 text-blue-600" />
              Recent Test Runs
            </CardTitle>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-14 w-full mb-2" />
              ))
            ) : stats?.recentRuns && stats.recentRuns.length > 0 ? (
              <div className="space-y-3">
                {stats.recentRuns.map((run) => (
                  <Link
                    key={run.id}
                    to={`/test-runs?run=${run.id}`}
                    className="flex items-center justify-between p-3 rounded-lg bg-slate-50 dark:bg-slate-800/50 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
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
                            ? new Date(run.createdAt).toLocaleDateString()
                            : "N/A"}
                        </p>
                      </div>
                    </div>
                    <Badge
                      variant={
                        run.status === "passed"
                          ? "default"
                          : run.status === "failed"
                          ? "destructive"
                          : "secondary"
                      }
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
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8 text-slate-500 dark:text-slate-400">
                <Play className="h-8 w-8 mx-auto mb-2 opacity-50" />
                <p>No test runs yet</p>
                <p className="text-sm">Start by adding a website and generating tests</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
