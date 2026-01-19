import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { Button } from "../../components/ui/Button";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import DocumentForm from "../../components/forms/DocumentForm";
import PreviewModal from "../../components/modals/PreviewModal";
import { documentsApi } from "../../lib/api";
import { getPreviewUrl } from "../../lib/utils";
import { useToast } from "../../hooks/use-toast";

const DocumentEditor: React.FC = () => {
  const { uid } = useParams<{ uid?: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const [previewModalOpen, setPreviewModalOpen] = React.useState(false);
  const isEditing = !!uid && uid !== "new";

  // Fetch document if editing
  const { data: documentData, isLoading: isLoadingDocument } = useQuery({
    queryKey: ["document", uid],
    queryFn: () => documentsApi.getByUid(uid!),
    enabled: isEditing,
  });

  const document = documentData?.data;

  // Create/Update mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => documentsApi.create(data),
    onSuccess: (data) => {
      toast.success("Document created successfully");
      navigate(`/documents/${data.data.uid}/edit`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to create document"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ uid, data }: { uid: string; data: any }) =>
      documentsApi.update(uid, data),
    onSuccess: () => {
      toast.success("Document updated successfully");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to update document"
      );
    },
  });

  const handleSubmit = async (data: any) => {
    if (isEditing) {
      await updateMutation.mutateAsync({ uid: uid!, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const isLoading =
    isLoadingDocument || createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingDocument) {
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
            onClick={() => navigate("/documents")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Documents
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? "Edit Document" : "Create New Document"}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditing
              ? `Edit "${document?.title}" document`
              : "Create a new content document"}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="pt-6">
          <DocumentForm
            initialData={document}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* Preview & Actions */}
      {isEditing && document && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Preview & Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="flex flex-wrap gap-4">
                <Button
                  variant="outline"
                  onClick={() => setPreviewModalOpen(true)}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Preview
                </Button>

                <Button
                  variant="outline"
                  onClick={() =>
                    window.open(getPreviewUrl(document.uid), "_blank")
                  }
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  View Live
                </Button>

                {document.status === "published" ? (
                  <Button
                    variant="outline"
                    onClick={() => {
                      documentsApi
                        .unpublish(document.uid)
                        .then(() => {
                          toast.success("Document unpublished");
                          // Refresh the document data
                          documentData?.refetch?.();
                        })
                        .catch(() => toast.error("Failed to unpublish"));
                    }}
                  >
                    Unpublish
                  </Button>
                ) : (
                  <Button
                    variant="outline"
                    onClick={() => {
                      documentsApi
                        .publish(document.uid)
                        .then(() => {
                          toast.success("Document published");
                          // Refresh the document data
                          documentData?.refetch?.();
                        })
                        .catch(() => toast.error("Failed to publish"));
                    }}
                  >
                    Publish
                  </Button>
                )}

                <Button
                  variant="outline"
                  onClick={() => {
                    if (
                      window.confirm(
                        "Are you sure you want to delete this document?"
                      )
                    ) {
                      documentsApi
                        .delete(document.uid)
                        .then(() => {
                          toast.success("Document deleted");
                          navigate("/documents");
                        })
                        .catch(() => toast.error("Failed to delete"));
                    }
                  }}
                  className="text-red-600 hover:text-red-700 hover:bg-red-50"
                >
                  Delete Document
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Preview Modal */}
          <PreviewModal
            isOpen={previewModalOpen}
            onClose={() => setPreviewModalOpen(false)}
            document={document}
          />
        </>
      )}
    </div>
  );
};

export default DocumentEditor;
