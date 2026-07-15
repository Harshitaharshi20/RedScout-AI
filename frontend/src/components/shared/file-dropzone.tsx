"use client";

import React, { useState, useRef } from "react";
import { UploadCloud, FileText, X } from "lucide-react";
import { cn } from "@/lib/cn";
import { MAX_FILE_SIZE_BYTES, SUPPORTED_FILE_FORMATS } from "@/lib/constants";
import { formatBytes } from "@/lib/format";
import { useNotificationStore } from "@/stores/notification-store";

export interface FileDropzoneProps {
  onFileSelect: (file: File) => void;
  isLoading?: boolean;
}

export function FileDropzone({ onFileSelect, isLoading }: FileDropzoneProps) {
  const [isDragActive, setIsDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const addNotification = useNotificationStore((state) => state.addNotification);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setIsDragActive(true);
    } else if (e.type === "dragleave") {
      setIsDragActive(false);
    }
  };

  const validateAndSetFile = (file: File) => {
    // Validate File Format
    const acceptedTypes = Object.values(SUPPORTED_FILE_FORMATS);
    if (!acceptedTypes.includes(file.type)) {
      addNotification({
        type: "danger",
        title: "Unsupported File Format",
        message: "RedScout AI only parses PDF and DOCX resume packages."
      });
      return;
    }

    // Validate size bounds
    if (file.size > MAX_FILE_SIZE_BYTES) {
      addNotification({
        type: "danger",
        title: "File Exceeds Max Size",
        message: "Physical upload exceeds the 10MB payload size limit."
      });
      return;
    }

    setSelectedFile(file);
    onFileSelect(file);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      validateAndSetFile(e.dataTransfer.files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      validateAndSetFile(e.target.files[0]);
    }
  };

  return (
    <div className="w-full select-none">
      {!selectedFile ? (
        <div
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          onClick={() => fileInputRef.current?.click()}
          className={cn(
            "flex flex-col items-center justify-center border-2 border-dashed border-border-default hover:border-brand-500 rounded-xl p-8 text-center bg-bg-surface/30 hover:bg-bg-surface/50 cursor-pointer transition-all duration-200",
            isDragActive && "border-brand-500 bg-brand-500/5 scale-[1.01]"
          )}
        >
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileChange}
            accept=".pdf,.docx"
            className="hidden"
            disabled={isLoading}
          />
          <div className="w-12 h-12 rounded-lg bg-bg-elevated border border-border-subtle flex items-center justify-center mb-4">
            <UploadCloud className="w-6 h-6 text-text-tertiary" />
          </div>
          <h3 className="text-sm font-semibold text-text-primary">Drag & drop resume here</h3>
          <p className="text-xs text-text-tertiary mt-1.5">PDF or DOCX documents up to 10MB</p>
        </div>
      ) : (
        <div className="flex items-center justify-between p-4 rounded-xl border border-border-default bg-bg-surface/50">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center">
              <FileText className="w-5 h-5 text-brand-400" />
            </div>
            <div>
              <h4 className="text-sm font-semibold text-text-primary truncate max-w-xs sm:max-w-md">{selectedFile.name}</h4>
              <p className="text-xs text-text-tertiary mt-0.5">{formatBytes(selectedFile.size)}</p>
            </div>
          </div>
          {!isLoading && (
            <button
              onClick={() => setSelectedFile(null)}
              className="p-1 rounded-md hover:bg-bg-elevated text-text-tertiary hover:text-text-primary transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
