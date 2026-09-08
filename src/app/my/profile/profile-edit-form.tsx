"use client";

import Image from "next/image";
import { useActionState } from "react";
import { removeProfileAvatarAction, updateProfileAction, uploadProfileAvatarAction, type ProfileActionState } from "./actions";

const initialState: ProfileActionState = { message: "", success: false };
type Profile = { display_name: string | null; username: string | null; avatar_path: string | null; bio: string | null };

export function ProfileEditForm({ profile, metadata, avatarUrl }: { profile: Profile | null; metadata: Record<string, unknown>; avatarUrl: string | null }) {
  const [saveState, saveAction, savePending] = useActionState(updateProfileAction, initialState);
  const [avatarState, avatarAction, avatarPending] = useActionState(uploadProfileAvatarAction, initialState);
  const [removeState, removeAction, removePending] = useActionState(removeProfileAvatarAction, initialState);
  const fullName = typeof metadata.full_name === "string" ? metadata.full_name : typeof metadata.name === "string" ? metadata.name : "";
  const initial = (profile?.display_name ?? fullName ?? "회").trim().slice(0, 1) || "회";
  return <div className="space-y-4">
    <section className="rounded-2xl border border-border bg-white p-5 sm:p-6" aria-labelledby="profile-photo-title">
      <h2 id="profile-photo-title" className="text-sm font-bold">프로필 사진 <span className="font-normal text-text-secondary">(선택)</span></h2>
      <div className="mt-4 flex flex-wrap items-center gap-4">
        {avatarUrl ? <Image src={avatarUrl} alt="프로필 사진 미리보기" width={80} height={80} unoptimized className="h-20 w-20 rounded-full object-cover ring-2 ring-border" /> : <div aria-label="기본 프로필 아바타" className="grid h-20 w-20 place-items-center rounded-full bg-primary/10 text-2xl font-bold text-primary">{initial}</div>}
        <div className="min-w-0 flex-1">
          <form action={avatarAction} className="flex flex-wrap gap-2">
            <label className="inline-flex min-h-12 cursor-pointer items-center rounded-xl bg-primary px-4 font-bold text-white"><span>{avatarUrl ? "사진 변경" : "사진 업로드"}</span><input className="sr-only" type="file" name="avatar" accept="image/jpeg,image/png,image/webp" disabled={avatarPending} /></label>
            <button type="submit" disabled={avatarPending} className="min-h-12 rounded-xl border border-border px-4 font-bold disabled:opacity-60">{avatarPending ? "업로드 중…" : "업로드"}</button>
          </form>
          {profile?.avatar_path && <form action={removeAction} className="mt-2"><button type="submit" disabled={removePending} className="min-h-10 px-1 text-sm text-text-secondary underline disabled:opacity-60">{removePending ? "삭제 중…" : "사진 삭제"}</button></form>}
          <p className="mt-2 text-xs text-text-secondary">JPG, PNG, WEBP · 5MB 이하</p>
          {avatarState.message && <p aria-live="polite" className={avatarState.success ? "mt-2 text-sm text-success" : "mt-2 text-sm text-error"}>{avatarState.message}</p>}
          {removeState.message && <p aria-live="polite" className={removeState.success ? "mt-2 text-sm text-success" : "mt-2 text-sm text-error"}>{removeState.message}</p>}
        </div>
      </div>
    </section>
    <form action={saveAction} className="space-y-4 rounded-2xl border border-border bg-white p-5 sm:p-6">
      <label className="block text-sm font-bold">표시 이름<input className="mt-1 min-h-12 w-full rounded-xl border px-3 font-normal" defaultValue={profile?.display_name ?? fullName} name="displayName" maxLength={80} /></label>
      <label className="block text-sm font-bold">닉네임<input className="mt-1 min-h-12 w-full rounded-xl border px-3 font-normal" defaultValue={profile?.username ?? ""} name="username" maxLength={30} /></label>
      <label className="block text-sm font-bold">소개<textarea className="mt-1 min-h-28 w-full rounded-xl border px-3 py-3 font-normal" defaultValue={profile?.bio ?? ""} name="bio" maxLength={200} /></label>
      <button className="min-h-12 w-full rounded-xl bg-primary px-4 font-bold text-white disabled:opacity-60" disabled={savePending} type="submit">{savePending ? "저장 중…" : "프로필 저장"}</button>
      <p aria-live="polite" className={saveState.success ? "text-sm text-success" : "min-h-5 text-sm text-error"}>{saveState.message}</p>
    </form>
  </div>;
}
