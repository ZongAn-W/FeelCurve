"use client";

import Link from "next/link";
import { useLocale } from "@/components/providers/Providers";
import { ICP_LICENSE, ICP_LICENSE_URL } from "@/lib/site-info";
import styles from "./privacy.module.css";

const CONTACT_EMAIL = "3032441139@qq.com";

export function PrivacyView() {
  const { locale } = useLocale();
  const zh = locale === "zh";

  return (
    <div className={styles.page}>
      <main className={styles.main}>
        <div className={styles.topline}>
          <span>
            <strong>PRIVACY</strong> / {zh ? "隐私说明" : "DATA HANDLING"}
          </span>
          <span>FEELCURVE · 2026</span>
        </div>

        <div className={styles.layout}>
          <header className={styles.head}>
            <h1>
              {zh ? "隐私" : "Privacy"}
              <span>PRIVACY / DATA</span>
            </h1>
            <p className={styles.updated}>
              {zh ? "最近更新：" : "Last updated: "}
              <time dateTime="2026-12-31">2026-12-31</time>
            </p>
            <div className={styles.backlinks}>
              <Link href="/">{zh ? "回首页" : "Home"}</Link>
              <Link href="/effects">{zh ? "效果库" : "Library"}</Link>
            </div>
          </header>

          {zh ? (
            <div className={styles.content}>
              <p className={styles.intro}>
                本页说明 FeelCurve（https://feelcurve.com）当前实际处理的数据。浏览、调参和复制提示词不要求登录；你可以选择用邮箱密码或 GitHub 创建账号。本站不提供支付功能；除可选的账号头像外，不接收图片或文件上传。提示词正文和源码不会发送到统计或错误上报服务。
              </p>

              <section className={styles.section}>
                <span className={styles.sectionNum}>01</span>
                <div>
                  <h2>账号与登录（可选）</h2>
                  <div className={styles.body}>
                    <p>
                      不登录也可以使用效果库、调参和复制提示词。注册或登录时，我们会处理以下数据：
                    </p>
                    <ul className={styles.list}>
                      <li>
                        邮箱地址。使用邮箱注册时，还会保存你填写的昵称（可选）和密码哈希（bcrypt）；本站不保存明文密码。
                      </li>
                      <li>
                        使用 GitHub 登录时，从 GitHub 接收账号 ID、已验证邮箱、昵称和头像地址，用于创建或关联账号。授权过程会将浏览器跳转到 GitHub，GitHub 对数据的处理适用其隐私政策。
                      </li>
                      <li>
                        账号头像（可选）。你可以选择 JPG、PNG 或 WebP 图片；浏览器会先在本地居中裁剪为 192×192 像素并压缩为 JPEG，然后才发送到服务器，保存为账号资料的一部分。可随时在账号页移除。
                      </li>
                      <li>
                        换绑邮箱或注销账号时，我们会向你填写的新邮箱或当前邮箱发送 6 位验证码。服务器只保存验证码的哈希、有效期、发送次数和校验次数，不保存明文验证码；验证码 10 分钟内有效。
                      </li>
                      <li>
                        登录会话 Cookie <code className={styles.code}>fc_session</code>
                        （httpOnly、SameSite=Lax，有效期 7 天），以及 GitHub 授权过程中的临时 Cookie{" "}
                        <code className={styles.code}>fc_github_state</code>
                        （10 分钟）。它们用于识别登录状态和防止授权请求被伪造，不用于广告跟踪。在账号页退出其他设备会提升会话版本，使其他浏览器中的旧登录 Cookie 失效。
                      </li>
                      <li>
                        账号数据用于识别账号和保持登录状态；除法律要求或保障服务安全外，不会出售或分享给第三方。
                      </li>
                      <li>
                        你可以在账号页自助注销账号，也可以发送邮件至下方联系邮箱申请删除。注销后账号资料、头像、收藏、点赞、昵称、登录会话和验证码记录会被删除，统计明细中的账号标记会被移除或清除，已生成的匿名汇总不受影响。删除后无法恢复。
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>02</span>
                <div>
                  <h2>访问日志</h2>
                  <div className={styles.body}>
                    <p>
                      站点由 Nginx 提供服务，会记录访问时间、IP
                      地址、请求路径、HTTP 状态、来源页面以及浏览器/设备信息。这些日志用于安全防护、故障排查和了解站点可用性。
                    </p>
                    <p>
                      保留期：Nginx
                      日志按日轮转，保留 14 个归档，约 15 天；应用进程日志由 PM2
                      轮转，最多保留 14 个文件，单文件上限 10MB。
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>03</span>
                <div>
                  <h2>提示词使用与访问统计</h2>
                  <div className={styles.body}>
                    <p>
                      公开的使用次数和排序包含两项，分别是网页复制提示词和通过 MCP 成功获取提示词。两项按动效分别去重，同一动效在 5 分钟内重复使用只计一次。切换参数、技术栈、版本或语言不会绕过 5 分钟去重。搜索、查看详情、复制源码或参数链接、导出和失败的请求都不计入。
                    </p>
                    <p>
                      MCP 无需登录。我们按出口 IP 和客户端类别估算 5 分钟内去重后的使用次数。共用网络和同类客户端的用户，如果在 5 分钟内获取同一动效的提示词，可能只计一次。统计表只保存按动效、技术栈、版本、语言和客户端类别汇总的次数及 5 分钟去重标记，不保存原始 IP、完整客户端标识、搜索词或提示词正文。使用次数表示已获取提示词，无法确认是否在项目中采用。
                    </p>
                    <p>
                      网页复制在登录时按账号去重，未登录时按浏览器去重。首次复制时，浏览器会在本地保存一个随机编号，清除网站数据即可移除。服务器用动效和账号或浏览器编号生成临时标记，并记录最近计入时间。后续写入时会清理超过 5 分钟的标记。复制统计表不保存账号或浏览器编号原文。服务器会在内存中短暂使用 IP 地址和请求编号来限流和过滤重复请求。我们不收集提示词正文、你输入的代码或剪贴板内容。
                    </p>
                    <p>
                      本站使用 Umami Cloud
                      统计页面访问，记录页面路径、来源、浏览器/操作系统、国家或地区，以及复制提示词时的
                      <code className={styles.code}>copy_prompt</code>
                      事件。该事件只包含效果标识、复制入口、技术栈、版本和提示词语言，不包含提示词正文、源码、邮箱或账号信息。
                    </p>
                    <p>
                      本站同时运行第一方访问统计。页面访问会记录页面路径和类型、发生时间、界面语言、视口档位、由随机匿名访客编号与会话编号经服务器密钥计算得到的不可逆标记、来源渠道、浏览器和操作系统类别、设备类型、近似地区、有效停留时长，以及会话的入口和退出页面。首次访问还会记录首次落地页、清洗后的来源域名、来源渠道、清洗后的广告活动参数（utm_source、utm_medium、utm_campaign）和广告点击编号类型（例如 gclid、fbclid，只保存类型，不保存编号原值）；之后同一浏览器的访问会复用首次归因。登录后，页面访问和提示词复制会附带由账号编号生成的不可逆标记，用于把匿名访问与账号关联起来分析注册、激活和回访。来源渠道只保存清洗后的来源域名或受控渠道标识，不保存完整来源链接或查询参数。统计只记录公开页面首次加载、刷新和站内路由切换，不读取你输入的源码、滑块数值或技术栈参数，调整动效参数不会计为新的页面访问。管理员后台不加载 Umami，后台页面的访问也不计入公开访问量。
                    </p>
                    <p>
                      使用事件明细会记录每次成功复制或通过 MCP 获取提示词的时间、动效标识、来源渠道与网页入口、页面路径和页面类型、界面语言、匿名访客与会话标记、已登录账号的不可逆标记、技术栈、提示词版本和语言、客户端类别、登录状态和去重状态。地区由服务器内置的离线 IP 数据库估算到国家、省份和城市级别，仅用于大致了解用户分布，不用于精准定位，也不会把访问地址发送给第三方 IP 查询服务。MCP 调用统计会记录工具名称、客户端类别、客户端上报的版本号、成功状态、标准化错误类别、响应时间，以及成功搜索的结果数量。版本号只保留符合格式且不超过 32 个字符的值；调用统计不保存请求正文、完整搜索词或 Agent 对话。
                    </p>
                    <p>
                      增长统计还会记录以下交互：行动按钮点击（目标保存为受控枚举）、搜索结果点击（只保存结果数量和点击位置，不保存搜索词）、复制参数链接、按格式导出、登录或注册引导提示、登录或注册方式选择。邮箱或 GitHub 注册、登录成功或失败会记录时间、方式、成功状态和标准化的失败类别，不保存邮箱、密码、验证码或第三方令牌。收藏与点赞的添加和取消各自记一条事件，取消后历史仍可统计。注册成功后，会把当时浏览器的首次归因（落地页、来源渠道、清洗后的广告活动参数和广告点击编号类型）关联到账号，用于按注册来源统计激活、留存和回访。
                    </p>
                    <p>
                      IP 地址仅在服务器内存中用于限流和离线地区估算，不写入业务统计表。我们不会保存原始 IP、完整 User-Agent、含查询参数的来源链接、广告点击编号原值、设备指纹、提示词正文、你输入的代码或剪贴板内容。页面访问、使用事件、增长交互、账号事件、首次访问归因和注册归因等明细保留 90 天，MCP 调用明细保留 90 天，过期会话一并清理；每日匿名汇总（含渠道、活动、落地页、设备、语言、新老访客、注册、激活和留存计数）和原有使用次数汇总长期保留。超过 90 天的明细不再可查询，因此历史总量中较早的部分只保留汇总数字，不包含逐条明细。
                    </p>
                    <p>
                      用途是了解哪些效果和页面被使用，以改进内容与交互。Umami
                      不使用 Cookie 做跨站跟踪；Umami Cloud 的 Hobby 计划保留统计数据 6 个月。
                    </p>
                    <p>
                      第三方：Umami Cloud（
                      <a
                        className={styles.link}
                        href="https://umami.is/"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        umami.is
                      </a>
                      ）。
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>04</span>
                <div>
                  <h2>错误上报（当前未启用）</h2>
                  <div className={styles.body}>
                    <p>
                      代码中已预留 Sentry
                      错误上报，但当前 DSN 为空，因此不会向 Sentry
                      发送错误。未来如启用，异常时可能发送错误堆栈、页面
                      URL、浏览器/设备信息；配置为不采集用户信息、不采集请求体，也不主动附加提示词或源码。保留期以
                      Sentry 项目设置为准。
                    </p>
                    <p>
                      第三方：Sentry（
                      <a
                        className={styles.link}
                        href="https://sentry.io/"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        sentry.io
                      </a>
                      ，当前未启用）。
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>05</span>
                <div>
                  <h2>主机与第三方服务</h2>
                  <div className={styles.body}>
                    <p>
                      站点运行在阿里云 ECS
                      上；主机商可能按云服务条款处理基础网络与安全日志。使用 GitHub
                      登录时，GitHub
                      会作为第三方身份提供方参与（见第 1 节）。除上文列出的 Umami
                      Cloud、Sentry、GitHub 和阿里云外，本站没有接入广告、画像或其他第三方跟踪服务。
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>06</span>
                <div>
                  <h2>联系</h2>
                  <div className={styles.body}>
                    <p>
                      如对数据处理有疑问，可发送邮件至{" "}
                      <a
                        className={styles.link}
                        href={`mailto:${CONTACT_EMAIL}`}
                      >
                        {CONTACT_EMAIL}
                      </a>
                      。
                    </p>
                    <p>
                      如果你主动发邮件，我们会收到你的邮箱地址和邮件内容，仅用于回复该问题。
                    </p>
                  </div>
                </div>
              </section>
            </div>
          ) : (
            <div className={styles.content}>
              <p className={styles.intro}>
                This page describes the data FeelCurve (https://feelcurve.com) currently handles. Browsing, tuning parameters, and copying prompts do not require an account. You may optionally sign up with email and password or GitHub. This site has no payments and accepts no image or file uploads except an optional profile avatar. Prompt text and source code are never sent to analytics or error reporting.
              </p>

              <section className={styles.section}>
                <span className={styles.sectionNum}>01</span>
                <div>
                  <h2>Accounts &amp; Sign-in (optional)</h2>
                  <div className={styles.body}>
                    <p>
                      You can browse the library, tune parameters, and copy prompts without signing in. If you register or sign in, we process:
                    </p>
                    <ul className={styles.list}>
                      <li>
                        Your email address. Email sign-up also stores an optional display name and a bcrypt password hash; plaintext passwords are never stored.
                      </li>
                      <li>
                        With GitHub sign-in, we receive your GitHub account ID, verified email, display name, and avatar URL to create or link your account. Authorization redirects through GitHub and is subject to GitHub&apos;s privacy policy.
                      </li>
                      <li>
                        Profile avatar (optional). You can choose a JPG, PNG, or WebP image. Your browser crops it to a centered 192×192 square and compresses it to JPEG locally before sending it to the server, where it is stored as part of your profile. You can remove it from your account page at any time.
                      </li>
                      <li>
                        When you change your email address or delete your account, we send a 6-digit verification code to the new or current email address. The server stores only a hash of the code, its expiry, send counts, and check counts, never the plaintext code. Codes expire after 10 minutes.
                      </li>
                      <li>
                        Session cookie <code className={styles.code}>fc_session</code> (httpOnly, SameSite=Lax, 7 days) and a temporary GitHub OAuth cookie{" "}
                        <code className={styles.code}>fc_github_state</code> (10 minutes). We use these to recognize signed-in users and prevent CSRF, never for ad tracking.
                      </li>
                      <li>
                        Signing out of other devices bumps your account&apos;s session version, which invalidates older sign-in cookies in other browsers.
                      </li>
                      <li>
                        Account data is used only to identify your account and maintain sessions. It is never sold or shared with third parties except as required by law or to protect service security.
                      </li>
                      <li>
                        You can delete your account from the account page or email the contact address below to request deletion. Deletion removes your account details, avatar, display name, favorites, likes, sessions, and verification-code records. Account markers in analytics details are removed or cleared, while existing anonymous aggregates are unaffected. Deletion is permanent.
                      </li>
                    </ul>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>02</span>
                <div>
                  <h2>Access Logs</h2>
                  <div className={styles.body}>
                    <p>
                      The site is served behind Nginx, which logs request timestamps, IP addresses, paths, HTTP status codes, referrers, and browser/device user agents. Logs are used for security, debugging, and uptime monitoring.
                    </p>
                    <p>
                      Retention: Nginx logs rotate daily and keep 14 archives (~15 days). Application process logs rotate via PM2, keeping up to 14 files capped at 10MB each.
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>03</span>
                <div>
                  <h2>Prompt Usage and Site Analytics</h2>
                  <div className={styles.body}>
                    <p>
                      Public totals and rankings include successful prompt copies on the web and successful prompt retrievals through MCP. Each source counts separately for each effect; repeat use of the same effect within 5 minutes counts once. Changing settings, stacks, variants, or languages does not bypass the 5-minute dedupe window. Searches, detail views, code or link copies, exports, and failed requests do not count.
                    </p>
                    <p>
                      MCP requires no sign-in. We estimate uses by public IP address and client type after 5-minute deduplication. People sharing the same network and client type may count as one when they retrieve the same effect’s prompt within 5 minutes. Usage tables store totals by effect, stack, variant, language, and client type, along with temporary 5-minute dedupe markers. They exclude raw IP addresses, full client identifiers, search terms, and prompt text. A use means someone retrieved a prompt. We cannot tell whether they implemented it.
                    </p>
                    <p>
                      On the web, we count once per account when you’re signed in and once per browser otherwise. On your first copy, your browser stores a random ID locally. You can remove it by clearing site data. The server combines the effect and account or browser ID to create a temporary marker and records the claim time. Markers older than 5 minutes are removed on later copies. Copy statistics don’t store the original IDs. The server briefly uses IP addresses and request IDs in memory to limit traffic and filter out duplicates. We don’t collect prompt text, code you enter, or clipboard contents.
                    </p>
                    <p>
                      We use Umami Cloud to count page views, recording paths, referrers, browser/OS, country or region, and{" "}
                      <code className={styles.code}>copy_prompt</code> events when you copy a prompt. That event only includes the effect slug, copy location, stack, prompt variant, and prompt language. It never contains prompt text, source code, email addresses, or account data.
                    </p>
                    <p>
                      We also run first-party analytics on feelcurve.com. Page views record the page path and type, time, interface language, viewport class, irreversible server-keyed markers derived from a random anonymous visitor ID and a session ID, source channel, browser and operating system categories, device type, approximate region, engaged time, and the entry and exit pages of each visit. On the first visit, we also record the first landing page, cleaned referrer domain, source channel, cleaned campaign parameters (utm_source, utm_medium, and utm_campaign), and the ad click ID type (for example gclid or fbclid; only the type is stored, never the ID value). Later visits from the same browser reuse that first-touch attribution. When you&apos;re signed in, page views and prompt copies include an irreversible marker derived from your account ID so anonymous visits can be linked to an account for signup, activation, and return-visit analysis. Source and campaign fields store only cleaned domains, controlled channel labels, or cleaned values, never full referrer URLs, other query parameters, or raw ad click IDs. Counting covers initial loads, refreshes, and route changes on public pages. We do not read what you type, slider values, or stack settings, and changing effect parameters does not count as a new page view. Admin pages do not load Umami and their visits are excluded from public traffic counts.
                    </p>
                    <p>
                      Usage events record the time of each successful prompt copy or MCP prompt retrieval, effect ID, source and web surface, page path and type, interface language, anonymous visitor and session markers, an irreversible account marker when signed in, stack, prompt variant and language, client category, sign-in status, and deduplication status. Region is estimated on the server from a local offline IP database to country, province, and city level. It is approximate, never used for precise location, and the address is not sent to third-party IP lookup services. MCP call records keep the tool name, client category, the client version reported during initialization, success status, normalized error category, response time, and the result count of successful searches. Version strings are kept only when they match the allowed format and stay within 32 characters. Request bodies, full search terms, and agent conversations are never stored.
                    </p>
                    <p>
                      Growth analytics also record call-to-action clicks (stored as a controlled target label), search result clicks (result count and position only, never the search text), preset link copies, exports by format, sign-in or sign-up prompts, and sign-in or sign-up method choices. Email or GitHub registration and login attempts record the time, method, success status, and a normalized failure category; we never store the email, password, verification code, or third-party token. Adding or removing a favorite or like is recorded as a separate event, so the full history stays countable after removal. After you register, we link the first-touch attribution from that browser (landing page, source channel, cleaned campaign parameters, and ad click ID type) to the account to measure activation, retention, and return visits by signup source.
                    </p>
                    <p>
                      IP addresses are used only in server memory for rate limiting and offline region lookup, and are not written to analytics tables. We do not store raw IP addresses, full user agents, referrer URLs with query strings, raw ad click IDs, device fingerprints, prompt text, code you enter, or clipboard contents. Page view, usage, growth interaction, account event, first-touch attribution, and signup attribution details are kept for 90 days; MCP call details for 90 days; expired sessions are cleaned up alongside them. Daily anonymous aggregates (by channel, campaign, landing page, device, language, new vs. returning visitors, signups, activation, and retention counts) and the original usage totals are kept long term. Details older than 90 days are no longer queryable, so older parts of historical totals remain as aggregate numbers only.
                    </p>
                    <p>
                      Analytics help us see which effects and pages are useful. Umami does not use cross-site tracking cookies, and Umami Cloud&apos;s Hobby plan retains data for 6 months.
                    </p>
                    <p>
                      Provider: Umami Cloud (
                      <a
                        className={styles.link}
                        href="https://umami.is/"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        umami.is
                      </a>
                      ).
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>04</span>
                <div>
                  <h2>Error Reporting (disabled)</h2>
                  <div className={styles.body}>
                    <p>
                      Sentry error reporting is wired into the codebase, but the DSN is currently empty so no errors are sent. If enabled in the future, crash reports may include stack traces, page URLs, and browser/device info; it is configured to exclude user identity, request bodies, prompts, and source code. Retention follows Sentry project settings.
                    </p>
                    <p>
                      Provider: Sentry (
                      <a
                        className={styles.link}
                        href="https://sentry.io/"
                        target="_blank"
                        rel="noreferrer noopener"
                      >
                        sentry.io
                      </a>
                      , currently disabled).
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>05</span>
                <div>
                  <h2>Hosting &amp; Third-Party Services</h2>
                  <div className={styles.body}>
                    <p>
                      The site runs on Alibaba Cloud ECS, which may process infrastructure network and security logs under its terms. GitHub acts as an identity provider if you use GitHub sign-in (see Section 1). Aside from Umami Cloud, Sentry, GitHub, and Alibaba Cloud, no ad networks, profiling scripts, or other third-party trackers are used.
                    </p>
                  </div>
                </div>
              </section>

              <section className={styles.section}>
                <span className={styles.sectionNum}>06</span>
                <div>
                  <h2>Contact</h2>
                  <div className={styles.body}>
                    <p>
                      Questions about data handling? Email{" "}
                      <a
                        className={styles.link}
                        href={`mailto:${CONTACT_EMAIL}`}
                      >
                        {CONTACT_EMAIL}
                      </a>
                      .
                    </p>
                    <p>
                      If you email us, we receive your email address and message content solely to reply to your inquiry.
                    </p>
                  </div>
                </div>
              </section>
            </div>
          )}
        </div>

        <div className={styles.bottom}>
          <div>
            <Link href="/">{zh ? "回首页" : "Home"}</Link>
            <Link href="/effects">{zh ? "效果库" : "Library"}</Link>
            <a href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
          </div>
          <a
            href={ICP_LICENSE_URL}
            target="_blank"
            rel="noreferrer noopener"
          >
            {ICP_LICENSE}
          </a>
        </div>
      </main>
    </div>
  );
}
