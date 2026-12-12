import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function LeistungenPage() {
  return renderPublicStoryPage("produkte", "published");
}
