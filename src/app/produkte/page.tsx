import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function ProduktePage() {
  return renderPublicStoryPage("produkte", "published");
}
