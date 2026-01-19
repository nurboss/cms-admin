import React, { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useQuery } from "@tanstack/react-query";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Switch } from "../../components/ui/Switch";
import { Spinner } from "../../components/ui/Spinner";
import { contentTypesApi, slicesApi } from "../../lib/api";
import { useToast } from "../../hooks/use-toast";
import FieldBuilder from "./FieldBuilder";
import SliceZoneBuilder from "./SliceZoneBuilder";

const documentSchema = z.object({
  uid: z.string().min(1, "URL Slug is required"),
  title: z.string().min(1, "Title is required"),
  contentType: z.string().min(1, "Content type is required"),
  status: z.enum(["draft", "published"]).default("draft"),
  data: z.object({
    title: z.string(),
    uid: z.string(),
    body: z.array(z.any()),
  }),
});

type DocumentFormData = z.infer<typeof documentSchema>;

interface DocumentFormProps {
  initialData?: any;
  onSubmit: (data: DocumentFormData) => Promise<void>;
  isLoading?: boolean;
}

const DocumentForm: React.FC<DocumentFormProps> = ({
  initialData,
  onSubmit,
  isLoading = false,
}) => {
  const toast = useToast();
  const [selectedContentType, setSelectedContentType] = useState<string>("");
  const [sliceZoneData, setSliceZoneData] = useState<any[]>([]);

  // Fetch content types
  const { data: contentTypesData, isLoading: isLoadingContentTypes } = useQuery(
    {
      queryKey: ["contentTypes"],
      queryFn: () => contentTypesApi.getAll(),
    }
  );

  // Fetch slices
  const { data: slicesData, isLoading: isLoadingSlices } = useQuery({
    queryKey: ["slices"],
    queryFn: () => slicesApi.getAll(),
  });

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
    reset,
  } = useForm<DocumentFormData>({
    resolver: zodResolver(documentSchema),
    defaultValues: {
      uid: initialData?.uid || "",
      title: initialData?.title || "",
      contentType: initialData?.contentType || "",
      status: initialData?.status || "draft",
      data: initialData?.data || {
        title: "",
        uid: "",
        body: [],
      },
    },
  });

  const contentType = watch("contentType");
  const status = watch("status");
  const uid = watch("uid");

  // Find selected content type schema
  const contentTypeSchema = contentTypesData?.data?.find(
    (ct: any) => ct.name === contentType
  )?.schema;

  // Handle initial data
  useEffect(() => {
    if (initialData) {
      reset({
        uid: initialData.uid,
        title: initialData.title,
        contentType: initialData.contentType,
        status: initialData.status,
        data: initialData.data,
      });
      setSelectedContentType(initialData.contentType);
      setSliceZoneData(initialData.data?.body || []);
    }
  }, [initialData, reset]);

  // Update data when slice zone changes
  useEffect(() => {
    setValue("data.body", sliceZoneData);
    setValue("data.title", watch("title"));
    setValue("data.uid", watch("uid"));
  }, [sliceZoneData, watch, setValue]);

  // Handle content type change
  useEffect(() => {
    if (contentType && !initialData) {
      // Clear slice zone when content type changes (for new documents)
      setSliceZoneData([]);
    }
  }, [contentType, initialData]);

  const handleFormSubmit = async (data: DocumentFormData) => {
    try {
      await onSubmit(data);
    } catch (error) {
      toast.error("Failed to save document");
    }
  };

  if (isLoadingContentTypes || isLoadingSlices) {
    return (
      <div className="flex items-center justify-center h-64">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Document Details</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Title *</Label>
              <Input
                id="title"
                {...register("title")}
                placeholder="Enter document title"
              />
              {errors.title && (
                <p className="text-sm text-red-500">{errors.title.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="uid">URL Slug *</Label>
              <Input id="uid" {...register("uid")} placeholder="url-slug" />
              {errors.uid && (
                <p className="text-sm text-red-500">{errors.uid.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="contentType">Content Type *</Label>
              <Select
                value={contentType}
                onValueChange={(value) => {
                  setValue("contentType", value);
                  setSelectedContentType(value);
                }}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select content type" />
                </SelectTrigger>
                <SelectContent>
                  {contentTypesData?.data?.map((ct: any) => (
                    <SelectItem key={ct.id} value={ct.name}>
                      {ct.name} {ct.description && `- ${ct.description}`}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.contentType && (
                <p className="text-sm text-red-500">
                  {errors.contentType.message}
                </p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status</Label>
              <div className="flex items-center space-x-2">
                <Switch
                  checked={status === "published"}
                  onCheckedChange={(checked) => {
                    setValue("status", checked ? "published" : "draft");
                  }}
                />
                <div>
                  <Badge
                    variant={status === "published" ? "success" : "warning"}
                  >
                    {status === "published" ? "Published" : "Draft"}
                  </Badge>
                </div>
              </div>
            </div>
          </div>

          {/* Content Type Fields */}
          {contentTypeSchema && (
            <div className="space-y-4">
              <Label>Content Fields</Label>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {contentTypeSchema.fields
                  .filter((field: any) => !["title", "uid"].includes(field.id))
                  .map((field: any) => (
                    <div key={field.id} className="space-y-2">
                      <Label htmlFor={field.id}>
                        {field.label}
                        {field.required && (
                          <span className="text-red-500 ml-1">*</span>
                        )}
                      </Label>
                      <FieldBuilder
                        key={field.id}
                        field={field}
                        value={watch(`data.${field.id}`)}
                        onChange={(value) =>
                          setValue(`data.${field.id}`, value)
                        }
                        className="space-y-2" // Add this
                      />
                    </div>
                  ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Slice Zone */}
      <Card>
        <CardHeader>
          <CardTitle>Content Blocks</CardTitle>
        </CardHeader>
        <CardContent>
          <SliceZoneBuilder
            slices={slicesData?.data || []}
            data={sliceZoneData}
            onChange={setSliceZoneData}
          />
        </CardContent>
      </Card>

      <div className="flex justify-end space-x-4">
        <Button type="button" variant="outline">
          Cancel
        </Button>
        <Button type="submit" disabled={isLoading}>
          {isLoading
            ? "Saving..."
            : initialData
            ? "Update Document"
            : "Create Document"}
        </Button>
      </div>
    </form>
  );
};

export default DocumentForm;
