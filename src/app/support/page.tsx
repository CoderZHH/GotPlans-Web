"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "motion/react";
import { ArrowUpRight, ChevronDown, Mail, MessageSquare } from "lucide-react";
import { SiteNav } from "@/components/SiteNav";
import { SiteFooter } from "@/components/SiteFooter";
import { ScrollProgressBar } from "@/components/fx/ScrollProgressBar";
import { InkCharacterCanvas } from "@/components/InkCharacterCanvas";
import { useSite } from "@/components/SiteContext";
import { SITE_CONFIG } from "@/lib/site-config";

const FAQS = [
  {
    qZh: "Mac、iPhone、iPad 与 Apple Watch 如何同步？",
    aZh: "在所有设备登录同一 Apple ID 并开启 iCloud，待办、随手记、思考、课程、专注倒计时、专属小人形象与黑卡编号均会自动实时同步。",
    qEn: "How do Mac, iPhone, iPad, and Apple Watch stay in sync?",
    aEn: "Sign in with the same Apple ID and enable iCloud across your devices. Tasks, quick notes, thoughts, schedules, focus timers, companion profile, and Black Card serial sync automatically.",
  },
  {
    qZh: "¥6 一次买断后，换新设备如何恢复？",
    aZh: "在 App 内打开「个人与偏好 → 专属黑卡」，点击「恢复购买」，即可自动恢复全部 Pro 权益与原始黑卡编号，无需再次付费。",
    qEn: "How do I restore my lifetime purchase on a new device?",
    aEn: "Open Profile & Preferences → Black Card and tap Restore Purchases to recover full Pro access and your original serial number with no extra charge.",
  },
  {
    qZh: "微信助手如何绑定并配置 AI API Key？",
    aZh: "在「设置 → 微信助手」填入你的 API Key（支持 DeepSeek、OpenRouter 与硅基流动），扫码完成绑定后，直接在微信发文字、语音或图片即可同步进工作台。",
    qEn: "How do I pair the WeChat assistant and set up an AI API key?",
    aEn: "Go to Settings → WeChat Assistant, enter your API key (DeepSeek, OpenRouter, or SiliconFlow), and scan to pair. Messages, voice notes, and images will sync straight to your workspace.",
  },
  {
    qZh: "如何删除云端助手数据？",
    aZh: "进入「设置 → 隐私与数据」删除云端助手账户，服务端对应数据会立即彻底清理，你在本机与 iCloud 中的工作区记录完全不受影响。",
    qEn: "How can I delete my cloud assistant data?",
    aEn: "Open Settings → Privacy & Data and delete your cloud assistant account. All server-side data is erased immediately while your local and iCloud records remain intact.",
  },
  {
    qZh: "支持哪些系统版本？",
    aZh: "面向 Apple 生态原生打造，支持 macOS 26、iOS 26、iPadOS 26 与 watchOS 26 及以上版本。",
    qEn: "Which Apple OS versions are supported?",
    aEn: "Built natively for Apple platforms, supporting macOS 26, iOS 26, iPadOS 26, and watchOS 26 or later.",
  },
];

export default function SupportPage() {
  const { lang, profile } = useSite();
  const [openIdx, setOpenIdx] = useState<number | null>(0);

  return (
    <div className="min-h-screen flex flex-col">
      <ScrollProgressBar />
      <SiteNav />

      <main className="flex-1 w-full max-w-[760px] mx-auto px-5 sm:px-8 pt-28 sm:pt-36 pb-20">
        {/* Header with user's live companion */}
        <div className="flex items-end justify-between gap-6 mb-10 sm:mb-12">
          <div>
            <h1 className="text-[36px] sm:text-[48px] font-semibold tracking-[-0.04em] leading-[1.08] text-[#1C1B19]">
              {lang === "zh" ? "技术支持" : "Support"}
            </h1>
            <p className="mt-3 text-[15px] sm:text-[16px] text-[#1C1B19]/52 leading-relaxed">
              {lang === "zh"
                ? "使用中遇到任何问题或建议，随时通过以下方式联系我们。"
                : "Questions, bug reports, or feedback — reach us anytime below."}
            </p>
          </div>
          <div className="hidden sm:flex shrink-0 w-20 h-20 items-center justify-center">
            <InkCharacterCanvas
              profile={profile}
              pose={{ kind: "waving" }}
              surfaceFill="#F6F4EF"
              className="w-20 h-20"
            />
          </div>
        </div>

        {/* Contact cards */}
        <div className="grid sm:grid-cols-2 gap-4 mb-14">
          <a
            href={`mailto:${SITE_CONFIG.supportEmail}`}
            className="paper-card rounded-[24px] p-6 flex items-center justify-between gap-4 hover:border-[#1C1B19]/22 hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#F6F4EF] border border-[#1C1B19]/8 flex items-center justify-center shrink-0">
                <Mail className="w-4 h-4 text-[#1C1B19]" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px] text-[#1C1B19]/45 mb-0.5">
                  {lang === "zh" ? "邮件联系" : "Email"}
                </div>
                <div className="text-[14.5px] font-medium text-[#1C1B19] truncate">
                  {SITE_CONFIG.supportEmail}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#1C1B19]/35 shrink-0" />
          </a>

          <a
            href={SITE_CONFIG.githubIssuesUrl}
            target="_blank"
            rel="noreferrer"
            className="paper-card rounded-[24px] p-6 flex items-center justify-between gap-4 hover:border-[#1C1B19]/22 hover:-translate-y-0.5 transition-all"
          >
            <div className="flex items-center gap-3.5 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#F6F4EF] border border-[#1C1B19]/8 flex items-center justify-center shrink-0">
                <MessageSquare className="w-4 h-4 text-[#1C1B19]" />
              </div>
              <div className="min-w-0">
                <div className="text-[12px] text-[#1C1B19]/45 mb-0.5">GitHub</div>
                <div className="text-[14.5px] font-medium text-[#1C1B19] truncate">
                  {lang === "zh" ? "提交问题反馈" : "Report an Issue"}
                </div>
              </div>
            </div>
            <ArrowUpRight className="w-4 h-4 text-[#1C1B19]/35 shrink-0" />
          </a>
        </div>

        {/* FAQ Section */}
        <div>
          <h2 className="text-[18px] font-semibold tracking-tight text-[#1C1B19] mb-4">
            {lang === "zh" ? "常见问题" : "Frequently Asked Questions"}
          </h2>

          <div className="paper-card rounded-[26px] divide-y divide-[#1C1B19]/8 px-6 sm:px-7">
            {FAQS.map((item, idx) => {
              const open = openIdx === idx;
              return (
                <div key={idx} className="py-5">
                  <button
                    type="button"
                    onClick={() => setOpenIdx(open ? null : idx)}
                    aria-expanded={open}
                    className="w-full text-left flex items-center justify-between gap-4 cursor-pointer group"
                  >
                    <span className="text-[15.5px] font-medium text-[#1C1B19] group-hover:text-[#1C1B19]/75 transition-colors">
                      {lang === "zh" ? item.qZh : item.qEn}
                    </span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#1C1B19]/38 shrink-0 transition-transform duration-200 ${
                        open ? "rotate-180 text-[#1C1B19]" : ""
                      }`}
                    />
                  </button>

                  <AnimatePresence initial={false}>
                    {open && (
                      <motion.div
                        initial={{ height: 0, opacity: 0 }}
                        animate={{ height: "auto", opacity: 1 }}
                        exit={{ height: 0, opacity: 0 }}
                        transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
                        className="overflow-hidden"
                      >
                        <p className="pt-3 text-[14.5px] leading-[1.85] text-[#1C1B19]/62">
                          {lang === "zh" ? item.aZh : item.aEn}
                        </p>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom quick link */}
        <div className="mt-10 flex items-center justify-between text-[13.5px] text-[#1C1B19]/48">
          <Link href="/" className="hover:text-[#1C1B19] transition-colors">
            ← {lang === "zh" ? "返回首页" : "Back to Home"}
          </Link>
          <Link href="/privacy/" className="hover:text-[#1C1B19] transition-colors">
            {lang === "zh" ? "查看隐私政策 →" : "Read Privacy Policy →"}
          </Link>
        </div>
      </main>

      <SiteFooter showDownloadHero={false} />
    </div>
  );
}
