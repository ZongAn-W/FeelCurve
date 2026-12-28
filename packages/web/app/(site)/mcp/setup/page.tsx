import { mcpPage, pageMetadata } from "@/lib/seo";
import { McpSetup } from "./McpSetup";

export const metadata = pageMetadata(mcpPage);

export default function SetupPage() {
  return <McpSetup />;
}
