import React, { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import {
  Plus,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  ExternalLink,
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
import { documentsApi } from "../../lib/api";
import { formatDate, getStatusColor, getPreviewUrl } from "../../lib/utils";
import { Link } from "react-router-dom";
import { useToast } from "../../hooks/use-toast";
import ConfirmModal from "../../components/modals/ConfirmModal";
import PreviewModal from "../../components/modals/PreviewModal";

const Documents: React.FC = () => {
  const toast = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [contentTypeFilter, setContentTypeFilter] = useState<string>("all");
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [previewModalOpen, setPreviewModalOpen] = useState(false);
  const [documentToDelete, setDocumentToDelete] = useState<string | null>(null);
  const [documentToPreview, setDocumentToPreview] = useState<any>(null);

  const { data, isLoading, error, refetch } = useQuery({
    queryKey: ["documents"],
    queryFn: () => documentsApi.getAll(),
  });

  const documents = data?.data || [];

  const filteredDocuments = documents.filter((doc: any) => {
    const matchesSearch =
      doc.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      doc.uid.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === "all" || doc.status === statusFilter;
    const matchesContentType =
      contentTypeFilter === "all" || doc.contentType === contentTypeFilter;

    return matchesSearch && matchesStatus && matchesContentType;
  });

  const handleDelete = async (uid: string) => {
    try {
      await documentsApi.delete(uid);
      toast.success("Document deleted successfully");
      refetch();
      setDeleteModalOpen(false);
      setDocumentToDelete(null);
    } catch (error) {
      toast.error("Failed to delete document");
    }
  };

  const handlePublish = async (uid: string) => {
    try {
      await documentsApi.publish(uid);
      toast.success("Document published successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to publish document");
    }
  };

  const handleUnpublish = async (uid: string) => {
    try {
      await documentsApi.unpublish(uid);
      toast.success("Document unpublished successfully");
      refetch();
    } catch (error) {
      toast.error("Failed to unpublish document");
    }
  };

  const handlePreview = (doc: any) => {
    setDocumentToPreview(doc);
    setPreviewModalOpen(true);
  };

  // Get unique content types for filter
  const contentTypes = [
    ...new Set(documents.map((doc: any) => doc.contentType)),
  ];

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
        <p>Error loading documents. Please try again.</p>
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
          <h1 className="text-3xl font-bold text-gray-900">Documents</h1>
          <p className="text-gray-600 mt-2">
            Manage all your content documents
          </p>
        </div>
        <Button>
          <Link to="/documents/new">
            <Plus className="h-4 w-4 mr-2" />
            New Document
          </Link>
        </Button>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                <Input
                  placeholder="Search documents..."
                  className="pl-10"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                />
              </div>
            </div>

            <div className="flex gap-2">
              <div className="w-32">
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">All Status</option>
                  <option value="published">Published</option>
                  <option value="draft">Draft</option>
                </select>
              </div>

              <div className="w-40">
                <select
                  className="w-full rounded-md border border-input bg-background px-3 py-2 text-sm"
                  value={contentTypeFilter}
                  onChange={(e) => setContentTypeFilter(e.target.value)}
                >
                  <option value="all">All Types</option>
                  {contentTypes.map((type) => (
                    <option key={type as string} value={type as string}>
                      {type as string}
                    </option>
                  ))}
                </select>
              </div>

              <Button variant="outline">
                <Filter className="h-4 w-4 mr-2" />
                More Filters
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Documents List */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Documents ({filteredDocuments.length})</CardTitle>
            <div className="text-sm text-gray-500">
              {documents.length} total
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {filteredDocuments.length > 0 ? (
            <div className="space-y-4">
              {filteredDocuments.map((doc: any) => (
                <div
                  key={doc.id}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                >
                  <div className="flex items-center space-x-4">
                    <div className="p-2 bg-gray-100 rounded-lg">
                      <span className="text-gray-600 font-medium">
                        {doc.contentType.charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div>
                      <Link
                        to={`/documents/${doc.uid}/edit`}
                        className="font-medium text-gray-900 hover:text-primary block"
                      >
                        {doc.title}
                      </Link>
                      <div className="flex items-center space-x-2 text-sm text-gray-500 mt-1">
                        <span>/ {doc.uid}</span>
                        <span>•</span>
                        <span>{doc.contentType}</span>
                        <span>•</span>
                        <span>Updated {formatDate(doc.updatedAt)}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-4">
                    <Badge className={getStatusColor(doc.status)}>
                      {doc.status}
                    </Badge>

                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <MoreVertical className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuItem onClick={() => handlePreview(doc)}>
                          <Eye className="h-4 w-4 mr-2" />
                          Preview
                        </DropdownMenuItem>
                        <DropdownMenuItem
                          onClick={() =>
                            window.open(getPreviewUrl(doc.uid), "_blank")
                          }
                        >
                          <ExternalLink className="h-4 w-4 mr-2" />
                          View Live
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link to={`/documents/${doc.uid}/edit`}>
                            <Edit className="h-4 w-4 mr-2" />
                            Edit
                          </Link>
                        </DropdownMenuItem>
                        {doc.status === "published" ? (
                          <DropdownMenuItem
                            onClick={() => handleUnpublish(doc.uid)}
                          >
                            <span className="text-yellow-600">Unpublish</span>
                          </DropdownMenuItem>
                        ) : (
                          <DropdownMenuItem
                            onClick={() => handlePublish(doc.uid)}
                          >
                            <span className="text-green-600">Publish</span>
                          </DropdownMenuItem>
                        )}
                        <DropdownMenuItem
                          onClick={() => {
                            setDocumentToDelete(doc.uid);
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
                <Search className="h-12 w-12 mx-auto" />
              </div>
              <h3 className="text-lg font-medium text-gray-900 mb-2">
                No documents found
              </h3>
              <p className="text-gray-500 mb-6">
                {searchQuery ||
                statusFilter !== "all" ||
                contentTypeFilter !== "all"
                  ? "Try adjusting your filters or search terms"
                  : "Get started by creating your first document"}
              </p>
              <Button>
                <Link to="/documents/new">
                  <Plus className="h-4 w-4 mr-2" />
                  Create Document
                </Link>
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Preview Modal */}
      <PreviewModal
        isOpen={previewModalOpen}
        onClose={() => setPreviewModalOpen(false)}
        document={documentToPreview}
      />

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={deleteModalOpen}
        onClose={() => {
          setDeleteModalOpen(false);
          setDocumentToDelete(null);
        }}
        onConfirm={() => documentToDelete && handleDelete(documentToDelete)}
        title="Delete Document"
        description="Are you sure you want to delete this document? This action cannot be undone."
        confirmText="Delete"
        cancelText="Cancel"
        variant="destructive"
      />
    </div>
  );
};

export default Documents;
