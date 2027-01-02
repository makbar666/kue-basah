const allowedTypes = new Set(['image/jpeg', 'image/png', 'image/webp']);

export class ImageStorageFullError extends Error {}

export async function uploadImage(file: File, token: string): Promise<string> {
  if (!allowedTypes.has(file.type)) throw new Error('Pilih foto JPG, PNG, atau WebP.');
  const dataUrl = await new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = () => reject(new Error('Foto gagal dibaca.'));
    reader.readAsDataURL(file);
  });
  const response = await fetch('/api/image/', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
    body: JSON.stringify({ mimeType: file.type, data: dataUrl.split(',')[1] }),
  });
  const result = await response.json().catch(() => null);
  if (response.status === 413) {
    if (result?.code === 'IMAGE_STORAGE_FULL') throw new ImageStorageFullError(result.error);
    throw new Error(`${file.name}: ukuran file melebihi batas layanan hosting.`);
  }
  if (!response.ok || typeof result?.url !== 'string') throw new Error(result?.error || 'Foto gagal diunggah.');
  return result.url;
}
