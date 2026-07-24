export const API_BASE =
  process.env.NEXT_PUBLIC_API_BASE ?? "http://localhost:8000";

export type Suggestion = {
  file_id: string;
  original_name: string;
  suggested_title: string;
};

export type UploadResult = {
  job_id: string;
  files: Suggestion[];
};

export type AppliedFile = {
  file_id: string;
  original_name: string;
  final_name: string;
};

export type ApplyResult = {
  job_id: string;
  download_url: string;
  files: AppliedFile[];
};

export async function uploadVideos(files: File[]): Promise<UploadResult> {
  const fd = new FormData();
  for (const f of files) fd.append("files", f);
  const res = await fetch(`${API_BASE}/api/upload`, { method: "POST", body: fd });
  if (!res.ok) throw new Error((await safeJson(res)).detail ?? `HTTP ${res.status}`);
  return res.json();
}

export async function applyRenames(
  job_id: string,
  files: { file_id: string; title: string }[],
): Promise<ApplyResult> {
  const res = await fetch(`${API_BASE}/api/rename/${job_id}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ files }),
  });
  if (!res.ok) throw new Error((await safeJson(res)).detail ?? `HTTP ${res.status}`);
  return res.json();
}

export function downloadUrl(job_id: string): string {
  return `${API_BASE}/api/download/${job_id}`;
}

async function safeJson(res: Response): Promise<any> {
  try {
    return await res.json();
  } catch {
    return {};
  }
}
