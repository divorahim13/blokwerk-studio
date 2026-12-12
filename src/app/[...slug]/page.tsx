import { renderPublicStoryPage } from "@/lib/renderPublicStory";

export const dynamic = "force-dynamic";

export default async function DynamicStoryPage(props: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await props.params;
  return renderPublicStoryPage(slug.join("/"), "published");
}
