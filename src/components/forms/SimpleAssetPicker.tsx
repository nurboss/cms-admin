import React, { useState } from "react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import { Search, X } from "lucide-react";
import { useQuery } from "@tanstack/react-query";
import { assetsApi } from "../../lib/api";
import { Spinner } from "../../components/ui/Spinner";

interface SimpleAssetPickerProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
}

const SimpleAssetPicker: React.FC<SimpleAssetPickerProps> = ({
  value,
  onChange,
  placeholder = "Select image...",
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");

  const { data: assets, isLoading } = useQuery({
    queryKey: ["assets", search],
    queryFn: () => assetsApi.getAll({ search, limit: 20 }),
  });

  return (
    <>
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="flex-1"
          />
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsOpen(true)}
          >
            Browse
          </Button>
          {value && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => onChange("")}
            >
              <X className="h-4 w-4" />
            </Button>
          )}
        </div>

        {value && (
          <div className="mt-2">
            <div className="text-sm text-gray-500 mb-2">Preview:</div>
            <div className="w-40 h-40 border rounded overflow-hidden bg-gray-100">
              <img
                src={value}
                alt="Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  (e.target as HTMLImageElement).style.display = "none";
                }}
              />
            </div>
          </div>
        )}
      </div>

      <Dialog open={isOpen} onOpenChange={setIsOpen}>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-hidden flex flex-col">
          <DialogHeader>
            <DialogTitle>Select Image</DialogTitle>
          </DialogHeader>

          <div className="relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search images..."
              className="pl-10"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div className="flex-1 overflow-y-auto mt-4">
            {isLoading ? (
              <div className="flex items-center justify-center h-64">
                <Spinner />
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-4">
                {(assets?.data || [])
                  .filter((a: any) => a.mimeType.startsWith("image/"))
                  .map((asset: any) => (
                    <div
                      key={asset.id}
                      className="border rounded-lg overflow-hidden cursor-pointer hover:border-primary-500"
                      onClick={() => {
                        onChange(asset.url);
                        setIsOpen(false);
                      }}
                    >
                      <div className="aspect-square bg-gray-100">
                        <img
                          src={asset.url}
                          alt={asset.altText || asset.filename}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="p-2">
                        <p className="text-sm truncate">{asset.filename}</p>
                      </div>
                    </div>
                  ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
};

export default SimpleAssetPicker;
