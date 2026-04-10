/**
 * Server-side helpers for proxying bug reports to the Bugsee API.
 *
 * The flow:
 *   1. POST /v2/sessions  → create session, get access_token
 *   2. Build ZIP bundle   → manifest.json + logs.json + screenshot + video + network events
 *   3. POST /v2/issues    → create issue with bundle_size + bundle_sha256, get S3 endpoint
 *   4. PUT  S3 endpoint   → upload the ZIP bundle
 *
 * Usage with Next.js App Router:
 *   // app/api/bugsee/report/route.ts
 *   import { createBugseeHandler } from "bugsee-react/server";
 *   export const POST = createBugseeHandler({ appToken: "YOUR_TOKEN" });
 *
 * Usage with Express:
 *   import { createBugseeMiddleware } from "bugsee-react/server";
 *   app.post("/api/bugsee/report", createBugseeMiddleware({ appToken: "YOUR_TOKEN" }));
 */
interface BugseeServerConfig {
    /** Bugsee app token */
    appToken: string;
    /** Bugsee API base URL (default: "https://api.bugsee.com") */
    apiUrl?: string;
    /** App package identifier (default: "app.bugsee.web") */
    appPackageId?: string;
    /** App version string sent in the environment (default: "1.0.0") */
    appVersion?: string;
}
declare function createBugseeHandler(config: BugseeServerConfig): (request: Request) => Promise<Response>;
type ExpressRequest = {
    body: unknown;
    headers: Record<string, string | string[] | undefined>;
    get(name: string): string | undefined;
};
type ExpressResponse = {
    status(code: number): ExpressResponse;
    json(data: unknown): void;
};
type ExpressNext = (err?: unknown) => void;
declare function createBugseeMiddleware(config: BugseeServerConfig): (req: ExpressRequest, res: ExpressResponse, _next: ExpressNext) => Promise<void>;

export { type BugseeServerConfig, createBugseeHandler, createBugseeMiddleware };
