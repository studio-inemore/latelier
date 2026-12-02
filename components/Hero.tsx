import { resolveImage } from "@/lib/images";
import HeroContent from "./HeroContent";

export default function Hero() {
  return <HeroContent photo={resolveImage("hero")} />;
}
