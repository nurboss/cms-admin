import React, { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Image as ImageIcon,
  Download,
  Eye,
  Trash2,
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
import { assetsApi } from "../../lib/api";
import { formatDate, formatBytes } from "../../lib/utils";
import { useToast } from "../../hooks/use-toast";
import ConfirmModal from "../../components/modals/ConfirmModal";
import AssetUploader from "./AssetUploader";

const Assets: React.FC = () => {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [uploadModalOpen, setUploadModalOpen] = useState(false);
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [assetToDelete, setAssetToDelete] = useState<string | null>(null);

  const queryClient = useQueryClient();

  useEffect(() => {
    const handleAssetsUpdated = () => {
      queryClient.invalidateQueries({ queryKey: ["assets"] });
    };

    window.addEventListener("assets-updated", handleAssetsUpdated);

    return () => {
      window.removeEventListener("assets-updated", handleAssetsUpdated);
    };
  }, [queryClient]);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["assets"],
    queryFn: () => assetsApi.getAll(),
  });

  const assets = data?.data || [];

  const filteredAssets = assets.filter(
    (asset: any) =>
      asset.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.altText &&
        asset.altText.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  const handleDelete = async (id: string) => {
    try {
      await assetsApi.delete(id);
      toast.success("Asset deleted successfully");
      refetch();
      setDeleteModalOpen(false);
      setAssetToDelete(null);
    } catch (error) {
      toast.error("Failed to delete asset");
    }
  };

  const handleUploadSuccess = () => {
    refetch();
    setUploadModalOpen(false);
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
        <p>Error loading assets. Please try again.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Assets</h1>
          <p className="text-gray-600 mt-2">
            Manage images, documents, and other media files
          </p>
        </div>
        <Button onClick={() => setUploadModalOpen(true)}>
          <Plus className="h-4 w-4 mr-2" />
          Upload Asset
        </Button>
      </div>

      {/* Search */}
      <Card>
        <CardContent className="pt-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search assets..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Assets Grid */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Assets ({filteredAssets.length})</CardTitle>
            <div className="text-sm text-gray-500">
              {assets.length} total •{" "}
              {formatBytes(
                assets.reduce((sum: number, asset: any) => sum + asset.size, 0)
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredAssets.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {filteredAssets.map((asset: any) => (
                <div
                  key={asset.id}
                  className="border rounded-lg overflow-hidden hover:shadow-lg transition-shadow"
                >
                  {/* Preview */}
                  <div className="aspect-video bg-gray-100 relative group">
                    {asset.mimeType.startsWith("image/") ? (
                      <img
                        src={asset.url}
                        alt={asset.altText || asset.filename}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex items-center justify-center h-full">
                        <ImageIcon className="h-12 w-12 text-gray-400" />
                      </div>
                    )}

                    {/* Overlay Actions */}
                    <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center space-x-2">
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => window.open(asset.url, "_blank")}
                      >
                        <Eye className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => window.open(asset.url, "_blank")}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Info */}
                  <div className="p-3">
                    <div className="flex items-start justify-between">
                      <div className="flex-1 min-w-0">
                        <p
                          className="font-medium text-sm truncate"
                          title={asset.filename}
                        >
                          {asset.filename}
                        </p>
                        {asset.altText && (
                          <p
                            className="text-xs text-gray-500 truncate mt-1"
                            title={asset.altText}
                          >
                            {asset.altText}
                          </p>
                        )}
                      </div>

                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" size="sm" className="ml-2">
                            <MoreVertical className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end">
                          <DropdownMenuItem
                            onClick={() => window.open(asset.url, "_blank")}
                          >
                            <Eye className="h-4 w-4 mr-2" />
                            View
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => window.open(asset.url, "_blank")}
                          >
                            <Download className="h-4 w-4 mr-2" />
                            Download
                          </DropdownMenuItem>
                          <DropdownMenuItem
                            onClick={() => {
                              setAssetToDelete(asset.id);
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

                    <div className="flex items-center justify-between mt-2 text-xs text-gray-500">
                      <Badge variant="outline" className="text-xs">
                        {asset.mimeType.split("/")[1]?.toUpperCase() || "FILE"}
                      </Badge>
                      <span>{formatBytes(asset.size)}</span>
                    </div>

                    <div className="text-xs text-gray-400 mt-2">
                      {formatDate(asset.createdAt)}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-gray-400 mb-4">
                <ImageIcon className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No assets found
              </h3>
              <p className="text-gray-500 mb-6">
                {searchQuery
                  ? "Try adjusting your search terms"
                  : "Get started by uploading your first asset"}
              </p>
              <Button onClick={() => setUploadModalOpen(true)}>
                <Plus className="h-4 w-4 mr-2" />
                Upload Asset
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Upload Modal */}
      {uploadModalOpen && (
        <AssetUploader
          isOpen={uploadModalOpen}
          onClose={() => setUploadModalOpen(false)}
          onSuccess={handleUploadSuccess}
        />
      )}

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setAssetToDelete(null);
        }}
        onConfirm={() => assetToDelete && handleDelete(assetToDelete)}
        title="Delete Asset"
        description="Are you sure you want to delete this asset? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default Assets;
