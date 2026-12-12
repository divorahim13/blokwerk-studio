import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function BerlinHubPage() {
  return renderPublicStoryPage("tech-specs", "published");
}
