import { loadFont as sofia } from "@remotion/google-fonts/SofiaSans";
import { loadFont as plex } from "@remotion/google-fonts/IBMPlexMono";

// @remotion/google-fonts blocks rendering until the faces load, so no frame renders in a fallback font.
sofia("normal", { weights: ["400", "500", "600", "700", "800"], subsets: ["latin"] });
plex("normal", { weights: ["400", "500", "600"], subsets: ["latin"] });
