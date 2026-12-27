import { isDemo } from "../config";
import { demoBackend } from "./demo";
import { liveBackend } from "./live";
import type { Backend } from "./types";

export const backend: Backend = isDemo ? demoBackend : liveBackend;
export * from "./types";
