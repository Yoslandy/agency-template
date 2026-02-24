import { AdminLayout } from "@/components/admin/AdminLayout";
import { useProducts } from "@/hooks/use-products";
import { useContacts } from "@/hooks/use-contacts";
import { Package, MessageSquare, TrendingUp, Activity } from "lucide-react";
import { motion } from "framer-motion";

export default function Dashboard() {
  const { data: products } = useProducts();
  const { data: contacts } = useContacts();

  const stats = [
    { title: "Total Products", value: products?.length || 0, icon: Package, color: "text-blue-500", bg: "bg-blue-500/10" },
    { title: "New Inquiries", value: contacts?.length || 0, icon: MessageSquare, color: "text-green-500", bg: "bg-green-500/10" },
    { title: "Conversion Rate", value: "24%", icon: TrendingUp, color: "text-purple-500", bg: "bg-purple-500/10" },
    { title: "Active Visitors", value: "1,204", icon: Activity, color: "text-primary", bg: "bg-primary/10" },
  ];

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        {stats.map((stat, i) => (
          <motion.div
            key={i}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
            className="bg-card p-6 rounded-2xl border border-border shadow-sm flex items-center gap-4"
          >
            <div className={`w-14 h-14 rounded-xl flex items-center justify-center ${stat.bg}`}>
              <stat.icon className={`w-7 h-7 ${stat.color}`} />
            </div>
            <div>
              <p className="text-sm text-muted-foreground font-medium">{stat.title}</p>
              <h3 className="text-3xl font-display font-bold mt-1">{stat.value}</h3>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm p-8 h-[400px] flex flex-col items-center justify-center text-center">
        <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center mb-4">
          <Activity className="w-8 h-8 text-muted-foreground" />
        </div>
        <h3 className="text-xl font-bold font-display mb-2">Analytics Overview</h3>
        <p className="text-muted-foreground max-w-sm">
          Detailed charting features will be populated here when external analytics integrations are configured.
        </p>
      </div>
    </AdminLayout>
  );
}
