import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useAuth } from "@/hooks/useAuth";
import { useState } from "react";
import {
  Settings as SettingsIcon,
  Shield,
  User,
  Bell,
  Lock,
  Monitor,
  Eye,
  EyeOff,
} from "lucide-react";

export default function Settings() {
  const { user } = useAuth();
  const [showPasswords, setShowPasswords] = useState(false);
  const [notifications, setNotifications] = useState(true);
  const [autoRun, setAutoRun] = useState(false);
  const [screenshotsEnabled, setScreenshotsEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);

  return (
    <div className="space-y-6 max-w-3xl">
      <div>
        <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
          Settings
        </h1>
        <p className="text-slate-500 dark:text-slate-400 mt-1">
          Configure your UAT testing preferences
        </p>
      </div>

      {/* Profile */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <User className="h-5 w-5 text-blue-600" />
            Profile
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-4">
            <div className="h-16 w-16 rounded-full bg-emerald-100 dark:bg-emerald-900/30 flex items-center justify-center">
              <span className="text-xl font-semibold text-emerald-700 dark:text-emerald-400">
                {user?.name?.charAt(0)?.toUpperCase() || "U"}
              </span>
            </div>
            <div>
              <p className="font-semibold text-slate-900 dark:text-white">
                {user?.name || "User"}
              </p>
              <p className="text-sm text-slate-500">{user?.email || ""}</p>
              <Badge variant="outline" className="mt-1 capitalize">
                {user?.role || "user"}
              </Badge>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Security */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5 text-emerald-600" />
            Security
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Lock className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Credential Encryption
                </p>
                <p className="text-sm text-slate-500">
                  All passwords are encrypted with AES-256
                </p>
              </div>
            </div>
            <Badge className="bg-emerald-100 text-emerald-700">Active</Badge>
          </div>
          <div className="flex items-center justify-between py-2">
            <div className="flex items-center gap-3">
              <Eye className="h-5 w-5 text-slate-400" />
              <div>
                <p className="font-medium text-slate-900 dark:text-white">
                  Show Credentials
                </p>
                <p className="text-sm text-slate-500">
                  Display credentials in plain text
                </p>
              </div>
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => setShowPasswords(!showPasswords)}
            >
              {showPasswords ? (
                <>
                  <EyeOff className="h-4 w-4 mr-1" />
                  Hide
                </>
              ) : (
                <>
                  <Eye className="h-4 w-4 mr-1" />
                  Show
                </>
              )}
            </Button>
          </div>
          <div className="rounded-lg bg-emerald-50 dark:bg-emerald-900/20 p-4">
            <div className="flex items-start gap-3">
              <Shield className="h-5 w-5 text-emerald-600 mt-0.5" />
              <div>
                <p className="text-sm font-medium text-emerald-800 dark:text-emerald-400">
                  Security Features Active
                </p>
                <ul className="text-xs text-emerald-700 dark:text-emerald-500 mt-1 space-y-1">
                  <li>Credentials encrypted at rest using AES-256</li>
                  <li>Isolated browser contexts per test execution</li>
                  <li>No data written to target websites</li>
                  <li>Automatic cleanup of browser sessions</li>
                  <li>Read-only analysis of pages</li>
                  <li>No persistent cookies between test runs</li>
                </ul>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Test Execution */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Monitor className="h-5 w-5 text-violet-600" />
            Test Execution
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">
                Capture Screenshots
              </p>
              <p className="text-sm text-slate-500">
                Take screenshots before and after each step
              </p>
            </div>
            <Switch
              checked={screenshotsEnabled}
              onCheckedChange={setScreenshotsEnabled}
            />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">
                Record Video
              </p>
              <p className="text-sm text-slate-500">
                Record full video of test execution
              </p>
            </div>
            <Switch checked={videoEnabled} onCheckedChange={setVideoEnabled} />
          </div>
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">
                Auto-execute on create
              </p>
              <p className="text-sm text-slate-500">
                Automatically run tests when created
              </p>
            </div>
            <Switch checked={autoRun} onCheckedChange={setAutoRun} />
          </div>
        </CardContent>
      </Card>

      {/* Notifications */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Bell className="h-5 w-5 text-amber-600" />
            Notifications
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between py-2">
            <div>
              <p className="font-medium text-slate-900 dark:text-white">
                Test Completion Alerts
              </p>
              <p className="text-sm text-slate-500">
                Get notified when tests complete
              </p>
            </div>
            <Switch
              checked={notifications}
              onCheckedChange={setNotifications}
            />
          </div>
        </CardContent>
      </Card>

      {/* About */}
      <Card className="border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <SettingsIcon className="h-5 w-5 text-slate-600" />
            About
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-2">
          <div className="flex justify-between py-1">
            <span className="text-sm text-slate-500">Version</span>
            <span className="text-sm font-medium">1.0.0</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-sm text-slate-500">Test Engine</span>
            <span className="text-sm font-medium">Playwright</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-sm text-slate-500">AI Generator</span>
            <span className="text-sm font-medium">Pattern-Based AI</span>
          </div>
          <div className="flex justify-between py-1">
            <span className="text-sm text-slate-500">Encryption</span>
            <span className="text-sm font-medium">AES-256</span>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
