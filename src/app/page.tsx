import { SiteNav } from "@/components/SiteNav";
import { ScrollProgressBar } from "@/components/fx/ScrollProgressBar";
import { CompanionTickerBand } from "@/components/fx/CompanionTickerBand";
import { HeroAtelierShowcase } from "@/components/home/HeroAtelierShowcase";
import { BelowFoldHome } from "@/components/home/BelowFoldHome";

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
          tagsZh={["发个微信", "拍黑板识图", "自动排待办", "语音记事", "Mac", "iPhone", "iPad", "Watch"]}
          tagsEn={["Text WeChat", "Blackboard OCR", "Auto Tasks", "Voice Capture", "Mac", "iPhone", "iPad", "Watch"]}
        />
        <BelowFoldHome />
      </main>
    </div>
  );
}
