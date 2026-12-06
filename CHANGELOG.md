# Changelog

All notable changes will be documented here. The format follows Keep a Changelog, and the project intends to use Semantic Versioning after the first stable release.

## [Unreleased]

### Added

- Import a ComfyUI output folder, including its subfolders, and review new recipes in batches. Directory rescans skip unchanged files already represented in the active workspace.
- Open a read-only example comparison from the browser workspace without adding sample recipes to the library.

### Changed

- Lead the browser workspace, bilingual README, and social preview with a side-by-side output comparison.

## [0.3.0-beta.1] - 2026-10-05

### Added

- Preserve original ComfyUI UI workflows and API prompts from imported JSON or PNG metadata, including FLUX and custom-node graphs. Export the graph snapshot unchanged, independently of recipe-based checkpoint export.
- Compare two saved recipes and their covers side by side, highlight changed prompts, ordered LoRAs, and sampling settings, and optionally show only differences. Privacy mode hides prompts, notes, and images.
- SQLite schema 6 stores original graphs with recipes and includes them in revisions, JSON exports, and verified database backups. Existing schema 5 recipes migrate without losing fields; a pre-migration database snapshot is created by the desktop vault.
- Review batch imports before saving: preview PNG covers, prompts, models, ordered LoRAs, and sampling settings; select recipes individually; skip exact generation duplicates in the active workspace and current batch by default. File and save errors remain visible, and retry only saves unfinished selections.
- Import a ComfyUI PNG, workflow JSON, or A1111 parameters file into a recipe from the browser and desktop library. A PNG becomes the recipe cover. Diffusion-model graphs are saved and marked so checkpoint export does not build the wrong graph.

### Changed

- The first-use banner now leads with organizing users' own images, and imported cards identify preserved original graphs.
- Browser read operations no longer rewrite the entire workspace; writes are serialized and rejected changes are rolled back when storage is full or unavailable.

### Fixed

- Browser quota failures now report that changes were not saved instead of silently showing success.
- Model and LoRA imports respect subfolders and leave ambiguous filenames unresolved instead of selecting the first unrelated catalog entry.
- Browser backups preserve original node fields such as `token` while continuing to omit app translation credentials.
- Original graph exports preserve large integer seeds without JavaScript rounding.

### Compatibility

- Original graph export does not apply recipe edits or install required models/custom nodes. API prompts remain API prompts. Rebuilding an edited FLUX recipe still requires a dedicated template.
- Windows packages remain unsigned prereleases. macOS/Linux binaries and clean-machine installation/upgrade checks are not claimed as verified.

### Discovery and onboarding

- The browser workspace now opens on a checkpoint recipe that can be exported, with sample covers and a first-step link to that export. FLUX sample recipes stay visible and marked Export later.
- Refined the repository landing page, public social preview, search metadata, and browser-demo discovery metadata around PromptNook's concrete ComfyUI recipe-to-workflow use case.
- Made the browser-versus-desktop feature boundary and current unsigned Windows preview easier to understand before download.
- Added a visible in-app GitHub entry point so browser and desktop users can find the source, star the project, or share feedback after trying it.
- Documented separate browser-ready and Windows-beta status plus evidence-based gates for the first stable Windows release.

## [0.2.3-beta.1] - 2026-09-19

### Added

- Browser workspace backup, validated restore, and confirmed reset to the current English starter workspace.

### Fixed

- Browser workspace exports omit translation credentials, and unsupported stored workspace versions are preserved instead of being overwritten during startup.
- Current documentation now reflects the published, clearly labelled `UNSIGNED` Windows prerelease installer while keeping trusted signing as a requirement for stable releases.

## [0.2.2-beta.1] - 2026-09-19

### Fixed

- New browser workspaces start with English sample content without prefilled Chinese translations. Existing saved content is preserved.
- Settings explicitly identifies English as the current interface language and distinguishes prompt translation from UI localization.
- Browser translation now reports that a desktop provider is required instead of returning fixed Chinese dictionary results or placeholder text as a translation.

### Distribution

- Windows preview packages are unsigned. Signing approval remains pending; an unsigned package must not be described as signed or guaranteed free of security warnings.
- There is no interface language switch yet. Checkpoint-based ComfyUI export is supported; FLUX and arbitrary custom-node graphs remain outside this release.

## [0.2.1-beta.1] - 2026-09-05

### Added

- Persistent browser-local storage for recipes, snippets, workspaces, settings, notes, resources, trash, and backup snapshots.
- Real ComfyUI Workflow JSON 0.4 downloads from the browser workspace, using the same checkpoint, LoRA, prompt, and generation-parameter graph shape as the desktop exporter.
- Browser export tests covering graph compatibility, unsupported diffusion-model recipes, file downloads, and persistence across reloads.
- A short visual walkthrough showing the path from a saved recipe to a downloaded ComfyUI workflow.

### Changed

- Repositioned the repository around its concrete outcome: turning scattered prompt and model notes into editable ComfyUI workflows.
- Replaced the temporary in-memory demo language with an honest browser-workspace experience; local folder scanning and verified backups remain clearly marked desktop-only.
- Made ComfyUI export available in both browser and desktop recipe editors.

### Known limitations

- Browser data belongs to the current browser profile and can be removed when site data is cleared; users should treat it as a convenient trial workspace rather than a verified backup.
- The browser sandbox cannot scan local model folders. That feature remains in the desktop application.
- Official Windows binaries remain withheld until the trusted code-signing workflow is approved.

## [0.2.0-beta.1] - 2026-08-31

### Added

- ComfyUI Workflow JSON 0.4 export for checkpoint-based text-to-image recipes.
- Standard ComfyUI nodes for checkpoint loading, ordered LoRA loading, prompt encoding, latent creation, sampling, VAE decoding, and image saving.
- Portable model and LoRA references relative to configured model folders, with explicit warnings for missing, offline, or out-of-folder resources.
- A native Save dialog for choosing the workflow destination.
- Rust coverage for workflow structure, generation parameters, offline resources, and unsupported diffusion-model recipes.
- Browser API coverage and repeatable Playwright screenshot capture for the export-era interface.

### Changed

- Completed the English-first primary interface migration across recipes, snippets, Studio, model management, settings, backup, trash, tips, search, and recovery states.
- Refreshed all public screenshots using the English browser demo.
- Updated browser demo content and error messages for an international audience while retaining multilingual prompt examples.

### Known limitations

- The first ComfyUI exporter intentionally supports checkpoint workflows only. FLUX/diffusion-model graphs require a separate template and fail with a clear message instead of producing a misleading workflow.
- Some low-level Rust diagnostic messages still need migration from the original prototype; normal interface flows are English.
- Official Windows binaries remain withheld until the trusted code-signing workflow is approved; this prerelease is source-only.

## [0.1.0-preview] - 2026-08-28

### Added

- User-defined prompt workspaces with isolated libraries and Studio defaults.
- Configurable translation target language.
- PromptNook branding, application icon, bilingual project documentation, and community files.
- GitHub Actions quality checks and Dependabot configuration.

### Changed

- Desktop data now uses a dedicated PromptNook directory.
- Default categories, recipe tags, sample resources, and prompts are general-purpose.
- Translation is language-agnostic and disabled by default.

### Removed

- Fixed workspace/model names from the private prototype.
- Adult-oriented seed data and content-specific cleanup behavior.
- Personal filesystem defaults and private-project branding.
