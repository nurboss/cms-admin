import React, { useState, useEffect } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "../../components/ui/Dialog";
import AssetUploader from "../../pages/Assets/AssetUploader";

const AssetUploadModal: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    const handleOpenModal = () => setIsOpen(true);

    window.addEventListener("open-upload-modal", handleOpenModal);

    return () => {
      window.removeEventListener("open-upload-modal", handleOpenModal);
    };
  }, []);

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <DialogTitle>Upload New Asset</DialogTitle>
        </DialogHeader>
        <AssetUploader
          isOpen={isOpen}
          onSuccess={() => {
            setIsOpen(false);
            // Refresh assets list
            window.dispatchEvent(new CustomEvent("assets-updated"));
          }}
          onClose={() => setIsOpen(false)}
        />
      </DialogContent>
    </Dialog>
  );
};

export default AssetUploadModal;
