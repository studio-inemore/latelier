import { resolveImage } from "@/lib/images";
import CitationContent from "./CitationContent";

export default function Citation() {
  return <CitationContent photo={resolveImage("citation")} />;
}
