import { supabase } from "./supabase";

export const uploadFile = async (file: File, bucket: string, path?: string) => {
  const fileExt = file.name.split(".").pop();
  const fileName = `${path ? path + "/" : ""}${Math.random()}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from(bucket)
    .upload(filePath, file);

  if (uploadError) {
    throw uploadError;
  }

  const { data } = supabase.storage.from(bucket).getPublicUrl(filePath);
  return data.publicUrl;
};
