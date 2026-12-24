import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type DragEvent,
} from "react";
import {
  Button,
  Card,
  Checkbox,
  Dialog,
  Select,
  Spinner,
  Text,
  TextArea,
  TextInput,
} from "@sanity/ui";
import {
  PatchEvent,
  set,
  useClient,
  type ArrayOfObjectsInputProps,
} from "sanity";
import { SANITY_API_VERSION } from "../../../lib/sanity/env";
import { urlForImage } from "../../../lib/sanity/image";
import {
  createCategory,
  imageHasAsset,
  makeKey,
  uniqueCategorySlug,
  type StudioCategory,
  type StudioImage,
} from "./helpers";

type PhotoEntry = {
  image: StudioImage;
  categoryKey: string;
  categoryName: string;
};

type UploadStatus = {
  id: string;
  name: string;
  state: "uploading" | "done" | "error";
  percent?: number;
  previewUrl?: string;
  error?: string;
};

const ALL_PHOTOS_KEY = "__all__";

function isFileDrag(event: DragEvent<HTMLElement>): boolean {
  return (
    Array.from(event.dataTransfer.types).includes("Files") ||
    event.dataTransfer.files.length > 0
  );
}

function uploadImageAsset(
  client: ReturnType<typeof useClient>,
  file: File,
  onProgress: (percent: number) => void,
): Promise<string> {
  return new Promise((resolve, reject) => {
    client.observable.assets
      .upload("image", file, { filename: file.name })
      .subscribe({
        next: (event: {
          type: string;
          percent?: number;
          body?: { document?: { _id: string } };
        }) => {
          if (event.type === "progress" && typeof event.percent === "number") {
            onProgress(event.percent);
          } else if (event.type === "response" && event.body?.document?._id) {
            onProgress(100);
            resolve(event.body.document._id);
          }
        },
        error: (error: unknown) => reject(error),
      });
  });
}

function thumbUrl(image?: StudioImage | null, width = 420): string | null {
  if (!imageHasAsset(image)) return null;
  try {
    return urlForImage(image as Parameters<typeof urlForImage>[0])
      .width(width)
      .url();
  } catch {
    return image?.asset?.url ?? null;
  }
}

function displayName(image: StudioImage | undefined, index: number): string {
  const ref = image?.asset?._ref;
  if (ref) {
    const filename = ref.split("-").slice(2).join("-");
    if (filename) return filename;
  }
  return `Photo ${String(index + 1).padStart(2, "0")}`;
}

export function GalleryPhotosInput(
  props: ArrayOfObjectsInputProps<StudioCategory>,
) {
  const { value, onChange, readOnly } = props;
  const client = useClient({ apiVersion: SANITY_API_VERSION });

  const categories = useMemo<StudioCategory[]>(
    () => (Array.isArray(value) ? value : []),
    [value],
  );
  const latestCategories = useRef(categories);
  useEffect(() => {
    latestCategories.current = categories;
  }, [categories]);

  const [activeKey, setActiveKey] = useState<string>(ALL_PHOTOS_KEY);
  const [search, setSearch] = useState("");
  const [sort, setSort] = useState<"order" | "name">("order");
  const [selectMode, setSelectMode] = useState(false);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [activePhotoKey, setActivePhotoKey] = useState<string | null>(null);
  const [lightboxKey, setLightboxKey] = useState<string | null>(null);
  const [addingCategory, setAddingCategory] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [renamingKey, setRenamingKey] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [uploads, setUploads] = useState<UploadStatus[]>([]);
  const [dragCategoryKey, setDragCategoryKey] = useState<string | null>(null);
  const [dragPhotoKey, setDragPhotoKey] = useState<string | null>(null);
  const [moveTarget, setMoveTarget] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  const [dropActive, setDropActive] = useState(false);
  const dragDepth = useRef(0);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const bleedHostRef = useRef<HTMLDivElement>(null);
  const appliedMargin = useRef(0);
  const [bleed, setBleed] = useState<{ width: number; marginLeft: number } | null>(
    null,
  );

  useEffect(() => {
    const host = bleedHostRef.current;
    if (!host) return;
    const pane = host.closest('[data-ui="Pane"]') as HTMLElement | null;
    if (!pane) return;

    const update = () => {
      const paneRect = pane.getBoundingClientRect();
      const hostRect = host.getBoundingClientRect();
      const naturalLeft = hostRect.left - appliedMargin.current;
      const marginLeft = -(naturalLeft - paneRect.left - pane.clientLeft);
      appliedMargin.current = marginLeft;
      setBleed({ width: pane.clientWidth, marginLeft });
    };

    update();
    const observer = new ResizeObserver(update);
    observer.observe(pane);
    window.addEventListener("resize", update);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", update);
    };
  }, []);

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

  const commit = useCallback(
    (next: StudioCategory[]) => {
      onChange(PatchEvent.from(set(next, [])));
    },
    [onChange],
  );

  const activeCategory =
    categories.find((category) => category._key === activeKey) ?? null;

  const allEntries = useMemo<PhotoEntry[]>(() => {
    const entries: PhotoEntry[] = [];
    for (const category of categories) {
      const name = category.name || "Untitled category";
      for (const image of category.images ?? []) {
        entries.push({
          image,
          categoryKey: category._key,
          categoryName: name,
        });
      }
    }
    return entries;
  }, [categories]);

  const visibleEntries = useMemo<PhotoEntry[]>(() => {
    const base =
      activeKey === ALL_PHOTOS_KEY
        ? allEntries
        : allEntries.filter((entry) => entry.categoryKey === activeKey);
    const query = search.trim().toLowerCase();
    const filtered = query
      ? base.filter((entry) => {
          const alt = (entry.image.alt ?? "").toLowerCase();
          const filename = displayName(entry.image, 0).toLowerCase();
          const category = entry.categoryName.toLowerCase();
          return (
            alt.includes(query) ||
            filename.includes(query) ||
            category.includes(query)
          );
        })
      : base;
    if (sort === "name") {
      return [...filtered].sort((a, b) =>
        displayName(a.image, 0).localeCompare(displayName(b.image, 0)),
      );
    }
    return filtered;
  }, [activeKey, allEntries, search, sort]);

  const activePhoto = useMemo(
    () => visibleEntries.find((entry) => entry.image._key === activePhotoKey),
    [visibleEntries, activePhotoKey],
  );
  const lightboxPhoto = useMemo(
    () => allEntries.find((entry) => entry.image._key === lightboxKey),
    [allEntries, lightboxKey],
  );

  const updateCategoryImages = useCallback(
    (categoryKey: string, updater: (images: StudioImage[]) => StudioImage[]) => {
      const next = latestCategories.current.map((category) =>
        category._key === categoryKey
          ? { ...category, images: updater(category.images ?? []) }
          : category,
      );
      commit(next);
    },
    [commit],
  );

  const updatePhoto = useCallback(
    (categoryKey: string, imageKey: string, patch: Partial<StudioImage>) => {
      updateCategoryImages(categoryKey, (images) =>
        images.map((image) =>
          image._key === imageKey ? { ...image, ...patch } : image,
        ),
      );
    },
    [updateCategoryImages],
  );

  const handleUpload = useCallback(
    async (files: FileList | File[] | null) => {
      if (readOnly || !files || files.length === 0) return;

      const selected = Array.from(files).filter((file) =>
        file.type.startsWith("image/"),
      );
      if (selected.length === 0) {
        notify("Only image files can be uploaded.");
        return;
      }

      const current = latestCategories.current;
      let targetKey =
        activeKey !== ALL_PHOTOS_KEY && activeCategory
          ? activeCategory._key
          : "";
      let targetName = activeCategory?.name || "category";
      let createdCategory: StudioCategory | null = null;

      if (!targetKey) {
        let name = "Gallery";
        let suffix = 2;
        while (
          current.some(
            (category) => (category.name ?? "").toLowerCase() === name.toLowerCase(),
          )
        ) {
          name = `Gallery ${suffix}`;
          suffix += 1;
        }
        const created = createCategory(name, current);
        createdCategory = created;
        targetKey = created._key;
        targetName = created.name || name;
        commit([...current, created]);
        setActiveKey(created._key);
      }

      const batch: UploadStatus[] = selected.map((file) => ({
        id: makeKey(),
        name: file.name,
        state: "uploading",
        percent: 0,
        previewUrl: URL.createObjectURL(file),
      }));
      setUploads((previous) => [...batch, ...previous]);

      const uploaded = await Promise.all<StudioImage | null>(
        selected.map(async (file, index): Promise<StudioImage | null> => {
          const id = batch[index].id;
          try {
            const assetId = await uploadImageAsset(client, file, (percent) => {
              setUploads((previous) =>
                previous.map((item) =>
                  item.id === id ? { ...item, percent } : item,
                ),
              );
            });
            setUploads((previous) =>
              previous.map((item) =>
                item.id === id ? { ...item, state: "done", percent: 100 } : item,
              ),
            );
            return {
              _type: "image",
              _key: makeKey(),
              asset: { _type: "reference", _ref: assetId },
              alt: "",
              isDecorative: false,
            };
          } catch (error) {
            const message =
              error instanceof Error ? error.message : "Upload failed";
            setUploads((previous) =>
              previous.map((item) =>
                item.id === id
                  ? { ...item, state: "error", error: message }
                  : item,
              ),
            );
            return null;
          }
        }),
      );

      const newImages = uploaded.filter(
        (image): image is StudioImage => image !== null,
      );
      if (newImages.length > 0) {
        const latest = latestCategories.current.some(
          (category) => category._key === targetKey,
        )
          ? latestCategories.current
          : createdCategory
            ? [...latestCategories.current, createdCategory]
            : latestCategories.current;
        commit(
          latest.map((category) =>
            category._key === targetKey
              ? { ...category, images: [...(category.images ?? []), ...newImages] }
              : category,
          ),
        );
        notify(
          `${newImages.length} photo${newImages.length === 1 ? "" : "s"} added to ${targetName}.`,
        );
      } else {
        notify("No photos were uploaded. Check the errors below.");
      }
      setUploads((previous) =>
        previous.filter((item) => !batch.some((b) => b.id === item.id)),
      );
      for (const item of batch) {
        if (item.previewUrl) URL.revokeObjectURL(item.previewUrl);
      }
    },
    [activeCategory, activeKey, client, commit, notify, readOnly],
  );

  const handleDragEnter = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (readOnly || !isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current += 1;
      setDropActive(true);
    },
    [readOnly],
  );

  const handleDragOver = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (readOnly || !isFileDrag(event)) return;
      event.preventDefault();
      event.dataTransfer.dropEffect = "copy";
    },
    [readOnly],
  );

  const handleDragLeave = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (!isFileDrag(event)) return;
      dragDepth.current = Math.max(0, dragDepth.current - 1);
      if (dragDepth.current === 0) setDropActive(false);
    },
    [],
  );

  const handleDrop = useCallback(
    (event: DragEvent<HTMLElement>) => {
      if (readOnly || !isFileDrag(event)) return;
      event.preventDefault();
      dragDepth.current = 0;
      setDropActive(false);
      void handleUpload(event.dataTransfer.files);
    },
    [handleUpload, readOnly],
  );

  const handleAddCategory = useCallback(() => {
    const name = newCategoryName.trim();
    if (!name || readOnly) return;
    if (
      categories.some(
        (category) => (category.name ?? "").toLowerCase() === name.toLowerCase(),
      )
    ) {
      notify("That category already exists.");
      return;
    }
    const created = createCategory(name, categories);
    commit([...categories, created]);
    setActiveKey(created._key);
    setNewCategoryName("");
    setAddingCategory(false);
    notify(`Category "${name}" added.`);
  }, [categories, commit, newCategoryName, notify, readOnly]);

  const handleRenameCategory = useCallback(
    (categoryKey: string) => {
      const name = renameValue.trim();
      if (!name || readOnly) return;
      const next = categories.map((category) => {
        if (category._key !== categoryKey) return category;
        const slugChanged =
          uniqueCategorySlug(name, categories, categoryKey) !==
          category.slug?.current;
        return {
          ...category,
          name,
          ...(slugChanged
            ? {
                slug: {
                  _type: "slug",
                  current: uniqueCategorySlug(name, categories, categoryKey),
                },
              }
            : {}),
        };
      });
      commit(next);
      setRenamingKey(null);
      notify("Category renamed.");
    },
    [categories, commit, notify, readOnly, renameValue],
  );

  const handleDeleteCategory = useCallback(
    (category: StudioCategory) => {
      if (readOnly) return;
      const count = (category.images ?? []).length;
      const confirmed = window.confirm(
        `Delete "${category.name || "Untitled category"}" and its ${count} photo${count === 1 ? "" : "s"}? This cannot be undone after publishing.`,
      );
      if (!confirmed) return;
      const next = categories.filter((item) => item._key !== category._key);
      commit(next);
      if (activeKey === category._key) setActiveKey(ALL_PHOTOS_KEY);
      notify("Category removed.");
    },
    [activeKey, categories, commit, notify, readOnly],
  );

  const handleReorderCategory = useCallback(
    (fromKey: string, toKey: string) => {
      if (readOnly || fromKey === toKey) return;
      const list = [...categories];
      const fromIndex = list.findIndex((item) => item._key === fromKey);
      const toIndex = list.findIndex((item) => item._key === toKey);
      if (fromIndex < 0 || toIndex < 0) return;
      const [moved] = list.splice(fromIndex, 1);
      list.splice(toIndex, 0, moved);
      commit(list);
    },
    [categories, commit, readOnly],
  );

  const handleReorderPhoto = useCallback(
    (fromKey: string, toKey: string) => {
      if (readOnly || activeKey === ALL_PHOTOS_KEY || fromKey === toKey) return;
      const images = [...(activeCategory?.images ?? [])];
      const fromIndex = images.findIndex((item) => item._key === fromKey);
      const toIndex = images.findIndex((item) => item._key === toKey);
      if (fromIndex < 0 || toIndex < 0) return;
      const [moved] = images.splice(fromIndex, 1);
      images.splice(toIndex, 0, moved);
      updateCategoryImages(activeKey, () => images);
    },
    [activeCategory, activeKey, readOnly, updateCategoryImages],
  );

  const handleRemovePhotos = useCallback(
    (keys: Set<string>) => {
      if (readOnly || keys.size === 0) return;
      const confirmed = window.confirm(
        `Remove ${keys.size} selected photo${keys.size === 1 ? "" : "s"} from this gallery?`,
      );
      if (!confirmed) return;
      const next = categories.map((category) => ({
        ...category,
        images: (category.images ?? []).filter(
          (image) => !keys.has(image._key ?? ""),
        ),
      }));
      commit(next);
      setSelectedKeys(new Set());
      if (activePhotoKey && keys.has(activePhotoKey)) setActivePhotoKey(null);
      notify("Photos removed.");
    },
    [activePhotoKey, categories, commit, notify, readOnly],
  );

  const handleMovePhotos = useCallback(
    (keys: Set<string>, targetKey: string) => {
      if (readOnly || keys.size === 0) return;
      const target = categories.find((category) => category._key === targetKey);
      if (!target) {
        notify("Choose a destination category.");
        return;
      }
      const moving: StudioImage[] = [];
      const next = categories.map((category) => {
        const matched = (category.images ?? []).filter((image) =>
          keys.has(image._key ?? ""),
        );
        if (matched.length === 0) return category;
        moving.push(...matched);
        return {
          ...category,
          images: (category.images ?? []).filter(
            (image) => !keys.has(image._key ?? ""),
          ),
        };
      });
      if (moving.length === 0) return;
      const final = next.map((category) =>
        category._key === targetKey
          ? { ...category, images: [...(category.images ?? []), ...moving] }
          : category,
      );
      commit(final);
      setSelectedKeys(new Set());
      notify(`Moved ${moving.length} photo${moving.length === 1 ? "" : "s"} to ${target.name || "category"}.`);
    },
    [categories, commit, notify, readOnly],
  );

  const toggleSelected = useCallback((key: string) => {
    setSelectedKeys((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const moveOptions = categories.filter(
    (category) => category._key !== activeKey,
  );

  return (
    <div
      ref={bleedHostRef}
      style={{
        marginTop: 8,
        ...(bleed
          ? {
              width: bleed.width,
              marginLeft: bleed.marginLeft,
              boxSizing: "border-box" as const,
            }
          : {}),
      }}
    >
      <style>{`
        .olw-gallery-workspace{display:flex;gap:0;border:1px solid #e8e9eb;border-radius:8px;overflow:hidden;background:#fff;min-height:calc(100vh - 210px);position:relative}
        .olw-main{flex:1;min-width:0;padding:24px 28px;position:relative}
        .olw-dropzone{position:absolute;inset:0;z-index:6;background:rgba(238,240,251,.94);border:2px dashed #5966d8;border-radius:8px;display:flex;align-items:center;justify-content:center;pointer-events:none}
        .olw-dropzone span{font-size:15px;font-weight:600;color:#24262b;background:#fff;padding:14px 22px;border-radius:8px;box-shadow:0 4px 18px rgba(0,0,0,.08)}
        .olw-side{width:320px;flex:none;border-left:1px solid #e8e9eb;padding:20px 18px;background:#fcfcfd;display:flex;flex-direction:column;gap:14px}
        .olw-head{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:16px}
        .olw-eyebrow{font-size:10px;letter-spacing:.09em;text-transform:uppercase;color:#92969c}
        .olw-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:18px 16px}
        .olw-tile{position:relative;cursor:pointer;min-width:0}
        .olw-thumb{height:180px;border-radius:5px;overflow:hidden;border:1px solid #ececee;background:#f3f3f4;position:relative}
        .olw-thumb img{width:100%;height:100%;object-fit:cover;display:block}
        .olw-upload-tile{cursor:default}
        .olw-upload-overlay{position:absolute;inset:0;display:flex;flex-direction:column;align-items:center;justify-content:center;gap:8px;background:rgba(17,19,24,.48);color:#fff}
        .olw-upload-overlay.is-error{background:rgba(120,32,32,.66)}
        .olw-upload-bar{width:calc(100% - 24px);height:4px;border-radius:999px;background:rgba(255,255,255,.32);overflow:hidden}
        .olw-upload-bar span{display:block;height:100%;background:#fff;border-radius:999px;transition:width .18s ease}
        .olw-upload-caption{font-size:10px;font-weight:600;letter-spacing:.04em}
        .olw-tile.is-active .olw-thumb{border:2px solid #5966d8}
        .olw-tile.is-chosen .olw-thumb{border:2px solid #5966d8}
        .olw-check{position:absolute;top:6px;left:6px;width:18px;height:18px;border:1px solid #b9bcc4;border-radius:4px;background:#fff;display:grid;place-items:center;font-size:11px;color:#fff;z-index:1}
        .olw-tile.is-chosen .olw-check{background:#5966d8;border-color:#5966d8}
        .olw-label{font-size:11px;color:#6b7078;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-top:6px}
        .olw-cat{display:flex;align-items:center;gap:6px;padding:7px 8px;border-radius:6px;font-size:12px;color:#555a62;cursor:pointer;border:1px solid transparent}
        .olw-cat:hover{background:#f2f2f4}
        .olw-cat.is-active{background:#eef0fb;color:#24262b;font-weight:600;border-color:#dfe2f7}
        .olw-cat-name{flex:1;min-width:0;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
        .olw-cat-count{font-size:10px;color:#9a9ea6}
        .olw-empty{border:1px dashed #d9dadd;border-radius:7px;padding:36px 20px;text-align:center;color:#858991;font-size:13px}
        .olw-lightbox img{max-width:100%;max-height:74vh;object-fit:contain;display:block;margin:0 auto;border-radius:4px}
        .olw-toast{position:absolute;left:50%;bottom:14px;transform:translateX(-50%);background:#24262b;color:#fff;padding:8px 14px;border-radius:6px;font-size:12px;z-index:5;white-space:nowrap}
        @media(max-width:900px){.olw-gallery-workspace{flex-direction:column-reverse;min-height:460px}.olw-side{width:auto;border-left:0;border-top:1px solid #e8e9eb}}
      `}</style>

      <div
        className="olw-gallery-workspace"
        onDragEnter={handleDragEnter}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
      >
        {dropActive ? (
          <div className="olw-dropzone">
            <span>Drop images to upload</span>
          </div>
        ) : null}
        <div className="olw-main">
          <div className="olw-head">
            <Text size={1} weight="semibold">
              {activeKey === ALL_PHOTOS_KEY
                ? "All photos"
                : activeCategory?.name || "Untitled category"}
            </Text>
            <Text size={1} muted>
              {visibleEntries.length}
            </Text>
            <div style={{ marginLeft: "auto", display: "flex", gap: 6, flexWrap: "wrap" }}>
              <Button
                mode="ghost"
                fontSize={1}
                padding={2}
                text="Add media"
                disabled={readOnly}
                onClick={() => fileInputRef.current?.click()}
              />
              <Button
                mode={selectMode ? "default" : "ghost"}
                fontSize={1}
                padding={2}
                text={selectMode ? "Done" : "Select"}
                disabled={readOnly}
                onClick={() => {
                  setSelectMode((value) => !value);
                  setSelectedKeys(new Set());
                }}
              />
            </div>
          </div>

          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              flexWrap: "wrap",
              borderBlock: "1px solid #e8e9eb",
              paddingBlock: 10,
              marginBottom: 18,
            }}
          >
            <div style={{ flex: "1 1 160px", minWidth: 120 }}>
              <TextInput
                fontSize={1}
                padding={2}
                placeholder="Search photos"
                value={search}
                onChange={(event) => setSearch(event.currentTarget.value)}
              />
            </div>
            <div style={{ width: 140 }}>
              <Select
                fontSize={1}
                padding={2}
                value={sort}
                onChange={(event) =>
                  setSort(event.currentTarget.value as "order" | "name")
                }
              >
                <option value="order">Gallery order</option>
                <option value="name">Name A–Z</option>
              </Select>
            </div>
            {selectMode && selectedKeys.size > 0 ? (
              <>
                <Text size={1} muted>
                  {selectedKeys.size} selected
                </Text>
                <div style={{ width: 150 }}>
                  <Select
                    fontSize={1}
                    padding={2}
                    value={moveTarget}
                    onChange={(event) => setMoveTarget(event.currentTarget.value)}
                  >
                    <option value="">Move to…</option>
                    {moveOptions.map((category) => (
                      <option key={category._key} value={category._key}>
                        {category.name || "Untitled category"}
                      </option>
                    ))}
                  </Select>
                </div>
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={2}
                  text="Move"
                  disabled={!moveTarget}
                  onClick={() => handleMovePhotos(selectedKeys, moveTarget)}
                />
                <Button
                  mode="ghost"
                  tone="caution"
                  fontSize={1}
                  padding={2}
                  text="Remove"
                  onClick={() => handleRemovePhotos(selectedKeys)}
                />
              </>
            ) : null}
          </div>

          {visibleEntries.length === 0 && uploads.length === 0 ? (
            <div className="olw-empty">
              {activeKey === ALL_PHOTOS_KEY
                ? "No photos yet. Drag and drop images here or use Add media to upload."
                : "No photos in this category yet. Drag and drop images here or use Add media to upload."}
            </div>
          ) : (
            <div className="olw-grid">
              {uploads.map((item) => (
                <div key={item.id} className="olw-tile olw-upload-tile">
                  <div className="olw-thumb">
                    {item.previewUrl ? (
                      <img src={item.previewUrl} alt="" />
                    ) : null}
                    <div
                      className={`olw-upload-overlay${item.state === "error" ? " is-error" : ""}`}
                    >
                      {item.state === "error" ? (
                        <span className="olw-upload-caption">
                          Failed to upload
                        </span>
                      ) : (
                        <>
                          <Spinner size={2} />
                          <div className="olw-upload-bar">
                            <span style={{ width: `${item.percent ?? 0}%` }} />
                          </div>
                          <span className="olw-upload-caption">
                            {item.percent ?? 0}% uploaded
                          </span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}
              {visibleEntries.map((entry, index) => {
                const key = entry.image._key ?? "";
                const isChosen = selectedKeys.has(key);
                const isActive = activePhotoKey === key;
                return (
                  <div
                    key={`${entry.categoryKey}-${key}-${index}`}
                    className={`olw-tile${isActive ? " is-active" : ""}${isChosen ? " is-chosen" : ""}`}
                    draggable={
                      !readOnly && sort === "order" && activeKey !== ALL_PHOTOS_KEY
                    }
                    onDragStart={() => setDragPhotoKey(key)}
                    onDragEnd={() => setDragPhotoKey(null)}
                    onDragOver={(event) => event.preventDefault()}
                    onDrop={() => {
                      if (dragPhotoKey) handleReorderPhoto(dragPhotoKey, key);
                      setDragPhotoKey(null);
                    }}
                    onClick={() => {
                      if (selectMode && key) {
                        toggleSelected(key);
                      } else {
                        setActivePhotoKey(key);
                      }
                    }}
                    onDoubleClick={() => setLightboxKey(key)}
                  >
                    <div className="olw-thumb">
                      {selectMode ? (
                        <span className="olw-check">
                          {isChosen ? "✓" : ""}
                        </span>
                      ) : null}
                      {thumbUrl(entry.image) ? (
                        <img
                          src={thumbUrl(entry.image) ?? ""}
                          alt={entry.image.alt ?? ""}
                        />
                      ) : null}
                    </div>
                    <div className="olw-label" title={displayName(entry.image, index)}>
                      {entry.image.alt || displayName(entry.image, index)}
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {toast ? <div className="olw-toast">{toast}</div> : null}
        </div>

        <div className="olw-side">
          <div className="olw-eyebrow">Categories</div>

          <div style={{ display: "flex", flexDirection: "column", gap: 3 }}>
            <div
              className={`olw-cat${activeKey === ALL_PHOTOS_KEY ? " is-active" : ""}`}
              onClick={() => setActiveKey(ALL_PHOTOS_KEY)}
            >
              <span className="olw-cat-name">All photos</span>
              <span className="olw-cat-count">{allEntries.length}</span>
            </div>

            {categories.map((category) => {
              const count = (category.images ?? []).length;
              const isActive = activeKey === category._key;
              const isRenaming = renamingKey === category._key;
              return (
                <div
                  key={category._key}
                  className={`olw-cat${isActive ? " is-active" : ""}`}
                  draggable={!readOnly && !isRenaming}
                  onDragStart={() => setDragCategoryKey(category._key)}
                  onDragEnd={() => setDragCategoryKey(null)}
                  onDragOver={(event) => event.preventDefault()}
                  onDrop={() => {
                    if (dragCategoryKey) {
                      handleReorderCategory(dragCategoryKey, category._key);
                    }
                    setDragCategoryKey(null);
                  }}
                  onClick={() => {
                    if (!isRenaming) setActiveKey(category._key);
                  }}
                >
                  {isRenaming ? (
                    <input
                      autoFocus
                      value={renameValue}
                      onChange={(event) => setRenameValue(event.currentTarget.value)}
                      onBlur={() => handleRenameCategory(category._key)}
                      onKeyDown={(event) => {
                        if (event.key === "Enter") handleRenameCategory(category._key);
                        if (event.key === "Escape") setRenamingKey(null);
                      }}
                      onClick={(event) => event.stopPropagation()}
                      style={{
                        flex: 1,
                        minWidth: 0,
                        border: "1px solid #cfd2da",
                        borderRadius: 4,
                        padding: "3px 5px",
                        fontSize: 12,
                      }}
                    />
                  ) : (
                    <>
                      <span className="olw-cat-name">
                        {category.name || "Untitled category"}
                      </span>
                      <span className="olw-cat-count">{count}</span>
                      {!readOnly ? (
                        <span style={{ display: "flex", gap: 2 }}>
                          <button
                            type="button"
                            title="Rename category"
                            onClick={(event) => {
                              event.stopPropagation();
                              setRenamingKey(category._key);
                              setRenameValue(category.name ?? "");
                            }}
                            style={{
                              border: 0,
                              background: "transparent",
                              cursor: "pointer",
                              color: "#858991",
                              fontSize: 11,
                              padding: "0 2px",
                            }}
                          >
                            ✎
                          </button>
                          <button
                            type="button"
                            title="Delete category"
                            onClick={(event) => {
                              event.stopPropagation();
                              handleDeleteCategory(category);
                            }}
                            style={{
                              border: 0,
                              background: "transparent",
                              cursor: "pointer",
                              color: "#a06a6a",
                              fontSize: 11,
                              padding: "0 2px",
                            }}
                          >
                            ×
                          </button>
                        </span>
                      ) : null}
                    </>
                  )}
                </div>
              );
            })}
          </div>

          {!readOnly ? (
            addingCategory ? (
              <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
                <input
                  autoFocus
                  placeholder="Category name"
                  value={newCategoryName}
                  onChange={(event) => setNewCategoryName(event.currentTarget.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") handleAddCategory();
                    if (event.key === "Escape") {
                      setAddingCategory(false);
                      setNewCategoryName("");
                    }
                  }}
                  style={{
                    border: "1px solid #d9dadd",
                    borderRadius: 6,
                    padding: "7px 8px",
                    fontSize: 12,
                  }}
                />
                <div style={{ display: "flex", gap: 6 }}>
                  <Button
                    mode="default"
                    fontSize={1}
                    padding={2}
                    text="Add"
                    onClick={handleAddCategory}
                  />
                  <Button
                    mode="ghost"
                    fontSize={1}
                    padding={2}
                    text="Cancel"
                    onClick={() => {
                      setAddingCategory(false);
                      setNewCategoryName("");
                    }}
                  />
                </div>
              </div>
            ) : (
              <Button
                mode="ghost"
                fontSize={1}
                padding={2}
                text="+ Add category"
                onClick={() => setAddingCategory(true)}
              />
            )
          ) : null}

          {activeCategory ? (
            <Card
              padding={2}
              radius={2}
              border
              style={{ background: "#fff", marginTop: 4 }}
            >
              <Text size={1} weight="semibold">
                {activeCategory.name || "Untitled category"}
              </Text>
              <div style={{ marginTop: 10 }}>
                <Text size={1} muted>
                  Description
                </Text>
                <div style={{ marginTop: 5 }}>
                  <TextArea
                    fontSize={1}
                    padding={2}
                    rows={2}
                    readOnly={readOnly}
                    value={activeCategory.description ?? ""}
                    onChange={(event) => {
                      const description = event.currentTarget.value;
                      const next = latestCategories.current.map((category) =>
                        category._key === activeCategory._key
                          ? { ...category, description }
                          : category,
                      );
                      commit(next);
                    }}
                  />
                </div>
              </div>
            </Card>
          ) : null}

          {activePhoto ? (
            <Card padding={2} radius={2} border style={{ background: "#fff" }}>
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <Text size={1} weight="semibold">
                  Photo details
                </Text>
                <Button
                  mode="ghost"
                  fontSize={1}
                  padding={1}
                  text="Preview"
                  onClick={() => setLightboxKey(activePhoto.image._key ?? null)}
                />
              </div>
              <div>
                <Text size={1} muted>
                  Alt text
                </Text>
                <div style={{ marginTop: 5 }}>
                  <TextInput
                    fontSize={1}
                    padding={2}
                    readOnly={readOnly}
                    value={activePhoto.image.alt ?? ""}
                    onChange={(event) =>
                      updatePhoto(
                        activePhoto.categoryKey,
                        activePhoto.image._key ?? "",
                        { alt: event.currentTarget.value },
                      )
                    }
                  />
                </div>
              </div>
              <div style={{ marginTop: 10 }}>
                <Checkbox
                  label="Decorative image"
                  checked={Boolean(activePhoto.image.isDecorative)}
                  readOnly={readOnly}
                  onChange={(event) =>
                    updatePhoto(
                      activePhoto.categoryKey,
                      activePhoto.image._key ?? "",
                      { isDecorative: event.currentTarget.checked },
                    )
                  }
                />
              </div>
              {!readOnly ? (
                <div style={{ marginTop: 10, display: "flex", flexDirection: "column", gap: 6 }}>
                  <div style={{ width: "100%" }}>
                    <Select
                      fontSize={1}
                      padding={2}
                      value=""
                      onChange={(event) => {
                        if (!event.currentTarget.value) return;
                        const key = activePhoto.image._key;
                        if (key) {
                          handleMovePhotos(new Set([key]), event.currentTarget.value);
                          setActivePhotoKey(null);
                        }
                      }}
                    >
                      <option value="">Move to category…</option>
                      {categories.map((category) => (
                        <option key={category._key} value={category._key}>
                          {category.name || "Untitled category"}
                        </option>
                      ))}
                    </Select>
                  </div>
                  <Button
                    mode="ghost"
                    tone="caution"
                    fontSize={1}
                    padding={2}
                    text="Remove photo"
                    onClick={() => {
                      const key = activePhoto.image._key;
                      if (key) handleRemovePhotos(new Set([key]));
                    }}
                  />
                </div>
              ) : null}
            </Card>
          ) : null}
        </div>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        multiple
        hidden
        onChange={(event) => {
          void handleUpload(event.currentTarget.files);
          event.currentTarget.value = "";
        }}
      />
      {lightboxPhoto ? (
        <Dialog
          id="olw-photo-lightbox"
          header={
            lightboxPhoto.image.alt ||
            displayName(lightboxPhoto.image, 0)
          }
          onClose={() => setLightboxKey(null)}
          width={3}
        >
          <div className="olw-lightbox">
            <img
              src={thumbUrl(lightboxPhoto.image, 1600) ?? ""}
              alt={lightboxPhoto.image.alt ?? ""}
            />
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
