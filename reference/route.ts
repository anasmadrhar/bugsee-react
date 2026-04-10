export const runtime = "nodejs";
import {NextRequest, NextResponse} from "next/server";
import JSZip from "jszip";

const APP_VERSION = process.env.APP_VERSION || '1.0.0';

const BUGSEE_API_URL = "https://api.bugsee.com";
const BUGSEE_APP_TOKEN = process.env.NEXT_PUBLIC_BUGSEE_APP_TOKEN ?? "b1320137-ccac-4eb7-bcfc-07b745779ab1";

const SEVERITY_MAP: Record<string, number> = {
    low: 1,
    medium: 2,
    high: 3,
    critical: 4,
    blocker: 5,
};


// Helper: POST JSON
async function postJson(url: string, data: any, headers: Record<string, string> = {}) {
    const res = await fetch(url, {
        method: "POST",
        headers: {"Content-Type": "application/json", ...headers},
        body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error(`POST ${url} failed: ${res.status}`);
    return res.json();
}

// Helper: Parse user-agent for platform/version/model
function parseUserAgent(ua: string | undefined) {
    if (!ua) return {platformType: "android", version: null, release_name: null, model: null, manufacturer: null};

    // iOS: iPhone/iPad/iPod — UA example:
    // Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) ...
    // Mozilla/5.0 (iPad; CPU OS 15_0 like Mac OS X) ...
    const iosMatch = ua.match(/(iPhone|iPad|iPod).*?CPU (?:iPhone )?OS ([\d_]+)/i);
    if (iosMatch) {
        const deviceClass = iosMatch[1]; // "iPhone" | "iPad" | "iPod"
        const version = iosMatch[2].replace(/_/g, ".");
        // Exact model (e.g. "iPhone 14 Pro") is never present in iOS UA strings.
        // Pass deviceInfo from the frontend to get a better value.
        return {platformType: "ios", version, release_name: version, model: deviceClass, manufacturer: "Apple"};
    }

    // Android: Mozilla/5.0 (Linux; Android 12; POCO M2 Pro) ...
    const androidMatch = ua.match(/Android ([\d.]+);? ([^;\)]+)?/i);
    if (androidMatch) {
        const version = androidMatch[1] || null;
        let model: string | null = androidMatch[2] ? androidMatch[2].trim() : null;
        let manufacturer: string | null = null;
        if (model) {
            const brands = ["Xiaomi", "POCO", "Samsung", "OnePlus", "Google", "Huawei", "Oppo", "Vivo", "Realme", "Sony", "Nokia", "Motorola"];
            for (const b of brands) {
                if (model.toLowerCase().includes(b.toLowerCase())) {
                    manufacturer = b;
                    break;
                }
            }
        }
        return {platformType: "android", version, release_name: version, model, manufacturer};
    }

    return {platformType: "android", version: null, release_name: null, model: null, manufacturer: null};
}

// deviceInfo can be passed from the frontend to provide accurate values unavailable server-side.
// On Android Chrome: navigator.userAgentData.getHighEntropyValues(['model','platform','platformVersion'])
// On iOS Safari: userAgentData is not supported — only deviceClass ("iPhone"/"iPad") is extractable from UA.
// Frontend can also pass screen: { width, height, scale } from window.screen / window.devicePixelRatio.
type DeviceInfo = {
    model?: string;
    manufacturer?: string;
    screen?: { width?: number; height?: number; scale?: number };
};

// Helper: Build environment object from request
function buildEnvironment(req: NextRequest, deviceInfo?: DeviceInfo) {
    const ua = req.headers.get("user-agent") || "";
    const acceptLang = req.headers.get("accept-language") || "en-US";
    const tzOffset = -new Date().getTimezoneOffset();
    const locales = acceptLang.split(",").map(l => l.trim());
    const locale = locales[0] || "en_US";
    const locale_extended_info = {chosen_locales: locales, format_locale: locale, display_locale: locale};
    const {platformType, version, release_name, model: uaModel, manufacturer: uaManufacturer} = parseUserAgent(ua);

    // Frontend-provided values take precedence over UA-guessed values
    const model = deviceInfo?.model || uaModel || "unknown";
    const manufacturer = deviceInfo?.manufacturer || uaManufacturer || "unknown";
    const screenWidth = deviceInfo?.screen?.width ?? 390;
    const screenHeight = deviceInfo?.screen?.height ?? 844;
    const screenScale = deviceInfo?.screen?.scale ?? 3;

    return {
        platform: {
            type: platformType || "android",
            version: version || "26",
            release_name: release_name || "26",
            jailbreak: false,
            utc_offset: tzOffset,
            disk_total: 61035,
            disk_free: 27045,
            locale,
            locale_extended_info,
            supported_abis: ["arm64-v8a", "armeabi-v7a", "armeabi"],
        },
        hardware: {
            manufacturer,
            model,
            model_name: model,
            android_id: '700c72bcfd09e9fc',
            device_id: 'c3e65c89-f0e4-3694-8417-d55e6d549caa',
            device_id2: 'b7178e61-4962-3c2f-b3dd-e3ac5997c171',
            device_id3: '068e1896-d8ab-31ba-8d8b-a8b45a2f0dbc',
            name: model,
            battery: 100,
            charging: true,
            carrier: {
                type: 'mobile',
                status: 'no_internet',
                mcc: '405',
                mnc: '869',
                name: 'JIO 4G',
                network_country_code: 'in',
                sim_country_code: 'in',
                phone_type: 'gsm'
            },
            screen: {
                width: screenWidth,
                height: screenHeight,
                scale: screenScale,
                xdpi: Math.round(screenWidth * screenScale),
                ydpi: Math.round(screenHeight * screenScale),
                density: screenScale,
                density_dpi: Math.round(160 * screenScale),
                scaled_density: screenScale,
                density_dpi_name: `${Math.round(160 * screenScale)}dpi`,
            },
            screens: [],
        },
        app: {
            package_id: 'fdfd.chat',
            version: APP_VERSION || '1.0.0',
            build: '1',
            installer: 'com.android.vending',
            debuggable: true,
            debugger_attached: false,
            instant: false,
            locale: 'en_US',
            build_type: 'debug',
            debug: true,
            conflicts: [],
            android_sdk: {
                target_sdk_version: '35',
                min_sdk_version: '24'
            }
        },
        sdk: {
            build: 'b576bfea',
            version: '6.0.0',
            options: {
                ShakeToReport: true,
                VideoMode: 'V2',
                ReportLabelsEnabled: true,
                BugseeReportPrioritySelector: true
            }
        }
    };
}

export async function POST(request: NextRequest, {params}: { params: Promise<{ path: string[] }> }) {
    try {
        console.log('[Bugsee proxy] POST handler entered');
        // Use params if needed, but do not await
        // const { path } = await params; // Not needed

        const body = await request.json();
        console.log('[Bugsee proxy] Body parsed:', Object.keys(body));

        // Expect: { manifest, logs, summary, description, severity, labels, deviceInfo?, screenshot? }
        // deviceInfo is optional — pass from frontend for accurate model/screen values:
        //   Android Chrome: navigator.userAgentData.getHighEntropyValues(['model','manufacturer'])
        //   All platforms:  { screen: { width: screen.width, height: screen.height, scale: devicePixelRatio } }
        // screenshot is optional base64-encoded WebP captured before the modal opened
        const {manifest, logs, summary, description, severity, labels, deviceInfo, screenshot, video, videoMimeType, videoWidth, videoHeight, videoFps, networkEvents, appVersion} = body;
        console.log('[Bugsee proxy] screenshot received:', screenshot ? `${(screenshot as string).length} chars` : 'null');
        console.log('[Bugsee proxy] video received:', video ? `${(video as string).length} chars (${videoMimeType})` : 'null');
        console.log('[Bugsee proxy] network events received:', networkEvents ? `${networkEvents.events?.length ?? 0} events` : 'null');
        if (!manifest || !logs) {
            console.log('[Bugsee proxy] Missing manifest or logs');
            return NextResponse.json({success: false, error: "Missing manifest or logs"}, {status: 400});
        }

        // 1. Create session
        const environment = buildEnvironment(request, deviceInfo);
        console.log('[Bugsee proxy] Environment built');
        const sessionRes = await postJson(
            `${BUGSEE_API_URL}/v2/sessions`,
            {
                app_token: BUGSEE_APP_TOKEN,
                environment,
            },
            {"X-Client-Type": "android"}
        );
        console.log('[Bugsee proxy] Session created', sessionRes);
        const accessToken = sessionRes.result?.access_token;
        if (!accessToken) throw new Error("No access_token from Bugsee session");

        // 2. Zip manifest.json, logs.json, and optionally screenshot.webp / video
        const screenshotBuffer = screenshot ? Buffer.from(screenshot as string, "base64") : null;
        const videoBuffer = video ? Buffer.from(video as string, "base64") : null;
        const resolvedVideoFilename = "finalVideo_0.mp4";

        // Build the manifest files array, injecting entries as needed
        const manifestFiles = [...(manifest.files ?? [])].filter(
            (f: any) => f.filename !== "screenshot.webp" && f.filename !== "finalVideo_0.mp4" && f.filename !== "finalVideo_0.webm" && f.filename !== "events.network.json"
        );
        if (screenshotBuffer) manifestFiles.push({name: "Screenshot", type: "screenshot", filename: "screenshot.webp"});
        if (networkEvents) manifestFiles.push({name: "Network Events", type: "network", filename: "events.network.json"});
        if (videoBuffer) manifestFiles.push({
            name: "Video",
            type: "video",
            filename: resolvedVideoFilename,
            video_attrs: {
                format: "bugseeVideo",
                width: (videoWidth as number) || 0,
                height: (videoHeight as number) || 0,
                frame_rate: (videoFps as number) || 1,
                vpadding: 0,
                hpadding: 0,
            },
        });
        const finalManifest = {...manifest, files: manifestFiles};

        const zip = new JSZip();
        zip.file("manifest.json", JSON.stringify(finalManifest));
        zip.file("logs.json", JSON.stringify(logs));
        if (screenshotBuffer) zip.file("screenshot.webp", screenshotBuffer);
        if (networkEvents) zip.file("events.network.json", JSON.stringify(networkEvents));
        if (videoBuffer) zip.file(resolvedVideoFilename, videoBuffer);
        const bundle = await zip.generateAsync({type: "uint8array"});
        console.log('[Bugsee proxy] Bundle zipped');

        // SHA256: hex uppercase for issue API, base64 for S3 header
        const crypto = await import("crypto");
        const bundleBuffer = Buffer.from(bundle);
        const hashHex = crypto.createHash("sha256").update(bundleBuffer).digest("hex").toUpperCase();
        const hashBase64 = crypto.createHash("sha256").update(bundleBuffer).digest("base64");
        console.log('[Bugsee proxy] SHA256 calculated');

        // 3. Create issue with correct bundle_size and bundle_sha256
        const createdOn = Date.now();
        const payload = {
            app_token: BUGSEE_APP_TOKEN,
            access_token: accessToken,
            type: "bug",
            environment,
            severity: typeof severity === "number" ? severity : (SEVERITY_MAP[severity] ?? 2),
            summary: summary ?? "",
            description: description ?? "",
            labels: labels ?? [],
            bundle_size: bundleBuffer.length,
            bundle_sha256: hashHex,
            created_on: createdOn,
        };
        console.log('[Bugsee proxy] Creating issue with payload:', JSON.stringify(payload));
        const issueRes = await postJson(
            `${BUGSEE_API_URL}/v2/issues`,
            payload,
            {"X-Client-Type": "android"}
        );
        console.log('[Bugsee proxy] Issue API response:', JSON.stringify(issueRes));
        const endpoint = issueRes.result?.endpoint;
        if (!endpoint) {
            console.error('[Bugsee proxy] Bugsee issue error:', JSON.stringify(issueRes));
            return NextResponse.json({
                success: false,
                error: 'No S3 endpoint from Bugsee issue',
                bugsee: issueRes
            }, {status: 502});
        }

        // 4. Upload to S3
        const uploadRes = await fetch(endpoint, {
            method: "PUT",
            headers: {
                "Content-Type": "",
                "x-amz-checksum-sha256": hashBase64,
                "Content-Length": bundleBuffer.length.toString(),
            },
            body: bundleBuffer,
        });
        console.log('[Bugsee proxy] S3 upload response:', uploadRes.status);
        if (!uploadRes.ok) throw new Error(`S3 upload failed: ${uploadRes.status}`);

        return NextResponse.json({success: true});
    } catch (error: any) {
        console.error("[Bugsee proxy] Error:", error);
        return NextResponse.json(
            {success: false, error: error?.message || "Failed to proxy request to Bugsee"},
            {status: 502},
        );
    }
}
