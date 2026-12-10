import { CopyIcon } from "@sanity/icons/Copy";
import { RefreshIcon } from "@sanity/icons/Refresh";
import { SyncIcon } from "@sanity/icons/Sync";
import { Box, Button, Flex, Text, TextInput } from "@sanity/ui";
import { set, unset, useClient, useFormValue } from "sanity";
import type { StringInputProps } from "sanity";
import { useState } from "react";
import { generateAccessCode, normalizeAccessCode } from "../lib/accessCode";

export function AccessCodeInput(props: StringInputProps) {
  const { value, onChange, readOnly, schemaType, elementProps } = props;
  const client = useClient({ apiVersion: "2025-02-19" });
  const documentId = useFormValue(["_id"]) as string | undefined;
  const [busy, setBusy] = useState<"generate" | "copy" | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const setCode = (next: string) => {
    onChange(next ? set(next) : unset());
    setMessage(null);
  };

  const ensureUnique = async () => {
    for (let attempt = 0; attempt < 8; attempt += 1) {
      const candidate = generateAccessCode(10);
      const baseId = (documentId ?? "").replace(/^drafts\./, "");
      const existing = await client.fetch<string | null>(
        `*[_type == "clientGallery" && accessCode == $code && !(_id in [$draftId, $publishedId])][0]._id`,
        { code: candidate, draftId: `drafts.${baseId}`, publishedId: baseId },
      );
      if (!existing) return candidate;
    }
    return `${generateAccessCode(8)}${Date.now().toString(36).toUpperCase().slice(-4)}`;
  };

  const handleGenerate = async (regenerate: boolean) => {
    if (readOnly) return;
    if (regenerate && value) {
      const confirmed = window.confirm(
        "Regenerate this gallery code? The previous code will stop working immediately.",
      );
      if (!confirmed) return;
    }
    setBusy("generate");
    try {
      const next = await ensureUnique();
      setCode(next);
      setMessage(
        regenerate
          ? "New code created. The previous code no longer works."
          : "Code created.",
      );
    } catch {
      setMessage("Could not generate a code. Try again.");
    } finally {
      setBusy(null);
    }
  };

  const handleCopy = async () => {
    if (!value) return;
    setBusy("copy");
    try {
      await navigator.clipboard.writeText(value);
      setMessage("Code copied.");
    } catch {
      setMessage("Could not copy. Select the code and copy it manually.");
    } finally {
      setBusy(null);
      window.setTimeout(() => setMessage(null), 2000);
    }
  };

  return (
    <Box>
      <Flex gap={2} align="flex-end" wrap="wrap">
        <Box flex={1} style={{ minWidth: 220 }}>
          <TextInput
            {...elementProps}
            value={value ?? ""}
            readOnly={readOnly}
            placeholder="Generate a gallery code"
            onChange={(event) =>
              setCode(normalizeAccessCode(event.currentTarget.value))
            }
          />
        </Box>
        {!value ? (
          <Button
            mode="ghost"
            tone="primary"
            text={busy === "generate" ? "Generating..." : "Generate code"}
            icon={SyncIcon}
            disabled={readOnly || busy !== null}
            onClick={() => void handleGenerate(false)}
          />
        ) : (
          <>
            <Button
              mode="ghost"
              text={busy === "copy" ? "Copying..." : "Copy code"}
              icon={CopyIcon}
              disabled={busy !== null}
              onClick={() => void handleCopy()}
            />
            <Button
              mode="ghost"
              tone="caution"
              text={busy === "generate" ? "Regenerating..." : "Regenerate"}
              icon={RefreshIcon}
              disabled={readOnly || busy !== null}
              onClick={() => void handleGenerate(true)}
            />
          </>
        )}
      </Flex>
      {schemaType.description ? (
        <Text size={1} muted style={{ marginTop: 8 }}>
          {schemaType.description}
        </Text>
      ) : null}
      {message ? (
        <Text size={1} muted style={{ marginTop: 8 }}>
          {message}
        </Text>
      ) : null}
    </Box>
  );
}
