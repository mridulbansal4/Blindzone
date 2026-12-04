import { scenariosIndex } from "Leaf.lspkg/Scenarios/decorator/ScenarioIndexDecorator"
import { ScenarioMetadata } from "Leaf.lspkg/Scenarios/scenario/ScenarioMetadata"
import { DC1_ShowBlindArea } from "./DC1_ShowBlindArea"
import { DC2_WalkInChime } from "./DC2_WalkInChime"
import { DC3_DriversEyes } from "./DC3_DriversEyes"
import { DC4_Reset } from "./DC4_Reset"
import { DC5_Load } from "./DC5_Load"
import { DC6_Height } from "./DC6_Height"
import { DC7_CardDims } from "./DC7_CardDims"
import { SHOT_DriversEyes } from "./ScreenshotDriversEyes"
import { SHOT_Load } from "./ScreenshotLoad"
import { SHOT_Zone } from "./ScreenshotStates"

/** One LEAF scenario per done criterion in devpost/design-brief.md. */
@component
export class LeafIndex extends BaseScriptComponent {
  @scenariosIndex
  static scenariosIndex: ScenarioMetadata[] = [
    { id: "DC1_ShowBlindArea", typename: DC1_ShowBlindArea.getTypeName() },
    { id: "DC2_WalkInChime", typename: DC2_WalkInChime.getTypeName() },
    { id: "DC3_DriversEyes", typename: DC3_DriversEyes.getTypeName() },
    { id: "DC4_Reset", typename: DC4_Reset.getTypeName() },
    { id: "DC5_Load", typename: DC5_Load.getTypeName() },
    { id: "DC6_Height", typename: DC6_Height.getTypeName() },
    { id: "DC7_CardDims", typename: DC7_CardDims.getTypeName() },
    // Screenshot helpers (not tests): leave the Lens in a state for docs/screens.
    { id: "SHOT_Zone", typename: SHOT_Zone.getTypeName() },
    { id: "SHOT_DriversEyes", typename: SHOT_DriversEyes.getTypeName() },
    { id: "SHOT_Load", typename: SHOT_Load.getTypeName() },
  ]
}
