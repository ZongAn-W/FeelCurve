"use client";

import { useId, useRef, useState, type ChangeEvent, type FormEvent } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import {
  AuthApiError,
  removeAvatar,
  updateAvatar,
  updateProfile,
} from "@/lib/auth";
import { accountFeedbackText, type AccountFeedback } from "./accountFeedback";
import styles from "./AccountView.module.css";

const MAX_SOURCE_BYTES = 5 * 1024 * 1024;
const MAX_AVATAR_BYTES = 64 * 1024;
const MAX_AVATAR_DATA_URL_LENGTH = 100_000;
const AVATAR_SIZE = 192;
const ACCEPTED_TYPES = new Set(["image/jpeg", "image/png", "image/webp"]);
const JPEG_QUALITIES = [0.86, 0.78, 0.7, 0.6, 0.5, 0.4];

class AvatarImageError extends Error {}

function base64Bytes(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(",") + 1);
  const padding = base64.endsWith("==") ? 2 : base64.endsWith("=") ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

async function imageFileToAvatarDataUrl(file: File): Promise<string> {
  const objectUrl = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.decoding = "async";
    await new Promise<void>((resolve, reject) => {
      image.onload = () => resolve();
      image.onerror = () => reject(new AvatarImageError("decode"));
      image.src = objectUrl;
    });
    if (!image.naturalWidth || !image.naturalHeight) {
      throw new AvatarImageError("decode");
    }

    const canvas = document.createElement("canvas");
    canvas.width = AVATAR_SIZE;
    canvas.height = AVATAR_SIZE;
    const context = canvas.getContext("2d");
    if (!context) throw new AvatarImageError("canvas");

    const side = Math.min(image.naturalWidth, image.naturalHeight);
    const sourceX = (image.naturalWidth - side) / 2;
    const sourceY = (image.naturalHeight - side) / 2;
    context.fillStyle = "#ffffff";
    context.fillRect(0, 0, AVATAR_SIZE, AVATAR_SIZE);
    context.drawImage(
      image,
      sourceX,
      sourceY,
      side,
      side,
      0,
      0,
      AVATAR_SIZE,
      AVATAR_SIZE,
    );

    for (const quality of JPEG_QUALITIES) {
      const dataUrl = canvas.toDataURL("image/jpeg", quality);
      if (
        base64Bytes(dataUrl) <= MAX_AVATAR_BYTES &&
        dataUrl.length <= MAX_AVATAR_DATA_URL_LENGTH
      ) {
        return dataUrl;
      }
    }
    throw new AvatarImageError("encode");
  } finally {
    URL.revokeObjectURL(objectUrl);
  }
}

export function ProfileCard() {
  const { t } = useLocale();
  const copy = t.account;
  const { user, refresh } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [nameFeedback, setNameFeedback] = useState<AccountFeedback | null>(
    null,
  );
  const [namePending, setNamePending] = useState(false);
  const [avatarFeedback, setAvatarFeedback] = useState<AccountFeedback | null>(
    null,
  );
  const [avatarPending, setAvatarPending] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const fieldPrefix = useId();
  const nameId = fieldPrefix + "-name";

  if (!user) return null;

  async function handleNameSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (namePending) return;
    const trimmed = name.trim();
    if (trimmed.length > 50) {
      setNameFeedback({ kind: "error", code: "NAME_TOO_LONG" });
      return;
    }

    setNamePending(true);
    setNameFeedback(null);
    try {
      const updated = await updateProfile({
        name: trimmed.length > 0 ? trimmed : null,
      });
      setName(updated.name ?? "");
      setNameFeedback({ kind: "success", code: "NAME_SAVED" });
      await refresh();
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        if (caught.status === 401) {
          setNameFeedback({ kind: "error", code: "SESSION_EXPIRED" });
          await refresh();
        } else {
          setNameFeedback({ kind: "error", code: caught.code });
        }
      } else {
        setNameFeedback({ kind: "error", code: "NETWORK" });
      }
    } finally {
      setNamePending(false);
    }
  }

  async function handleAvatarChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file || avatarPending) return;
    if (!ACCEPTED_TYPES.has(file.type)) {
      setAvatarFeedback({ kind: "error", code: "AVATAR_INVALID_TYPE" });
      return;
    }
    if (file.size > MAX_SOURCE_BYTES) {
      setAvatarFeedback({ kind: "error", code: "AVATAR_TOO_LARGE" });
      return;
    }

    setAvatarPending(true);
    setAvatarFeedback(null);
    try {
      const dataUrl = await imageFileToAvatarDataUrl(file);
      await updateAvatar(dataUrl);
      setAvatarFeedback({ kind: "success", code: "AVATAR_SAVED" });
      await refresh();
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        if (caught.status === 401) {
          setAvatarFeedback({ kind: "error", code: "SESSION_EXPIRED" });
          await refresh();
        } else {
          setAvatarFeedback({ kind: "error", code: caught.code });
        }
      } else if (caught instanceof AvatarImageError) {
        setAvatarFeedback({ kind: "error", code: "AVATAR_INVALID" });
      } else {
        setAvatarFeedback({ kind: "error", code: "NETWORK" });
      }
    } finally {
      setAvatarPending(false);
    }
  }

  async function handleRemoveAvatar() {
    if (avatarPending) return;
    setAvatarPending(true);
    setAvatarFeedback(null);
    try {
      await removeAvatar();
      setAvatarFeedback({ kind: "success", code: "AVATAR_REMOVED" });
      await refresh();
    } catch (caught) {
      if (caught instanceof AuthApiError) {
        if (caught.status === 401) {
          setAvatarFeedback({ kind: "error", code: "SESSION_EXPIRED" });
          await refresh();
        } else {
          setAvatarFeedback({ kind: "error", code: caught.code });
        }
      } else {
        setAvatarFeedback({ kind: "error", code: "NETWORK" });
      }
    } finally {
      setAvatarPending(false);
    }
  }

  return (
    <section className={styles.card} aria-labelledby="account-profile-title">
      <div className={styles.cardHead}>
        <div>
          <h2 id="account-profile-title" className={styles.cardTitle}>
            {copy.profileTitle}
          </h2>
          <p className={styles.cardDescription}>{copy.profileDescription}</p>
        </div>
      </div>

      <div className={styles.avatarRow}>
        <div className={`${styles.avatar} ${styles.avatarLarge}`}>
          {user.avatarUrl ? (
            <img
              src={user.avatarUrl}
              alt={copy.avatarAlt}
              referrerPolicy="no-referrer"
            />
          ) : (
            <span aria-label={copy.avatarAlt}>
              {(user.name?.trim() || user.email).slice(0, 1).toUpperCase()}
            </span>
          )}
        </div>
        <div className={styles.avatarActions}>
          <div className={styles.avatarButtons}>
            <input
              ref={fileInputRef}
              className={styles.fileInput}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              onChange={handleAvatarChange}
              tabIndex={-1}
              aria-hidden="true"
            />
            <button
              type="button"
              className={styles.secondary}
              onClick={() => fileInputRef.current?.click()}
              disabled={avatarPending}
            >
              {avatarPending ? copy.avatarUploading : copy.changeAvatar}
            </button>
            {user.avatarUrl ? (
              <button
                type="button"
                className={styles.secondary}
                onClick={handleRemoveAvatar}
                disabled={avatarPending}
              >
                {copy.removeAvatar}
              </button>
            ) : null}
          </div>
          <p className={styles.hint}>{copy.avatarHint}</p>
          {avatarFeedback ? (
            <p
              className={
                avatarFeedback.kind === "error" ? styles.error : styles.success
              }
              role={avatarFeedback.kind === "error" ? "alert" : "status"}
            >
              {accountFeedbackText(avatarFeedback.code, copy, t.auth)}
            </p>
          ) : null}
        </div>
      </div>

      <form className={styles.form} onSubmit={handleNameSubmit} noValidate>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={nameId}>
            {copy.nameLabel}
          </label>
          <input
            id={nameId}
            className={styles.input}
            type="text"
            autoComplete="nickname"
            maxLength={50}
            placeholder={copy.namePlaceholder}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <p className={styles.hint}>{copy.nameHint}</p>
        </div>
        {nameFeedback ? (
          <p
            className={
              nameFeedback.kind === "error" ? styles.error : styles.success
            }
            role={nameFeedback.kind === "error" ? "alert" : "status"}
          >
            {accountFeedbackText(nameFeedback.code, copy, t.auth)}
          </p>
        ) : null}
        <button type="submit" className={styles.submit} disabled={namePending}>
          {namePending ? copy.savingName : copy.saveName}
        </button>
      </form>
    </section>
  );
}
