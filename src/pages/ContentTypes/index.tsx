import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  FileText,
  MoreVertical,
} from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from "../../components/ui/Card";
import { Badge } from "../../components/ui/Badge";
import { Spinner } from "../../components/ui/Spinner";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "../../components/ui/DropdownMenu";
import { contentTypesApi } from "../../lib/api";
import { formatDate } from "../../lib/utils";
import { Link } from "react-router-dom";
import { useToast } from "../../hooks/use-toast";
import ConfirmModal from "../../components/modals/ConfirmModal";

const ContentTypes: React.FC = () => {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [contentTypeToDelete, setContentTypeToDelete] = useState<string | null>(
    null
  );

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["contentTypes"],
    queryFn: () => contentTypesApi.getAll(),
  });

  const contentTypes = data?.data || [];

  const filteredContentTypes = contentTypes.filter(
    (ct: any) =>
      ct.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (ct.description &&
        ct.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDelete = async (name: string) => {
    try {
      await contentTypesApi.delete(name);
      toast.success("Content type deleted successfully");
      refetch();
      setDeleteModalOpen(false);
      setContentTypeToDelete(null);
    } catch (error: any) {
      toast.error(
        error.response?.data?.error?.message || "Failed to delete content type"
      );
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 bg-red-50 text-red-700 rounded-lg">
        <p>Error loading content types. Please try again.</p>
        <Button onClick={() => refetch()} className="mt-2">
          Retry
        </Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Content Types</h1>
          <p className="text-gray-600 mt-2">
            Define the structure of your content documents
          </p>
        </div>
        <Button>
          <Link to="/content-types/new">
            <Plus className="h-4 w-4 mr-2" />
            New Content Type
          </Link>
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search content types..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Content Types List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Content Types ({filteredContentTypes.length})</CardTitle>
            <div className="text-sm text-gray-500">
              {contentTypes.length} total
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredContentTypes.length > 0 ? (
            <div className="space-y-4">
              {filteredContentTypes.map((ct: any) => (
                <div
                  key={ct.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <FileText className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <Link
                        to={`/content-types/${ct.name}/edit`}
                        className="font-medium text-gray-900 hover:text-primary block"
                      >
                        {ct.name}
                      </Link>
                      <p className="text-sm text-gray-500 mt-1">
                        {ct.description || "No description"}
                      </p>
                      <div className="flex items-center space-x-2 text-xs text-gray-500 mt-2">
                        <span>{ct._count?.documents || 0} documents</span>
                        <span>•</span>
                        <span>Created {formatDate(ct.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Badge variant="outline">
                      {ct.schema?.fields?.length || 0} fields
                    </Badge>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/content-types/${ct.name}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setContentTypeToDelete(ct.name);
                            setDeleteModalOpen(true);
                          }}
                          className="text-red-600"
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <FileText className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No content types found
              </h3>
              <p className="text-gray-500 mb-6">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by creating your first content type"}
              </p>
              <Button>
                <Link to="/content-types/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Content Type
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setContentTypeToDelete(null);
        }}
        onConfirm={() =>
          contentTypeToDelete && handleDelete(contentTypeToDelete)
        }
        title="Delete Content Type"
        description="Are you sure you want to delete this content type? All documents using this type will also be deleted."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default ContentTypes;
