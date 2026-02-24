import { PublicLayout } from "@/components/layout/PublicLayout";
import { SEOHead } from "@/components/seo/SEOHead";
import { useProducts } from "@/hooks/use-products";
import { motion } from "framer-motion";
import { Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useTranslation } from "react-i18next";

export default function Services() {
  const { data: products, isLoading } = useProducts();
  const { t } = useTranslation();

  const formatPrice = (cents: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD'
    }).format(cents / 100);
  };

  return (
    <PublicLayout>
      <SEOHead
        title={t("nav.services")}
        description={t("services.subtitle")}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="text-center max-w-3xl mx-auto mb-20">
          <h1 className="text-4xl md:text-5xl font-display font-bold mb-6">{t("services.title")}</h1>
          <p className="text-xl text-muted-foreground">
            {t("services.subtitle")}
          </p>
        </div>

        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <Loader2 className="w-10 h-10 animate-spin text-primary" />
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {products?.map((product, i) => (
              <motion.div
                key={product.id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                className="group flex flex-col bg-card rounded-3xl border border-border/50 shadow-sm hover:shadow-xl hover:border-primary/30 transition-all duration-300"
                data-testid={`card-product-${product.id}`}
              >
                <div className="aspect-[4/3] bg-muted relative rounded-t-3xl overflow-hidden">
                  <img
                    src={product.imageUrl || "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?w=800&q=80"}
                    alt={product.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  />
                  <div className="absolute top-4 right-4 bg-background/90 backdrop-blur px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider shadow-sm">
                    {product.category}
                  </div>
                </div>
                <div className="p-8 flex flex-col flex-1">
                  <h3 className="text-2xl font-bold font-display mb-3">{product.name}</h3>
                  <p className="text-muted-foreground flex-1 mb-6">{product.description}</p>
                  <div className="flex items-center justify-between gap-4 mt-auto pt-6 border-t border-border">
                    <span className="text-2xl font-bold text-foreground">
                      {formatPrice(product.price)}
                    </span>
                    <Link href="/contact">
                      <Button variant="default" className="rounded-full shadow-md shadow-primary/20">
                        {t("services.inquire")}
                      </Button>
                    </Link>
                  </div>
                </div>
              </motion.div>
            ))}

            {products?.length === 0 && (
              <div className="col-span-full text-center py-20 text-muted-foreground">
                <p>{t("services.empty")}</p>
              </div>
            )}
          </div>
        )}
      </div>
    </PublicLayout>
  );
}
