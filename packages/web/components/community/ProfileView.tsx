"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useAuth } from "@/components/providers/AuthProvider";
import { useLocale } from "@/components/providers/Providers";
import { fetchMyProfile, type PublicProfile } from "@/lib/community";
import { coverClass, formatDate } from "./CommunityBits";
import styles from "./community.module.css";

function hostOf(url: string): string {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return url;
  }
}

function LinkChip({
  url,
  kind,
  kindLabel,
}: {
  url: string;
  kind: string;
  kindLabel: string;
}) {
  const { t } = useLocale();
  return (
    <a
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      className={styles.linkChip}
      data-profile-link={kind}
    >
      <span>{kindLabel}</span>
      <small>{hostOf(url)}</small>
      <small>· {t.community.profileLinkSubmitted}</small>
    </a>
  );
}

export function ProfileView({ profile }: { profile: PublicProfile }) {
  const { locale, t } = useLocale();
  const { user } = useAuth();
  const [ownHandle, setOwnHandle] = useState<string | null>(null);
  const isOwner = Boolean(ownHandle && ownHandle === profile.handle);

  useEffect(() => {
    if (!user) {
      setOwnHandle(null);
      return;
    }
    let active = true;
    fetchMyProfile()
      .then((result) => {
        if (active) setOwnHandle(result.profile?.handle ?? null);
      })
      .catch(() => {
        if (active) setOwnHandle(null);
      });
    return () => {
      active = false;
    };
  }, [user]);

  const initial = (profile.displayName || profile.handle).trim().slice(0, 1).toUpperCase();
  const coverKey = profile.coverKey;

  return (
    <main className={styles.page} data-profile-handle={profile.handle}>
      <div className={styles.shell}>
        <nav className={styles.crumba} aria-label={locale === "zh" ? "面包屑" : "Breadcrumb"}>
          <Link href="/community">{t.community.nav}</Link>
          <span aria-hidden>/</span>
          <span>@{profile.handle}</span>
        </nav>
        <section className={styles.profileHero}>
          <div className={`${styles.cover} ${coverClass(coverKey)}`} data-cover={coverKey}>
            <span className={styles.coverGlyph} aria-hidden>
              {initial}
            </span>
          </div>
          <div className={styles.profileBody}>
            <div className={styles.profileTop}>
              <div className={styles.avatarFrame}>
                {profile.avatarUrl ? (
                  <img
                    src={profile.avatarUrl}
                    alt=""
                    referrerPolicy="no-referrer"
                    className={styles.avatarImg}
                  />
                ) : (
                  <span className={styles.avatarInitial} aria-hidden>
                    {initial}
                  </span>
                )}
              </div>
              <div className={styles.profileIdentity}>
                <div className={styles.profileMetaRow}>
                  <span className={`${styles.badge} ${styles.badgeAccent}`}>
                    {t.community.profileWorksCount.replace("{count}", String(profile.workCount))}
                  </span>
                  {isOwner ? (
                    <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                      {t.community.ownerPreview}
                    </span>
                  ) : null}
                </div>
                <h1 className={styles.profileName}>{profile.displayName}</h1>
                <p className={styles.profileHandle}>@{profile.handle}</p>
              </div>
            </div>
            <p className={styles.profileBio}>{profile.bio || t.community.profileNoBio}</p>
            {profile.links.githubUrl || profile.links.websiteUrl ? (
              <div className={styles.profileLinks} aria-label={t.community.profileLinks}>
                {profile.links.websiteUrl ? (
                  <LinkChip
                    url={profile.links.websiteUrl}
                    kind="website"
                    kindLabel={t.community.profileWebsite}
                  />
                ) : null}
                {profile.links.githubUrl ? (
                  <LinkChip
                    url={profile.links.githubUrl}
                    kind="github"
                    kindLabel={t.community.profileGithub}
                  />
                ) : null}
              </div>
            ) : null}
            {isOwner ? (
              <div className={styles.workActions} style={{ marginTop: 22 }}>
                <Link href="/me/profile" className={styles.primaryBtn}>
                  {t.community.profileEdit}
                </Link>
                <Link href="/me" className={styles.ghostBtn}>
                  {t.assets.space}
                </Link>
                <span className={styles.actionHint}>{t.community.visitorPreview}</span>
              </div>
            ) : null}
          </div>
        </section>

        <section className={styles.section} aria-labelledby="profile-works-title">
          <div className={styles.sectionHead}>
            <div>
              <span className={styles.eyebrow}>{t.community.byAuthor}</span>
              <h2 id="profile-works-title" className={styles.sectionTitle}>
                {t.community.profileWorks}
              </h2>
            </div>
            <span className={`${styles.small} ${styles.muted}`}>
              {t.community.profileWorksHint}
            </span>
          </div>
          {profile.works.length === 0 ? (
            <div className={styles.emptyState}>
              <p className={styles.emptyTitle}>{t.community.profileEmptyTitle}</p>
              <p className={styles.emptyLead}>{t.community.profileEmptyLead}</p>
            </div>
          ) : (
            <ul className={styles.workGrid} style={{ listStyle: "none", padding: 0, margin: 0 }}>
              {profile.works.map((work) => (
                <li key={work.id}>
                  <Link
                    href={`${work.kind === "preset" ? "/p" : "/c"}/${encodeURIComponent(work.id)}`}
                    className={styles.workCard}
                    data-profile-work={work.id}
                  >
                    <div className={styles.cardArt} data-kind={work.kind}>
                      <span className={`${styles.badge} ${styles.badgeAccent} ${styles.cardArtKind}`}>
                        {work.kind === "preset" ? t.community.kindPreset : t.community.kindCollection}
                      </span>
                      <span className={styles.cardArtVersion}>v{work.versionNumber}</span>
                      <span className={styles.cardArtMark} aria-hidden>
                        {work.title.trim().slice(0, 1).toUpperCase()}
                      </span>
                    </div>
                    <div className={styles.cardBody}>
                      <h3 className={styles.cardTitle}>{work.title}</h3>
                      {work.description ? (
                        <p className={styles.cardDesc}>{work.description}</p>
                      ) : null}
                      {work.tags.length > 0 ? (
                        <ul className={styles.tagRow}>
                          {work.tags.slice(0, 3).map((tag) => (
                            <li key={tag} className={styles.tag}>
                              {tag}
                            </li>
                          ))}
                        </ul>
                      ) : null}
                      <div className={styles.cardFooter}>
                        {work.kind === "collection" ? (
                          <span className={styles.badge}>
                            {t.community.itemCount.replace(
                              "{count}",
                              String(work.itemCount ?? 0),
                            )}
                          </span>
                        ) : work.remixAllowed ? (
                          <span className={`${styles.badge} ${styles.badgeSuccess}`}>
                            {t.community.licenseRemix}
                          </span>
                        ) : (
                          <span className={styles.badge}>{t.community.kindPreset}</span>
                        )}
                        <span className={`${styles.small} ${styles.muted}`}>
                          {formatDate(work.publishedAt, locale)}
                        </span>
                      </div>
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </main>
  );
}
