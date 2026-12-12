import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function HomePage() {
  return renderPublicStoryPage("home", "published");
}
