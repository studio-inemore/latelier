import { resolveImage } from "@/lib/images";
import { liens } from "@/lib/socials";
import AproposContent from "./AproposContent";

export default function Apropos() {
  return <AproposContent photo={resolveImage("apropos")} liens={liens()} />;
}
