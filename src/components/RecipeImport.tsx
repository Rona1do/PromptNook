import { useRef, useState } from "react";
import { FileImage, FolderOpen, RefreshCw } from "lucide-react";
import clsx from "clsx";
import type { Asset, Recipe, RecipeInput, Resource } from "../types";
import { readableError } from "../lib/errors";
import { recipeFingerprint } from "../lib/recipeFingerprint";
import { readRecipeDirectory, recipeDirectoryPicker, recipeFilesFromInput,
  type FolderRecipeFile, type RecipeDirectory } from "../lib/recipeImportFolder";
import { RecipeImportDialog } from "./RecipeImportDialog";
import { Button } from "./ui";

const FOLDER_BATCH_SIZE = 50;

interface SeenFolderFile {
  size: number;
  modified: number;
  fingerprint: string;
}

export function RecipeImport({ recipes, resources, privacyMode,
  onOpenExample, onSave, importCover, onToast }: {
  recipes: Recipe[];
  resources: Resource[];
  privacyMode: boolean;
  onOpenExample?: () => void;
  onSave: (recipe: RecipeInput) => Promise<void>;
  importCover: (file: File) => Promise<Asset>;
  onToast: (message: string) => void;
}) {
  const [activeDrop, setActiveDrop] = useState(false);
  const [batch, setBatch] = useState<{ files: File[]; paths?: Map<File, string> } | null>(null);
  const [directory, setDirectory] = useState<RecipeDirectory>();
  const [pendingFiles, setPendingFiles] = useState<FolderRecipeFile[]>([]);
  const [scanning, setScanning] = useState(false);
  const [status, setStatus] = useState("");
  const fileInput = useRef<HTMLInputElement>(null);
  const directoryInput = useRef<HTMLInputElement>(null);
  const dragDepth = useRef(0);
  const seenFiles = useRef(new Map<string, SeenFolderFile>());
  const scanLock = useRef(false);
  const busy = scanning || batch !== null;

  function openFiles(files: File[]) {
    if (files.length && !busy && !scanLock.current) setBatch({ files });
  }

  function openFolderBatch(entries: FolderRecipeFile[]) {
    const next = entries.slice(0, FOLDER_BATCH_SIZE);
    setPendingFiles(entries.slice(FOLDER_BATCH_SIZE));
    if (next.length) {
      setBatch({
        files: next.map(({ file }) => file),
        paths: new Map(next.map(({ file, path }) => [file, path])),
      });
    }
  }

  function reviewFolder(entries: FolderRecipeFile[]) {
    const currentRecipes = new Set(recipes.map((recipe) => recipeFingerprint(recipe, resources)));
    const newEntries = entries.filter(({ file, path }) => {
      const seen = seenFiles.current.get(path);
      return !seen || seen.size !== file.size || seen.modified !== file.lastModified ||
        !currentRecipes.has(seen.fingerprint);
    });
    newEntries.sort((a, b) => b.file.lastModified - a.file.lastModified || a.path.localeCompare(b.path));
    openFolderBatch(newEntries);
    setStatus(!entries.length
      ? "No PNG, JSON, or text files found in this folder."
      : !newEntries.length ? "No new or changed recipe files found." : "");
  }

  async function scanDirectory(select: () => Promise<RecipeDirectory>, newFolder: boolean) {
    if (busy || scanLock.current) return;
    scanLock.current = true;
    setScanning(true);
    setStatus("");
    try {
      const selected = await select();
      const entries = await readRecipeDirectory(selected);
      if (newFolder) {
        seenFiles.current.clear();
        setDirectory(selected);
      }
      reviewFolder(entries);
    } catch (error) {
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setStatus(`Could not read the folder. ${readableError(error)} Choose a folder to try again.`);
      }
    } finally {
      scanLock.current = false;
      setScanning(false);
    }
  }

  function chooseFolder() {
    const pick = recipeDirectoryPicker();
    if (pick) void scanDirectory(() => pick({ mode: "read" }), true);
    else directoryInput.current?.click();
  }

  return (
    <>
      {onOpenExample ? (
        <section className="browser-workspace-banner" aria-label="Try PromptNook">
          <div>
            <h2>See what changed between two ComfyUI outputs</h2>
            <p>Compare two versions of the same scene, then try it with your own PNGs. Your library stays in this browser.</p>
          </div>
          <div className="browser-workspace-actions">
            <Button disabled={busy} onClick={onOpenExample}>Compare example outputs</Button>
            <Button variant="secondary" disabled={busy} onClick={() => fileInput.current?.click()}>
              Import my files
            </Button>
          </div>
        </section>
      ) : null}
      <section
        className={clsx("import-drop-zone", activeDrop && "is-active")}
        onDragEnter={(event) => {
          event.preventDefault();
          dragDepth.current += 1;
          setActiveDrop(true);
        }}
        onDragOver={(event) => event.preventDefault()}
        onDragLeave={() => {
          dragDepth.current = Math.max(0, dragDepth.current - 1);
          if (!dragDepth.current) setActiveDrop(false);
        }}
        onDrop={(event) => {
          event.preventDefault();
          dragDepth.current = 0;
          setActiveDrop(false);
          openFiles(Array.from(event.dataTransfer.files));
        }}
      >
        <FileImage size={22} />
        <div className="import-copy">
          <strong>Drop ComfyUI images or workflows</strong>
          <small>Review PNGs, workflow JSON, or A1111 text files before saving.</small>
        </div>
        <div className="import-source-actions">
          <Button variant="secondary" disabled={busy} onClick={() => fileInput.current?.click()}>
            Choose files
          </Button>
          <Button variant="secondary" disabled={busy} icon={<FolderOpen size={16} />} onClick={chooseFolder}>
            Choose folder
          </Button>
        </div>
        <input ref={fileInput} hidden type="file" multiple aria-label="Import recipe files"
          accept=".png,.json,.txt,image/png,application/json,text/plain"
          onChange={(event) => {
            openFiles(Array.from(event.currentTarget.files ?? []));
            event.currentTarget.value = "";
          }}
        />
        <input ref={(element) => {
          directoryInput.current = element;
          if (element) element.webkitdirectory = true;
        }} hidden type="file" multiple aria-label="Import recipe folder"
          onChange={(event) => {
            const files = event.currentTarget.files;
            if (files?.length && !busy) {
              seenFiles.current.clear();
              setDirectory(undefined);
              reviewFolder(recipeFilesFromInput(files));
            }
            event.currentTarget.value = "";
          }}
        />
        {directory || scanning || status || pendingFiles.length ? (
          <div className="import-folder-status">
            {directory ? <span className="import-folder-name">Folder <strong>{directory.name}</strong></span> : null}
            {scanning || status ? <span role="status">{scanning ? "Scanning folder…" : status}</span> : null}
            {directory ? (
              <Button variant="ghost" size="sm" icon={<RefreshCw size={16} />} disabled={busy}
                onClick={() => void scanDirectory(async () => directory, false)}>
                Scan again
              </Button>
            ) : null}
            {pendingFiles.length ? (
              <Button variant="ghost" size="sm" disabled={busy} onClick={() => openFolderBatch(pendingFiles)}>
                Review next batch ({pendingFiles.length} remaining)
              </Button>
            ) : null}
          </div>
        ) : null}
      </section>
      {batch ? (
        <RecipeImportDialog files={batch.files} recipes={recipes} resources={resources} privacyMode={privacyMode}
          folder={batch.paths ? {
            paths: batch.paths,
            onKnownFile: (file, fingerprint) => {
              const path = batch.paths?.get(file);
              if (path) seenFiles.current.set(path, { size: file.size, modified: file.lastModified, fingerprint });
            },
          } : undefined}
          onSave={onSave} importCover={importCover} onClose={() => setBatch(null)} onToast={onToast} />
      ) : null}
    </>
  );
}
