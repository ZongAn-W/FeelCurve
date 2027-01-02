"use client";

import type { EffectSpec, Params } from "@/content/effects/types";
import { paramDisplay } from "@/content/effects/types";
import type { RestoreHealth } from "@/lib/asset-restore";
import type { Dictionary, Locale } from "@/lib/i18n";
import ui from "./asset-ui.module.css";
import styles from "./PresetSpecNotice.module.css";

function showValue(
  spec: EffectSpec,
  key: string,
  value: number | boolean | null | undefined,
  locale: Locale,
  noneLabel: string,
) {
  if (value === null || value === undefined) return noneLabel;
  const param = spec.params.find((item) => item.key === key);
  if (!param) return String(value);
  if (param.kind === "boolean") {
    return value
      ? locale === "zh"
        ? "开启"
        : "on"
      : locale === "zh"
        ? "关闭"
        : "off";
  }
  return `${paramDisplay(param, { [key]: value } as Params)}${param.unit ? ` ${param.unit}` : ""}`;
}

export function PresetSpecNotice({
  spec,
  locale,
  copy,
  health,
  repairConfirmed,
  onConfirmRepair,
}: {
  spec: EffectSpec;
  locale: Locale;
  copy: Dictionary["assets"];
  health: RestoreHealth | null;
  repairConfirmed: boolean;
  onConfirmRepair: () => void;
}) {
  if (
    !health ||
    !health.available ||
    (!health.specChanged &&
      !health.runtimeChanged &&
      health.addedKeys.length === 0 &&
      !health.needsRepair)
  ) {
    return null;
  }
  const showIssues = health.issues.length > 0;
  return (
    <section
      className={styles.notice}
      data-spec-notice={health.needsRepair ? "repair" : "changed"}
      aria-labelledby="preset-spec-notice-title"
    >
      <div className={styles.head}>
        <div>
          <h2 id="preset-spec-notice-title">{copy.repairTitle}</h2>
          <p>
            {health.needsRepair
              ? copy.repairDescription
              : health.runtimeChanged && !health.specChanged
                ? copy.runtimeUpdated
                : copy.specChanged}
          </p>
          {health.addedKeys.length > 0 ? (
            <p className={styles.added}>
              {copy.addedParams}{" "}
              <strong>
                {health.addedKeys
                  .map(
                    (key) =>
                      spec.params.find((param) => param.key === key)?.label[locale] ??
                      key,
                  )
                  .join(locale === "zh" ? "、" : ", ")}
              </strong>
            </p>
          ) : null}
        </div>
        {health.needsRepair && !repairConfirmed ? (
          <button
            type="button"
            className={ui.primary}
            onClick={onConfirmRepair}
          >
            {copy.repairAction}
          </button>
        ) : null}
      </div>

      {showIssues ? (
        <div className={styles.tableWrap}>
          <table className={styles.table}>
            <thead>
              <tr>
                <th>{copy.repairKey}</th>
                <th>{copy.repairOld}</th>
                <th>{copy.repairNew}</th>
              </tr>
            </thead>
            <tbody>
              {health.issues.map((issue) => {
                const param = spec.params.find((item) => item.key === issue.key);
                return (
                  <tr key={`${issue.key}-${issue.code}`}>
                    <th scope="row">{param?.label[locale] ?? issue.key}</th>
                    <td className={ui.mono}>
                      {showValue(spec, issue.key, issue.value, locale, copy.noneValue)}
                    </td>
                    <td className={ui.mono}>
                      {showValue(spec, issue.key, issue.suggested, locale, copy.noneValue)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : null}

      {health.needsRepair && repairConfirmed ? (
        <p className={styles.confirmed} role="status">
          {copy.repairConfirmed}
        </p>
      ) : null}
    </section>
  );
}
