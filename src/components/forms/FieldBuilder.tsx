import React, { useState, useEffect } from "react";
import { Input } from "../../components/ui/Input";
import { Textarea } from "../../components/ui/Textarea";
import { Switch } from "../../components/ui/Switch";
import { Label } from "../../components/ui/Label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../components/ui/Select";
import { Button } from "../../components/ui/Button";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import { ImageIcon, X, Search } from "lucide-react";
import { assetsApi } from "../../lib/api";

interface FieldBuilderProps {
  field: any;
  value: any;
  onChange: (value: any) => void;
}

const FieldBuilder: React.FC<FieldBuilderProps> = ({
  field,
  value,
  onChange,
}) => {
  const [imageDialogOpen, setImageDialogOpen] = useState(false);
  const [assets, setAssets] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");

  const fetchAssets = async () => {
    try {
      const response = await assetsApi.getAll();
      setAssets(response.data || []);
    } catch (error) {
      console.error("Failed to fetch assets:", error);
    }
  };

  useEffect(() => {
    if (field.type === "image" && imageDialogOpen) {
      fetchAssets();
    }
  }, [field.type, imageDialogOpen]);

  const renderField = () => {
    switch (field.type) {
      case "text":
        return (
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              field.config?.placeholder || `Enter ${field.label.toLowerCase()}`
            }
          />
        );

      case "rich_text":
        return (
          <Textarea
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={
              field.config?.placeholder || `Enter ${field.label.toLowerCase()}`
            }
            rows={4}
          />
        );

      case "number":
        return (
          <Input
            type="number"
            value={value || ""}
            onChange={(e) =>
              onChange(e.target.value ? parseInt(e.target.value) : "")
            }
            placeholder={
              field.config?.placeholder || `Enter ${field.label.toLowerCase()}`
            }
            min={field.config?.min}
            max={field.config?.max}
          />
        );

      case "boolean":
        return (
          <div className="flex items-center space-x-2">
            <Switch checked={value || false} onCheckedChange={onChange} />
            <Label>{field.label}</Label>
          </div>
        );

      case "select":
        return (
          <Select value={value || ""} onValueChange={onChange}>
            <SelectTrigger>
              <SelectValue
                placeholder={`Select ${field.label.toLowerCase()}`}
              />
            </SelectTrigger>
            <SelectContent>
              {field.config?.options?.map((option: string, index: number) => (
                <SelectItem key={index} value={option}>
                  {option}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        );

      case "date":
        return (
          <Input
            type="date"
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
          />
        );

      case "image":
        return (
          <div className="space-y-3">
            {value ? (
              <div className="flex items-start space-x-3">
                <div className="relative min-w-24 min-h-fit rounded-lg overflow-hidden border">
                  <img
                    src={value}
                    alt={field.label}
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="flex-1 space-y-2">
                  <p className="text-sm text-gray-600 truncate">{value}</p>
                  <div className="flex space-x-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setImageDialogOpen(true)}
                    >
                      Change Image
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => onChange("")}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                className="w-full"
                onClick={() => setImageDialogOpen(true)}
              >
                <ImageIcon className="h-4 w-4 mr-2" />
                Select Image
              </Button>
            )}

            {/* Image Selection Dialog */}
            <ImageSelectionDialog
              open={imageDialogOpen}
              onOpenChange={setImageDialogOpen}
              assets={assets}
              onSelect={(url) => {
                onChange(url);
                setImageDialogOpen(false);
              }}
              searchQuery={searchQuery}
              onSearchChange={setSearchQuery}
            />
          </div>
        );

      default:
        return (
          <Input
            value={value || ""}
            onChange={(e) => onChange(e.target.value)}
            placeholder={`Enter ${field.label.toLowerCase()}`}
          />
        );
    }
  };

  return (
    <div className="space-y-2">
      {field.type !== "boolean" && (
        <Label htmlFor={field.id}>
          {field.label}
          {field.required && <span className="text-red-500 ml-1">*</span>}
        </Label>
      )}
      {renderField()}
    </div>
  );
};

interface ImageSelectionDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  assets: any[];
  onSelect: (url: string) => void;
  searchQuery: string;
  onSearchChange: (query: string) => void;
}

const ImageSelectionDialog: React.FC<ImageSelectionDialogProps> = ({
  open,
  onOpenChange,
  assets,
  onSelect,
  searchQuery,
  onSearchChange,
}) => {
  const filteredAssets = assets.filter(
    (asset) =>
      asset.filename.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (asset.altText &&
        asset.altText.toLowerCase().includes(searchQuery.toLowerCase()))
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-5xl max-h-[80vh]">
        <DialogHeader>
          <DialogTitle>Select Image</DialogTitle>
        </DialogHeader>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
          <Input
            placeholder="Search images..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
          />
        </div>

        {/* Image Grid */}
        <div className="max-h-[60vh] overflow-y-auto flex-1">
          {filteredAssets.length > 0 ? (
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
              {filteredAssets.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  className="group relative aspect-square rounded-lg overflow-hidden border hover:border-primary-500 transition-colors"
                  onClick={() => onSelect(asset.url)}
                >
                  <img
                    src={asset.url}
                    alt={asset.altText || asset.filename}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform"
                  />
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors" />
                  <div className="absolute bottom-0 left-0 right-0 p-2 bg-linear-to-t from-black/80 to-transparent">
                    <p className="text-white text-xs truncate">
                      {asset.filename}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          ) : (
            <div className="text-center py-12 text-gray-500">
              <ImageIcon className="h-12 w-12 mx-auto mb-4" />
              <p>No images found</p>
              {searchQuery && (
                <p className="text-sm">Try a different search term</p>
              )}
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default FieldBuilder;
