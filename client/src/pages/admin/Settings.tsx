/**
 * ADMIN SETTINGS PAGE
 * ===================
 * Checklist showing configuration status for SEO, Analytics, etc.
 * Admin can mark items as done from here using toggle buttons.
 */
import { AdminLayout } from "@/components/admin/AdminLayout";
import { useSettings, useUpsertSetting } from "@/hooks/use-settings";
import { CheckCircle2, XCircle, Loader2, Settings as SettingsIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion } from "framer-motion";

interface ChecklistItem {
  key: string;
  label: string;
  description: string;
  check: (settings: Record<string, string>) => boolean;
  toggleable: boolean;
}

const checklist: ChecklistItem[] = [
  {
    key: "seo_configured",
    label: "SEO Configured",
    description: "Update SEOHead defaults (site name, description, URL) and add an og-default.png image in your public folder.",
    check: (settings) => settings["seo_configured"] === "true",
    toggleable: true,
  },
  {
    key: "analytics_configured",
    label: "Analytics ID Set",
    description: "Set VITE_GA_ID environment variable with your Google Analytics measurement ID (e.g., G-XXXXXXXXXX).",
    check: () => !!import.meta.env.VITE_GA_ID,
    toggleable: false,
  },
  {
    key: "domain_connected",
    label: "Domain Connected",
    description: "Connect a custom domain through Replit's publishing settings or your hosting provider.",
    check: (settings) => settings["domain_connected"] === "true",
    toggleable: true,
  },
  {
    key: "email_configured",
    label: "Email Configured",
    description: "Set SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, and CONTACT_EMAIL environment variables for contact form notifications.",
    check: (settings) => settings["email_configured"] === "true",
    toggleable: true,
  },
  {
    key: "webhook_configured",
    label: "CRM Webhook Set",
    description: "Set CONTACT_WEBHOOK_URL environment variable to forward contact form submissions to Zoho CRM, HubSpot, or Zapier.",
    check: (settings) => settings["webhook_configured"] === "true",
    toggleable: true,
  },
  {
    key: "branding_done",
    label: "Branding Customized",
    description: "Replace placeholder logos, colors, brand names, and contact info throughout the template. Update CSS variables in index.css.",
    check: (settings) => settings["branding_done"] === "true",
    toggleable: true,
  },
];

export default function Settings() {
  const { data: settings, isLoading } = useSettings();
  const upsertMutation = useUpsertSetting();

  const settingsMap: Record<string, string> = {};
  settings?.forEach(s => { settingsMap[s.key] = s.value; });

  const handleToggle = (key: string, currentValue: boolean) => {
    upsertMutation.mutate({ key, value: currentValue ? "false" : "true" });
  };

  return (
    <AdminLayout requiredRole={["admin"]}>
      <div className="mb-8">
        <h1 className="text-2xl font-display font-bold" data-testid="text-settings-title">Settings & Checklist</h1>
        <p className="text-muted-foreground">Configuration status for this agency template</p>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="w-8 h-8 animate-spin text-primary" />
        </div>
      ) : (
        <div className="space-y-4">
          {checklist.map((item, i) => {
            const passed = item.check(settingsMap);
            return (
              <motion.div
                key={item.key}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.05 }}
                className={`flex items-start gap-4 p-5 rounded-xl border ${
                  passed
                    ? "bg-green-500/5 border-green-500/20"
                    : "bg-card border-border"
                }`}
                data-testid={`checklist-item-${item.key}`}
              >
                <div className="mt-0.5">
                  {passed ? (
                    <CheckCircle2 className="w-5 h-5 text-green-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-muted-foreground" />
                  )}
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm">{item.label}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{item.description}</p>
                </div>
                <div className="flex items-center gap-2">
                  {item.toggleable && (
                    <Button
                      variant={passed ? "outline" : "default"}
                      size="sm"
                      onClick={() => handleToggle(item.key, passed)}
                      disabled={upsertMutation.isPending}
                      data-testid={`button-toggle-${item.key}`}
                    >
                      {passed ? "Undo" : "Mark Done"}
                    </Button>
                  )}
                  <span className={`text-xs font-semibold px-2.5 py-1 rounded-full whitespace-nowrap ${
                    passed
                      ? "bg-green-500/10 text-green-600"
                      : "bg-muted text-muted-foreground"
                  }`}>
                    {passed ? "Done" : "Pending"}
                  </span>
                </div>
              </motion.div>
            );
          })}
        </div>
      )}

      <div className="mt-12 p-6 bg-muted/50 rounded-xl border border-border">
        <div className="flex items-center gap-3 mb-3">
          <SettingsIcon className="w-5 h-5 text-muted-foreground" />
          <h3 className="font-semibold">Environment Variables Reference</h3>
        </div>
        <div className="text-sm text-muted-foreground space-y-2">
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">VITE_GA_ID</code> - Google Analytics measurement ID</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">CONTACT_WEBHOOK_URL</code> - Zoho CRM / Zapier webhook URL</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">CONTACT_EMAIL</code> - Email to receive contact notifications</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">SMTP_HOST</code> - SMTP server host</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">SMTP_PORT</code> - SMTP server port (default: 587)</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">SMTP_USER</code> - SMTP username</p>
          <p><code className="bg-muted px-1.5 py-0.5 rounded text-xs font-mono">SMTP_PASS</code> - SMTP password</p>
        </div>
      </div>
    </AdminLayout>
  );
}
