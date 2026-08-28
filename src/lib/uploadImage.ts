import { supabase } from "./supabase";

// Uploads a file to the "menu-photos" storage bucket and returns a public URL.
// Requires the bucket to exist and be public (see setup SQL in project notes).
export async function uploadMenuPhoto(file: File): Promise<string> {
  const ext = file.name.split(".").pop() || "jpg";
  const path = `${crypto.randomUUID()}.${ext}`;

  const { error } = await supabase.storage.from("menu-photos").upload(path, file, {
    cacheControl: "3600",
    upsert: false,
  });

  if (error) {
    throw new Error(error.message);
  }

  const { data } = supabase.storage.from("menu-photos").getPublicUrl(path);
  return data.publicUrl;
}
