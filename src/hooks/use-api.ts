import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "./use-toast";

export const useDocuments = (params?: any) => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["documents", params],
    queryFn: async () => {
      const response = await fetch(
        `/api/admin/documents?${new URLSearchParams(params)}`
      );
      if (!response.ok) throw new Error("Failed to fetch documents");
      return response.json();
    },
  });

  return { data, isLoading, error, refetch };
};

export const useCreateDocument = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (data: any) => {
      const response = await fetch("/api/admin/documents", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to create document");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useUpdateDocument = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async ({ uid, data }: { uid: string; data: any }) => {
      const response = await fetch(`/api/admin/documents/${uid}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      });
      if (!response.ok) throw new Error("Failed to update document");
      return response.json();
    },
    onSuccess: (_, variables) => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      queryClient.invalidateQueries({ queryKey: ["document", variables.uid] });
      toast.success("Document updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useDeleteDocument = () => {
  const queryClient = useQueryClient();
  const toast = useToast();

  return useMutation({
    mutationFn: async (uid: string) => {
      const response = await fetch(`/api/admin/documents/${uid}`, {
        method: "DELETE",
      });
      if (!response.ok) throw new Error("Failed to delete document");
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      toast.success("Document deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message);
    },
  });
};

export const useContentTypes = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contentTypes"],
    queryFn: async () => {
      const response = await fetch("/api/admin/content-types");
      if (!response.ok) throw new Error("Failed to fetch content types");
      return response.json();
    },
  });

  return { data, isLoading, error, refetch };
};

export const useSlices = () => {
  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["slices"],
    queryFn: async () => {
      const response = await fetch("/api/admin/slices");
      if (!response.ok) throw new Error("Failed to fetch slices");
      return response.json();
    },
  });

  return { data, isLoading, error, refetch };
};
