import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function TechSpecsPage() {
  return renderPublicStoryPage("tech-specs", "published");
}
