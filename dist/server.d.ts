/**
 * Server-side helpers for proxying bug reports to the Bugsee API.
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
}
declare function createBugseeHandler(config: BugseeServerConfig): (request: Request) => Promise<Response>;
type ExpressRequest = {
    body: unknown;
};
type ExpressResponse = {
    status(code: number): ExpressResponse;
    json(data: unknown): void;
};
type ExpressNext = (err?: unknown) => void;
declare function createBugseeMiddleware(config: BugseeServerConfig): (req: ExpressRequest, res: ExpressResponse, _next: ExpressNext) => Promise<void>;

export { type BugseeServerConfig, createBugseeHandler, createBugseeMiddleware };
