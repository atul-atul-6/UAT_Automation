import { useState } from "react";
import { trpc } from "@/providers/trpc";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";

import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import {
  Globe,
  Plus,
  Search,
  Pencil,
  Trash2,
  ExternalLink,
  Shield,
  CheckCircle2,
  XCircle,
  RefreshCw,
} from "lucide-react";

interface WebsiteFormData {
  name: string;
  url: string;
  description: string;
  username: string;
  password: string;
  loginUrl: string;
  usernameField: string;
  passwordField: string;
  submitButtonSelector: string;
}

const defaultForm: WebsiteFormData = {
  name: "",
  url: "",
  description: "",
  username: "",
  password: "",
  loginUrl: "",
  usernameField: "username",
  passwordField: "password",
  submitButtonSelector: "",
};

export default function Websites() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);
  const [form, setForm] = useState<WebsiteFormData>(defaultForm);
  const [healthCheckId, setHealthCheckId] = useState<number | null>(null);

  const utils = trpc.useUtils();
  const { data: websites, isLoading } = trpc.website.list.useQuery(
    search ? { search } : undefined
  );

  const createMutation = trpc.website.create.useMutation({
    onSuccess: () => {
      utils.website.list.invalidate();
      setDialogOpen(false);
      setForm(defaultForm);
      toast({ title: "Website added successfully" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const updateMutation = trpc.website.update.useMutation({
    onSuccess: () => {
      utils.website.list.invalidate();
      setDialogOpen(false);
      setEditingId(null);
      setForm(defaultForm);
      toast({ title: "Website updated successfully" });
    },
    onError: (err) => {
      toast({ title: "Error", description: err.message, variant: "destructive" });
    },
  });

  const deleteMutation = trpc.website.delete.useMutation({
    onSuccess: () => {
      utils.website.list.invalidate();
      toast({ title: "Website deactivated" });
    },
  });

  const healthCheckMutation = trpc.testExecution.healthCheck.useMutation({
    onSuccess: (data) => {
      setHealthCheckId(null);
      toast({
        title: data.status === "up" ? "Website is up" : "Website is down",
        description: data.status === "up"
          ? `Response time: ${data.responseTime}ms | Status: ${data.statusCode}`
          : `Error: ${data.error}`,
        variant: data.status === "up" ? "default" : "destructive",
      });
    },
    onError: () => {
      setHealthCheckId(null);
      toast({ title: "Health check failed", variant: "destructive" });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.name.trim() || !form.url.trim()) {
      toast({ title: "Name and URL are required", variant: "destructive" });
      return;
    }
    if (editingId) {
      updateMutation.mutate({ id: editingId, ...form });
    } else {
      createMutation.mutate(form);
    }
  };

  const handleEdit = (website: NonNullable<typeof websites>[0]) => {
    setEditingId(website.id);
    setForm({
      name: website.name,
      url: website.url,
      description: website.description || "",
      username: website.username || "",
      password: "",
      loginUrl: website.loginUrl || "",
      usernameField: website.usernameField || "username",
      passwordField: website.passwordField || "password",
      submitButtonSelector: website.submitButtonSelector || "",
    });
    setDialogOpen(true);
  };

  const handleAdd = () => {
    setEditingId(null);
    setForm(defaultForm);
    setDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-slate-900 dark:text-white">
            Websites
          </h1>
          <p className="text-slate-500 dark:text-slate-400 mt-1">
            Manage UAT websites for testing
          </p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Website
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                {editingId ? "Edit Website" : "Add New Website"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <Label htmlFor="name">Name *</Label>
                <Input
                  id="name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="My Application"
                  required
                />
              </div>
              <div>
                <Label htmlFor="url">Website URL *</Label>
                <Input
                  id="url"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                  placeholder="https://myapp.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="description">Description</Label>
                <Textarea
                  id="description"
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Brief description of the website"
                  rows={2}
                />
              </div>
              <div className="border-t pt-4">
                <h4 className="text-sm font-semibold mb-3 flex items-center gap-2">
                  <Shield className="h-4 w-4" />
                  Login Credentials (Optional)
                </h4>
                <div className="space-y-3">
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={form.username}
                      onChange={(e) => setForm({ ...form, username: e.target.value })}
                      placeholder="test@example.com"
                    />
                  </div>
                  <div>
                    <Label htmlFor="password">Password</Label>
                    <Input
                      id="password"
                      type="password"
                      value={form.password}
                      onChange={(e) => setForm({ ...form, password: e.target.value })}
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <Label htmlFor="loginUrl">Login Page URL</Label>
                    <Input
                      id="loginUrl"
                      value={form.loginUrl}
                      onChange={(e) => setForm({ ...form, loginUrl: e.target.value })}
                      placeholder="https://myapp.com/login"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div>
                      <Label htmlFor="usernameField">Username Field Selector</Label>
                      <Input
                        id="usernameField"
                        value={form.usernameField}
                        onChange={(e) => setForm({ ...form, usernameField: e.target.value })}
                        placeholder="input[name='username']"
                      />
                    </div>
                    <div>
                      <Label htmlFor="passwordField">Password Field Selector</Label>
                      <Input
                        id="passwordField"
                        value={form.passwordField}
                        onChange={(e) => setForm({ ...form, passwordField: e.target.value })}
                        placeholder="input[name='password']"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="submitSelector">Submit Button Selector</Label>
                    <Input
                      id="submitSelector"
                      value={form.submitButtonSelector}
                      onChange={(e) => setForm({ ...form, submitButtonSelector: e.target.value })}
                      placeholder="button[type='submit']"
                    />
                  </div>
                </div>
              </div>
              <div className="flex gap-3 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setDialogOpen(false)}
                  className="flex-1"
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                  disabled={createMutation.isPending || updateMutation.isPending}
                >
                  {editingId ? "Update" : "Add"} Website
                </Button>
              </div>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Search */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
        <Input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search websites..."
          className="pl-10"
        />
      </div>

      {/* Websites Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="h-48 animate-pulse bg-slate-100 dark:bg-slate-800" />
          ))}
        </div>
      ) : websites && websites.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {websites.map((website) => (
            <Card
              key={website.id}
              className="border-slate-200 dark:border-slate-800 hover:shadow-md transition-shadow"
            >
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-900/20">
                      <Globe className="h-5 w-5 text-emerald-600" />
                    </div>
                    <div>
                      <CardTitle className="text-base">{website.name}</CardTitle>
                      <p className="text-xs text-slate-500 mt-0.5 truncate max-w-[200px]">
                        {website.url}
                      </p>
                    </div>
                  </div>
                  <Badge
                    variant={website.isActive ? "default" : "secondary"}
                    className={
                      website.isActive
                        ? "bg-emerald-100 text-emerald-700 hover:bg-emerald-100"
                        : ""
                    }
                  >
                    {website.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent className="space-y-3">
                {website.description && (
                  <p className="text-sm text-slate-600 dark:text-slate-400 line-clamp-2">
                    {website.description}
                  </p>
                )}
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {website.username ? (
                    <span className="flex items-center gap-1">
                      <CheckCircle2 className="h-3 w-3 text-emerald-500" />
                      Credentials saved
                    </span>
                  ) : (
                    <span className="flex items-center gap-1">
                      <XCircle className="h-3 w-3 text-slate-400" />
                      No credentials
                    </span>
                  )}
                </div>
                <div className="flex gap-2 pt-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => handleEdit(website)}
                  >
                    <Pencil className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => {
                      setHealthCheckId(website.id);
                      healthCheckMutation.mutate({ url: website.url });
                    }}
                    disabled={healthCheckId === website.id}
                  >
                    <RefreshCw className={`h-3.5 w-3.5 mr-1 ${healthCheckId === website.id ? "animate-spin" : ""}`} />
                    Check
                  </Button>
                  <a
                    href={website.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center justify-center rounded-md text-sm font-medium ring-offset-background transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 border border-input bg-background hover:bg-accent hover:text-accent-foreground h-8 px-3 flex-1"
                  >
                    <ExternalLink className="h-3.5 w-3.5 mr-1" />
                    Visit
                  </a>
                  <Button
                    variant="outline"
                    size="sm"
                    className="text-red-600 hover:text-red-700 hover:bg-red-50"
                    onClick={() => {
                      if (confirm("Are you sure you want to deactivate this website?")) {
                        deleteMutation.mutate({ id: website.id });
                      }
                    }}
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="border-slate-200 dark:border-slate-800">
          <CardContent className="flex flex-col items-center justify-center py-16">
            <Globe className="h-12 w-12 text-slate-300 mb-4" />
            <h3 className="text-lg font-semibold text-slate-900 dark:text-white mb-1">
              No websites yet
            </h3>
            <p className="text-slate-500 dark:text-slate-400 text-center max-w-sm mb-4">
              Add your first UAT website to start generating and running tests.
            </p>
            <Button onClick={handleAdd} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Add Website
            </Button>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
