import { PANEL_WIDTH_CLASS, PanelRow } from "@/components/floating-nav/panel-row";
import { GitHubIcon, InstagramIcon, LinkedInIcon, XIcon } from "@/components/social-icons";
import { SOCIAL_LINKS, type SocialName } from "@/content/site";
import { cn } from "@/lib/utils";

const PANEL_NETWORKS = [
  { name: "github", icon: GitHubIcon },
  { name: "x", icon: XIcon },
  { name: "instagram", icon: InstagramIcon },
  { name: "linkedin", icon: LinkedInIcon },
] as const satisfies readonly { name: SocialName; icon: typeof GitHubIcon }[];

export function SocialPanel() {
  return (
    <div className={cn(PANEL_WIDTH_CLASS, "flex flex-col gap-0.5")}>
      {PANEL_NETWORKS.map(({ name, icon }) => {
        const social = SOCIAL_LINKS.find((link) => link.name === name);
        if (!social?.href) return null;
        return (
          <PanelRow key={name} icon={icon} href={social.href} isBrandIcon>
            {social.network}
          </PanelRow>
        );
      })}
    </div>
  );
}
