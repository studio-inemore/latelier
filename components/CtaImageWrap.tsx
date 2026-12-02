import { resolveImage } from "@/lib/images";
import CtaImage from "./CtaImage";

export default function CtaImageWrap() {
  return <CtaImage photo={resolveImage("atelier")} />;
}
