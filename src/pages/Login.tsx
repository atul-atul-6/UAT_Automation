import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function Login() {
  return (
    <div className="min-h-screen flex items-center justify-center">
      <Card className="w-full max-w-sm">
        <CardHeader className="text-center">
          <CardTitle>Welcome</CardTitle>
        </CardHeader>
        <CardContent>
          <Button
            className="w-full"
            size="lg"
            onClick={() => {
              // LOCAL DEV ONLY: bypasses Kimi OAuth (see api/kimi/dev-auth.ts)
              window.location.href = "/api/dev-login";
            }}
          >
            Sign in (local dev)
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
