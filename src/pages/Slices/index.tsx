import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Plus, Search, Edit, Trash2, Layers, MoreVertical } from "lucide-react";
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
import { slicesApi } from "../../lib/api";
import { formatDate } from "../../lib/utils";
import { Link } from "react-router-dom";
import { useToast } from "../../hooks/use-toast";
import ConfirmModal from "../../components/modals/ConfirmModal";

const Slices: React.FC = () => {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [sliceToDelete, setSliceToDelete] = useState<string | null>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["slices"],
    queryFn: () => slicesApi.getAll(),
  });

  const slices = data?.data || [];

  const filteredSlices = slices.filter(
    (slice: any) =>
      slice.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      slice.sliceType.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (slice.description &&
        slice.description.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDelete = async (sliceType: string) => {
    try {
      await slicesApi.delete(sliceType);
      toast.success("Slice deleted successfully");
      refetch();
      setDeleteModalOpen(false);
      setSliceToDelete(null);
    } catch (error: any) {
      toast.error(
        error.response?.data?.error?.message || "Failed to delete slice"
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
        <p>Error loading slices. Please try again.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Slices</h1>
          <p className="text-gray-600 mt-2">
            Reusable content blocks for your documents
          </p>
        </div>
        <Button>
          <Link to="/slices/new">
            <Plus className="h-4 w-4 mr-2" />
            New Slice
          </Link>
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search slices..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Slices List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Slices ({filteredSlices.length})</CardTitle>
            <div className="text-sm text-gray-500">{slices.length} total</div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredSlices.length > 0 ? (
            <div className="space-y-4">
              {filteredSlices.map((slice: any) => (
                <div
                  key={slice.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <Layers className="h-5 w-5 text-gray-600" />
                    </div>
                    <div>
                      <Link
                        to={`/slices/${slice.sliceType}/edit`}
                        className="font-medium text-gray-900 hover:text-primary block"
                      >
                        {slice.name}
                      </Link>
                      <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                        <Badge variant="outline" className="text-xs">
                          {slice.sliceType}
                        </Badge>
                        <span>•</span>
                        <span>{slice.description || "No description"}</span>
                      </div>
                      <div className="flex items-center space-x-4 text-xs text-gray-500 mt-2">
                        <span>
                          {slice.schema?.primary?.length || 0} primary fields
                        </span>
                        {slice.schema?.items && (
                          <>
                            <span>•</span>
                            <span>{slice.schema.items.length} item fields</span>
                          </>
                        )}
                        <span>•</span>
                        <span>Created {formatDate(slice.createdAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem asChild>
                          <Link to={`/slices/${slice.sliceType}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() => {
                            setSliceToDelete(slice.sliceType);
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
                <Layers className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No slices found
              </h3>
              <p className="text-gray-500 mb-6">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by creating your first slice"}
              </p>
              <Button>
                <Link to="/slices/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Slice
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
          setSliceToDelete(null);
        }}
        onConfirm={() => sliceToDelete && handleDelete(sliceToDelete)}
        title="Delete Slice"
        description="Are you sure you want to delete this slice? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default Slices;
