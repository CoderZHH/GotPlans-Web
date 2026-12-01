import { SiteNav } from "@/components/SiteNav";
import { ScrollProgressBar } from "@/components/fx/ScrollProgressBar";
import { CompanionTickerBand } from "@/components/fx/CompanionTickerBand";
import { HeroAtelierShowcase } from "@/components/home/HeroAtelierShowcase";
import { WeChatToPaperScrollScene } from "@/components/home/WeChatToPaperScrollScene";
import { FocusDialStudioScene } from "@/components/home/FocusDialStudioScene";
import { CharacterWorkshopWall } from "@/components/home/CharacterWorkshopWall";
import { ObsidianCollectorVault } from "@/components/home/ObsidianCollectorVault";

export default function HomePage() {
  return (
    <div className="min-h-screen">
      <ScrollProgressBar />
      <SiteNav />
      <main>
        <HeroAtelierShowcase />
        <CompanionTickerBand
          direction={-1}
          seedOffset={0}
          tagsZh={["发个微信", "自动排待办", "语音记事", "Mac", "iPhone", "iPad", "Watch"]}
          tagsEn={["Text WeChat", "Auto Tasks", "Voice Capture", "Mac", "iPhone", "iPad", "Watch"]}
        />
        <WeChatToPaperScrollScene />
        <CompanionTickerBand
          direction={1}
          seedOffset={7}
          tagsZh={["转动表盘专注", "灵动岛倒计时", "手表同步", "日间与夜间", "原生 120Hz", "iCloud 同步"]}
          tagsEn={["Focus Clock Dial", "Dynamic Island", "Watch Sync", "Day & Night", "Native 120Hz", "iCloud Sync"]}
        />
        <FocusDialStudioScene />
        <CompanionTickerBand
          direction={-1}
          seedOffset={14}
          tagsZh={["按名字生成形象", "16 种造型", "自由搭配穿搭", "摸头互动", "全端陪伴"]}
          tagsEn={["Name-Seeded Avatar", "16 Characters", "Custom Outfits", "Interactive Buddy", "Always With You"]}
        />
        <CharacterWorkshopWall />
        <CompanionTickerBand
          direction={1}
          dark
          seedOffset={19}
          tagsZh={["7 天免费试用", "¥6 一次买断", "无订阅", "Mac & iPhone 通用", "专属编号黑卡"]}
          tagsEn={["7-Day Free Trial", "¥6 One-Time", "No Subscription", "Mac & iPhone", "Numbered Black Card"]}
        />
        <ObsidianCollectorVault />
      </main>
    </div>
  );
}
