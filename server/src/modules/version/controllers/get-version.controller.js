import { readBuildInfo } from "../../../shared/build/build-info.js";

export function getVersionController() {
  return (_req, res) => {
    res.set("Cache-Control", "no-store");
    res.json({ success: true, data: readBuildInfo() });
  };
}
