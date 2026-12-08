import { editorStore } from "@/lib/editor/store";

let pickerInput: HTMLInputElement | null = null;

/** Hooks up the file input the image tool opens; returns the undo. */
export const registerImagePickerInput = (
  input: HTMLInputElement
): (() => void) => {
  pickerInput = input;
  return () => {
    if (pickerInput === input) {
      pickerInput = null;
    }
  };
};

/**
 * Picks the image tool and opens the file dialog right away. Call it from a
 * click or key press: browsers only open file dialogs in answer to one.
 */
export const openImagePicker = (): void => {
  editorStore.setTool("image");
  pickerInput?.click();
};
