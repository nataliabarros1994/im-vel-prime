import { api } from "./api";

export async function downloadReport(path: string, filename: string) {
  const r = await api.get(path, { responseType: "blob" });
  const blob = new Blob([r.data]);
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
