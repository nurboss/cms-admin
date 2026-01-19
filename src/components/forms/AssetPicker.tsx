import React, { useState } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Search, X, Image as ImageIcon, Check, Upload } from "lucide-react";
import { assetsApi } from "../../lib/api";
import { useQuery } from "@tanstack/react-query";
import { Spinner } from "../../components/ui/Spinner";
import { cn } from "../../lib/utils";

interface AssetPickerProps {
  value?: string;
  onChange: (value: string) => void;
  onClear?: () => void;
  className?: string;
  placeholder?: string;
}

const AssetPicker: React.FC<AssetPickerProps> = ({
  value,
  onChange,
  onClear,
  className,
  placeholder = "Select an image...",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAsset, setSelectedAsset] = useState<string | null>(
    value || null
  );

  // Fetch assets
  const { data: assetsData, isLoading } = useQuery({
    queryKey: ["assets", searchQuery],
    queryFn: () => assetsApi.getAll({ search: searchQuery, limit: 50 }),
  });

  const assets = assetsData?.data || [];

  const handleSelect = (assetUrl: string) => {
    setSelectedAsset(assetUrl);
    onChange(assetUrl);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelectedAsset(null);
    onChange("");
    onClear?.();
  };

  return (
    <>
      {/* Trigger Button/Input */}
      <div className={cn("space-y-2", className)}>
        {selectedAsset ? (
          <div className="relative group">
            <div className="border rounded-lg p-4">
              <div className="flex items-center space-x-4">
                <div className="w-20 h-20 rounded overflow-hidden bg-gray-100 flex items-center justify-center">
                  {selectedAsset.match(/\.(jpg|jpeg|png|gif|webp)$/i) ? (
                    <img
                      src={selectedAsset}
                      alt="Selected"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <ImageIcon className="h-10 w-10 text-gray-400" />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">
                    {selectedAsset.split("/").pop()}
                  </p>
                  <p className="text-xs text-gray-500 truncate">
                    Click to change
                  </p>
                </div>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={handleClear}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(true)}
              className="absolute inset-0"
            />
          </div>
        ) : (
          <div className="flex items-center space-x-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsOpen(true)}
              className="flex-1 justify-start"
            >
              <ImageIcon className="h-4 w-4 mr-2" />
              {placeholder}
            </Button>
            {value && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={handleClear}
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </div>

      {/* Asset Picker Modal */}
      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-4xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Select Asset</DialogTitle>
          </DialogHeader>

          {/* Search Bar */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search assets..."
              className="pl-10"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          {/* Assets Grid */}
          <div className="flex-1 overflow-y-auto mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Spinner />
              </div>
            ) : assets.length > 0 ? (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {assets.map((asset: any) => (
                  <div
                    key={asset.id}
                    className={cn(
                      "border rounded-lg overflow-hidden cursor-pointer hover:border-primary-500 transition-colors",
                      selectedAsset === asset.url &&
                        "border-primary-500 ring-2 ring-primary-200"
                    )}
                    onClick={() => handleSelect(asset.url)}
                  >
                    <div className="aspect-square relative bg-gray-100">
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
                      {selectedAsset === asset.url && (
                        <div className="absolute inset-0 bg-primary-500/20 flex items-center justify-center">
                          <div className="bg-primary-500 rounded-full p-2">
                            <Check className="h-6 w-6 text-white" />
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-3">
                      <p className="text-sm font-medium truncate">
                        {asset.filename}
                      </p>
                      {asset.altText && (
                        <p className="text-xs text-gray-500 truncate">
                          {asset.altText}
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="flex flex-col items-center justify-center h-64 text-center">
                <ImageIcon className="h-12 w-12 text-gray-400 mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No assets found
                </h3>
                <p className="text-gray-500">
                  {searchQuery
                    ? "Try a different search term"
                    : "Upload assets to get started"}
                </p>
              </div>
            )}
          </div>

          {/* Upload Button */}
          <div className="border-t pt-4">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              onClick={() => {
                setIsOpen(false);
                // You could trigger upload modal here
                window.dispatchEvent(new CustomEvent("open-upload-modal"));
              }}
            >
              <Upload className="h-4 w-4 mr-2" />
              Upload New Asset
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default AssetPicker;
