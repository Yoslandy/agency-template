import { useMutation } from "@tanstack/react-query";
import { api } from "@shared/routes";
import { useToast } from "@/hooks/use-toast";

export function useUpload() {
  const { toast } = useToast();

  return useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append("file", file);

      const res = await fetch(api.uploads.create.path, {
        method: api.uploads.create.method,
        body: formData,
        credentials: "include",
      });
      
      if (!res.ok) throw new Error("Failed to upload image");
      return res.json() as Promise<{ url: string }>;
    },
    onError: (error: Error) => {
      toast({ variant: "destructive", title: "Upload Failed", description: error.message });
    }
  });
}
