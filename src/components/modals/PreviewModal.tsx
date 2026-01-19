import React from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import { Button } from "../../components/ui/Button";
import { ExternalLink, X } from "lucide-react";

interface PreviewModalProps {
  isOpen: boolean;
  onClose: () => void;
  document: any;
}

const PreviewModal: React.FC<PreviewModalProps> = ({
  isOpen,
  onClose,
  document,
}) => {
  const previewUrl = document?.uid
    ? `${window.location.origin}/${document.uid}`
    : "";

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl h-[80vh]">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <DialogTitle>Preview: {document?.title}</DialogTitle>
            <div className="flex items-center space-x-2">
              {previewUrl && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => window.open(previewUrl, "_blank")}
                >
                  <ExternalLink className="h-4 w-4 mr-2" />
                  Open in New Tab
                </Button>
              )}
              <Button size="sm" variant="ghost" onClick={onClose}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden">
          {previewUrl ? (
            <iframe
              src={previewUrl}
              className="w-full h-full border-0 rounded-lg"
              title="Document Preview"
            />
          ) : (
            <div className="flex items-center justify-center h-full text-gray-500">
              Preview not available
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
};

export default PreviewModal;
