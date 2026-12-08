"use client";

import { useEffect, useRef } from "react";

import { toastManager } from "@/components/ui/toast-manager";
import { fitImageToPage } from "@/lib/editor/clipboard";
import { registerImagePickerInput } from "@/lib/editor/image-picker";
import { createImageObject, findPage } from "@/lib/editor/object-utils";
import { editorStore } from "@/lib/editor/store";
import { readImageFile } from "@/lib/pdf/image-file";

const leaveImageTool = (): void => {
  if (editorStore.getState().tool === "image") {
    editorStore.setTool("select");
  }
};

const currentPage = () => {
  const state = editorStore.getState();
  return findPage(state.document.pages, state.currentPageId);
};

/** Adds the image centered on the current page, then returns to Select. */
const placeImage = async (file: File): Promise<void> => {
  try {
    const image = await readImageFile(file);
    // Look the page up only now: it may have changed while the file loaded,
    // and addObject puts the image on whichever page is current.
    const page = currentPage();
    if (!page) {
      leaveImageTool();
      return;
    }
    const size = fitImageToPage(image, page.width);
    const asset = editorStore.addAsset(image.bytes, image.mimeType);
    editorStore.addObject(
      createImageObject(
        {
          x: Math.max(0, (page.width - size.width) / 2),
          y: Math.max(0, (page.height - size.height) / 2),
        },
        size,
        asset.id,
        image.mimeType
      )
    );
  } catch (error) {
    leaveImageTool();
    toastManager.add({
      description:
        error instanceof Error ? error.message : "Could not add image.",
      title: "Image failed",
      type: "error",
    });
  }
};

/** The hidden file input behind the image tool. Mount it once. */
export const ImagePicker = () => {
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const input = inputRef.current;
    if (!input) {
      return;
    }
    const unregister = registerImagePickerInput(input);
    // Closing the dialog without a file leaves the image tool too, so the
    // next click on the page doesn't land on a tool with nothing to place.
    input.addEventListener("cancel", leaveImageTool);
    return () => {
      input.removeEventListener("cancel", leaveImageTool);
      unregister();
    };
  }, []);

  return (
    <input
      accept="image/png,image/jpeg,image/webp"
      className="sr-only"
      onChange={async (event) => {
        const file = event.target.files?.[0];
        event.target.value = "";
        if (!file) {
          leaveImageTool();
          return;
        }
        await placeImage(file);
      }}
      ref={inputRef}
      // Opened by the image tool, never by Tab.
      tabIndex={-1}
      type="file"
    />
  );
};
