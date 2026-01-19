import React from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useQuery, useMutation } from "@tanstack/react-query";
import { ArrowLeft } from "lucide-react";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Spinner } from "../../components/ui/Spinner";
import SliceForm from "../../components/forms/SliceForm";
import { slicesApi } from "../../lib/api";
import { Button } from "../../components/ui/Button";
import { useToast } from "../../hooks/use-toast";
import { Badge } from "../../components/ui/Badge";

const SliceEditor: React.FC = () => {
  const { sliceType } = useParams<{ sliceType?: string }>();
  const navigate = useNavigate();
  const toast = useToast();
  const isEditing = !!sliceType && sliceType !== "new";

  // Fetch slice if editing
  const { data: sliceData, isLoading: isLoadingSlice } = useQuery({
    queryKey: ["slice", sliceType],
    queryFn: () => slicesApi.getByType(sliceType!),
    enabled: isEditing,
  });

  const slice = sliceData?.data;

  // Create/Update mutations
  const createMutation = useMutation({
    mutationFn: (data: any) => slicesApi.create(data),
    onSuccess: (data) => {
      toast.success("Slice created successfully");
      navigate(`/slices/${data.data.sliceType}/edit`);
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to create slice"
      );
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ sliceType, data }: { sliceType: string; data: any }) =>
      slicesApi.update(sliceType, data),
    onSuccess: () => {
      toast.success("Slice updated successfully");
    },
    onError: (error: any) => {
      toast.error(
        error.response?.data?.error?.message || "Failed to update slice"
      );
    },
  });

  const handleSubmit = async (data: any) => {
    if (isEditing) {
      await updateMutation.mutateAsync({ sliceType: sliceType!, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const isLoading =
    isLoadingSlice || createMutation.isPending || updateMutation.isPending;

  if (isEditing && isLoadingSlice) {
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
            onClick={() => navigate("/slices")}
            className="mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Slices
          </Button>
          <h1 className="text-3xl font-bold text-gray-900">
            {isEditing ? "Edit Slice" : "Create New Slice"}
          </h1>
          <p className="text-gray-600 mt-2">
            {isEditing
              ? `Edit "${slice?.name}" slice configuration`
              : "Define a new reusable content block"}
          </p>
        </div>
      </div>

      {/* Form */}
      <Card>
        <CardContent className="pt-6">
          <SliceForm
            initialData={slice}
            onSubmit={handleSubmit}
            isLoading={isLoading}
          />
        </CardContent>
      </Card>

      {/* Preview */}
      {isEditing && slice && (
        <Card>
          <CardHeader>
            <CardTitle>Slice Preview</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <div className="font-medium text-gray-500">Slice Type</div>
                  <div className="mt-1 font-medium">{slice.sliceType}</div>
                </div>
                <div>
                  <div className="font-medium text-gray-500">ID</div>
                  <div className="mt-1 font-mono text-sm">{slice.id}</div>
                </div>
              </div>

              <div className="border-t pt-4">
                <h4 className="font-medium mb-2">Field Structure</h4>
                <div className="space-y-2">
                  <div className="flex items-center justify-between py-2 border-b">
                    <span className="font-medium">Primary Fields</span>
                    <Badge>{slice.schema?.primary?.length || 0}</Badge>
                  </div>
                  {slice.schema?.primary?.map((field: any) => (
                    <div
                      key={field.id}
                      className="flex items-center justify-between py-1"
                    >
                      <div className="flex items-center space-x-2">
                        <span className="font-mono text-sm">{field.id}</span>
                        <Badge variant="outline" className="text-xs">
                          {field.type}
                        </Badge>
                      </div>
                      <div className="text-sm text-gray-500">
                        {field.required ? "Required" : "Optional"}
                      </div>
                    </div>
                  ))}

                  {slice.schema?.items && slice.schema.items.length > 0 && (
                    <>
                      <div className="flex items-center justify-between py-2 border-b mt-4">
                        <span className="font-medium">Item Fields</span>
                        <Badge>{slice.schema.items.length}</Badge>
                      </div>
                      {slice.schema.items.map((field: any) => (
                        <div
                          key={field.id}
                          className="flex items-center justify-between py-1"
                        >
                          <div className="flex items-center space-x-2">
                            <span className="font-mono text-sm">
                              {field.id}
                            </span>
                            <Badge variant="outline" className="text-xs">
                              {field.type}
                            </Badge>
                          </div>
                          <div className="text-sm text-gray-500">
                            {field.required ? "Required" : "Optional"}
                          </div>
                        </div>
                      ))}
                    </>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default SliceEditor;
