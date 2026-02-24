import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Sparkles, ArrowLeft, CheckCircle2, Lock } from "lucide-react";
import { Link, useSearch } from "wouter";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const resetSchema = z.object({
  password: z.string().min(6, "Password must be at least 6 characters"),
  confirmPassword: z.string().min(6, "Please confirm your password"),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords don't match",
  path: ["confirmPassword"],
});

export default function ResetPassword() {
  const { toast } = useToast();
  const [success, setSuccess] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const searchString = useSearch();
  const params = new URLSearchParams(searchString);
  const token = params.get("token");

  const form = useForm<z.infer<typeof resetSchema>>({
    resolver: zodResolver(resetSchema),
    defaultValues: { password: "", confirmPassword: "" },
  });

  const onSubmit = async (data: z.infer<typeof resetSchema>) => {
    if (!token) {
      toast({ variant: "destructive", title: "Error", description: "No reset token provided" });
      return;
    }
    setIsPending(true);
    try {
      const res = await fetch("/api/reset-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, password: data.password }),
      });
      const result = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Error", description: result.message });
        return;
      }
      setSuccess(true);
      toast({ title: "Password Reset", description: "Your password has been changed successfully." });
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong" });
    } finally {
      setIsPending(false);
    }
  };

  if (!token) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
        <div className="bg-card p-10 rounded-3xl shadow-2xl border border-border shadow-black/5 max-w-md w-full text-center">
          <h1 className="text-2xl font-display font-bold mb-4">Invalid Reset Link</h1>
          <p className="text-muted-foreground mb-6">This reset link is invalid or has expired.</p>
          <Link href="/admin/forgot-password">
            <Button className="rounded-xl" data-testid="button-try-again">Request New Reset Link</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-muted/30 p-4">
      <Link href="/admin/login" className="absolute top-8 left-8 flex items-center text-sm font-medium text-muted-foreground hover:text-foreground transition-colors">
        <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
      </Link>

      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        className="w-full max-w-md"
      >
        <div className="bg-card p-10 rounded-3xl shadow-2xl border border-border shadow-black/5">
          <div className="flex flex-col items-center text-center mb-10">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center shadow-lg shadow-primary/30 mb-6">
              {success ? (
                <CheckCircle2 className="text-white w-8 h-8" />
              ) : (
                <Lock className="text-white w-8 h-8" />
              )}
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">
              {success ? "Password Changed" : "Set New Password"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {success
                ? "Your password has been updated. You can now log in."
                : "Enter your new password below"}
            </p>
          </div>

          {success ? (
            <Link href="/admin/login">
              <Button className="w-full h-12 rounded-xl text-lg font-semibold shadow-lg shadow-primary/20" data-testid="button-go-to-login">
                Go to Login
              </Button>
            </Link>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>New Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="h-12 rounded-xl bg-muted/50"
                          data-testid="input-reset-password"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Confirm Password</FormLabel>
                      <FormControl>
                        <Input
                          type="password"
                          placeholder="••••••••"
                          className="h-12 rounded-xl bg-muted/50"
                          data-testid="input-reset-confirm"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button
                  type="submit"
                  className="w-full h-12 rounded-xl text-lg font-semibold shadow-lg shadow-primary/20"
                  disabled={isPending}
                  data-testid="button-submit-reset"
                >
                  {isPending ? "Resetting..." : "Reset Password"}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
