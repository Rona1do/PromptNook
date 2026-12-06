export interface FolderRecipeFile {
  file: File;
  path: string;
}

export type RecipeDirectory = FileSystemDirectoryHandle & {
  values(): AsyncIterable<RecipeDirectory | FileSystemFileHandle>;
};

const recipeExtension = /\.(png|json|txt)$/i;

export function recipeDirectoryPicker() {
  const browser = window as Window & {
    showDirectoryPicker?: (options: { mode: "read" }) => Promise<RecipeDirectory>;
  };
  return browser.showDirectoryPicker?.bind(browser);
}

export function recipeFilesFromInput(files: FileList): FolderRecipeFile[] {
  return Array.from(files)
    .filter((file) => recipeExtension.test(file.name))
    .map((file) => ({
      file,
      path: file.webkitRelativePath.split("/").slice(1).join("/") || file.name,
    }));
}

export async function readRecipeDirectory(directory: RecipeDirectory): Promise<FolderRecipeFile[]> {
  const files: FolderRecipeFile[] = [];
  async function visit(folder: RecipeDirectory, prefix: string) {
    for await (const entry of folder.values()) {
      const path = prefix + entry.name;
      if (entry.kind === "directory") {
        await visit(entry, path + "/");
      } else if (recipeExtension.test(entry.name)) {
        try {
          files.push({ file: await entry.getFile(), path });
        } catch (error) {
          // A file may be moved or deleted while ComfyUI is writing outputs.
          if (!(error instanceof DOMException && error.name === "NotFoundError")) throw error;
        }
      }
    }
  }
  await visit(directory, "");
  return files;
}
