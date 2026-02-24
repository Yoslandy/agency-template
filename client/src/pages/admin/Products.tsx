import { AdminLayout } from "@/components/admin/AdminLayout";
import { useProducts, useCreateProduct, useUpdateProduct, useDeleteProduct } from "@/hooks/use-products";
import { useUpload } from "@/hooks/use-upload";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Plus, Edit2, Trash2, Image as ImageIcon, Loader2 } from "lucide-react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import type { Product } from "@shared/schema";

const productSchema = z.object({
  name: z.string().min(1, "Name required"),
  description: z.string().min(1, "Description required"),
  price: z.coerce.number().min(0, "Must be a positive number"),
  category: z.string().min(1, "Category required"),
  imageUrl: z.string().optional(),
});

function ProductForm({ product, onSuccess }: { product?: Product, onSuccess: () => void }) {
  const createMutation = useCreateProduct();
  const updateMutation = useUpdateProduct();
  const uploadMutation = useUpload();
  
  const form = useForm<z.infer<typeof productSchema>>({
    resolver: zodResolver(productSchema),
    defaultValues: product ? {
      ...product,
      price: product.price / 100 // Convert cents to dollars for form
    } : {
      name: "", description: "", price: 0, category: "", imageUrl: ""
    }
  });

  const onSubmit = (data: z.infer<typeof productSchema>) => {
    // Convert dollars back to cents for API
    const submissionData = { ...data, price: Math.round(data.price * 100) };
    
    if (product) {
      updateMutation.mutate({ id: product.id, updates: submissionData }, { onSuccess });
    } else {
      createMutation.mutate(submissionData as any, { onSuccess });
    }
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const { url } = await uploadMutation.mutateAsync(file);
      form.setValue("imageUrl", url);
    } catch (e) {
      // Toast handled by hook
    }
  };

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField control={form.control} name="name" render={({ field }) => (
          <FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        <div className="grid grid-cols-2 gap-4">
          <FormField control={form.control} name="price" render={({ field }) => (
            <FormItem><FormLabel>Price (USD)</FormLabel><FormControl><Input type="number" step="0.01" {...field} /></FormControl><FormMessage /></FormItem>
          )} />
          <FormField control={form.control} name="category" render={({ field }) => (
            <FormItem><FormLabel>Category</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
          )} />
        </div>
        <FormField control={form.control} name="description" render={({ field }) => (
          <FormItem><FormLabel>Description</FormLabel><FormControl><Textarea {...field} /></FormControl><FormMessage /></FormItem>
        )} />
        
        <div className="space-y-2">
          <FormLabel>Image</FormLabel>
          <div className="flex items-center gap-4">
            {form.watch("imageUrl") && (
              <img src={form.watch("imageUrl")} alt="Preview" className="w-16 h-16 rounded-lg object-cover" />
            )}
            <Input type="file" accept="image/*" onChange={handleFileUpload} disabled={uploadMutation.isPending} />
            {uploadMutation.isPending && <Loader2 className="w-5 h-5 animate-spin text-primary" />}
          </div>
        </div>

        <Button type="submit" className="w-full mt-4" disabled={isPending}>
          {isPending ? "Saving..." : "Save Product"}
        </Button>
      </form>
    </Form>
  );
}

export default function Products() {
  const { data: products, isLoading } = useProducts();
  const deleteMutation = useDeleteProduct();
  const [open, setOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | undefined>();

  const openEdit = (p: Product) => {
    setEditingProduct(p);
    setOpen(true);
  };

  const handleOpenChange = (val: boolean) => {
    if (!val) setEditingProduct(undefined);
    setOpen(val);
  };

  return (
    <AdminLayout>
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-2xl font-display font-bold">Products</h1>
          <p className="text-muted-foreground">Manage your services and offerings</p>
        </div>
        
        <Dialog open={open} onOpenChange={handleOpenChange}>
          <DialogTrigger asChild>
            <Button className="rounded-xl"><Plus className="w-4 h-4 mr-2" /> Add Product</Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-[500px]">
            <DialogHeader>
              <DialogTitle>{editingProduct ? "Edit Product" : "Create Product"}</DialogTitle>
            </DialogHeader>
            <ProductForm product={editingProduct} onSuccess={() => setOpen(false)} />
          </DialogContent>
        </Dialog>
      </div>

      <div className="bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-8 flex justify-center"><Loader2 className="w-8 h-8 animate-spin text-primary" /></div>
        ) : (
          <Table>
            <TableHeader>
              <TableRow className="bg-muted/50 hover:bg-muted/50">
                <TableHead className="w-[80px]">Image</TableHead>
                <TableHead>Name</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {products?.map((p) => (
                <TableRow key={p.id}>
                  <TableCell>
                    {p.imageUrl ? (
                      <img src={p.imageUrl} className="w-12 h-12 rounded-lg object-cover" alt="" />
                    ) : (
                      <div className="w-12 h-12 rounded-lg bg-muted flex items-center justify-center">
                        <ImageIcon className="w-5 h-5 text-muted-foreground" />
                      </div>
                    )}
                  </TableCell>
                  <TableCell className="font-medium">{p.name}</TableCell>
                  <TableCell>
                    <span className="px-2.5 py-1 rounded-full bg-secondary text-secondary-foreground text-xs font-medium">
                      {p.category}
                    </span>
                  </TableCell>
                  <TableCell>${(p.price / 100).toFixed(2)}</TableCell>
                  <TableCell className="text-right">
                    <div className="flex justify-end gap-2">
                      <Button variant="ghost" size="icon" onClick={() => openEdit(p)}>
                        <Edit2 className="w-4 h-4 text-primary" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => {
                        if (confirm("Are you sure?")) deleteMutation.mutate(p.id);
                      }}>
                        <Trash2 className="w-4 h-4 text-destructive" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
              {products?.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5} className="text-center py-12 text-muted-foreground">
                    No products found. Add one to get started.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        )}
      </div>
    </AdminLayout>
  );
}
