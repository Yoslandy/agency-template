import { PublicLayout } from "@/components/layout/PublicLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { motion } from "framer-motion";
import { useTranslation } from "react-i18next";

export default function About() {
  const { t } = useTranslation();

  return (
    <PublicLayout>
      <SEOHead
        title={t("nav.about")}
        description={t("about.p1")}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
          >
            <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">
              {t("about.title")}
            </h1>
            <div className="space-y-6 text-lg text-muted-foreground leading-relaxed">
              <p>{t("about.p1")}</p>
              <p>{t("about.p2")}</p>
              <div className="pt-6 grid grid-cols-2 gap-8 border-t border-border">
                <div>
                  <div className="text-4xl font-display font-bold text-primary mb-2">{t("about.stat1")}</div>
                  <div className="text-sm font-semibold uppercase tracking-wider text-foreground">{t("about.stat1Label")}</div>
                </div>
                <div>
                  <div className="text-4xl font-display font-bold text-primary mb-2">{t("about.stat2")}</div>
                  <div className="text-sm font-semibold uppercase tracking-wider text-foreground">{t("about.stat2Label")}</div>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6, delay: 0.2 }}
            className="relative"
          >
            {/* To customize: Replace with actual team photo */}
            <div className="aspect-square rounded-3xl overflow-hidden shadow-2xl relative z-10">
              <img
                src="https://images.unsplash.com/photo-1522071820081-009f0129c71c?w=1000&q=80"
                alt="Our Team"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute -bottom-8 -left-8 w-48 h-48 bg-primary/20 rounded-full blur-[40px] z-0" />
            <div className="absolute -top-8 -right-8 w-48 h-48 bg-purple-500/20 rounded-full blur-[40px] z-0" />
          </motion.div>
        </div>
      </div>
    </PublicLayout>
  );
}
