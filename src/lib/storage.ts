import { supabase } from "./supabase";

export const uploadFile = async (
  file: File,
  bucket: string,
  folder?: string,
  customName?: string,
) => {
  const fileExt = file.name.split(".").pop();

  let filePath;
  if (customName) {
    // Use fixed name if provided (e.g., Priyansu_Pattanaik_resume.pdf)
    filePath = `${folder ? folder + "/" : ""}${customName}.${fileExt}`;
  } else {
    // Generate random name otherwise
    const fileName = `${Math.random()}.${fileExt}`;
    filePath = `${folder ? folder + "/" : ""}${fileName}`;
  }

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file, { upsert: true });

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
};

export const deleteFileFromUrl = async (bucket: string, url: string) => {
  if (!url) return;

  try {
    // Extract path from URL
    // Standard Supabase URL format: https://[project].supabase.co/storage/v1/object/public/[bucket]/[path]
    const urlObj = new URL(url);
    const pathParts = urlObj.pathname.split(`/public/${bucket}/`);

    if (pathParts.length > 1) {
      const filePath = decodeURIComponent(pathParts[1]);
      const { error } = await supabase.storage.from(bucket).remove([filePath]);
      if (error) {
        console.error("Supabase remove error:", error);
      }
    }
  } catch (error) {
    console.error("Error deleting file:", error);
  }
};
