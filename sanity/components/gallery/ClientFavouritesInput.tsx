import { useCallback, useRef, useState } from "react";
import { useFormValue } from "sanity";
import { ClientFavouritesPanel } from "./ClientFavouritesPanel";
import { usePaneBleed } from "./usePaneBleed";

export function ClientFavouritesInput() {
  const documentId = (useFormValue(["_id"]) as string | undefined) ?? "";
  const [toast, setToast] = useState<string | null>(null);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { bleedHostRef, bleed } = usePaneBleed();

  const notify = useCallback((message: string) => {
    setToast(message);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(null), 2600);
  }, []);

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
      <div
        style={{
          border: "1px solid #e8e9eb",
          borderRadius: 8,
          overflow: "hidden",
          background: "#fff",
          position: "relative",
        }}
      >
        <ClientFavouritesPanel documentId={documentId} notify={notify} />
        {toast ? (
          <div
            role="status"
            style={{
              position: "absolute",
              left: "50%",
              bottom: 14,
              transform: "translateX(-50%)",
              background: "#24262b",
              color: "#fff",
              padding: "8px 14px",
              borderRadius: 6,
              fontSize: 12,
              whiteSpace: "nowrap",
              zIndex: 5,
            }}
          >
            {toast}
          </div>
        ) : null}
      </div>
    </div>
  );
}
