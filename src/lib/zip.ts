/** Client-side zip helpers: skill zips are fetched from public/downloads and merged in the browser. */
const BASE = process.env.NEXT_PUBLIC_BASE_PATH ?? '';
const JSZIP_URL = 'https://cdnjs.cloudflare.com/ajax/libs/jszip/3.10.1/jszip.min.js';

type JSZipLike = new () => {
  file(name: string, data: Uint8Array): void;
  generateAsync(opts: { type: 'blob'; compression: 'DEFLATE' }): Promise<Blob>;
};
type JSZipReader = { files: Record<string, { dir: boolean; async(type: 'uint8array'): Promise<Uint8Array> }> };
type JSZipStatic = JSZipLike & { loadAsync(data: ArrayBuffer): Promise<JSZipReader> };

/** JSZip is loaded from cdnjs the first time a bundle is made. */
function loadJSZip(): Promise<JSZipStatic> {
  const w = window as unknown as { JSZip?: JSZipStatic };
  if (w.JSZip) return Promise.resolve(w.JSZip);
  return new Promise((resolve, reject) => {
    const script = document.createElement('script');
    script.src = JSZIP_URL;
    script.onload = () => (w.JSZip ? resolve(w.JSZip) : reject(new Error('JSZip is missing')));
    script.onerror = () => reject(new Error('JSZip did not load'));
    document.head.appendChild(script);
  });
}

/** Merges the chosen skill zips into one zip, keeping each skill's folder, and saves it. */
export async function getSkillBundle(ids: string[]): Promise<void> {
  const JSZip = await loadJSZip();
  const out = new JSZip();
  for (const id of ids) {
    const res = await fetch(`${BASE}/downloads/${id}.zip`);
    if (!res.ok) throw new Error(`Could not fetch ${id}`);
    const zip = await JSZip.loadAsync(await res.arrayBuffer());
    for (const name of Object.keys(zip.files)) {
      const entry = zip.files[name];
      if (!entry.dir) out.file(name, await entry.async('uint8array'));
    }
  }
  const blob = await out.generateAsync({ type: 'blob', compression: 'DEFLATE' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = ids.length === 1 ? `${ids[0]}.zip` : `skill-kit-${ids.length}.zip`;
  link.click();
  URL.revokeObjectURL(link.href);
}
