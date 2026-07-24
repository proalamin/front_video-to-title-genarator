"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { PreviewTable, type PreviewRow } from "@/components/PreviewTable";
import { applyRenames, uploadVideos, downloadUrl } from "@/lib/api";

type Phase = "idle" | "uploading" | "ready" | "applying" | "done" | "error";

export default function Home() {
  const [phase, setPhase] = useState<Phase>("idle");
  const [selected, setSelected] = useState<File[]>([]);
  const [rows, setRows] = useState<PreviewRow[]>([]);
  const [jobId, setJobId] = useState<string | null>(null);
  const [statusMsg, setStatusMsg] = useState<string>("");
  const [errorMsg, setErrorMsg] = useState<string>("");
  const inputRef = useRef<HTMLInputElement>(null);

  const onPick = (files: FileList | null) => {
    if (!files) return;
    const list = Array.from(files).filter((f) => f.type.startsWith("video/"));
    setSelected(list);
    setErrorMsg("");
  };

  const onUpload = async () => {
    if (selected.length === 0) return;
    setPhase("uploading");
    setStatusMsg(`Analyzing ${selected.length} video(s) with AI…`);
    setErrorMsg("");
    try {
      const result = await uploadVideos(selected);
      setJobId(result.job_id);
      setRows(result.files.map((f) => ({ ...f })));
      setPhase("ready");
      setStatusMsg("Review the suggested titles, edit any, then apply.");
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Upload failed.");
      setPhase("error");
    }
  };

  const onTitleChange = (file_id: string, title: string) => {
    setRows((prev) =>
      prev.map((r) =>
        r.file_id === file_id ? { ...r, suggested_title: title } : r,
      ),
    );
  };

  const onRemove = (file_id: string) => {
    setRows((prev) => prev.filter((r) => r.file_id !== file_id));
  };

  const onApply = async () => {
    if (!jobId) return;
    setPhase("applying");
    setStatusMsg("Renaming and building ZIP…");
    setErrorMsg("");
    try {
      const result = await applyRenames(
        jobId,
        rows.map((r) => ({ file_id: r.file_id, title: r.suggested_title })),
      );
      setPhase("done");
      setStatusMsg("Done. Click the button to download your ZIP.");
      // Trigger browser download.
      window.location.href = downloadUrl(result.job_id);
      void result; // referenced for type
    } catch (e: any) {
      setErrorMsg(e?.message ?? "Apply failed.");
      setPhase("error");
    }
  };

  const reset = () => {
    setSelected([]);
    setRows([]);
    setJobId(null);
    setPhase("idle");
    setStatusMsg("");
    setErrorMsg("");
    if (inputRef.current) inputRef.current.value = "";
  };

  const busy = phase === "uploading" || phase === "applying";

  return (
    <main className="mx-auto max-w-4xl px-6 py-10 space-y-6">
      <header>
        <h1 className="text-3xl font-semibold">AI Video Title Generator</h1>
        <p className="text-muted-foreground mt-1">
          Drop a batch of short videos. Get clean, human-readable filenames.
        </p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>1. Select videos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <input
            ref={inputRef}
            type="file"
            multiple
            accept="video/*"
            className="block w-full text-sm file:mr-3 file:rounded-md file:border-0 file:bg-primary file:px-3 file:py-2 file:text-primary-foreground"
            onChange={(e) => onPick(e.target.files)}
            disabled={busy}
          />
          {selected.length > 0 && (
            <p className="text-sm text-muted-foreground">
              {selected.length} video(s) selected
            </p>
          )}
          <div className="flex gap-2">
            <Button onClick={onUpload} disabled={selected.length === 0 || busy}>
              {busy && phase === "uploading" ? "Analyzing…" : "Generate titles"}
            </Button>
            {(rows.length > 0 || selected.length > 0) && (
              <Button variant="ghost" onClick={reset} disabled={busy}>
                Reset
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {rows.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>2. Review & edit</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <PreviewTable
              rows={rows}
              onChange={onTitleChange}
              onRemove={onRemove}
            />
            <Button onClick={onApply} disabled={busy || rows.length === 0}>
              {busy && phase === "applying"
                ? "Renaming…"
                : "Apply & download ZIP"}
            </Button>
          </CardContent>
        </Card>
      )}

      {statusMsg && (
        <p className="text-sm text-muted-foreground">{statusMsg}</p>
      )}
      {errorMsg && (
        <p className="text-sm text-red-600 whitespace-pre-wrap">{errorMsg}</p>
      )}
    </main>
  );
}
