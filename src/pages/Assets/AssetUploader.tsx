import React, { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { Upload, X, File } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input } from "../../components/ui/Input";
import { Label } from "../../components/ui/Label";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "../../components/ui/Dialog";
import { assetsApi } from "../../lib/api";
import { useToast } from "../../hooks/use-toast";

interface AssetUploaderProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const AssetUploader: React.FC<AssetUploaderProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const toast = useToast();
  const [files, setFiles] = useState<File[]>([]);
  const [altTexts, setAltTexts] = useState<Record<string, string>>({});
  const [isUploading, setIsUploading] = useState(false);

  const onDrop = useCallback(
    (acceptedFiles: File[]) => {
      setFiles((prev) => [...prev, ...acceptedFiles]);

      // Initialize alt texts for new files
      acceptedFiles.forEach((file) => {
        if (!altTexts[file.name]) {
          setAltTexts((prev) => ({
            ...prev,
            [file.name]: file.name
              .replace(/\.[^/.]+$/, "")
              .replace(/[-_]/g, " "),
          }));
        }
      });
    },
    [altTexts]
  );

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      "image/*": [".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg"],
      "application/pdf": [".pdf"],
      "text/plain": [".txt"],
    },
    maxSize: 10 * 1024 * 1024, // 10MB
  });

  const removeFile = (index: number) => {
    const newFiles = [...files];
    const removedFile = newFiles.splice(index, 1)[0];
    setFiles(newFiles);

    // Remove alt text for removed file
    const newAltTexts = { ...altTexts };
    delete newAltTexts[removedFile.name];
    setAltTexts(newAltTexts);
  };

  const handleAltTextChange = (fileName: string, value: string) => {
    setAltTexts((prev) => ({
      ...prev,
      [fileName]: value,
    }));
  };

  const handleUpload = async () => {
    if (files.length === 0) return;

    setIsUploading(true);

    try {
      for (const file of files) {
        await assetsApi.upload(file, altTexts[file.name]);
      }

      toast.success(`${files.length} asset(s) uploaded successfully`);
      setFiles([]);
      setAltTexts({});

      // Dispatch success event
      window.dispatchEvent(new CustomEvent("assets-updated"));

      if (onSuccess) {
        onSuccess();
      }
    } catch (error) {
      toast.error("Failed to upload some assets");
    } finally {
      setIsUploading(false);
    }
  };

  // const handleUpload = async () => {
  //   if (files.length === 0) return;

  //   setIsUploading(true);
  //   const uploadPromises = files.map((file) =>
  //     assetsApi.upload(file, altTexts[file.name])
  //   );

  //   try {
  //     await Promise.all(uploadPromises);
  //     toast.success(`${files.length} asset(s) uploaded successfully`);
  //     setFiles([]);
  //     setAltTexts({});
  //     onSuccess();
  //   } catch (error) {
  //     toast.error("Failed to upload some assets");
  //   } finally {
  //     setIsUploading(false);
  //   }
  // };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload Assets</DialogTitle>
        </DialogHeader>

        {/* Dropzone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors
            ${
              isDragActive
                ? "border-primary bg-primary/10"
                : "border-gray-300 hover:border-gray-400"
            }`}
        >
          <input {...getInputProps()} />
          <Upload className="h-12 w-12 text-gray-400 mx-auto mb-4" />
          <p className="text-lg font-medium mb-2">
            {isDragActive ? "Drop files here" : "Drag & drop files here"}
          </p>
          <p className="text-gray-500 mb-4">or click to select files</p>
          <p className="text-sm text-gray-400">
            Supports images (PNG, JPG, GIF, WebP, SVG), PDF, and text files. Max
            10MB per file.
          </p>
        </div>

        {/* File List */}
        {files.length > 0 && (
          <div className="space-y-4">
            <h3 className="font-medium">Selected Files ({files.length})</h3>
            <div className="space-y-3">
              {files.map((file, index) => (
                <div key={index} className="border rounded-lg p-3">
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center space-x-3">
                      {file.type.startsWith("image/") ? (
                        <div className="w-12 h-12 rounded overflow-hidden bg-gray-100">
                          <img
                            src={URL.createObjectURL(file)}
                            alt={file.name}
                            className="w-full h-full object-cover"
                          />
                        </div>
                      ) : (
                        <div className="w-12 h-12 rounded bg-gray-100 flex items-center justify-center">
                          <File className="h-6 w-6 text-gray-400" />
                        </div>
                      )}
                      <div>
                        <p className="font-medium truncate max-w-xs">
                          {file.name}
                        </p>
                        <p className="text-sm text-gray-500">
                          {formatFileSize(file.size)} • {file.type}
                        </p>
                      </div>
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => removeFile(index)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor={`alt-${index}`}>Alt Text</Label>
                    <Input
                      id={`alt-${index}`}
                      value={altTexts[file.name] || ""}
                      onChange={(e) =>
                        handleAltTextChange(file.name, e.target.value)
                      }
                      placeholder="Describe this image for accessibility"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        <DialogFooter>
          <Button
            type="button"
            variant="outline"
            onClick={onClose}
            disabled={isUploading}
          >
            Cancel
          </Button>
          <Button
            onClick={handleUpload}
            disabled={files.length === 0 || isUploading}
          >
            {isUploading
              ? "Uploading..."
              : `Upload ${files.length} File${files.length !== 1 ? "s" : ""}`}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default AssetUploader;
