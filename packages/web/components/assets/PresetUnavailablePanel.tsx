"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { useLocale } from "@/components/providers/Providers";
import { SiteFooter } from "@/components/site/SiteFooter";
import type { PresetWork } from "@/lib/assets";
import { DeleteWorkDialog } from "./DeleteWorkDialog";
import ui from "./asset-ui.module.css";
import styles from "./assets-view.module.css";

export function PresetUnavailablePanel({ preset }: { preset: PresetWork }) {
  const { t } = useLocale();
  const copy = t.assets;
  const router = useRouter();
  const [deleteOpen, setDeleteOpen] = useState(false);
  return (
    <div className={styles.page}>
      <main className={`shell ${styles.main}`}>
        <section className={styles.state}>
          <h1>{copy.specUnavailableTitle}</h1>
          <p>{copy.specUnavailableDescription}</p>
          <p className={ui.pill}>{preset.title}</p>
          <div className={styles.stateActions}>
            <button
              type="button"
              className={ui.danger}
              onClick={() => setDeleteOpen(true)}
            >
              {copy.deletePresetTitle}
            </button>
            <a href="/me" className={ui.secondary}>
              {copy.backToSpace}
            </a>
          </div>
        </section>
      </main>
      <SiteFooter />
      <DeleteWorkDialog
        work={deleteOpen ? { id: preset.id, kind: "preset", title: preset.title } : null}
        onClose={() => setDeleteOpen(false)}
        onDeleted={() => {
          setDeleteOpen(false);
          router.replace("/me");
        }}
      />
    </div>
  );
}
