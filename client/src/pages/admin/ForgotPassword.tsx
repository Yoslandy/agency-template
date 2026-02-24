import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Sparkles, ArrowLeft, Mail, CheckCircle2 } from "lucide-react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import { useToast } from "@/hooks/use-toast";

const forgotSchema = z.object({
  email: z.string().email("Please enter a valid email address"),
});

export default function ForgotPassword() {
  const { toast } = useToast();
  const [submitted, setSubmitted] = useState(false);
  const [resetToken, setResetToken] = useState<string | null>(null);
  const [isPending, setIsPending] = useState(false);

  const form = useForm<z.infer<typeof forgotSchema>>({
    resolver: zodResolver(forgotSchema),
    defaultValues: { email: "" },
  });

  const onSubmit = async (data: z.infer<typeof forgotSchema>) => {
    setIsPending(true);
    try {
      const res = await fetch("/api/forgot-password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      const result = await res.json();
      if (!res.ok) {
        toast({ variant: "destructive", title: "Error", description: result.message });
        return;
      }
      setSubmitted(true);
      if (result.token) {
        setResetToken(result.token);
      }
    } catch {
      toast({ variant: "destructive", title: "Error", description: "Something went wrong" });
    } finally {
      setIsPending(false);
    }
  };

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
              {submitted ? (
                <CheckCircle2 className="text-white w-8 h-8" />
              ) : (
                <Sparkles className="text-white w-8 h-8" />
              )}
            </div>
            <h1 className="text-3xl font-display font-bold tracking-tight">
              {submitted ? "Check Your Email" : "Reset Password"}
            </h1>
            <p className="text-muted-foreground mt-2">
              {submitted
                ? "If an account exists with that email, we've sent a password reset link."
                : "Enter your email to receive a password reset link"}
            </p>
          </div>

          {submitted ? (
            <div className="space-y-4">
              {resetToken && (
                <div className="p-4 bg-amber-500/10 border border-amber-500/20 rounded-xl">
                  <p className="text-sm font-medium text-amber-700 dark:text-amber-400 mb-1">SMTP not configured</p>
                  <p className="text-xs text-muted-foreground mb-2">Use this direct link to reset your password:</p>
                  <Link
                    href={`/admin/reset-password?token=${resetToken}`}
                    className="text-sm text-primary underline break-all"
                    data-testid="link-reset-direct"
                  >
                    Click here to reset password
                  </Link>
                </div>
              )}
              <Link href="/admin/login">
                <Button variant="outline" className="w-full h-12 rounded-xl" data-testid="button-back-to-login">
                  <ArrowLeft className="w-4 h-4 mr-2" /> Back to Login
                </Button>
              </Link>
            </div>
          ) : (
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Email Address</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="you@example.com"
                          className="h-12 rounded-xl bg-muted/50"
                          data-testid="input-forgot-email"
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
                  data-testid="button-submit-forgot"
                >
                  {isPending ? (
                    "Sending..."
                  ) : (
                    <>
                      <Mail className="w-5 h-5 mr-2" /> Send Reset Link
                    </>
                  )}
                </Button>
              </form>
            </Form>
          )}
        </div>
      </motion.div>
    </div>
  );
}
