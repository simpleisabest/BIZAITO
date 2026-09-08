"use server";

import { revalidatePath } from "next/cache";

import { requireMemberSession } from "@/lib/member/member-center";
import { recordMemberActivity } from "@/lib/member/activity";

const AVATAR_BUCKET = "profile-avatars";
const MAX_AVATAR_BYTES = 5 * 1024 * 1024;
const AVATAR_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);

function readValue(formData: FormData, name: string, maxLength: number) {
  const raw = formData.get(name);
  if (typeof raw !== "string") return null;
  const value = raw.trim();
  if (value.length > maxLength) throw new Error("PROFILE_VALUE_TOO_LONG");
  return value || null;
}

export type ProfileActionState = { message: string; success: boolean };

export async function updateProfileAction(_previousState: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  try {
    const { supabase, user } = await requireMemberSession();
    const username = readValue(formData, "username", 30)?.toLowerCase() ?? null;
    if (username && !/^[a-z0-9][a-z0-9_-]*[a-z0-9]$/.test(username)) return { message: "닉네임 형식을 확인해 주세요.", success: false };
    const { error } = await supabase.from("profiles").update({
      display_name: readValue(formData, "displayName", 80), username, bio: readValue(formData, "bio", 200),
    }).eq("id", user.id);
    if (error) return { message: "프로필을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", success: false };
    try { await recordMemberActivity(supabase, "profile_updated", `profile:${user.id}:${displayNameKey(username, formData)}`, "profile"); } catch { /* non-blocking audit */ }
    revalidatePath("/my/profile"); revalidatePath("/my");
    return { message: "프로필이 저장되었습니다.", success: true };
  } catch {
    return { message: "프로필을 저장하지 못했습니다. 잠시 후 다시 시도해 주세요.", success: false };
  }
}

export async function uploadProfileAvatarAction(_previousState: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  try {
    const { supabase, user } = await requireMemberSession();
    const file = formData.get("avatar");
    if (!(file instanceof File) || file.size === 0) return { message: "업로드할 사진을 선택해 주세요.", success: false };
    if (!AVATAR_TYPES.has(file.type) || file.name.toLowerCase().endsWith(".jfif")) return { message: "JPG, PNG, WEBP 사진만 업로드할 수 있습니다.", success: false };
    if (file.size > MAX_AVATAR_BYTES) return { message: "프로필 사진은 5MB 이하만 업로드할 수 있습니다.", success: false };
    const extension = file.type === "image/jpeg" ? "jpg" : file.type.split("/")[1];
    const path = `${user.id}/profile.${extension}`;
    const { error: uploadError } = await supabase.storage.from(AVATAR_BUCKET).upload(path, file, { contentType: file.type, upsert: true });
    if (uploadError) return { message: "프로필 사진을 업로드하지 못했습니다.", success: false };
    const { error: profileError } = await supabase.from("profiles").update({ avatar_path: path }).eq("id", user.id);
    if (profileError) { await supabase.storage.from(AVATAR_BUCKET).remove([path]); return { message: "프로필 사진을 저장하지 못했습니다.", success: false }; }
    try { await recordMemberActivity(supabase, "profile_updated", `avatar:${user.id}:${path}:updated`, "profile", { kind: "avatar_updated" }); } catch { /* non-blocking audit */ }
    revalidatePath("/my/profile"); revalidatePath("/my");
    return { message: "프로필 사진이 변경되었습니다.", success: true };
  } catch { return { message: "프로필 사진을 업로드하지 못했습니다.", success: false }; }
}

export async function removeProfileAvatarAction(previousState: ProfileActionState, formData: FormData): Promise<ProfileActionState> {
  void previousState;
  void formData;
  try {
    const { supabase, user } = await requireMemberSession();
    const { data: profile } = await supabase.from("profiles").select("avatar_path").eq("id", user.id).maybeSingle();
    const path = profile?.avatar_path;
    const { error } = await supabase.from("profiles").update({ avatar_path: null }).eq("id", user.id);
    if (error) return { message: "프로필 사진을 삭제하지 못했습니다.", success: false };
    if (path?.startsWith(`${user.id}/`)) await supabase.storage.from(AVATAR_BUCKET).remove([path]);
    try { await recordMemberActivity(supabase, "profile_updated", `avatar_removed:${user.id}:${path ?? "none"}`, "profile", { kind: "avatar_removed" }); } catch { /* non-blocking audit */ }
    revalidatePath("/my/profile"); revalidatePath("/my");
    return { message: "프로필 사진이 삭제되었습니다.", success: true };
  } catch { return { message: "프로필 사진을 삭제하지 못했습니다.", success: false }; }
}

function displayNameKey(username: string | null, formData: FormData) {
  return `${username ?? ""}:${String(formData.get("displayName") ?? "").trim()}:${String(formData.get("bio") ?? "").trim()}`.slice(0, 160);
}
