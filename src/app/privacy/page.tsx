"use client";

import React from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollProgressBar } from "@/components/fx/ScrollProgressBar";
import { useSite } from "@/components/SiteContext";
import { SITE_CONFIG } from "@/lib/site-config";

const PRIVACY_SECTIONS = [
  {
    id: "icloud",
    zhTitle: "工作区和 iCloud",
    zhBody: [
      "待办、笔记、课程、专注记录与附件保存在设备的应用工作区。使用 iCloud 同步时，应用通过 Apple 的 CloudKit 将工作区记录、附件和小人形象同步到你自己的 iCloud 私有数据库。iCloud 备份也是通过你的 Apple 账户保存。你可以在系统设置管理此 App 的 iCloud 访问。",
    ],
    enTitle: "Workspace and iCloud",
    enBody: [
      "Tasks, notes, courses, focus logs, and attachments are stored in the app workspace on your device. When iCloud sync is enabled, the app uses Apple CloudKit to sync workspace records, attachments, and companion profiles to your own private iCloud database. iCloud backups are also stored via your Apple account. You can manage iCloud access for this app in System Settings.",
    ],
  },
  {
    id: "assistant",
    zhTitle: "微信与 AI 助手",
    zhBody: [
      "使用助手前，应用会说明涉及的数据并征求同意。启用云助手后，服务会保存用于识别专属云端账户的随机标识和凭据，以及你提交的助手设置。微信绑定需要保存使助手能接收消息和回复的绑定信息。",
      "助手可能接收你发来的文字、语音转写、图片或文件，以及完成指令所需的工作区内容。助手服务会处理这些内容，并把相关内容交给配置的 AI 服务，例如 DeepSeek、OpenRouter 或硅基流动。处理图片或请求失败时，服务可能使用已配置的 DeepSeek 或 OpenRouter 后备服务。部分对话和附件信息用于理解后续消息。自行提供的 API Key 用于访问对应 AI 服务，助手设置也可能通过你的 iCloud 同步到其他设备。第三方服务对收到的数据有各自的条款和隐私政策。",
    ],
    enTitle: "WeChat and AI Assistant",
    enBody: [
      "Before using the assistant, the app explains what data is involved and asks for your consent. When the cloud assistant is enabled, the service stores a random identifier and credentials for your dedicated cloud account along with your submitted assistant settings. WeChat binding stores the pairing information needed to receive and reply to messages.",
      "The assistant may receive text, voice transcripts, images, or files you send, along with workspace context required to fulfill your request. The assistant service processes this content and routes it to your configured AI provider such as DeepSeek, OpenRouter, or SiliconFlow. When processing images or handling request failures, configured DeepSeek or OpenRouter fallback providers may be used. Partial conversation and attachment context may be kept to understand follow-up messages. Any API key you provide is used to access your chosen AI provider, and assistant settings may sync across your devices via iCloud. Third-party providers handle received data under their own terms and privacy policies.",
    ],
  },
  {
    id: "purchases",
    zhTitle: "购买和导出",
    zhBody: [
      "Pro 买断由 Apple StoreKit 处理。有事么使用 Apple 验证的商品和交易信息判断购买权益，可向编号服务发送 Apple 签名的交易凭证以发放或恢复专属黑卡编号。编号服务保存交易标识、发号信息及购买时间，分开处理测试交易和正式交易。有事么不读取你的银行卡信息。",
      "相册访问用于你主动选择图片附件，或保存头像、微信二维码和黑卡实况照片。Mac 会由你选择 PNG 的保存位置。",
    ],
    enTitle: "Purchases and Exports",
    enBody: [
      "Pro lifetime purchases are processed by Apple StoreKit. GotPlans? verifies entitlements using Apple-validated product and transaction records, and may send Apple-signed transaction receipts to the serial service to issue or restore your exclusive Black Card serial number. The serial service stores transaction identifiers, assigned serial numbers, and purchase timestamps while isolating sandbox and production transactions. GotPlans? never reads your payment card details.",
      "Photos access is only used when you choose image attachments or export avatars, WeChat QR codes, and Black Card Live Photos. On Mac, you choose where exported PNG files are saved.",
    ],
  },
  {
    id: "deletion",
    zhTitle: "数据保留和删除",
    zhBody: [
      "工作区文件由你在 App 或设备中管理。云端助手账户和相关设置、对话状态及工作区镜像可从「设置 → 隐私与数据」发起删除。删除助手账户会撤回此设备的助手授权并清理对应服务端账户的数据。你在本机和 iCloud 中的工作区记录可继续使用。第三方已接收的数据按其政策处理。Apple 购买记录可通过 Apple 管理。",
    ],
    enTitle: "Data Retention and Deletion",
    enBody: [
      "Workspace files are managed by you inside the app and on your devices. Cloud assistant accounts, settings, conversation states, and workspace mirrors can be deleted anytime from Settings → Privacy & Data. Deleting your assistant account revokes device authorization and removes the corresponding server-side account data while your local and iCloud workspace records remain intact. Data already sent to third-party AI providers is governed by their policies. Apple purchase history is managed through Apple.",
    ],
  },
];

export default function PrivacyPage() {
  const { lang } = useSite();

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgressBar />
      <SiteNav />

      <main className="flex-1 w-full max-w-[760px] mx-auto px-5 sm:px-8 pt-28 sm:pt-36 pb-20">
        <h1 className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-[1.08] text-[#1C1B19]">
          {lang === "zh" ? "隐私政策" : "Privacy Policy"}
        </h1>
        <p className="mt-3 text-[14px] text-[#1C1B19]/45">
          {lang === "zh"
            ? `更新于 ${SITE_CONFIG.privacyUpdatedZh}`
            : `Updated ${SITE_CONFIG.privacyUpdatedEn}`}
        </p>

        {/* Quick section navigation */}
        <nav
          aria-label={lang === "zh" ? "目录" : "Sections"}
          className="mt-8 mb-10 flex flex-wrap gap-2"
        >
          {PRIVACY_SECTIONS.map((sec) => (
            <a
              key={sec.id}
              href={`#${sec.id}`}
              className="px-3.5 py-1.5 rounded-full bg-white border border-[#1C1B19]/10 text-[13px] text-[#1C1B19]/70 hover:text-[#1C1B19] hover:border-[#1C1B19]/25 transition-colors"
            >
              {lang === "zh" ? sec.zhTitle : sec.enTitle}
            </a>
          ))}
        </nav>

        <article className="paper-card rounded-[28px] p-7 sm:p-10 space-y-9 text-[15.5px] leading-[1.9] text-[#1C1B19]/78">
          <p className="text-[#1C1B19] font-medium">
            {lang === "zh"
              ? "有事么是一款待办、随手记、思考、课表和专注工具。以下说明这些功能在什么情况下使用你的数据，以及如何管理这些数据。"
              : "GotPlans? is a tasks, quick notes, thoughts, class schedule, and focus app. This policy explains when these features use your data and how you can manage it."}
          </p>

          {PRIVACY_SECTIONS.map((sec) => (
            <section
              key={sec.id}
              id={sec.id}
              className="scroll-mt-28 space-y-3 pt-8 border-t border-[#1C1B19]/8"
            >
              <h2 className="text-[18.5px] font-semibold tracking-tight text-[#1C1B19]">
                {lang === "zh" ? sec.zhTitle : sec.enTitle}
              </h2>
              {(lang === "zh" ? sec.zhBody : sec.enBody).map((paragraph, idx) => (
                <p key={idx}>{paragraph}</p>
              ))}
            </section>
          ))}

          <section className="pt-8 border-t border-[#1C1B19]/8 flex flex-wrap items-center justify-between gap-3 text-[14px] text-[#1C1B19]/55">
            <span>{lang === "zh" ? "如有任何隐私相关问题，请联系：" : "Privacy inquiries:"}</span>
            <a
              href={`mailto:${SITE_CONFIG.supportEmail}`}
              className="inline-flex items-center gap-1 text-[#1C1B19] font-medium hover:opacity-75 transition-opacity"
            >
              <span>{SITE_CONFIG.supportEmail}</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </a>
          </section>
        </article>

        {/* Bottom quick link */}
        <div className="mt-10 flex items-center justify-between text-[13.5px] text-[#1C1B19]/48">
          <Link href="/" className="hover:text-[#1C1B19] transition-colors">
            ← {lang === "zh" ? "返回首页" : "Back to Home"}
          </Link>
          <Link href="/support/" className="hover:text-[#1C1B19] transition-colors">
            {lang === "zh" ? "前往技术支持 →" : "Visit Support →"}
          </Link>
        </div>
      </main>

      <SiteFooter showDownloadHero={false} />
    </div>
  );
}
