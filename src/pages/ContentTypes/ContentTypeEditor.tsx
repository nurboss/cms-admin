import React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import ContentTypeForm from "../../components/forms/ContentTypeForm";
import { contentTypesApi } from "../../lib/api";
import { useToast } from "../../hooks/use-toast";
import { formatDate } from "../../lib/utils";

const ContentTypeEditor: React.FC = () => {
  const { name } = useParams<{ name?: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const isEditing = !!name && name !== "new";

  // Fetch content type if editing
  const { data: contentTypeData, isLoading: isLoadingContentType } = useQuery({
    queryKey: ["contentType", name],
    queryFn: () => contentTypesApi.getByName(name!),
    enabled: isEditing,
  });

  const contentType = contentTypeData?.data;

  // Create/Update mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => contentTypesApi.create(data),
    onSuccess: (data) => {
      toast.success("Content type created successfully");
      navigate(`/content-types/${data.data.name}/edit`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to create content type"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ name, data }: { name: string; data: any }) =>
      contentTypesApi.update(name, data),
    onSuccess: () => {
      toast.success("Content type updated successfully");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to update content type"
      );
    },
  });

  const handleSubmit = async (data: any) => {
    if (isEditing) {
      await updateMutation.mutateAsync({ name: name!, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const isLoading =
    isLoadingContentType ||
    createMutation.isPending ||
    updateMutation.isPending;

  if (isEditing && isLoadingContentType) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <Button
            variant="ghost"
            onClick={() => navigate("/content-types")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Content Types
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? "Edit Content Type" : "Create New Content Type"}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditing
              ? `Edit "${contentType?.name}" content type structure`
              : "Define a new content type structure"}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="pt-6">
          <ContentTypeForm
            initialData={contentType}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* Documents using this content type */}
      {isEditing && contentType && (
        <Card>
          <CardHeader>
            <CardTitle>Documents using this Content Type</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {contentType.documents?.length > 0 ? (
                contentType.documents.map((doc: any) => (
                  <div
                    key={doc.id}
                    className="flex items-center justify-between p-3 border rounded-lg"
                  >
                    <div className="flex items-center space-x-3">
                      <div className="p-2 bg-gray-100 rounded-lg">
                        <span className="text-gray-600 font-medium">
                          {doc.contentType.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <Link
                          to={`/documents/${doc.uid}/edit`}
                          className="font-medium text-gray-900 hover:text-primary"
                        >
                          {doc.title}
                        </Link>
                        <p className="text-sm text-gray-500">
                          {doc.status} • Updated {formatDate(doc.updatedAt)}
                        </p>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm">
                      <Link to={`/documents/${doc.uid}/edit`}>Edit</Link>
                    </Button>
                  </div>
                ))
              ) : (
                <div className="text-center py-6 text-gray-500">
                  No documents using this content type yet
                </div>
              )}
            </div>

            {contentType._count?.documents > 5 && (
              <div className="mt-4 text-center">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    navigate(`/documents?type=${contentType.name}`)
                  }
                >
                  View all {contentType._count.documents} documents
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default ContentTypeEditor;
