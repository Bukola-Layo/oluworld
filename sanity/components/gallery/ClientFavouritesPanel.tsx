import { useCallback, useEffect, useRef, useState } from "react";
import { Button, Dialog, Text } from "@sanity/ui";
import { useClient } from "sanity";
import { SANITY_API_VERSION } from "../../../lib/sanity/env";
import { urlForImage } from "../../../lib/sanity/image";
import { serialIdFromFilename, type StudioImage } from "./helpers";

type PanelFavourite = {
  _key: string;
  gridId?: string | null;
  imageKey?: string | null;
  categoryKey?: string | null;
  categoryName?: string | null;
  selectedAt?: string | null;
  image?: StudioImage | null;
};

type Props = {
  documentId: string;
  notify: (message: string) => void;
};

type CopyDialog = {
  title: string;
  label: string;
  lines: string[];
};

const FAVOURITES_QUERY = `*[_type == "clientGallery" && _id == $id][0].clientFavourites[]{
  _key,
  gridId,
  imageKey,
  categoryKey,
  categoryName,
  selectedAt,
  image{
    asset->{
      _id,
      url,
      originalFilename,
      extension,
      mimeType,
      metadata { dimensions, lqip }
    }
  }
}`;

function thumbUrl(image?: StudioImage | null, width = 320): string | null {
  const asset = image?.asset;
  if (!asset?._id && !asset?.url) return null;
  try {
    if (asset?._id) {
      return urlForImage(image as Parameters<typeof urlForImage>[0])
        .width(width)
        .url();
    }
    return asset?.url ?? null;
  } catch {
    return asset?.url ?? null;
  }
}

function assetIdFor(item: PanelFavourite) {
  return item.image?.asset?._id ?? "";
}

function filenameFor(item: PanelFavourite) {
  return item.image?.asset?.originalFilename?.trim() ?? "";
}

function serialFor(item: PanelFavourite) {
  return serialIdFromFilename(filenameFor(item), assetIdFor(item));
}

function formatSelectedAt(value?: string | null) {
  if (!value) return "—";
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";
  return new Intl.DateTimeFormat("en-GB", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
}

function csvCell(value: string) {
  return `"${value.replace(/"/g, '""')}"`;
}

export function ClientFavouritesPanel({ documentId, notify }: Props) {
  const client = useClient({ apiVersion: SANITY_API_VERSION });
  const baseId = (documentId ?? "").replace(/^drafts\./, "");

  const [items, setItems] = useState<PanelFavourite[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [copyDialog, setCopyDialog] = useState<CopyDialog | null>(null);
  const selectAllRef = useRef<HTMLInputElement>(null);

  const load = useCallback(async () => {
    if (!baseId) return;
    try {
      const result = await client.fetch<PanelFavourite[] | null>(
        FAVOURITES_QUERY,
        { id: baseId },
      );
      setItems(Array.isArray(result) ? result : []);
    } catch {
      notify("Could not load client favourites. Try refreshing.");
    } finally {
      setLoading(false);
    }
  }, [baseId, client, notify]);

  useEffect(() => {
    const initial = window.setTimeout(() => void load(), 0);
    const timer = window.setInterval(() => void load(), 12000);
    return () => {
      window.clearTimeout(initial);
      window.clearInterval(timer);
    };
  }, [load]);

  const selectedItems = items.filter((item) => selectedKeys.has(item._key));
  const allSelected = items.length > 0 && selectedItems.length === items.length;

  useEffect(() => {
    if (selectAllRef.current) {
      selectAllRef.current.indeterminate =
        selectedItems.length > 0 && !allSelected;
    }
  }, [allSelected, selectedItems.length]);

  const copyText = useCallback(
    async (text: string, label: string) => {
      if (!text) {
        notify(`No ${label.toLowerCase()} available to copy.`);
        return;
      }
      try {
        await navigator.clipboard.writeText(text);
        notify(`${label} copied.`);
      } catch {
        const field = document.createElement("textarea");
        field.value = text;
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        const copied = document.execCommand("copy");
        document.body.removeChild(field);
        notify(copied ? `${label} copied.` : "Could not copy. Try again.");
      }
    },
    [notify],
  );

  const linesFor = (list: PanelFavourite[], field: "filename" | "serial") =>
    list
      .map((item) =>
        field === "filename" ? filenameFor(item) : serialFor(item),
      )
      .filter(Boolean);

  const openCopyDialog = (
    list: PanelFavourite[],
    field: "filename" | "serial",
    scope: "all" | "selected",
  ) => {
    const lines = linesFor(list, field);
    const noun = field === "filename" ? "filenames" : "serial IDs";
    const label =
      scope === "all"
        ? field === "filename"
          ? "All filenames"
          : "All serial IDs"
        : field === "filename"
          ? "Selected filenames"
          : "Selected serial IDs";
    setCopyDialog({
      title: `Copy ${scope === "all" ? "all " : "selected "}${noun} (${lines.length})`,
      label,
      lines,
    });
  };

  const confirmCopy = async () => {
    if (!copyDialog) return;
    await copyText(copyDialog.lines.join("\n"), copyDialog.label);
    setCopyDialog(null);
  };

  const exportCsv = () => {
    const header = ["Filename", "Serial ID", "Asset ID", "Category", "Selected At"];
    const rows = items.map((item) => [
      filenameFor(item),
      serialFor(item),
      assetIdFor(item),
      item.categoryName ?? "",
      item.selectedAt ?? "",
    ]);
    const csv =
      "\uFEFF" +
      [header, ...rows]
        .map((row) => row.map(csvCell).join(","))
        .join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `client-favourites-${baseId || "gallery"}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    notify("CSV exported.");
  };

  const toggleSelected = (key: string) => {
    setSelectedKeys((previous) => {
      const next = new Set(previous);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  return (
    <div className="olw-fav-panel">
      <style>{`
        .olw-fav-panel{padding:24px 28px;min-width:0;flex:1;background:#fff}
        .olw-fav-head{display:flex;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:18px}
        .olw-fav-title{font-size:17px;font-weight:600;color:#24262b;display:flex;align-items:center;gap:8px;margin-top:4px}
        .olw-fav-count{font-size:11px;font-weight:600;color:#5966d8;background:#eef0fb;border-radius:999px;padding:2px 8px}
        .olw-fav-actions{margin-left:auto;display:flex;gap:6px;flex-wrap:wrap;align-items:center}
        .olw-fav-selection{display:flex;gap:8px;flex-wrap:wrap;align-items:center;padding:10px 12px;border:1px solid #dfe2f7;background:#f7f8ff;border-radius:6px;margin-bottom:18px}
        .olw-fav-list{display:grid;grid-template-columns:repeat(auto-fill,minmax(320px,1fr));gap:12px}
        .olw-fav-card{display:flex;gap:12px;border:1px solid #e8e9eb;border-radius:6px;padding:10px;background:#fcfcfd;min-width:0;cursor:pointer;transition:border-color .15s ease,background .15s ease}
        .olw-fav-card:hover{border-color:#cfd2da}
        .olw-fav-card.is-chosen{border-color:#5966d8;background:#f7f8ff}
        .olw-fav-select-all{display:inline-flex;align-items:center;gap:8px;cursor:pointer}
        .olw-fav-check{width:18px;height:18px;margin:0;flex:none;accent-color:#5966d8;cursor:pointer}
        .olw-fav-card .olw-fav-check{position:absolute;top:6px;left:6px;z-index:1;width:20px;height:20px;background:#fff;border-radius:3px;box-shadow:0 1px 4px rgba(17,19,24,.28)}
        .olw-fav-thumb-wrap{position:relative;width:84px;height:84px;flex:none}
        .olw-fav-thumb{width:100%;height:100%;border-radius:4px;overflow:hidden;border:1px solid #ececee;background:#f3f3f4}
        .olw-fav-thumb img{width:100%;height:100%;object-fit:cover;display:block}
        .olw-fav-meta{flex:1;min-width:0;font-size:11px;color:#555a62}
        .olw-fav-filename{font-size:12px;font-weight:600;color:#24262b;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;margin-bottom:6px}
        .olw-fav-row{display:flex;gap:8px;line-height:1.6;min-width:0}
        .olw-fav-row>span:first-child{width:68px;flex:none;color:#92969c}
        .olw-fav-row>span:last-child{white-space:nowrap;overflow:hidden;text-overflow:ellipsis;min-width:0}
        .olw-fav-row code{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:10.5px;color:#24262b}
        .olw-fav-dialog{margin:10px;padding:20px 24px 24px;background:#fff;border:1px solid #e8e9eb;border-radius:8px;box-shadow:0 6px 24px rgba(17,19,24,.06)}
        .olw-fav-dialog-intro{margin-bottom:16px;line-height:1.55}
        .olw-fav-dialog-list{max-height:320px;overflow:auto;border:1px solid #e8e9eb;border-radius:6px;background:#fcfcfd}
        .olw-fav-dialog-row{display:flex;gap:12px;align-items:baseline;padding:9px 12px;border-bottom:1px solid #f0f1f3}
        .olw-fav-dialog-row:last-child{border-bottom:0}
        .olw-fav-dialog-row:nth-child(even){background:#f7f8fa}
        .olw-fav-dialog-index{width:22px;flex:none;font-size:10px;font-weight:600;color:#92969c;font-variant-numeric:tabular-nums}
        .olw-fav-dialog-value{font-family:ui-monospace,SFMono-Regular,Menlo,monospace;font-size:12px;color:#24262b;word-break:break-word}
        .olw-fav-dialog-empty{padding:28px;text-align:center;font-size:12px;color:#858991}
        .olw-fav-dialog-actions{display:flex;justify-content:flex-end;gap:8px;margin-top:18px;padding-top:16px;border-top:1px solid #e8e9eb}
        @media(max-width:600px){.olw-fav-panel{padding:18px}.olw-fav-list{grid-template-columns:1fr}.olw-fav-actions{margin-left:0}}
      `}</style>

      <div className="olw-fav-head">
        <div>
          <div className="olw-eyebrow">Client selections</div>
          <div className="olw-fav-title">
            Client Favourites
            <span className="olw-fav-count">{items.length}</span>
          </div>
        </div>
        <div className="olw-fav-actions">
          <Button
            mode="ghost"
            fontSize={1}
            padding={2}
            text="Refresh"
            onClick={() => void load()}
          />
          <Button
            mode="default"
            fontSize={1}
            padding={2}
            text="Copy All Filenames"
            disabled={items.length === 0}
            onClick={() => openCopyDialog(items, "filename", "all")}
          />
          <Button
            mode="default"
            fontSize={1}
            padding={2}
            text="Copy All Serial IDs"
            disabled={items.length === 0}
            onClick={() => openCopyDialog(items, "serial", "all")}
          />
          <Button
            mode="ghost"
            fontSize={1}
            padding={2}
            text="Export CSV"
            disabled={items.length === 0}
            onClick={exportCsv}
          />
        </div>
      </div>

      {items.length > 0 ? (
        <div className="olw-fav-selection">
          <label className="olw-fav-select-all">
            <input
              ref={selectAllRef}
              type="checkbox"
              className="olw-fav-check"
              checked={allSelected}
              onChange={() =>
                setSelectedKeys(
                  allSelected
                    ? new Set()
                    : new Set(items.map((item) => item._key)),
                )
              }
            />
            <Text size={1} weight="semibold">
              Select all
            </Text>
          </label>
          {selectedItems.length > 0 ? (
            <>
              <Text size={1} weight="semibold">
                {selectedItems.length} selected
              </Text>
              <Button
                mode="default"
                fontSize={1}
                padding={2}
                text="Copy selected filenames"
                onClick={() => openCopyDialog(selectedItems, "filename", "selected")}
              />
              <Button
                mode="default"
                fontSize={1}
                padding={2}
                text="Copy selected IDs"
                onClick={() => openCopyDialog(selectedItems, "serial", "selected")}
              />
              <Button
                mode="ghost"
                fontSize={1}
                padding={2}
                text="Clear selection"
                onClick={() => setSelectedKeys(new Set())}
              />
            </>
          ) : null}
        </div>
      ) : null}

      {loading && items.length === 0 ? (
        <div className="olw-empty">Loading client favourites…</div>
      ) : items.length === 0 ? (
        <div className="olw-empty">
          No client favourites yet. Selections made by clients in their galleries
          appear here automatically.
        </div>
      ) : (
        <div className="olw-fav-list">
          {items.map((item) => {
            const filename = filenameFor(item);
            const serial = serialFor(item);
            const assetId = assetIdFor(item);
            const thumb = thumbUrl(item.image);
            const isChosen = selectedKeys.has(item._key);
            return (
              <label
                key={item._key}
                className={`olw-fav-card${isChosen ? " is-chosen" : ""}`}
              >
                <div className="olw-fav-thumb-wrap">
                  <div className="olw-fav-thumb">
                    {thumb ? <img src={thumb} alt="" /> : null}
                  </div>
                  <input
                    type="checkbox"
                    className="olw-fav-check"
                    aria-label={`Select ${filename || serial || "photograph"}`}
                    checked={isChosen}
                    onChange={() => toggleSelected(item._key)}
                  />
                </div>
                <div className="olw-fav-meta">
                  <div className="olw-fav-filename" title={filename || undefined}>
                    {filename || "Filename unavailable"}
                  </div>
                  <div className="olw-fav-row">
                    <span>Serial ID</span>
                    <span>
                      <code>{serial || "—"}</code>
                    </span>
                  </div>
                  <div className="olw-fav-row">
                    <span>Asset ID</span>
                    <span>
                      <code>{assetId || "—"}</code>
                    </span>
                  </div>
                  <div className="olw-fav-row">
                    <span>Category</span>
                    <span title={item.categoryName ?? undefined}>
                      {item.categoryName || "—"}
                    </span>
                  </div>
                  <div className="olw-fav-row">
                    <span>Selected</span>
                    <span title={item.selectedAt ?? undefined}>
                      {formatSelectedAt(item.selectedAt)}
                    </span>
                  </div>
                </div>
              </label>
            );
          })}
        </div>
      )}

      {copyDialog ? (
        <Dialog
          id="olw-favourites-copy-dialog"
          header={copyDialog.title}
          onClose={() => setCopyDialog(null)}
          width={2}
        >
          <div className="olw-fav-dialog">
            <div className="olw-fav-dialog-intro">
              <Text size={1} muted>
                Review the {copyDialog.lines.length}{" "}
                {copyDialog.lines.length === 1 ? "value" : "values"} below, then
                choose Copy all to place them on your clipboard, one per line.
              </Text>
            </div>
            <div className="olw-fav-dialog-list" role="list">
              {copyDialog.lines.length > 0 ? (
                copyDialog.lines.map((line, index) => (
                  <div
                    className="olw-fav-dialog-row"
                    role="listitem"
                    key={`${index}-${line}`}
                  >
                    <span className="olw-fav-dialog-index">
                      {String(index + 1).padStart(2, "0")}
                    </span>
                    <code className="olw-fav-dialog-value">{line}</code>
                  </div>
                ))
              ) : (
                <div className="olw-fav-dialog-empty">
                  No values available to copy.
                </div>
              )}
            </div>
            <div className="olw-fav-dialog-actions">
              <Button
                mode="ghost"
                fontSize={1}
                padding={2}
                text="Cancel"
                onClick={() => setCopyDialog(null)}
              />
              <Button
                mode="default"
                tone="primary"
                fontSize={1}
                padding={2}
                text={`Copy all (${copyDialog.lines.length})`}
                disabled={copyDialog.lines.length === 0}
                onClick={() => void confirmCopy()}
              />
            </div>
          </div>
        </Dialog>
      ) : null}
    </div>
  );
}
