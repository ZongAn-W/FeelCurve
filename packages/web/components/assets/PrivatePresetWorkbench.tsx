"use client";

import { useState, type ComponentProps } from "react";
import { useRouter } from "next/navigation";
import { EffectView } from "@/components/detail/EffectView";
import { fetchPreset, type PresetWork } from "@/lib/assets";
import { WorkCommunityBar } from "@/components/community/WorkCommunityBar";
import styles from "@/components/community/community.module.css";

type EffectViewProps = Omit<
  ComponentProps<typeof EffectView>,
  "slug" | "restore"
>;

export function PrivatePresetWorkbench({
  initialPreset,
  effect,
}: {
  initialPreset: PresetWork;
  effect: EffectViewProps;
}) {
  const router = useRouter();
  const [preset, setPreset] = useState(initialPreset);

  async function refresh(): Promise<PresetWork | null> {
    const next = await fetchPreset(preset.id);
    setPreset(next);
    return next;
  }

  return (
    <>
      <div className={styles.workBarShell}>
        <WorkCommunityBar
          work={preset}
          onRefresh={async () => {
            await refresh();
          }}
        />
      </div>
      <EffectView
      {...effect}
      slug={effect.content?.spec.slug ?? preset.currentVersion.setting.target.slug}
      restore={{
        preset,
        refresh,
        onCopyCreated: (id) => {
          router.replace(`/me/presets/${encodeURIComponent(id)}`);
        },
        onDeleted: () => {
          router.replace("/me");
        },
      }}
      />
    </>
  );
}
