import { useState } from "react";

/**
 * Drag & drop intake for a `.yt-dropzone` element.
 *
 * Mirrors the pattern ImageTools established: while a drag hovers the
 * zone, `data-active` is set so the shared stylesheet
 * (apps/video/src/styles.css) highlights the frame; on drop, the files
 * are handed to the exact same intake path the file input uses, so
 * validation and size limits apply identically.
 */
export function useFileDrop(onFiles: (files: FileList) => void) {
  const [dragActive, setDragActive] = useState(false);
  return {
    "data-active": dragActive,
    onDragOver: (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(true);
    },
    onDragLeave: () => setDragActive(false),
    onDrop: (e: React.DragEvent) => {
      e.preventDefault();
      setDragActive(false);
      if (e.dataTransfer.files.length > 0) onFiles(e.dataTransfer.files);
    },
  };
}
