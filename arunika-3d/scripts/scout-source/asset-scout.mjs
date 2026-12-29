var __defProp = Object.defineProperty;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __esm = (fn, res, err) => function __init() {
  if (err) throw err[0];
  try {
    return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
  } catch (e) {
    throw err = [e], e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
function invariant(condition, message, code = "INVALID_ARGUMENT") {
  if (!condition) throw new AssetError(message, { code });
}
function integer(value, name, minimum = 1, maximum = Number.MAX_SAFE_INTEGER) {
  invariant(Number.isSafeInteger(value) && value >= minimum && value <= maximum, `${name} must be an integer in ${minimum}..${maximum}`);
  return value;
}
function errorData(error) {
  return error instanceof AssetError ? error.toJSON() : { code: error.code ?? "INTERNAL_ERROR", message: "Operation failed" };
}
var AssetError;
var init_errors = __esm({
  "src/core/errors.js"() {
    AssetError = class extends Error {
      constructor(message, { code = "ASSET_ERROR", status, provider, retryAfterMs } = {}) {
        super(message);
        this.name = "AssetError";
        Object.assign(this, { code, status, provider, retryAfterMs });
      }
      toJSON() {
        return { name: this.name, message: this.message, code: this.code, status: this.status, provider: this.provider, retryAfterMs: this.retryAfterMs };
      }
    };
  }
});
var http_exports = {};
__export(http_exports, {
  AnonymousHttp: () => AnonymousHttp,
  publicUrl: () => publicUrl,
  retryDelay: () => retryDelay
});
import axios from "axios";
import { setTimeout as delay } from "node:timers/promises";
function publicUrl(value, hosts) {
  let url;
  try {
    url = new URL(value);
  } catch {
    throw new AssetError("Invalid URL", { code: "UNSAFE_URL" });
  }
  invariant(url.protocol === "https:" && !url.username && !url.password && !url.port, "Only public HTTPS URLs without credentials are supported", "UNSAFE_URL");
  invariant(hosts.some((host) => url.hostname === host || host.startsWith("*.") && url.hostname.endsWith(host.slice(1)) && url.hostname !== host.slice(2)), `Unexpected host: ${url.hostname}`, "UNSAFE_URL");
  return url;
}
function retryDelay(headers) {
  const value = headers?.["retry-after"];
  if (value === void 0) return void 0;
  const number = Number(value);
  if (Number.isFinite(number)) return Math.max(0, number * 1e3);
  const date = Date.parse(value);
  return Number.isFinite(date) ? Math.max(0, date - Date.now()) : void 0;
}
var RETRY_STATUSES, RETRY_CODES, AnonymousHttp;
var init_http = __esm({
  "src/core/http.js"() {
    init_errors();
    RETRY_STATUSES = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
    RETRY_CODES = /* @__PURE__ */ new Set(["ECONNRESET", "ETIMEDOUT", "ECONNABORTED", "EAI_AGAIN"]);
    AnonymousHttp = class {
      #client;
      #queues = /* @__PURE__ */ new Map();
      #next = /* @__PURE__ */ new Map();
      #cache = /* @__PURE__ */ new Map();
      constructor({ timeoutMs = 0, retries = 3, minIntervalMs = 350, maxRetryDelayMs = Infinity, cacheTtlMs = 3e5, maxCacheEntries = 100, adapter } = {}) {
        this.timeoutMs = integer(timeoutMs, "timeoutMs", 0);
        this.retries = integer(retries, "retries", 0, 10);
        this.minIntervalMs = integer(minIntervalMs, "minIntervalMs", 0);
        this.maxRetryDelayMs = maxRetryDelayMs === Infinity ? Infinity : integer(maxRetryDelayMs, "maxRetryDelayMs", 0);
        this.cacheTtlMs = integer(cacheTtlMs, "cacheTtlMs", 0);
        this.maxCacheEntries = integer(maxCacheEntries, "maxCacheEntries", 0);
        this.#client = axios.create({ timeout: timeoutMs, maxContentLength: -1, maxBodyLength: -1, maxRedirects: 10, headers: { "User-Agent": "AssetScout-NoAuth/1.0 (multi-platform asset discovery)", Accept: "application/json" }, ...adapter ? { adapter } : {} });
        this.#client.interceptors.request.use((config) => {
          for (const header of ["Authorization", "Cookie", "X-Api-Key", "X-Auth-Token"]) config.headers.delete(header);
          return config;
        });
      }
      clearCache() {
        this.#cache.clear();
      }
      async #pace(host, signal) {
        const task = (this.#queues.get(host) ?? Promise.resolve()).then(async () => {
          signal?.throwIfAborted();
          const wait = (this.#next.get(host) ?? 0) - Date.now();
          if (wait > 0) await delay(wait, void 0, { signal });
          this.#next.set(host, Date.now() + this.minIntervalMs);
        });
        this.#queues.set(host, task.catch(() => {
        }));
        return task;
      }
      async response(value, { hosts, params, signal, responseType = "json", cache = responseType !== "stream", method = "GET", data, referer } = {}) {
        const url = publicUrl(value, hosts);
        for (const [key, entry] of Object.entries(params ?? {})) if (entry !== void 0 && entry !== null) url.searchParams.set(key, String(entry));
        invariant(["GET", "POST"].includes(method), "Unsupported HTTP method");
        const cacheKey = `${responseType}:${url.href}`;
        const hit = this.#cache.get(cacheKey);
        signal?.throwIfAborted();
        if (cache && method === "GET" && hit?.expires > Date.now()) return structuredClone(hit.response);
        for (let attempt = 0; ; attempt++) {
          try {
            await this.#pace(url.hostname, signal);
            const result = await this.#client.request({
              method,
              url: url.href,
              data,
              signal,
              responseType,
              headers: { Accept: responseType === "json" ? "application/json" : responseType === "stream" ? "*/*" : "text/html,text/plain", ...responseType === "stream" ? { "Accept-Encoding": "identity" } : {}, ...referer ? { Referer: publicUrl(referer, hosts).href } : {} },
              beforeRedirect: (request) => publicUrl(`${request.protocol}//${request.hostname}${request.port ? ":" + request.port : ""}${request.path}`, hosts),
              transitional: { silentJSONParsing: false }
            });
            invariant(result.status !== 202, "Remote server returned a challenge page", "CHALLENGE_REQUIRED");
            if (responseType === "json") invariant(result.data !== null && typeof result.data === "object", "Expected JSON from provider", "RESPONSE_CHANGED");
            const response = { data: result.data, status: result.status, headers: result.headers.toJSON() };
            if (cache && method === "GET" && this.maxCacheEntries > 0) {
              while (this.#cache.size >= this.maxCacheEntries) this.#cache.delete(this.#cache.keys().next().value);
              this.#cache.set(cacheKey, { expires: Date.now() + this.cacheTtlMs, response: structuredClone(response) });
            }
            return response;
          } catch (error) {
            if (responseType === "stream") error.response?.data?.destroy?.();
            if (error instanceof AssetError) throw error;
            if (signal?.aborted || error.code === "ERR_CANCELED" || error.name === "AbortError") throw new AssetError("Request cancelled", { code: "ABORTED" });
            const status = error.response?.status;
            const wait = retryDelay(error.response?.headers) ?? Math.round(500 * 2 ** attempt + Math.random() * 150);
            const retryable = method === "GET" && (RETRY_STATUSES.has(status) || RETRY_CODES.has(error.code));
            const message = status === 401 ? "Provider requires an account for this operation" : status === 403 ? "Provider denied this request" : status === 429 ? "Provider rate limit reached" : status ? `Provider returned HTTP ${status}` : "Network request failed";
            const wrapped = new AssetError(message, { code: status ? `HTTP_${status}` : error.code ?? "NETWORK_ERROR", status, retryAfterMs: status === 429 ? wait : void 0 });
            if (retryable) this.#next.set(url.hostname, Math.max(this.#next.get(url.hostname) ?? 0, Date.now() + wait));
            if (!retryable || attempt >= this.retries || wait > this.maxRetryDelayMs) throw wrapped;
            try {
              await delay(wait, void 0, { signal });
            } catch {
              throw new AssetError("Request cancelled", { code: "ABORTED" });
            }
          }
        }
      }
      async json(url, options) {
        return (await this.response(url, options)).data;
      }
      async text(url, options) {
        return (await this.response(url, { ...options, responseType: "text" })).data;
      }
    };
  }
});
var model_exports = {};
__export(model_exports, {
  CC0: () => CC0,
  asset: () => asset,
  matches: () => matches,
  page: () => page,
  relativeFile: () => relativeFile,
  safeId: () => safeId,
  selectVariant: () => selectVariant,
  urlFilename: () => urlFilename,
  variant: () => variant
});
import { posix } from "node:path";
function khronosId(name) {
  invariant(typeof name === "string" && !/[\\/]/.test(name), "Invalid model name");
  relativeFile(name);
  return safeId(/^[a-zA-Z0-9][a-zA-Z0-9_.-]*$/.test(name) && !name.startsWith("encoded_")
    ? name : "encoded_" + Buffer.from(name).toString("hex"));
}
function safeId(value) {
  invariant(typeof value === "string" && /^[a-zA-Z0-9][a-zA-Z0-9_.-]{0,180}$/.test(value) && value !== "." && value !== "..", "Invalid asset identifier");
  return value;
}
function relativeFile(value) {
  invariant(typeof value === "string" && value.length > 0 && !/[\\\x00-\x1f<>:"|?*]/.test(value) && !value.startsWith("/") && !value.split("/").some((part) => part === ".." || part === "." || !part || /[. ]$/.test(part)), "Unsafe file path", "UNSAFE_PATH");
  return posix.normalize(value);
}
function urlFilename(value) {
  const url = new URL(value);
  return relativeFile(decodeURIComponent(url.pathname.split("/").at(-1)));
}
function asset(provider, id, fields = {}) {
  safeId(id);
  const base = { provider, id, ref: `${provider}:${id}`, name: id, kind: "model", url: null, description: "", thumbnail: null, preview: null, license: null, authors: [], tags: [], formats: [], download: { mode: "unknown", reason: "Resolve asset details for availability" } };
  return { ...base, ...fields };
}
function matches(text, query) {
  const normalized = String(text).toLowerCase();
  return String(query).trim().toLowerCase().split(/\s+/).filter(Boolean).every((word) => normalized.includes(word));
}
function page(results, { total = results.length, next = null, ...metadata } = {}) {
  return { results, total, next, ...metadata };
}
function variant(id, format, url, fields = {}) {
  return { id, format: format.toLowerCase(), url, files: [{ path: urlFilename(url), url, role: "model" }], ...fields };
}
function selectVariant(variants, { variant: wanted, format, resolution } = {}) {
  const candidates = variants.filter((item) => (!wanted || item.id === wanted) && (!format || item.format.toLowerCase() === format.toLowerCase()) && (!resolution || String(item.resolution).toLowerCase() === resolution.toLowerCase()));
  invariant(candidates.length, `No matching downloadable variant. Available: ${variants.map((item) => item.id).join(", ") || "none"}`, "FORMAT_UNAVAILABLE");
  const preference = ["glb", "gltf", "blend", "fbx", "obj", "stl", "zip", "usd"];
  return [...candidates].sort((first, second) => {
    const firstRank = preference.indexOf(first.format);
    const secondRank = preference.indexOf(second.format);
    return (firstRank < 0 ? 99 : firstRank) - (secondRank < 0 ? 99 : secondRank) || (first.size ?? Infinity) - (second.size ?? Infinity);
  })[0];
}
var CC0;
var init_model = __esm({
  "src/core/model.js"() {
    init_errors();
    CC0 = Object.freeze({ id: "CC0-1.0", url: "https://creativecommons.org/publicdomain/zero/1.0/", attributionRequired: false });
  }
});
var endpoints_default;
var init_endpoints = __esm({
  "src/endpoints.json"() {
    endpoints_default = {
      source: "https://docs.sketchfab.com/data-api/v3/swagger.json",
      checkedAt: "2026-12-26T17:04:52.883Z",
      apiOrigin: "https://api.sketchfab.com",
      endpoints: {
        searchAll: {
          path: "/v3/search",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              in: "query",
              name: "q"
            }
          ]
        },
        searchModels: {
          path: "/v3/search",
          fixedQuery: {
            type: "models"
          },
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              in: "query",
              name: "q"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "user"
            },
            {
              in: "query",
              required: false,
              type: "array",
              name: "tags"
            },
            {
              in: "query",
              required: false,
              type: "array",
              name: "categories"
            },
            {
              required: false,
              in: "query",
              enum: [
                1,
                7,
                31
              ],
              type: "integer",
              name: "date"
            },
            {
              required: false,
              type: "boolean",
              name: "downloadable",
              in: "query"
            },
            {
              required: false,
              type: "boolean",
              name: "animated",
              in: "query"
            },
            {
              required: false,
              type: "boolean",
              name: "staffpicked",
              in: "query"
            },
            {
              required: false,
              type: "boolean",
              name: "sound",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              in: "query",
              name: "min_face_count"
            },
            {
              required: false,
              type: "integer",
              in: "query",
              name: "max_face_count"
            },
            {
              required: false,
              in: "query",
              enum: [
                "false",
                "true",
                "metalness",
                "specular"
              ],
              type: "string",
              name: "pbr_type"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "rigged"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "collection"
            },
            {
              required: false,
              in: "query",
              enum: [
                "likeCount",
                "-likeCount",
                "viewCount",
                "-viewCount",
                "publishedAt",
                "-publishedAt",
                "processedAt",
                "-processedAt"
              ],
              type: "string",
              name: "sort_by"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "file_format"
            },
            {
              required: false,
              type: "string",
              name: "license",
              enum: [
                "by",
                "by-sa",
                "by-nd",
                "by-nc",
                "by-nc-sa",
                "by-nc-nd",
                "cc0",
                "ed",
                "st"
              ],
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "max_uv_layer_count",
              in: "query"
            },
            {
              required: false,
              type: "string",
              name: "available_archive_type",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_size",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_face_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_vertex_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_texture_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_texture_max_resolution",
              in: "query"
            },
            {
              in: "query",
              default: false,
              required: false,
              type: "boolean",
              name: "archives_flavours"
            },
            {
              required: false,
              in: "query",
              enum: [
                "pending",
                "processing",
                "succeeded",
                "failed"
              ],
              type: "string",
              name: "processing_status"
            }
          ]
        },
        searchCollections: {
          path: "/v3/search",
          fixedQuery: {
            type: "collections"
          },
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              name: "q",
              in: "query"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "user"
            },
            {
              required: false,
              in: "query",
              enum: [
                1,
                7,
                31
              ],
              type: "integer",
              name: "date"
            },
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "createdAt",
                "-createdAt",
                "modelCount",
                "subscriberCount"
              ],
              in: "query"
            }
          ]
        },
        searchUsers: {
          path: "/v3/search",
          fixedQuery: {
            type: "users"
          },
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              in: "query",
              name: "q"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "username"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "location"
            },
            {
              required: false,
              in: "query",
              enum: [
                "free",
                "pro",
                "biz"
              ],
              type: "string",
              name: "account"
            },
            {
              name: "skills",
              in: "query",
              required: false,
              type: "array",
              collectionFormat: "multi"
            },
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "followerCount",
                "-followerCount",
                "modelCount",
                "-modelCount",
                "username"
              ],
              in: "query"
            }
          ]
        },
        models: {
          path: "/v3/models",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              in: "query",
              enum: [
                "createdAt",
                "-createdAt",
                "viewCount",
                "-viewCount",
                "likedAt",
                "-likedAt"
              ],
              type: "string",
              name: "sort_by"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "user"
            },
            {
              name: "tags",
              in: "query",
              required: false,
              type: "array",
              collectionFormat: "multi"
            },
            {
              name: "categories",
              in: "query",
              required: false,
              type: "array",
              collectionFormat: "multi"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "liked_by"
            },
            {
              required: false,
              type: "integer",
              name: "max_face_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "max_vertex_count",
              in: "query"
            },
            {
              in: "query",
              required: false,
              type: "string",
              name: "published_since"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "staffpicked"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "downloadable"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "animated"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "has_sound"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "restricted"
            },
            {
              in: "query",
              default: false,
              required: false,
              type: "boolean",
              name: "archives_flavours"
            },
            {
              required: false,
              type: "string",
              name: "available_archive_type",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_size",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_face_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_vertex_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_max_texture_count",
              in: "query"
            },
            {
              required: false,
              type: "integer",
              name: "archives_texture_max_resolution",
              in: "query"
            }
          ]
        },
        model: {
          path: "/v3/models/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        downloadInfo: {
          path: "/v3/models/{uid}/download",
          fixedQuery: {},
          auth: true,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        collections: {
          path: "/v3/collections",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              in: "query",
              name: "user"
            },
            {
              in: "query",
              required: false,
              type: "array",
              name: "uids"
            },
            {
              in: "query",
              required: false,
              type: "string",
              name: "created_since"
            },
            {
              required: false,
              type: "boolean",
              in: "query",
              name: "restricted"
            },
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "createdAt",
                "-createdAt",
                "subscriberCount",
                "-subscriberCount"
              ],
              in: "query"
            }
          ]
        },
        collection: {
          path: "/v3/collections/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        collectionModels: {
          path: "/v3/collections/{uid}/models",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            },
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "createdAt",
                "-createdAt",
                "collectedAt",
                "-collectedAt"
              ],
              in: "query"
            }
          ]
        },
        collectionThumbnails: {
          path: "/v3/collections/thumbnails",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              name: "uids",
              in: "query",
              required: true,
              type: "array",
              collectionFormat: "multi"
            }
          ]
        },
        categories: {
          path: "/v3/categories",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "slug",
                "-slug"
              ],
              in: "query"
            }
          ]
        },
        category: {
          path: "/v3/categories/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        tags: {
          path: "/v3/tags",
          fixedQuery: {},
          auth: false,
          parameters: []
        },
        tag: {
          path: "/v3/tags/{slug}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "slug"
            }
          ]
        },
        licenses: {
          path: "/v3/licenses",
          fixedQuery: {},
          auth: false,
          parameters: []
        },
        license: {
          path: "/v3/licences/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        users: {
          path: "/v3/users",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              type: "string",
              name: "sort_by",
              enum: [
                "dateJoined",
                "-dateJoined",
                "followerCount",
                "-followerCount",
                "modelCount",
                "-modelCount"
              ],
              in: "query"
            },
            {
              required: false,
              type: "string",
              name: "account",
              enum: [
                "free",
                "pro",
                "biz"
              ],
              in: "query"
            }
          ]
        },
        user: {
          path: "/v3/users/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        followers: {
          path: "/v3/users/{uid}/followers",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        followings: {
          path: "/v3/users/{uid}/followings",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        avatar: {
          path: "/v3/avatars/{uid}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "uid"
            }
          ]
        },
        comments: {
          path: "/v3/comments",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: false,
              in: "query",
              enum: [
                "createdAt",
                "-createdAt"
              ],
              type: "string",
              name: "sort_by"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "model"
            },
            {
              required: false,
              type: "string",
              in: "query",
              name: "user"
            }
          ]
        },
        skills: {
          path: "/v3/skills",
          fixedQuery: {},
          auth: false,
          parameters: []
        },
        skill: {
          path: "/v3/skills/{slug}",
          fixedQuery: {},
          auth: false,
          parameters: [
            {
              required: true,
              type: "string",
              in: "path",
              name: "slug"
            }
          ]
        }
      }
    };
  }
});
var client_exports = {};
__export(client_exports, {
  SketchfabClient: () => SketchfabClient,
  SketchfabError: () => SketchfabError,
  extractPublicPrefetch: () => extractPublicPrefetch,
  modelUid: () => modelUid,
  summarizeModel: () => summarizeModel
});
import axios2 from "axios";
import { setTimeout as delay2 } from "node:timers/promises";
function invalid(message) {
  return new SketchfabError(message, { code: "INVALID_ARGUMENT" });
}
function integer2(value, name, minimum, maximum = Number.MAX_SAFE_INTEGER) {
  if (!Number.isSafeInteger(value) || value < minimum || value > maximum) throw invalid(`${name} must be an integer between ${minimum} and ${maximum}`);
  return value;
}
function segment(value, name) {
  if (typeof value !== "string" || !/^[a-zA-Z0-9_@.-]+$/.test(value) || value === "." || value === "..") throw invalid(`Invalid ${name}`);
  return encodeURIComponent(value);
}
function modelUid(input) {
  if (typeof input !== "string") throw invalid("Model must be a UID or Sketchfab model URL");
  if (/^[a-zA-Z0-9]{20,64}$/.test(input)) return input;
  let parsed;
  try {
    parsed = new URL(input);
  } catch {
    throw invalid("Invalid model UID or URL");
  }
  if (!["sketchfab.com", "www.sketchfab.com"].includes(parsed.hostname) || parsed.protocol !== "https:" || parsed.username || parsed.password || parsed.port) throw invalid("Model URL must use https://sketchfab.com");
  const match = parsed.pathname.match(/^\/models\/([a-zA-Z0-9]{20,64})(?:\/embed)?\/?$/) ?? parsed.pathname.match(/^\/3d-models\/[^/]*-([a-fA-F0-9]{32})\/?$/);
  if (!match) throw invalid("Cannot extract model UID from URL");
  return match[1];
}
function validateQuery(entry, query, paginated) {
  const definitions = new Map(entry.parameters.filter((parameter) => parameter.in === "query").map((parameter) => [parameter.name, parameter]));
  if (paginated) {
    definitions.set("count", { type: "integer", minimum: 1, maximum: 24 });
    definitions.set("cursor", { type: "string" });
  }
  const output = new URLSearchParams(entry.fixedQuery);
  for (const [name, value] of Object.entries(query)) {
    if (value === void 0 || value === null) continue;
    const parameter = definitions.get(name);
    if (!parameter) throw invalid(`Unsupported filter "${name}" for ${entry.path}`);
    if (parameter.type === "integer") integer2(value, name, parameter.minimum ?? 0, parameter.maximum);
    if (parameter.type === "boolean" && typeof value !== "boolean") throw invalid(`${name} must be boolean`);
    if (parameter.type === "string" && typeof value !== "string") throw invalid(`${name} must be a string`);
    if (parameter.enum && !parameter.enum.includes(value)) throw invalid(`${name} must be one of: ${parameter.enum.join(", ")}`);
    if (parameter.type === "array") {
      const values = Array.isArray(value) ? value : typeof value === "string" ? value.split(",") : null;
      if (!values || values.some((item) => typeof item !== "string" || !item.trim())) throw invalid(`${name} must contain non-empty strings`);
      if (parameter.collectionFormat === "multi") values.forEach((item) => output.append(name, item));
      else if (values.length) output.set(name, values.join(","));
    } else output.set(name, String(value));
  }
  for (const [name, parameter] of definitions) {
    if (parameter.required && !output.has(name)) throw invalid(`Missing required filter: ${name}`);
  }
  return output;
}
function retryAfter(headers) {
  const value = headers?.["retry-after"];
  if (value === void 0) return void 0;
  const seconds = Number(value);
  if (Number.isFinite(seconds)) return Math.max(0, seconds * 1e3);
  const date = Date.parse(value);
  return Number.isNaN(date) ? void 0 : Math.max(0, date - Date.now());
}
function httpError(error, endpoint) {
  if (error instanceof SketchfabError) return error;
  const status = error.response?.status;
  const messages = {
    400: "Invalid request or model is not downloadable",
    401: "Missing or invalid Sketchfab credentials",
    403: "Sketchfab denied access to this resource",
    404: "Sketchfab resource not found",
    429: "Sketchfab rate limit reached"
  };
  const cancelled = error.code === "ERR_CANCELED" || error.name === "AbortError";
  return new SketchfabError(cancelled ? "Request cancelled" : messages[status] ?? (status ? `Sketchfab returned HTTP ${status}` : "Network request failed"), {
    code: cancelled ? "ABORTED" : status ? `HTTP_${status}` : error.code ?? "NETWORK_ERROR",
    status,
    endpoint,
    retryAfterMs: retryAfter(error.response?.headers)
  });
}
function summarizeModel(model) {
  const thumbnails = model.thumbnails?.images ?? [];
  const thumbnail = [...thumbnails].sort((first, second) => (second.width ?? 0) - (first.width ?? 0))[0]?.url ?? null;
  return {
    uid: model.uid,
    name: model.name,
    url: model.viewerUrl ?? `${SITE}/models/${model.uid}`,
    embedUrl: model.embedUrl ?? `${SITE}/models/${model.uid}/embed`,
    author: { username: model.user?.username ?? null, name: model.user?.displayName ?? null, url: model.user?.profileUrl ?? null },
    downloadable: model.isDownloadable === true,
    license: model.license ?? null,
    thumbnail,
    faces: model.faceCount ?? null,
    vertices: model.vertexCount ?? null,
    animations: model.animationCount ?? 0,
    likes: model.likeCount ?? 0,
    views: model.viewCount ?? 0,
    publishedAt: model.publishedAt ?? null,
    tags: (model.tags ?? []).map((tag) => tag.slug ?? tag.name),
    archives: model.archives ?? {},
    attribution: `"${model.name}" (${model.viewerUrl ?? `${SITE}/models/${model.uid}`}) by ${model.user?.displayName ?? model.user?.username ?? "Unknown author"}${model.user?.profileUrl ? ` (${model.user.profileUrl})` : ""}; license: ${model.license?.label ?? "not supplied"}${model.license?.url ? ` (${model.license.url})` : ""}.`
  };
}
function extractPublicPrefetch(html) {
  const block = html.match(/<div\b[^>]*\bid=["']js-dom-data-prefetched-data["'][^>]*>\s*<!--([\s\S]*?)-->/i);
  if (!block) throw new SketchfabError("Website did not provide public prefetched data; it may be a challenge page", { code: "WEBSITE_UNAVAILABLE" });
  const entities = { quot: '"', apos: "'", amp: "&", lt: "<", gt: ">" };
  const decoded = block[1].replace(/&(#x[0-9a-f]+|#\d+|quot|apos|amp|lt|gt);/gi, (match, entity) => {
    if (entity.startsWith("#")) return String.fromCodePoint(entity[1].toLowerCase() === "x" ? parseInt(entity.slice(2), 16) : parseInt(entity.slice(1), 10));
    return entities[entity.toLowerCase()];
  });
  let data;
  try {
    data = JSON.parse(decoded);
  } catch {
    throw new SketchfabError("Website prefetched JSON changed format", { code: "WEBSITE_FORMAT_CHANGED" });
  }
  return Object.fromEntries(Object.entries(data).filter(([path]) => /^\/i\/(search|models|categories|licenses|collections|tags|skills|avatars)(\/|\?|$)/.test(path)));
}
var API, SITE, RETRY_STATUS, RETRY_CODES2, LISTS, SITE_PAGES, SketchfabError, SketchfabClient;
var init_client = __esm({
  "src/client.js"() {
    init_endpoints();
    API = "https://api.sketchfab.com";
    SITE = "https://sketchfab.com";
    RETRY_STATUS = /* @__PURE__ */ new Set([429, 500, 502, 503, 504]);
    RETRY_CODES2 = /* @__PURE__ */ new Set(["ECONNABORTED", "ETIMEDOUT", "ECONNRESET", "EAI_AGAIN"]);
    LISTS = /* @__PURE__ */ new Set(["searchAll", "searchModels", "searchCollections", "searchUsers", "models", "collections", "collectionModels", "collectionThumbnails", "categories", "tags", "licenses", "users", "followers", "followings", "comments", "skills"]);
    SITE_PAGES = {
      home: "/",
      popular: "/3d-models/popular",
      staffPicks: "/3d-models/staffpicks",
      latest: "/3d-models",
      downloadable: "/3d-models?features=downloadable",
      search: "/search?type=models",
      collections: "/collections"
    };
    SketchfabError = class extends Error {
      constructor(message, { code = "SKETCHFAB_ERROR", status, endpoint, retryAfterMs } = {}) {
        super(message);
        this.name = "SketchfabError";
        Object.assign(this, { code, status, endpoint, retryAfterMs });
      }
      toJSON() {
        return { name: this.name, message: this.message, code: this.code, status: this.status, endpoint: this.endpoint, retryAfterMs: this.retryAfterMs };
      }
    };
    SketchfabClient = class {
      #http;
      #queue = Promise.resolve();
      #nextAt = 0;
      constructor({ timeoutMs = 0, retries = 3, minIntervalMs = 300, maxRetryDelayMs = Infinity, adapter } = {}) {
        this.timeoutMs = integer2(timeoutMs, "timeoutMs", 0);
        this.retries = integer2(retries, "retries", 0, 10);
        this.minIntervalMs = integer2(minIntervalMs, "minIntervalMs", 0);
        this.maxRetryDelayMs = maxRetryDelayMs === Infinity ? Infinity : integer2(maxRetryDelayMs, "maxRetryDelayMs", 0);
        const defaults = { timeout: timeoutMs, maxRedirects: 0, maxContentLength: -1, maxBodyLength: -1, headers: { Accept: "application/json", "User-Agent": "AssetScout-NoAuth/1.0" }, ...adapter ? { adapter } : {} };
        this.#http = axios2.create(defaults);
      }
      async #throttle(signal) {
        const task = this.#queue.then(async () => {
          signal?.throwIfAborted();
          const wait = this.#nextAt - Date.now();
          if (wait > 0) await delay2(wait, void 0, { signal });
          this.#nextAt = Date.now() + this.minIntervalMs;
        });
        this.#queue = task.catch(() => {
        });
        return task;
      }
      async #get(url, { signal, text = false } = {}) {
        const parsed = new URL(url);
        const endpoint = parsed.origin + parsed.pathname;
        for (let attempt = 0; ; attempt++) {
          try {
            await this.#throttle(signal);
            const response = await this.#http.get(parsed.href, {
              signal,
              responseType: text ? "text" : "json",
              headers: {},
              transitional: { silentJSONParsing: false }
            });
            if (response.status === 202 || !text && (typeof response.data !== "object" || response.data === null)) throw new SketchfabError("Sketchfab returned a challenge or unexpected response", { code: "UNEXPECTED_RESPONSE", status: response.status, endpoint });
            return response.data;
          } catch (error) {
            const wrapped = httpError(error, endpoint);
            const canRetry = RETRY_STATUS.has(wrapped.status) || RETRY_CODES2.has(wrapped.code);
            if (!canRetry || attempt >= this.retries || signal?.aborted) throw wrapped;
            const wait = wrapped.retryAfterMs ?? Math.round(500 * 2 ** attempt + Math.random() * 250);
            this.#nextAt = Math.max(this.#nextAt, Date.now() + wait);
            if (wait > this.maxRetryDelayMs) throw wrapped;
            try {
              await delay2(wait, void 0, { signal });
            } catch (abort) {
              throw httpError(abort, endpoint);
            }
          }
        }
      }
      buildUrl(name, { path = {}, query = {} } = {}) {
        const entry = endpoints_default.endpoints[name];
        if (!entry) throw invalid(`Unknown endpoint: ${name}`);
        let pathname = entry.path;
        const expectedPaths = entry.parameters.filter((parameter) => parameter.in === "path");
        for (const key of Object.keys(path)) if (!expectedPaths.some((parameter) => parameter.name === key)) throw invalid(`Unsupported path parameter: ${key}`);
        for (const parameter of expectedPaths) {
          const value = name === "model" || name === "downloadInfo" ? modelUid(path[parameter.name]) : path[parameter.name];
          pathname = pathname.replace(`{${parameter.name}}`, segment(value, parameter.name));
        }
        const search = validateQuery(entry, query, LISTS.has(name)).toString();
        return `${API}${pathname}${search ? "?" + search : ""}`;
      }
      request(name, { path, query, signal } = {}) {
        if (name === "downloadInfo") throw new SketchfabError("Sketchfab does not expose anonymous model downloads. Search and metadata remain public.", { code: "DOWNLOAD_REQUIRES_ACCOUNT" });
        return this.#get(this.buildUrl(name, { path, query }), { signal });
      }
      async *pages(name, { path, query, maxPages = Infinity, signal } = {}) {
        if (!LISTS.has(name)) throw invalid(`${name} is not a paginated endpoint`);
        if (maxPages !== Infinity) integer2(maxPages, "maxPages", 1);
        let url = this.buildUrl(name, { path, query });
        const first = new URL(url);
        const seen = /* @__PURE__ */ new Set();
        for (let index = 0; index < maxPages && url; index++) {
          const next = new URL(url, API);
          if (next.origin !== API || next.username || next.password || next.pathname !== first.pathname || next.hash || Object.entries(endpoints_default.endpoints[name].fixedQuery).some(([key, value]) => next.searchParams.get(key) !== value)) throw new SketchfabError("Rejected unexpected pagination URL", { code: "UNSAFE_PAGINATION" });
          next.searchParams.sort();
          if (seen.has(next.href)) throw new SketchfabError("API repeated a pagination cursor", { code: "PAGINATION_LOOP" });
          seen.add(next.href);
          const page2 = await this.#get(next.href, { signal });
          if (!Array.isArray(page2.results)) throw new SketchfabError("Expected paginated results array", { code: "INVALID_PAGE" });
          yield page2;
          url = page2.next ?? null;
        }
      }
      async *items(name, { limit = Infinity, ...options } = {}) {
        if (limit !== Infinity) integer2(limit, "limit", 1);
        let emitted = 0;
        const seen = /* @__PURE__ */ new Set();
        for await (const page2 of this.pages(name, options)) {
          for (const item of page2.results) {
            const key = item.uid ?? item.uri ?? item.slug;
            if (key && seen.has(key)) continue;
            if (key) seen.add(key);
            yield item;
            if (++emitted >= limit) return;
          }
        }
      }
      async collect(name, options) {
        return Array.fromAsync(this.items(name, options));
      }
      searchModels(query = "", filters = {}, options = {}) {
        return this.request("searchModels", { ...options, query: { ...filters, q: query } });
      }
      searchCollections(query = "", filters = {}, options = {}) {
        return this.request("searchCollections", { ...options, query: { ...filters, q: query } });
      }
      searchUsers(query = "", filters = {}, options = {}) {
        return this.request("searchUsers", { ...options, query: { ...filters, q: query } });
      }
      searchAll(query = "", filters = {}, options = {}) {
        return this.request("searchAll", { ...options, query: { ...filters, q: query } });
      }
      models(query = {}, options = {}) {
        return this.request("models", { ...options, query });
      }
      model(uid, options = {}) {
        return this.request("model", { ...options, path: { uid } });
      }
      collections(query = {}, options = {}) {
        return this.request("collections", { ...options, query });
      }
      collection(uid, options = {}) {
        return this.request("collection", { ...options, path: { uid } });
      }
      collectionModels(uid, query = {}, options = {}) {
        return this.request("collectionModels", { ...options, path: { uid }, query });
      }
      collectionThumbnails(uids, options = {}) {
        return this.request("collectionThumbnails", { ...options, query: { uids } });
      }
      categories(query = {}, options = {}) {
        return this.request("categories", { ...options, query });
      }
      category(uid, options = {}) {
        return this.request("category", { ...options, path: { uid } });
      }
      tags(query = {}, options = {}) {
        return this.request("tags", { ...options, query });
      }
      tag(slug, options = {}) {
        return this.request("tag", { ...options, path: { slug } });
      }
      licenses(query = {}, options = {}) {
        return this.request("licenses", { ...options, query });
      }
      license(uid, options = {}) {
        return this.request("license", { ...options, path: { uid } });
      }
      users(query = {}, options = {}) {
        return this.request("users", { ...options, query });
      }
      user(uid, options = {}) {
        return this.request("user", { ...options, path: { uid } });
      }
      followers(uid, query = {}, options = {}) {
        return this.request("followers", { ...options, path: { uid }, query });
      }
      followings(uid, query = {}, options = {}) {
        return this.request("followings", { ...options, path: { uid }, query });
      }
      avatar(uid, options = {}) {
        return this.request("avatar", { ...options, path: { uid } });
      }
      comments(query = {}, options = {}) {
        return this.request("comments", { ...options, query });
      }
      skills(query = {}, options = {}) {
        return this.request("skills", { ...options, query });
      }
      skill(slug, options = {}) {
        return this.request("skill", { ...options, path: { slug } });
      }
      downloadInfo(uid, options = {}) {
        return this.request("downloadInfo", { ...options, path: { uid } });
      }
      popular(query = {}, options = {}) {
        return this.searchModels("", { date: 7, sort_by: "-likeCount", ...query }, options);
      }
      trending(query = {}, options = {}) {
        return this.searchModels("", { date: 1, sort_by: "-likeCount", ...query }, options);
      }
      latest(query = {}, options = {}) {
        return this.searchModels("", { sort_by: "-publishedAt", ...query }, options);
      }
      staffPicks(query = {}, options = {}) {
        return this.searchModels("", { staffpicked: true, sort_by: "-publishedAt", ...query }, options);
      }
      downloadable(query = {}, options = {}) {
        return this.searchModels("", { ...query, downloadable: true }, options);
      }
      mostViewed(query = {}, options = {}) {
        return this.searchModels("", { sort_by: "-viewCount", ...query }, options);
      }
      animated(query = {}, options = {}) {
        return this.searchModels("", { ...query, animated: true }, options);
      }
      rigged(query = {}, options = {}) {
        return this.searchModels("", { ...query, rigged: true }, options);
      }
      pbr(query = {}, options = {}) {
        return this.searchModels("", { pbr_type: "true", ...query }, options);
      }
      categoryModels(slug, query = {}, options = {}) {
        return this.searchModels("", { ...query, categories: [slug] }, options);
      }
      tagModels(slug, query = {}, options = {}) {
        return this.searchModels("", { ...query, tags: [slug] }, options);
      }
      userModels(username, query = {}, options = {}) {
        return this.models({ ...query, user: username }, options);
      }
      userCollections(username, query = {}, options = {}) {
        return this.collections({ ...query, user: username }, options);
      }
      userLikes(username, query = {}, options = {}) {
        return this.models({ sort_by: "-likedAt", ...query, liked_by: username }, options);
      }
      async userByUsername(username, options = {}) {
        const result = await this.searchUsers("", { username }, options);
        return result.results.find((user) => user.username.toLowerCase() === username.toLowerCase()) ?? null;
      }
      async related(uid, filters = {}, options = {}) {
        const source = await this.model(uid, options);
        const tag = source.tags?.[0]?.slug;
        const result = await this.searchModels(tag ? "" : source.name, { ...filters, ...tag ? { tags: [tag] } : {} }, options);
        return { ...result, results: result.results.filter((item) => item.uid !== source.uid), strategy: tag ? "shared-first-tag" : "name-search", sourceUid: source.uid };
      }
      async home({ count = 6, downloadableOnly = false, signal } = {}) {
        integer2(count, "count", 1, 24);
        const query = { count, ...downloadableOnly ? { downloadable: true } : {} };
        const sections = ["popular", "latest", "staffPicks", "downloadable", "categories"];
        const values = await Promise.allSettled(sections.map((name) => name === "categories" ? this.categories({ count: 24 }, { signal }) : this[name](query, { signal })));
        const feeds = {};
        const errors = {};
        values.forEach((result, index) => {
          if (result.status === "fulfilled") feeds[sections[index]] = result.value;
          else errors[sections[index]] = result.reason instanceof SketchfabError ? result.reason.toJSON() : { message: "Section request failed" };
        });
        return { source: "public-api-composite", generatedAt: (/* @__PURE__ */ new Date()).toISOString(), feeds, errors };
      }
      async findAssets(query, { filters = {}, limit = Infinity, maxPages = Infinity, signal } = {}) {
        const models = await this.collect("searchModels", { query: { count: 24, ...filters, q: query, downloadable: true }, limit, maxPages, signal });
        return models.map(summarizeModel);
      }
      websiteSearch(query = "", filters = {}, { signal } = {}) {
        const entry = endpoints_default.endpoints.searchModels;
        const search = validateQuery(entry, { ...filters, q: query }, true);
        return this.#get(`${SITE}/i/search?${search}`, { signal });
      }
      websitePopular(filters = {}, options = {}) {
        return this.websiteSearch("", { date: 7, sort_by: "-likeCount", ...filters }, options);
      }
      websiteCategories({ signal } = {}) {
        return this.#get(`${SITE}/i/categories`, { signal });
      }
      websiteLicenses({ signal } = {}) {
        return this.#get(`${SITE}/i/licenses`, { signal });
      }
      async websitePage(page2 = "home", { query = {}, signal } = {}) {
        if (!SITE_PAGES[page2]) throw invalid(`Unknown website page: ${page2}`);
        const url = new URL(SITE_PAGES[page2], SITE);
        for (const [key, value] of Object.entries(query)) url.searchParams.set(key, String(value));
        const html = await this.#get(url.href, { signal, text: true });
        const prefetched = extractPublicPrefetch(html);
        return { url: url.href, source: "website-html", endpoints: Object.keys(prefetched).map((path) => SITE + path), prefetched };
      }
      async download() {
        throw new SketchfabError("Sketchfab model downloads require an account on the provider. Choose a provider with public downloads.", { code: "DOWNLOAD_REQUIRES_ACCOUNT" });
      }
    };
  }
});
import { load } from "cheerio";
function plain(value) {
  return load(String(value ?? "")).text().trim();
}
function href(base, value) {
  return value ? new URL(value, base).href : null;
}
var KHRONOS, PolyHavenProvider, AmbientCGProvider, KhronosProvider, KenneyProvider, QuaterniusProvider, SketchfabProvider;
var init_providers = __esm({
  "src/providers.js"() {
    init_model();
    init_errors();
    init_client();
    KHRONOS = "https://raw.githubusercontent.com/KhronosGroup/glTF-Sample-Assets/main/Models/";
    PolyHavenProvider = class {
      id = "polyhaven";
      kinds = ["model", "texture", "hdri"];
      hosts = ["api.polyhaven.com", "dl.polyhaven.org", "cdn.polyhaven.com"];
      constructor(http) {
        this.http = http;
      }
      async catalog(kind = "model", signal) {
        return this.http.json("https://api.polyhaven.com/assets", { hosts: this.hosts, params: { type: { model: "models", texture: "textures", hdri: "hdris" }[kind] ?? "models" }, signal });
      }
      normalize(id, item) {
        return asset(this.id, id, { name: item.name, kind: ["hdri", "texture", "model"][item.type] ?? "model", url: `https://polyhaven.com/a/${id}`, description: item.description ?? "", thumbnail: item.thumbnail_url ?? `https://cdn.polyhaven.com/asset_img/thumbs/${id}.png?width=512`, license: CC0, authors: Object.keys(item.authors ?? {}), tags: item.tags ?? [], faces: item.polycount ?? null, downloads: item.download_count, publishedAt: item.date_published, download: { mode: "automatic" } });
      }
      async search(query, { kind = "model", sort = "relevance", signal } = {}) {
        const catalog = await this.catalog(kind, signal);
        let results = Object.entries(catalog).filter(([, item]) => !item.date_published || item.date_published <= Date.now() / 1e3).map(([id, item]) => this.normalize(id, item));
        let strategy = "keyword";
        if (query.trim()) {
          try {
            const ranked = await this.http.json("https://api.polyhaven.com/search", { hosts: this.hosts, params: { q: query.trim().toLowerCase(), t: { model: "models", texture: "textures", hdri: "hdris" }[kind] }, signal });
            const index = new Map(results.map((item) => [item.id, item]));
            results = ranked.results.filter((item) => index.has(item.slug)).map((item) => ({ ...index.get(item.slug), score: item.score }));
            strategy = "provider-semantic-search";
          } catch (error) {
            if (error.code === "ABORTED" || error.status === 429) throw error;
            results = results.filter((item) => matches(`${item.name} ${item.tags.join(" ")} ${item.description}`, query));
          }
        }
        if (sort === "popular") results.sort((first, second) => (second.downloads ?? 0) - (first.downloads ?? 0));
        if (sort === "latest") results.sort((first, second) => (second.publishedAt ?? 0) - (first.publishedAt ?? 0));
        return page(results, { strategy });
      }
      async detail(id, { signal } = {}) {
        safeId(id);
        const data = await this.http.json(`https://api.polyhaven.com/info/${id}`, { hosts: this.hosts, signal });
        const tree = await this.http.json(`https://api.polyhaven.com/files/${id}`, { hosts: this.hosts, signal });
        const model = this.normalize(id, data);
        const variants = [];
        for (const [group, resolutions] of Object.entries(tree)) {
          if (model.kind === "model" && !["gltf", "glb", "blend", "fbx", "usd", "obj"].includes(group)) continue;
          for (const [resolution, formats] of Object.entries(resolutions)) {
            if (!formats || typeof formats !== "object") continue;
            for (const [format, file] of Object.entries(formats)) {
              if (!file?.url) continue;
              const files = [{ path: urlFilename(file.url), url: file.url, size: file.size, md5: file.md5, role: model.kind }];
              for (const [path, dependency] of Object.entries(file.include ?? {})) files.push({ path, ...dependency, role: "dependency" });
              variants.push(variant(`${group}-${resolution}-${format}`, format, file.url, { resolution, size: files.reduce((total, part) => total + (part.size ?? 0), 0), files }));
            }
          }
        }
        return { ...model, formats: [...new Set(variants.map((item) => item.format))], variants };
      }
      categories({ signal } = {}) {
        return this.http.json("https://api.polyhaven.com/taxonomy", { hosts: this.hosts, signal });
      }
    };
    AmbientCGProvider = class {
      id = "ambientcg";
      kinds = ["model", "texture", "hdri"];
      hosts = ["ambientcg.com", "*.ambientcg.com", "*.struffelproductions.com"];
      constructor(http) {
        this.http = http;
      }
      normalize(item) {
        const variants = (item.downloads ?? []).map((file) => variant(file.attributes, file.extension, file.url, { resolution: file.attributes.match(/\d+[kK]/)?.[0]?.toLowerCase(), size: file.size, files: [{ path: new URL(file.url).searchParams.get("file") ?? `${item.id}_${file.attributes}.${file.extension}`, url: file.url, size: file.size, role: "archive" }] }));
        return asset(this.id, item.id, { name: item.title ?? item.id, kind: { "3d-model": "model", material: "texture", hdri: "hdri" }[item.type] ?? item.type ?? "model", url: item.url ?? `https://ambientcg.com/a/${item.id}`, thumbnail: item.thumbnails?.["512-PNG"] ?? Object.values(item.thumbnails ?? {})[0] ?? null, description: item.shortDescription ?? "", tags: item.prettyTags ?? item.tags ?? [], license: CC0, authors: ["ambientCG"], variants, formats: [...new Set(variants.map((item2) => item2.format))], download: { mode: variants.length ? "automatic" : "unavailable" } });
      }
      async search(query, { kind = "model", cursor = 0, sort = "popular", signal } = {}) {
        const data = await this.http.json("https://ambientcg.com/api/v3/assets", { hosts: this.hosts, signal, params: { q: query, type: { model: "3d-model", texture: "material", hdri: "hdri" }[kind] ?? "3d-model", limit: 100, offset: cursor, sort: ["latest", "popular", "downloads", "alphabet", "oldest", "random"].includes(sort) ? sort : "popular", include: "type,title,url,tags,downloads,thumbnails,shortDescription" } });
        invariant(Array.isArray(data.assets), "ambientCG response changed", "RESPONSE_CHANGED");
        return page(data.assets.map((item) => this.normalize(item)), { total: data.totalResults, next: data.nextPageHttp ? Number(new URL(data.nextPageHttp).searchParams.get("offset")) : null });
      }
      async detail(id, { signal } = {}) {
        const data = await this.http.json("https://ambientcg.com/api/v3/assets", { hosts: this.hosts, signal, params: { id: safeId(id), include: "type,title,url,tags,downloads,thumbnails,shortDescription" } });
        invariant(data.assets?.[0], "ambientCG asset not found", "NOT_FOUND");
        return this.normalize(data.assets[0]);
      }
      categories({ signal } = {}) {
        return this.http.json("https://ambientcg.com/api/v3/categories", { hosts: this.hosts, signal });
      }
    };
    KhronosProvider = class {
      id = "khronos";
      kinds = ["model"];
      hosts = ["raw.githubusercontent.com", "media.githubusercontent.com"];
      constructor(http) {
        this.http = http;
      }
      catalog(signal) {
        return this.http.json(KHRONOS + "model-index.json", { hosts: this.hosts, signal });
      }
      normalize(item) {
        return asset(this.id, khronosId(item.name), { name: item.label ?? item.name, url: `https://github.com/KhronosGroup/glTF-Sample-Assets/tree/main/Models/${item.name}`, thumbnail: KHRONOS + item.name + "/" + item.screenshot, tags: item.tags ?? [], formats: [...new Set(Object.values(item.variants).map((file) => file.split(".").at(-1)))], download: { mode: "automatic" } });
      }
      async search(query, { signal } = {}) {
        const data = await this.catalog(signal);
        return page(data.filter((item) => matches(`${item.name} ${item.label} ${item.tags?.join(" ")}`, query)).map((item) => this.normalize(item)));
      }
      async detail(id, { signal } = {}) {
        const data = (await this.catalog(signal)).find((item) => item.name === id || khronosId(item.name) === id);
        invariant(data, "Khronos asset not found", "NOT_FOUND");
        id = encodeURIComponent(data.name);
        const meta = await this.http.json(KHRONOS + id + "/metadata.json", { hosts: this.hosts, signal });
        const legal = meta.legal ?? [];
        const variants = Object.entries(data.variants).map(([name, filename]) => variant(name, filename.split(".").at(-1), `${KHRONOS}${id}/${encodeURIComponent(name)}/${encodeURIComponent(filename)}`));
        return { ...this.normalize(data), description: meta.summary ?? "", authors: [...new Set(legal.map((item) => item.artist ?? item.owner).filter(Boolean))], license: { id: legal.map((item) => item.spdx ?? item.license).join(", ") || "See source", url: legal[0]?.licenseUrl ?? `https://github.com/KhronosGroup/glTF-Sample-Assets/blob/main/Models/${id}/README.md`, details: legal }, variants };
      }
    };
    KenneyProvider = class {
      id = "kenney";
      kinds = ["model", "image", "texture", "sfx"];
      hosts = ["kenney.nl", "*.kenney.nl"];
      constructor(http) {
        this.http = http;
      }
      async search(query, { kind = "model", cursor = 1, sort = "latest", signal } = {}) {
        const category = { model: "3D", image: "2D", texture: "Textures", sfx: "Audio" }[kind] ?? "3D";
        const url = `https://kenney.nl/assets/category:${category}`;
        const html = await this.http.text(url, { hosts: this.hosts, signal, params: { search: query, page: cursor, sort: sort === "popular" ? "downloads" : "update" } });
        const dom = load(html);
        const results = [];
        dom("a[href]").each((index, element) => {
          const link = href(url, dom(element).attr("href"));
          const match = link?.match(/^https:\/\/kenney.nl\/assets\/([a-z0-9-]+)$/);
          const image = dom(element).find("img");
          if (!match || !image.length || results.some((item) => item.id === match[1])) return;
          const name = dom(element).find("h2,h3,strong").first().text().trim() || image.attr("alt") || match[1].replaceAll("-", " ");
          if (kind === "sfx" && /music|song|melod|jingle|instrument/i.test(name)) return;
          results.push(asset(this.id, match[1], { name, kind, url: link, thumbnail: href(url, image.attr("src")), license: CC0, authors: ["Kenney"], download: { mode: "resolve" } }));
        });
        const pages = dom(".pagination a").map((index, element) => Number(dom(element).text())).get().filter(Number.isFinite);
        return page(results, { next: Number(cursor) < Math.max(...pages, 1) ? Number(cursor) + 1 : null });
      }
      async detail(id, { signal } = {}) {
        const url = `https://kenney.nl/assets/${safeId(id)}`;
        const html = await this.http.text(url, { hosts: this.hosts, signal });
        const dom = load(html);
        const category = dom('a[href*="category:"]').map((index, element) => dom(element).text().trim()).get();
        const kind = category.includes("Audio") ? "sfx" : category.includes("2D") ? "image" : "model";
        const name = dom("h1").first().text().trim();
        const result = asset(this.id, id, { name, kind, url, thumbnail: dom('meta[property="og:image"]').attr("content") ?? null, license: CC0, authors: ["Kenney"], description: dom('meta[name="description"]').attr("content") ?? "", download: { mode: "manual", reason: "Provider download endpoint may require an anonymous browser session" }, variants: [] });
        const direct = dom("a[href]").map((index, element) => dom(element).attr("href")).get().find((link) => /\.zip(?:\?|$)/i.test(link));
        if (direct) result.variants = [variant("pack", "zip", href(url, direct))];
        else {
          const button = dom("[data-download-id][data-download-url]").first();
          if (button.length) {
            try {
              const data = await this.http.json(button.attr("data-download-url") + "/" + button.attr("data-download-id"), { hosts: this.hosts, signal, cache: false, referer: url });
              if (data.url) result.variants = [variant("pack", "zip", data.url, { files: [{ path: id + ".zip", url: data.url, role: "archive" }] })];
            } catch (error) {
              if (error.code === "ABORTED") throw error;
              result.download.error = error.code;
            }
          }
        }
        if (result.variants.length) result.download = { mode: "automatic" };
        return result;
      }
    };
    QuaterniusProvider = class {
      id = "quaternius";
      kinds = ["model"];
      hosts = ["quaternius.com", "www.quaternius.com"];
      constructor(http) {
        this.http = http;
      }
      async search(query, { signal } = {}) {
        const html = await this.http.text("https://quaternius.com/", { hosts: this.hosts, signal });
        const dom = load(html);
        const results = /* @__PURE__ */ new Map();
        dom('a[href*="/packs/"]').each((index, element) => {
          const link = href("https://quaternius.com/", dom(element).attr("href"));
          const id = link.match(/\/packs\/([a-z0-9-]+)\.html/)?.[1];
          if (!id) return;
          const card = dom(element).closest(".pack").length ? dom(element).closest(".pack") : dom(element);
          const image = card.find("img").first();
          const name = card.find("h2,h3,h4,.title").first().text().trim() || image.attr("alt") || id;
          if (matches(`${id} ${card.text()}`, query)) results.set(id, asset(this.id, id, { name, url: link, thumbnail: href(link, image.attr("src")), license: CC0, authors: ["Quaternius"], download: { mode: "manual", reason: "Pack links may point to Google Drive folders or itch.io" } }));
        });
        return page([...results.values()]);
      }
      async detail(id, { signal } = {}) {
        const url = `https://quaternius.com/packs/${safeId(id)}.html`;
        const dom = load(await this.http.text(url, { hosts: this.hosts, signal }));
        const links = /* @__PURE__ */ new Set();
        dom("a[href],button[onclick]").each((index, element) => {
          const raw = dom(element).attr("href") ?? dom(element).attr("onclick")?.match(/window\.open\(['"]([^'"]+)/)?.[1];
          if (raw && /drive\.google\.com|itch\.io|\.zip(?:\?|$)/.test(raw)) links.add(href(url, raw));
        });
        const variants = [...links].filter((link) => /\.zip(?:\?|$)/.test(link) && new URL(link).hostname.endsWith("quaternius.com")).map((link, index) => variant("pack-" + index, "zip", link));
        return asset(this.id, id, { name: dom("h1").first().text().trim() || id, url, thumbnail: dom('meta[property="og:image"]').attr("content") ?? null, license: CC0, authors: ["Quaternius"], variants, externalDownloads: [...links], download: { mode: variants.length ? "automatic" : "manual", reason: variants.length ? void 0 : "Open the author-provided download link" } });
      }
    };
    SketchfabProvider = class {
      id = "sketchfab";
      kinds = ["model"];
      hosts = ["api.sketchfab.com", "media.sketchfab.com"];
      constructor(http, options = {}) {
        this.client = new SketchfabClient(options);
      }
      normalize(data) {
        const summary = summarizeModel(data);
        return asset(this.id, data.uid, { name: data.name, url: summary.url, thumbnail: summary.thumbnail, description: data.description ?? "", license: data.license ? { id: data.license.slug ?? data.license.label, url: data.license.url } : null, authors: [summary.author.name ?? summary.author.username].filter(Boolean), tags: summary.tags, faces: summary.faces, attribution: summary.attribution, providerDownloadable: data.isDownloadable, preview: { type: "external", url: summary.url }, download: { mode: "account-required", reason: "Sketchfab does not expose anonymous model archive downloads" }, variants: [] });
      }
      async search(query, { cursor, sort, filters = {}, signal } = {}) {
        const sorting = { latest: "-publishedAt", popular: "-likeCount", views: "-viewCount" }[sort];
        const data = await this.client.searchModels(query, { count: 24, downloadable: true, ...filters, ...sorting ? { sort_by: sorting } : {}, ...cursor ? { cursor } : {} }, { signal });
        return page(data.results.map((item) => this.normalize(item)), { next: data.cursors?.next ?? null });
      }
      async detail(id, options) {
        return this.normalize(await this.client.model(modelUid(id), options));
      }
      categories(options) {
        return this.client.categories({}, options);
      }
    };
  }
});
var media_providers_exports = {};
__export(media_providers_exports, {
  IconifyProvider: () => IconifyProvider,
  MixkitProvider: () => MixkitProvider,
  OpenverseProvider: () => OpenverseProvider,
  PinterestProvider: () => PinterestProvider,
  WikimediaProvider: () => WikimediaProvider,
  nonMusicalEffect: () => nonMusicalEffect,
  publicPins: () => publicPins
});
import { load as load2 } from "cheerio";
function nonMusicalEffect(name, tags = []) {
  return !MUSIC.test(`${name} ${tags.join(" ")}`);
}
function publicPins(html) {
  const dom = load2(html);
  const pins = /* @__PURE__ */ new Map();
  for (const script of dom('script[type="application/json"]').toArray()) {
    if (/ROUTES/.test(dom(script).attr("id") ?? "")) continue;
    let data;
    try {
      data = JSON.parse(dom(script).text());
    } catch {
      continue;
    }
    const queue = [data];
    while (queue.length) {
      const value = queue.pop();
      if (!value || typeof value !== "object") continue;
      if (/^\d+$/.test(String(value.id)) && value.images && typeof value.images === "object") {
        const images = Object.values(value.images).filter((image) => image?.url && /^https:\/\/i\.pinimg\.com\//.test(image.url));
        images.sort((first, second) => (second.width ?? 0) - (first.width ?? 0));
        if (images[0]) pins.set(String(value.id), { id: String(value.id), name: value.title || value.grid_title || value.description || "Pinterest image", image: value.images.orig?.url ?? images[0].url, description: value.description ?? "", author: value.pinner?.full_name, originalSource: value.link });
      }
      queue.push(...Object.values(value).filter((item) => item && typeof item === "object"));
    }
  }
  return [...pins.values()];
}
var MUSIC, MixkitProvider, OpenverseProvider, WikimediaProvider, IconifyProvider, PinterestProvider;
var init_media_providers = __esm({
  "src/media-providers.js"() {
    init_model();
    init_errors();
    init_providers();
    MUSIC = /\b(music|musical|song|soundtrack|melody|melodic|melodical|orchestra|orchestral|guitar|piano|flute|trombone|trumpet|fanfare|jingle|singing voice|lyrics|instrument|beat|rhythm|chord|riff)\b/i;
    MixkitProvider = class {
      id = "mixkit";
      kinds = ["sfx"];
      hosts = ["mixkit.co", "assets.mixkit.co"];
      constructor(http) {
        this.http = http;
      }
      async search(query, { cursor = 1, signal } = {}) {
        invariant(nonMusicalEffect(query), "This adapter supports non-musical sound effects only", "SFX_ONLY");
        const category = query.trim().toLowerCase().replace(/\s+/g, "-") || "all";
        safeId(category);
        const url = `https://mixkit.co/free-sound-effects/${category === "all" ? "" : category + "/"}`;
        const dom = load2(await this.http.text(url, { hosts: this.hosts, params: { page: cursor }, signal }));
        const results = [];
        dom(".item-grid__item").each((index, element) => {
          const card = dom(element);
          const player = card.find('[data-audio-player-item-type-value="sfx"]');
          const id = player.attr("data-audio-player-item-id-value");
          const name = card.find("h2").text().trim();
          const tags = card.find("a.meta-links__link").map((index2, link) => dom(link).text().trim()).get();
          if (!id || !nonMusicalEffect(name, tags)) return;
          results.push(asset(this.id, category + "__" + id, { name, kind: "sfx", url, tags, license: { id: "Mixkit Sound Effects Free License", url: "https://mixkit.co/license/#sfxFree", attributionRequired: false, standaloneRedistribution: false }, preview: { type: "audio", url: player.attr("data-audio-player-preview-url-value") }, duration: card.find('[data-test-id="duration"]').text().trim(), download: { mode: "automatic" }, modal: href(url, card.find("[data-download--button-modal-url-value]").attr("data-download--button-modal-url-value")) }));
        });
        const next = dom('a[rel="next"]').attr("href") ?? dom('a[aria-label*="Next"]').attr("href");
        return page(results, { next: next ? Number(new URL(next, url).searchParams.get("page")) || Number(cursor) + 1 : null, searchMode: "category" });
      }
      async detail(id, { signal } = {}) {
        safeId(id);
        const [category, number] = id.split("__");
        invariant(number && /^\d+$/.test(number), "Use a Mixkit ref returned by search, such as mixkit:rain__2393");
        let cursor = 1;
        let found;
        do {
          const data = await this.search(category === "all" ? "" : category, { cursor, signal });
          found = data.results.find((item) => item.id === id);
          cursor = data.next;
        } while (!found && cursor);
        invariant(found, "Non-musical sound effect not found in this category", "NOT_FOUND");
        const dom = load2(await this.http.text(found.modal, { hosts: this.hosts, signal, cache: false }));
        const links = [...dom("a[href]").map((index, element) => href(found.modal, dom(element).attr("href"))).get(), ...dom("[data-download--modal-url-value]").map((index, element) => dom(element).attr("data-download--modal-url-value")).get()];
        const download = links.find((link) => /^https:\/\/assets\.mixkit\.co\/active_storage\/sfx\//.test(link) && /\.(wav|mp3)(\?|$)/i.test(link));
        invariant(download, "Mixkit did not expose a public sound-effect file", "DOWNLOAD_UNAVAILABLE");
        return { ...found, variants: [variant("original", new URL(download).pathname.split(".").at(-1), download)] };
      }
      async categories({ signal } = {}) {
        const dom = load2(await this.http.text("https://mixkit.co/free-sound-effects/", { hosts: this.hosts, signal }));
        return [...new Set(dom("a[href]").map((index, element) => dom(element).attr("href")?.match(/^\/free-sound-effects\/([a-z-]+)\/$/)?.[1]).get().filter((value) => value && nonMusicalEffect(value)))];
      }
    };
    OpenverseProvider = class {
      id = "openverse";
      kinds = ["image"];
      hosts = ["api.openverse.org", "*.staticflickr.com", "upload.wikimedia.org", "*.wordpress.com", "*.rawpixel.com", "images.metmuseum.org", "images.unsplash.com"];
      constructor(http) {
        this.http = http;
      }
      normalize(item) {
        return asset(this.id, item.id, { name: item.title, kind: "image", url: item.foreign_landing_url, thumbnail: item.thumbnail, preview: { type: "image", url: item.url }, license: { id: `CC ${item.license} ${item.license_version}`.toUpperCase(), url: item.license_url }, authors: [item.creator].filter(Boolean), attribution: item.attribution, tags: (item.tags ?? []).map((tag) => tag.name), originProvider: item.provider, width: item.width, height: item.height, download: { mode: "automatic" }, variants: [variant("original", item.filetype ?? new URL(item.url).pathname.split(".").at(-1), item.url)] });
      }
      async search(query, { cursor = 1, license, signal } = {}) {
        const data = await this.http.json("https://api.openverse.org/v1/images/", { hosts: this.hosts, params: { q: query, page: cursor, page_size: 20, ...license ? { license } : {} }, signal });
        return page(data.results.map((item) => this.normalize(item)), { total: data.result_count, next: data.page < data.page_count ? data.page + 1 : null });
      }
      async detail(id, { signal } = {}) {
        return this.normalize(await this.http.json(`https://api.openverse.org/v1/images/${safeId(id)}/`, { hosts: this.hosts, signal }));
      }
    };
    WikimediaProvider = class {
      id = "wikimedia";
      kinds = ["image"];
      hosts = ["commons.wikimedia.org", "upload.wikimedia.org"];
      constructor(http) {
        this.http = http;
      }
      normalize(item) {
        const info = item.imageinfo?.[0];
        if (!info || !/^image\//.test(info.mime ?? "")) return null;
        const metadata = info.extmetadata ?? {};
        return asset(this.id, String(item.pageid), { name: item.title.replace(/^File:/, ""), kind: "image", url: info.descriptionurl, thumbnail: info.thumburl ?? info.url, preview: { type: "image", url: info.url }, description: plain(metadata.ImageDescription?.value), license: { id: metadata.LicenseShortName?.value ?? "See source", url: metadata.LicenseUrl?.value ?? info.descriptionurl, attributionRequired: metadata.AttributionRequired?.value === "true" }, authors: [plain(metadata.Artist?.value)].filter(Boolean), attribution: plain(metadata.Credit?.value), variants: [variant("original", info.url.split(".").at(-1).toLowerCase(), info.url, { size: info.size, files: [{ path: urlFilename(info.url), url: info.url, size: info.size, role: "image" }] })], download: { mode: "automatic" } });
      }
      async query(params, signal) {
        const data = await this.http.json("https://commons.wikimedia.org/w/api.php", { hosts: this.hosts, signal, params: { action: "query", format: "json", prop: "imageinfo", iiprop: "url|size|mime|extmetadata", iiurlwidth: 512, ...params } });
        if (data.error) throw new AssetError(data.error.info || "Wikimedia rejected the query", { code: data.error.code === "cirrussearch-too-busy-error" ? "SEARCH_BUSY" : "PROVIDER_ERROR" });
        return data;
      }
      async search(query, { cursor = 0, signal } = {}) {
        const prefix = String(cursor).startsWith("prefix:");
        if (!prefix) {
          try {
            const data = await this.query({ generator: "search", gsrsearch: query + " filetype:bitmap", gsrnamespace: 6, gsrlimit: 50, gsroffset: cursor }, signal);
            return page(Object.values(data.query?.pages ?? {}).map((item) => this.normalize(item)).filter(Boolean), { next: data.continue?.gsroffset ?? null });
          } catch (error) {
            if (error.code !== "SEARCH_BUSY" || Number(cursor) !== 0) throw error;
          }
        }
        const offset = prefix ? Number(cursor.slice(7)) : 0;
        const data = await this.query({ generator: "prefixsearch", gpssearch: "File:" + query.trim(), gpsnamespace: 6, gpslimit: 10, gpsoffset: offset }, signal);
        const next = data.continue?.gpsoffset;
        return page(Object.values(data.query?.pages ?? {}).map(item => this.normalize(item)).filter(Boolean),
          { next: next == null ? null : "prefix:" + next, pagination: "Filename prefix search" });
      }
      async detail(id, { signal } = {}) {
        invariant(/^\d+$/.test(id), "Wikimedia ID must be a page ID");
        const data = await this.query({ pageids: id }, signal);
        const result = this.normalize(Object.values(data.query?.pages ?? {})[0] ?? {});
        invariant(result, "Image not found", "NOT_FOUND");
        return result;
      }
    };
    IconifyProvider = class {
      id = "iconify";
      kinds = ["icon", "image"];
      hosts = ["api.iconify.design"];
      constructor(http) {
        this.http = http;
      }
      normalize(name, info = {}) {
        const [prefix, icon] = name.split(":");
        invariant(/^[a-z0-9-]+$/.test(prefix) && /^[a-z0-9-]+$/.test(icon), "Invalid Iconify name");
        const url = `https://api.iconify.design/${prefix}/${icon}.svg`;
        return asset(this.id, prefix + "__" + icon, { name, kind: "icon", url: `https://icon-sets.iconify.design/${prefix}/${icon}/`, thumbnail: url, preview: { type: "image", url }, license: info.license ? { id: info.license.spdx ?? info.license.title, url: info.license.url } : null, authors: [info.author?.name].filter(Boolean), download: { mode: "automatic" }, variants: [variant("svg", "svg", url)] });
      }
      async search(query, { cursor = 0, signal } = {}) {
        const data = await this.http.json("https://api.iconify.design/search", { hosts: this.hosts, params: { query, limit: 64, start: cursor }, signal });
        return page(data.icons.map((name) => this.normalize(name, data.collections?.[name.split(":")[0]])), { total: data.total, next: data.icons.length === data.limit ? Number(data.start) + Number(data.limit) : null });
      }
      async detail(id, { signal } = {}) {
        const name = id.replace("__", ":");
        const prefix = name.split(":")[0];
        safeId(prefix);
        const data = await this.http.json("https://api.iconify.design/collection", { hosts: this.hosts, params: { prefix, info: true }, signal });
        return this.normalize(name, data.info ?? data);
      }
      categories({ signal } = {}) {
        return this.http.json("https://api.iconify.design/collections", { hosts: this.hosts, signal });
      }
    };
    PinterestProvider = class {
      id = "pinterest";
      kinds = ["image"];
      hosts = ["www.pinterest.com", "pinterest.com", "pin.it", "i.pinimg.com"];
      constructor(http) {
        this.http = http;
      }
      normalize(pin) {
        return asset(this.id, pin.id, { name: pin.name, kind: "image", url: pin.link || `https://www.pinterest.com/pin/${pin.id}/`, thumbnail: pin.image, preview: { type: "image", url: pin.image }, description: pin.description, originalSource: pin.originalSource ?? null, authors: [pin.author].filter(Boolean), license: { id: "Unknown \u2014 check the original creator", url: pin.originalSource ?? `https://www.pinterest.com/pin/${pin.id}/`, freeReuse: false }, download: { mode: "automatic", note: "Public image URL; image quality depends on the page metadata" }, variants: [variant("public-image", new URL(pin.image).pathname.split(".").at(-1), pin.image)] });
      }
      async search(query, { signal } = {}) {
        let pins;
        try { pins=await pinSearch(query,signal); }
        catch(err){
          signal?.throwIfAborted();
          try {
            const html=await this.http.text("https://www.pinterest.com/search/pins/",{hosts:this.hosts,params:{q:query},signal});
            const fallback=publicPins(html).map(pin=>this.normalize(pin));
            if(fallback.length)return page(fallback);
          } catch {signal?.throwIfAborted()}
          throw new AssetError("Pinterest API gagal ("+(err.response?.status||err.code||"respons tidak valid")+") dan pencarian publik tidak tersedia",{code:"PINTEREST_UNAVAILABLE"});
        }
        return page(pins.map(pin=>this.normalize(pin)));
      }
      async detail(id, { signal } = {}) {
        if(id.startsWith("img_")){
          safeId(id);
          const image=pinURL("https://i.pinimg.com"+Buffer.from(id.slice(4),"base64url").toString());
          invariant(image && pinId(image)===id,"Invalid Pinterest image");
          return this.normalize({id,image,link:image,name:urlFilename(image)});
        }
        safeId(id);
        const url = `https://www.pinterest.com/pin/${id}/`;
        const html = await this.http.text(url, { hosts: this.hosts, signal });
        const pin = publicPins(html).find((item) => item.id === id);
        if (pin) return this.normalize(pin);
        const dom = load2(html);
        const image = dom('meta[property="og:image"]').attr("content");
        invariant(image && /^https:\/\/i\.pinimg\.com\//.test(image), "Pinterest did not expose an image for this Pin", "PUBLIC_IMAGE_UNAVAILABLE");
        return this.normalize({ id, image, name: dom('meta[property="og:title"]').attr("content") ?? "Pinterest image", description: dom('meta[property="og:description"]').attr("content") ?? "" });
      }
    };
  }
});
import { parseArgs } from "node:util";
import { readFile as readFile3, writeFile as writeFile3 } from "node:fs/promises";
import { resolve as resolve3 } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
init_http();
init_errors();
init_model();
import { lookup } from "node:dns/promises";
import { isIP } from "node:net";
init_errors();
init_model();
init_http();
import { createReadStream, createWriteStream } from "node:fs";
import { mkdir, mkdtemp, readFile, writeFile, rename, rm, lstat } from "node:fs/promises";
import { resolve, dirname, join } from "node:path";
import { createHash } from "node:crypto";
import { Transform } from "node:stream";
import { pipeline } from "node:stream/promises";
async function pool(items, concurrency, worker) {
  integer(concurrency, "concurrency", 1);
  let cursor = 0;
  const output = new Array(items.length);
  await Promise.all(Array.from({ length: Math.min(concurrency, items.length) }, async () => {
    while (cursor < items.length) {
      const index = cursor++;
      try {
        output[index] = { status: "fulfilled", value: await worker(items[index], index) };
      } catch (reason) {
        output[index] = { status: "rejected", reason };
      }
    }
  }));
  return output;
}
async function hashFile(path) {
  const hash = createHash("sha256");
  for await (const chunk of createReadStream(path)) hash.update(chunk);
  return hash.digest("hex");
}
async function verifyDownload(directory) {
  const manifest = JSON.parse(await readFile(join(directory, "asset.json"), "utf8"));
  const results = [];
  for (const file of manifest.files) {
    const path = join(directory, relativeFile(file.path));
    try {
      const stat2 = await lstat(path);
      results.push({ path: file.path, valid: stat2.isFile() && !stat2.isSymbolicLink() && stat2.size === file.bytes && await hashFile(path) === file.sha256 });
    } catch {
      results.push({ path: file.path, valid: false });
    }
  }
  return { valid: results.length > 0 && results.every((result) => result.valid), files: results };
}
async function downloadPlan(http, asset2, selected, { hosts, directory = "./downloads", concurrency = 3, maxBytes = Infinity, timeoutMs = 0, reuse = true, signal, onProgress } = {}) {
  if (maxBytes !== Infinity) integer(maxBytes, "maxBytes");
  integer(timeoutMs, "timeoutMs", 0);
  integer(concurrency, "concurrency", 1);
  invariant(selected.files?.length > 0, "Download plan must contain files");
  const paths = /* @__PURE__ */ new Set();
  for (const file of selected.files) {
    relativeFile(file.path);
    publicUrl(file.url, hosts);
    invariant(!paths.has(file.path.toLowerCase()) && !["asset.json", "ATTRIBUTION.txt"].includes(file.path), "Duplicate or reserved filename", "UNSAFE_PATH");
    paths.add(file.path.toLowerCase());
  }
  invariant(selected.files.reduce((total, file) => total + (file.size ?? 0), 0) <= maxBytes, "Selected files exceed maxBytes", "DOWNLOAD_TOO_LARGE");
  const folderName = safeId(asset2.id) + "--" + safeId(selected.id.replace(/[^a-zA-Z0-9_.-]/g, "_"));
  const parent = resolve(directory, safeId(asset2.provider));
  const destination = join(parent, folderName);
  await mkdir(parent, { recursive: true });
  const lock = destination + ".lock";
  try {
    await mkdir(lock);
  } catch (error) {
    if (error.code === "EEXIST") throw new AssetError("This asset is being downloaded; if a process crashed, remove its .lock directory", { code: "DOWNLOAD_LOCKED" });
    throw error;
  }
  let staging;
  const controller = new AbortController();
  const transferSignal = AbortSignal.any([controller.signal, ...timeoutMs ? [AbortSignal.timeout(timeoutMs)] : [], ...signal ? [signal] : []]);
  let totalBytes = 0;
  try {
    let exists = false;
    try {
      await lstat(destination);
      exists = true;
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
    }
    if (exists) {
      invariant(reuse, "Destination exists; choose another directory", "FILE_EXISTS");
      const existing = JSON.parse(await readFile(join(destination, "asset.json"), "utf8"));
      invariant(existing.asset?.ref === asset2.ref && existing.variant === selected.id && (await verifyDownload(destination)).valid, "Existing download is incomplete or belongs to a different asset", "EXISTING_DOWNLOAD_INVALID");
      return { directory: destination, reused: true, ...existing };
    }
    staging = await mkdtemp(destination + ".part-");
    const results = await pool(selected.files, concurrency, async (file) => {
      try {
        transferSignal.throwIfAborted();
        const outputPath = join(staging, file.path);
        await mkdir(dirname(outputPath), { recursive: true });
        const response = await http.response(file.url, { hosts, responseType: "stream", cache: false, signal: transferSignal });
        const source = response.data;
        try {
          invariant(response.status === 200, "Unexpected download response", "DOWNLOAD_RESPONSE_INVALID");
          invariant(!/text\/html/.test(response.headers["content-type"] ?? ""), "Provider returned HTML instead of a file", "DOWNLOAD_RESPONSE_INVALID");
          const expected = Number(response.headers["content-length"]);
          invariant(!Number.isFinite(expected) || expected <= maxBytes, "File exceeds maxBytes", "DOWNLOAD_TOO_LARGE");
          const sha256 = createHash("sha256");
          const md5 = createHash("md5");
          let bytes = 0;
          let initial = true;
          const counter = new Transform({
            transform(chunk, encoding, callback) {
              try {
                if (initial) {
                  const prefix = chunk.subarray(0, 180).toString("utf8").trimStart();
                  invariant(!/^<!doctype html|^<html[\s>]/i.test(prefix), "Downloaded response is an HTML page", "DOWNLOAD_RESPONSE_INVALID");
                  invariant(!prefix.startsWith("version https://git-lfs.github.com/spec/v1"), "Provider returned a Git LFS pointer instead of the model", "LFS_POINTER");
                  initial = false;
                }
                bytes += chunk.length;
                totalBytes += chunk.length;
                invariant(totalBytes <= maxBytes, "Download exceeds maxBytes", "DOWNLOAD_TOO_LARGE");
                sha256.update(chunk);
                md5.update(chunk);
                onProgress?.({ ref: asset2.ref, file: file.path, fileBytes: bytes, totalBytes });
                callback(null, chunk);
              } catch (error) {
                callback(error);
              }
            }
          });
          await pipeline(source, counter, createWriteStream(outputPath, { flags: "wx", mode: 384 }), { signal: transferSignal });
          invariant(bytes > 0 && (file.size === void 0 || bytes === file.size), "File size does not match metadata", "INCOMPLETE_DOWNLOAD");
          invariant(!file.md5 || md5.digest("hex") === file.md5.toLowerCase(), "File checksum does not match provider metadata", "CHECKSUM_MISMATCH");
          return { path: file.path, role: file.role ?? "dependency", bytes, sha256: sha256.digest("hex"), source: asset2.provider === "sketchfab" ? asset2.url : file.url };
        } finally {
          source.destroy();
        }
      } catch (error) {
        controller.abort();
        throw error;
      }
    });
    const failure = results.find((result) => result.status === "rejected" && result.reason.code !== "ABORTED") ?? results.find((result) => result.status === "rejected");
    if (failure) throw failure.reason;
    const manifest = { version: 1, asset: asset2, variant: selected.id, format: selected.format, downloadedAt: (/* @__PURE__ */ new Date()).toISOString(), bytes: totalBytes, entrypoint: selected.entrypoint ?? selected.files[0].path, files: results.map((result) => result.value) };
    await writeFile(join(staging, "asset.json"), JSON.stringify(manifest, null, 2) + "\n");
    await writeFile(join(staging, "ATTRIBUTION.txt"), `${asset2.name}
Source: ${asset2.url}
Provider: ${asset2.provider}
Authors: ${asset2.authors.join(", ") || "See source page"}
License: ${asset2.license?.id ?? "See source page"}
License URL: ${asset2.license?.url ?? asset2.url}
${asset2.attribution ?? ""}
`);
    await rename(staging, destination);
    staging = void 0;
    return { directory: destination, reused: false, ...manifest };
  } catch (error) {
    if (error instanceof AssetError) throw error;
    if (signal?.aborted || transferSignal.aborted) throw new AssetError("Download interrupted or timed out", { code: "ABORTED" });
    throw new AssetError("Download failed", errorData(error));
  } finally {
    if (staging) await rm(staging, { recursive: true, force: true });
    await rm(lock, { recursive: true, force: true });
  }
}
async function addGltfDependencies(http, selected, hosts, signal) {
  if (selected.format !== "gltf") return selected;
  const document = await http.json(selected.url, { hosts, signal });
  const dependencies = [...document.buffers ?? [], ...document.images ?? []].map((entry) => entry.uri).filter((uri) => uri && !uri.startsWith("data:"));
  const files = [...selected.files];
  for (const uri of new Set(dependencies)) {
    const path = relativeFile(decodeURIComponent(uri));
    const url = new URL(uri, selected.url);
    invariant(url.origin === new URL(selected.url).origin, "Cross-origin glTF dependency is unsupported", "UNSAFE_URL");
    if (!files.some((file) => file.path === path)) files.push({ path, url: url.href, role: "dependency" });
  }
  return { ...selected, files };
}
init_providers();
init_media_providers();
init_model();
init_errors();
init_providers();
import { load as load3 } from "cheerio";
var NasaProvider = class {
  id = "nasa";
  kinds = ["model"];
  hosts = ["science.nasa.gov", "assets.science.nasa.gov"];
  constructor(http) {
    this.http = http;
  }
  async search(query, { cursor = 1, signal } = {}) {
    const dom = load3(await this.http.text("https://science.nasa.gov/3d-resources/", { hosts: this.hosts, signal }));
    const raw = dom("[data-starting-query]").first().attr("data-starting-query");
    invariant(raw, "NASA resource query is missing from the page", "RESPONSE_CHANGED");
    const params = { ...JSON.parse(raw), search_query: query, current_page: cursor, number_of_items: 30 };
    for (const [key, value] of Object.entries(params)) if (Array.isArray(value)) params[key] = JSON.stringify(value);
    const response = await this.http.json("https://science.nasa.gov/wp-json/smd/v1/content-list/", { hosts: this.hosts, params, signal });
    invariant(typeof response.content === "string", "NASA resource response changed", "RESPONSE_CHANGED");
    const cards = load3(response.content);
    const results = /* @__PURE__ */ new Map();
    cards(".hds-content-item").each((index, element) => {
      const card = cards(element);
      const link = card.find('a[href*="/3d-resources/"]').first();
      const url = link.attr("href");
      const id = url?.match(/\/3d-resources\/([^/]+)\//)?.[1];
      if (!id) return;
      results.set(id, asset(this.id, id, { name: card.find("h2,h3,h4").first().text().trim() || link.attr("aria-label") || id, url, thumbnail: card.find("img").first().attr("src") ?? null, license: { id: "NASA media usage guidelines; check individual credits", url: "https://www.nasa.gov/nasa-brand-center/images-and-media/" }, authors: ["See model source credits"], download: { mode: "resolve" } }));
    });
    const pagination = load3(response.pagination ?? "");
    const pages = Number(response.total_pages ?? response.max_pages ?? pagination("[data-max-pages]").attr("data-max-pages"));
    return page([...results.values()], { next: pages ? Number(cursor) < pages ? Number(cursor) + 1 : null : results.size === 30 ? Number(cursor) + 1 : null });
  }
  async detail(id, { signal } = {}) {
    const url = `https://science.nasa.gov/3d-resources/${safeId(id)}/`;
    const dom = load3(await this.http.text(url, { hosts: this.hosts, signal }));
    const urls = /* @__PURE__ */ new Set();
    dom("a[href],model-viewer[src]").each((index, element) => {
      const raw = dom(element).attr("href") ?? dom(element).attr("src");
      const link = href(url, raw);
      if (!link) return;
      const parsed = new URL(link);
      if (parsed.hostname === "assets.science.nasa.gov" && /\.(glb|gltf|stl|obj|fbx|blend|usdz|zip)$/i.test(parsed.pathname)) {
        parsed.search = "";
        urls.add(parsed.href);
      }
    });
    const variants = [...urls].map((link, index) => variant("file-" + index, new URL(link).pathname.split(".").at(-1), link));
    return asset(this.id, id, { name: dom("h1").first().text().trim() || id, url, thumbnail: dom('meta[property="og:image"]').attr("content") ?? null, description: dom('meta[name="description"]').attr("content") ?? "", authors: ["See model source credits on NASA page"], license: { id: "NASA media usage guidelines; check individual credits", url: "https://www.nasa.gov/nasa-brand-center/images-and-media/" }, variants, download: { mode: variants.length ? "automatic" : "manual", reason: variants.length ? void 0 : "This resource does not expose a supported model file" } });
  }
};
init_endpoints();
var PLATFORM_INFO = {
  polyhaven: { name: "Poly Haven", access: "automatic", source: "https://polyhaven.com/our-api" },
  ambientcg: { name: "ambientCG", access: "automatic", source: "https://docs.ambientcg.com/api/v3/assets/" },
  khronos: { name: "Khronos glTF Sample Assets", access: "automatic", source: "https://github.com/KhronosGroup/glTF-Sample-Assets" },
  nasa: { name: "NASA 3D Resources", access: "automatic", source: "https://science.nasa.gov/3d-resources/" },
  kenney: { name: "Kenney", access: "automatic-when-public-link-returned", source: "https://kenney.nl/assets" },
  quaternius: { name: "Quaternius", access: "metadata-and-author-download-links", source: "https://quaternius.com/" },
  sketchfab: { name: "Sketchfab", access: "public-search-download-requires-account", source: "https://sketchfab.com/developers/download-api" },
  mixkit: { name: "Mixkit sound effects", access: "automatic-non-musical-sfx", source: "https://mixkit.co/free-sound-effects/" },
  openverse: { name: "Openverse images", access: "automatic-subject-to-source", source: "https://api.openverse.org/v1/" },
  wikimedia: { name: "Wikimedia Commons images", access: "automatic", source: "https://commons.wikimedia.org/w/api.php" },
  pinterest: { name: "Pinterest public images", access: "theresapis-search-public-image-download", source: "https://developers.pinterest.com/docs/getting-started/make-an-api-call/" },
  iconify: { name: "Iconify", access: "automatic", source: "https://iconify.design/docs/api/search.html" }
};
function parseReference(value) {
  if (typeof value === "object" && value?.provider && value?.id) return { provider: value.provider, id: String(value.id) };
  invariant(typeof value === "string" && value.length > 0, "An asset reference or URL is required");
  if (!value.startsWith("https://")) {
    const split = value.indexOf(":");
    invariant(split > 0, "Use provider:id, or a supported asset page URL");
    return { provider: value.slice(0, split), id: value.slice(split + 1) };
  }
  const url = new URL(value);
  invariant(!url.username && !url.password, "Credentials in URLs are unsupported");
  const host = url.hostname.replace(/^www\./, "");
  const paths = url.pathname.split("/").filter(Boolean);
  if (host === "polyhaven.com" && paths[0] === "a") return { provider: "polyhaven", id: paths[1] };
  if (host === "ambientcg.com") return { provider: "ambientcg", id: paths[1] ?? url.searchParams.get("id") };
  if (host === "kenney.nl" && paths[0] === "assets") return { provider: "kenney", id: paths[1] };
  if (host === "quaternius.com" && paths[0] === "packs") return { provider: "quaternius", id: paths[1].replace(/\.html$/, "") };
  if (host === "science.nasa.gov" && paths[0] === "3d-resources" && paths[1]) return { provider: "nasa", id: paths[1] };
  if (pinURL(value)) return {provider:"pinterest",id:pinId(pinURL(value))};
  if (host === "pinterest.com" && paths[0] === "pin") return { provider: "pinterest", id: paths[1] };
  if (host === "sketchfab.com") return { provider: "sketchfab", id: value };
  if (host === "github.com" && paths[0] === "KhronosGroup" && paths.includes("Models")) return { provider: "khronos", id: khronosId(decodeURIComponent(paths[paths.indexOf("Models") + 1])) };
  throw new AssetError("Unsupported URL; use a provider:id returned by search", { code: "UNSUPPORTED_URL" });
}
function isPrivateAddress(address) {
  const value = address.toLowerCase();
  if (value.includes(":")) return value === "::" || value === "::1" || /^(fc|fd|fe[89ab])/.test(value) || value.startsWith("::ffff:");
  const parts = value.split(".").map(Number);
  return parts[0] === 0 || parts[0] === 10 || parts[0] === 127 || parts[0] >= 224 || parts[0] === 169 && parts[1] === 254 || parts[0] === 172 && parts[1] >= 16 && parts[1] <= 31 || parts[0] === 192 && parts[1] === 168 || parts[0] === 100 && parts[1] >= 64 && parts[1] <= 127;
}
async function externalImageHosts(files) {
  const hosts = [...new Set(files.map((file) => new URL(file.url).hostname))];
  for (const host of hosts) {
    invariant(!isIP(host) && host.includes(".") && !/\.(local|localhost|internal)$/.test(host), "Image source must be a public domain", "UNSAFE_URL");
    const addresses = await lookup(host, { all: true });
    invariant(addresses.length > 0 && addresses.every((item) => !isPrivateAddress(item.address)), "Image source resolves to a private address", "UNSAFE_URL");
  }
  return hosts;
}
var AssetScout = class {
  constructor(options = {}) {
    this.http = new AnonymousHttp(options);
    this.providers = /* @__PURE__ */ new Map();
    for (const Provider of [PolyHavenProvider, AmbientCGProvider, KhronosProvider, NasaProvider, KenneyProvider, QuaterniusProvider, SketchfabProvider, MixkitProvider, OpenverseProvider, WikimediaProvider, PinterestProvider, IconifyProvider]) this.register(new Provider(this.http, options));
  }
  register(provider) {
    invariant(provider && typeof provider.id === "string" && typeof provider.search === "function" && typeof provider.detail === "function", "Provider must implement id, search and detail");
    safeId(provider.id);
    this.providers.set(provider.id, provider);
    return this;
  }
  platforms() {
    return [...this.providers.values()].map((provider) => ({ id: provider.id, kinds: provider.kinds, ...PLATFORM_INFO[provider.id], authentication: "none-configured" }));
  }
  endpoints() {
    return { sketchfab: endpoints_default, polyhaven: ["GET /assets", "GET /search", "GET /info/{id}", "GET /files/{id}", "GET /taxonomy"], ambientcg: ["GET /api/v3/assets", "GET /api/v3/categories"], nasa: ["GET /3d-resources/", "GET /wp-json/smd/v1/content-list/", "GET /3d-resources/{slug}/"], kenney: ["GET /assets/category:{category}", "GET /assets/{slug}", "GET /download-link/{public-id}"], quaternius: ["GET /", "GET /packs/{slug}.html"], khronos: ["GET Models/model-index.json", "GET Models/{name}/metadata.json"], mixkit: ["GET /free-sound-effects/{category}/", "GET /free-sound-effects/download/{id}/"], openverse: ["GET /v1/images/", "GET /v1/images/{id}/"], wikimedia: ["GET /w/api.php?action=query"], pinterest: ["GET https://theresapis.vercel.app/search/pinterest?q=...", "GET /search/pins/", "GET /pin/{id}/"], iconify: ["GET /search", "GET /collection", "GET /collections", "GET /{prefix}/{icon}.svg"] };
  }
  provider(id) {
    const provider = this.providers.get(id);
    invariant(provider, `Unknown provider: ${id}. Available: ${[...this.providers.keys()].join(", ")}`);
    return provider;
  }
  async *iterate(query = "", { sources, kind = "model", all = false, limit = Infinity, maxPages = Infinity, signal, ...options } = {}) {
    if (limit !== Infinity) integer(limit, "limit");
    if (maxPages !== Infinity) integer(maxPages, "maxPages");
    const selected = sources ? (Array.isArray(sources) ? sources : sources.split(",")).map((id) => this.provider(id)) : [...this.providers.values()].filter((provider) => provider.kinds.includes(kind));
    const emitted = /* @__PURE__ */ new Set();
    let count = 0;
    for (const provider of selected) {
      let cursor;
      const seen = /* @__PURE__ */ new Set();
      for (let pageNumber = 0; pageNumber < (all ? maxPages : 1); pageNumber++) {
        signal?.throwIfAborted();
        let response;
        try {
          const key = JSON.stringify(cursor ?? null);
          invariant(!seen.has(key), "Provider repeated its cursor", "PAGINATION_LOOP");
          seen.add(key);
          response = await provider.search(query, { ...options, kind, cursor, signal });
          invariant(Array.isArray(response.results), "Provider did not return results", "RESPONSE_CHANGED");
        } catch (error) {
          if (signal?.aborted || error.code === "ABORTED") throw error;
          yield { event: "error", provider: provider.id, error: errorData(error) };
          break;
        }
        yield { event: "page", provider: provider.id, next: response.next, total: response.total, searchMode: response.searchMode ?? response.strategy };
        for (const item of response.results) {
          if (emitted.has(item.ref)) continue;
          emitted.add(item.ref);
          yield { event: "asset", asset: item };
          if (++count >= limit) return;
        }
        cursor = response.next;
        if (cursor === null || cursor === void 0) break;
      }
    }
  }
  async search(query = "", options = {}) {
    const results = [];
    const errors = {};
    const pages = {};
    for await (const event of this.iterate(query, options)) {
      if (event.event === "asset") results.push(event.asset);
      if (event.event === "error") errors[event.provider] = event.error;
      if (event.event === "page") pages[event.provider] = { next: event.next, total: event.total, searchMode: event.searchMode };
    }
    return { query, kind: options.kind ?? "model", results, errors, pages };
  }
  home(options = {}) {
    return this.search("", { sort: "popular", ...options });
  }
  popular(query = "", options = {}) {
    return this.search(query, { ...options, sort: "popular" });
  }
  latest(query = "", options = {}) {
    return this.search(query, { ...options, sort: "latest" });
  }
  categories(provider, options = {}) {
    const selected = this.provider(provider);
    invariant(typeof selected.categories === "function", "Provider has no categories endpoint", "UNSUPPORTED_OPERATION");
    return selected.categories(options);
  }
  async info(reference, options = {}) {
    const { provider, id } = parseReference(reference);
    return this.provider(provider).detail(id, options);
  }
  async files(reference, options = {}) {
    return (await this.info(reference, options)).variants ?? [];
  }
  async download(reference, options = {}) {
    const item = await this.info(reference, options);
    if (item.provider === "sketchfab") {
      const result = await sketchfabArchive(item, options);
      if (result) return result;
      throw new AssetError("Akses unduh Sketchfab belum tersedia. Gunakan secret SKETCHFAB_API_TOKEN atau OAuth di workspace.",{code:"AUTH_REQUIRED"});
    }
    invariant(item.download?.mode === "automatic", (item.download?.reason ?? "Provider does not expose an anonymous file download") + " " + (item.externalDownloads?.[0] || item.url || ""), "DOWNLOAD_UNAVAILABLE");
    if (item.kind === "sfx") invariant(nonMusicalEffect(item.name, item.tags), "Only non-musical sound effects are supported", "SFX_ONLY");
    let selected = selectVariant(item.variants ?? [], options);
    const provider = this.provider(item.provider);
    let hosts = provider.hosts;
    if (item.provider === "openverse") hosts = [...hosts, ...await externalImageHosts(selected.files)];
    selected = await addGltfDependencies(this.http, selected, hosts, options.signal);
    return downloadPlan(this.http, item, selected, { ...options, hosts });
  }
  async batch(jobs, { jobsConcurrency = 2, ...options } = {}) {
    invariant(Array.isArray(jobs), "Batch input must be an array of refs or {ref, options}");
    const results = await pool(jobs, jobsConcurrency, (job) => this.download(typeof job === "string" ? job : job.ref, { ...options, ...typeof job === "object" ? job.options : {} }));
    return results.map((result, index) => result.status === "fulfilled" ? { ref: typeof jobs[index] === "string" ? jobs[index] : jobs[index].ref, ok: true, result: result.value } : { ref: typeof jobs[index] === "string" ? jobs[index] : jobs[index].ref, ok: false, error: errorData(result.reason) });
  }
};
init_errors();
init_errors();
init_media_providers();
import { mkdir as mkdir2, writeFile as writeFile2, readFile as readFile2, realpath, stat } from "node:fs/promises";
import { createReadStream as createReadStream2 } from "node:fs";
import { resolve as resolve2, dirname as dirname2, relative, extname, sep } from "node:path";
import { createServer } from "node:http";
import { createRequire } from "node:module";
var escape = (value) => String(value ?? "").replace(/[&<>"']/g, (character) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[character]);
var web = (value) => {
  try {
    const url = new URL(value);
    return url.protocol === "https:" ? escape(url.href) : "";
  } catch {
    return "";
  }
};
async function gallery(items, filename = "./previews/index.html") {
  invariant(Array.isArray(items), "Gallery input must be an array");
  const cards = items.map((item) => {
    const model = item.variants?.find((file) => ["glb", "gltf"].includes(file.format));
    const sound = item.kind === "sfx" && nonMusicalEffect(item.name, item.tags) ? item.preview?.url : null;
    const media = model ? `<model-viewer src="${web(model.url)}" camera-controls touch-action="pan-y" alt="${escape(item.name)}" poster="${web(item.thumbnail)}"></model-viewer>` : sound ? `<audio controls preload="none" src="${web(sound)}"></audio>` : item.thumbnail ? `<img loading="lazy" src="${web(item.thumbnail)}" alt="${escape(item.name)}">` : '<div class="placeholder">Preview available on source page</div>';
    return `<article><div class="media">${media}</div><div class="body"><small>${escape(item.provider)} \xB7 ${escape(item.kind)}</small><h2>${escape(item.name)}</h2><code>${escape(item.ref)}</code><p>${escape(item.license?.id ?? "Check source license")}</p><a href="${web(item.url)}" target="_blank" rel="noopener noreferrer">Open source \u2197</a><p class="mode">Download: ${escape(item.download?.mode ?? "unknown")}</p></div></article>`;
  }).join("\n");
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Asset Scout</title><script type="module" src="/vendor/model-viewer.min.js"><\/script><style>body{background:#10151e;color:#eef2f8;font:16px system-ui;margin:0;padding:32px}header{max-width:1280px;margin:auto}h1{font-size:38px;margin:0}header p{color:#a8b4c7}input{box-sizing:border-box;width:100%;padding:15px;background:#1a2534;color:white;border:1px solid #34445c;border-radius:10px;margin:16px 0 28px}.grid{max-width:1280px;margin:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:20px}article{border:1px solid #34445c;background:#192332;border-radius:14px;overflow:hidden}.media{height:240px;background:#263246;display:grid;place-items:center}.media img{width:100%;height:100%;object-fit:contain}model-viewer{height:240px;width:100%}audio{max-width:95%}.body{padding:20px}h2{font-size:20px}small,.mode{color:#a8b4c7}code{font-size:12px;overflow-wrap:anywhere}a{color:#7edac7}.placeholder{padding:20px;color:#bbc6d8}article[hidden]{display:none}</style></head><body><header><h1>Asset Scout</h1><p>${items.length} assets \xB7 Source and license included \xB7 No account configured</p><input id="filter" placeholder="Filter by name, platform, or license" aria-label="Filter assets"></header><main class="grid">${cards}</main><script>document.querySelector('#filter').addEventListener('input',event=>{for(const card of document.querySelectorAll('article'))card.hidden=!card.textContent.toLowerCase().includes(event.target.value.toLowerCase())})<\/script></body></html>`;
  const path = resolve2(filename);
  await mkdir2(dirname2(path), { recursive: true });
  await writeFile2(path, html);
  return { path, count: items.length, instruction: "Use the serve command for the interactive 3D viewer. Thumbnail previews also work when opening the HTML file." };
}
async function serve({ directory = "./previews", port = 3e3, host = "127.0.0.1" } = {}) {
  integer(port, "port", 1, 65535);
  const root = await realpath(resolve2(directory));
  const mime = { ".mjs":"text/javascript", ".md":"text/plain; charset=utf-8", ".wasm":"application/wasm", ".hdr":"application/octet-stream", ".html": "text/html; charset=utf-8", ".js": "text/javascript", ".json": "application/json", ".glb": "model/gltf-binary", ".gltf": "model/gltf+json", ".bin": "application/octet-stream", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".wav": "audio/wav", ".mp3": "audio/mpeg" };
  const server = createServer(async (request, response) => {
    try {
      if (!["GET", "HEAD"].includes(request.method)) {
        response.writeHead(405).end();
        return;
      }
      const pathname = decodeURIComponent(new URL(request.url, "http://localhost").pathname);
      let path;
      if (pathname === "/vendor/model-viewer.min.js") path = fileURLToPath(new URL("../vendor/model-viewer.min.js",import.meta.url));
      else {
        path = await realpath(resolve2(root, "." + (pathname === "/" ? "/index.html" : pathname)));
        const child = relative(root, path);
        const privateDirs = new Set(["studio", "studio-lokal", "node_modules"]);
        invariant(!child.split(sep).some(name => name.startsWith(".") || privateDirs.has(name.toLowerCase())), "Private path");
        invariant(child !== ".." && !child.startsWith(".." + sep) && !child.startsWith(sep), "Invalid path");
      }
      const info = await stat(path);
      invariant(info.isFile(), "Not a file");
      response.writeHead(200, { "Content-Type": mime[extname(path)] ?? "application/octet-stream", "Content-Length": info.size, "X-Content-Type-Options": "nosniff" });
      if (request.method === "HEAD") response.end();
      else createReadStream2(path).on("error", () => response.destroy()).pipe(response);
    } catch {
      response.writeHead(404, { "Content-Type": "text/plain" }).end("Not found");
    }
  });
  await new Promise((done, reject) => {
    server.once("error", reject);
    server.listen(port, host, done);
  });
  return server;
}
init_client();
init_http();
init_errors();
init_model();
init_media_providers();
var HELP = `Asset Scout \u2014 Sandbox edition. Online sources may require permission.

node asset-scout.mjs platforms
node asset-scout.mjs search "chair" --kind model --sources polyhaven,sketchfab
node asset-scout.mjs search "rain" --kind sfx --sources mixkit
node asset-scout.mjs search "forest" --kind image --sources openverse,wikimedia
node asset-scout.mjs search "kucing lucu" --kind image --sources pinterest
node asset-scout.mjs pin2 "kucing lucu" 20
node asset-scout.mjs pinsave "https://i.pinimg.com/originals/.../image.jpg"
node asset-scout.mjs search "tree" --kind icon --sources iconify
node asset-scout.mjs search "apple" --sources ambientcg --all --ndjson
node asset-scout.mjs info polyhaven:wooden_table_02
node asset-scout.mjs files polyhaven:wooden_table_02
node asset-scout.mjs download polyhaven:wooden_table_02 --format gltf --resolution 1k
node asset-scout.mjs download khronos:Box --format glb --out ./downloads
node asset-scout.mjs preview khronos:Box --out ./previews/index.html
node asset-scout.mjs gallery results.json --out ./previews/index.html
node asset-scout.mjs serve --dir ./previews --port 3000
node asset-scout.mjs batch jobs.json --out ./downloads
node asset-scout.mjs verify ./downloads/khronos/Box--glTF-Binary
node asset-scout.mjs categories polyhaven
node asset-scout.mjs endpoints
node asset-scout.mjs sketchfab popular --params '{"count":6}'
node asset-scout.mjs sketchfab request --endpoint collectionModels --path '{"uid":"UID"}'

Other commands: home, popular, latest, selftest.
Options: --all follows provider pagination; --ndjson streams results.
Optional --limit, --max-pages, --max-bytes, --timeout, --concurrency.
CLI default: 64 MiB per transfer, 25 results, 3 pages max, timeout 15 s. Search defaults to
one provider page; --all continues until the provider stops returning pages.
Platform quotas, accounts, and licenses still apply. Pinterest images do
not automatically carry a free-reuse license. Music is not supported.
Sandbox bundle includes dependencies. Offline: local [words] --kind rig, or search [words] --offline.
Preview viewer bundled. Use --sources local for the included collection.
`;
import { homedir } from "node:os";
import { createInterface } from "node:readline/promises";
import { Writable } from "node:stream";
import { randomBytes } from "node:crypto";
import { execFile } from "node:child_process";
import { once } from "node:events";
const sessionFile = join(homedir(), ".config", "asset-scout", "oauth.json");
const redirect_uri = "http://127.0.0.1:48735/callback";
async function loginSketchfab(client_id) {
  invariant(client_id && /^[\w.-]+$/.test(client_id), "Gunakan login sketchfab CLIENT_ID. Daftarkan Authorization Code dengan redirect URI " + redirect_uri);
  invariant(process.stdin.isTTY, "Jalankan di terminal interaktif");
  const rl = createInterface({ input: process.stdin, terminal: true,
    output: new Writable({ write(chunk, encoding, done) { done(); } }) });
  process.stderr.write("Client Secret aplikasi Sketchfab (tersembunyi): ");
  let client_secret;
  try { client_secret = (await rl.question("")).trim(); }
  finally { rl.close(); process.stderr.write("\n"); }
  invariant(client_secret, "Client Secret diperlukan");
  const state = randomBytes(32).toString("hex");
  const verifier = randomBytes(48).toString("base64url");
  const url = "https://sketchfab.com/oauth2/authorize/?" + new URLSearchParams({
    response_type:"code", client_id, redirect_uri, state, code_challenge_method:"S256",
    code_challenge:createHash("sha256").update(verifier).digest("base64url")
  });
  const server = createServer();
  server.listen(48735,"127.0.0.1");
  await once(server,"listening");
  let timer, code;
  try {
    code = await new Promise((resolveCode,reject) => {
      timer = setTimeout(()=>reject(new AssetError("Waktu login habis")),300000);
      server.on("request",(req,res)=>{
        res.setHeader("Cache-Control","no-store");
        res.setHeader("Referrer-Policy","no-referrer");
        let u; try { u = new URL(req.url,redirect_uri); } catch { res.writeHead(400).end(); return; }
        if(req.method !== "GET" || req.headers.host !== "127.0.0.1:48735" ||
          u?.pathname !== "/callback" || u.searchParams.get("state") !== state) {
          res.writeHead(400).end("Invalid callback"); return;
        }
        res.end("Kembali ke Termux untuk melihat hasil login.");
        const value = u.searchParams.get("code");
        if(value) resolveCode(value);
        else reject(new AssetError("Login dibatalkan atau ditolak"));
      });
      execFile("termux-open-url",[url],err=>{if(err) console.error("Buka di Firefox:",url)});
    });
  } finally { clearTimeout(timer); server.close(); }
  const response = await fetch("https://sketchfab.com/oauth2/token/", {
    method:"POST", redirect:"error", signal:AbortSignal.timeout(20000),
    body:new URLSearchParams({grant_type:"authorization_code",client_id,client_secret,redirect_uri,code,code_verifier:verifier})
  });
  invariant(response.ok,"Sketchfab menolak login HTTP " + response.status);
  const data = await response.json();
  invariant(typeof data.access_token === "string" && data.access_token.length, "Token tidak tersedia");
  await mkdir(dirname(sessionFile),{recursive:true, mode:0o700});
  const tmp = await mkdtemp(join(dirname(sessionFile),".oauth-"));
  try {
    await writeFile(join(tmp,"session"),JSON.stringify({token:data.access_token,
      expires:data.expires_in != null ? Date.now()+1000*Number(data.expires_in) : null}),{mode:0o600,flag:"wx"});
    await rename(join(tmp,"session"),sessionFile);
  } finally { await rm(tmp,{recursive:true,force:true}); }
  console.log("Login Sketchfab berhasil. Untuk keluar gunakan logout sketchfab.");
}
async function sketchfabArchive(item, options) {
  let session;
  if(process.env.SKETCHFAB_API_TOKEN) session={token:process.env.SKETCHFAB_API_TOKEN,personal:true};
  else try { session = JSON.parse(await readFile(sessionFile,"utf8")); }
  catch(err) { if(err.code==="ENOENT") return null; throw err; }
  invariant(!session.expires || Date.now()<session.expires,"Sesi kedaluwarsa. Login ulang.");
  invariant(item.providerDownloadable !== false, "Model tidak tersedia untuk download", "DOWNLOAD_UNAVAILABLE");
  const endpoint = "https://api.sketchfab.com/v3/models/" + modelUid(item.id) + "/download";
  const res = await fetch(endpoint, { headers: { Authorization: (session.personal ? "Token " : "Bearer ") + session.token }, redirect: "error",
    signal: AbortSignal.any([AbortSignal.timeout(20000), ...(options.signal ? [options.signal] : [])]) });
  invariant(res.ok, "Sketchfab HTTP " + res.status + ". Periksa autentikasi dan izin model. " + item.url, "SKETCHFAB_ACCESS");
  const data = await res.json();
  const variants = ["glb","gltf","source","usdz"].filter(key => data[key]?.url && (!options.format || key===options.format)).map(key => {
    const url = data[key].url;
    const parsed = publicUrl(url, ["sketchfab.com","*.sketchfab.com","sketchfab-prod-media.s3.amazonaws.com"]);
    const ext = posix.extname(parsed.pathname).toLowerCase();
    const suffix = key==="glb" ? ".glb" : [".zip",".glb",".usdz"].includes(ext) ? ext : ".bin";
    return { id:key, format:key, files:[{ path:item.id + suffix, url, role:"archive" }] };
  });
  const selected = selectVariant(variants, options);
  return downloadPlan(new AnonymousHttp(), item, selected, { ...options, hosts:[new URL(selected.files[0].url).hostname] });
}
async function installSketchfab(query, directory="public/models", embed=false) {
  invariant(query?.trim(), 'Gunakan install "nama model" [folder] atau embed "nama model" [folder]');
  const scout=new AssetScout();
  const exact=/^(https:\/\/|sketchfab:)/.test(query);
  const matches=exact ? [await scout.info("sketchfab:"+modelUid(query.replace(/^sketchfab:/,"")))] :
    (await scout.provider("sketchfab").search(query,{})).results;
  const words=query.toLowerCase().match(/[\p{L}\p{N}]+/gu)??[];
  const score=a=>words.filter(w=>a.name.toLowerCase().includes(w)).length;
  const item=matches.filter(a=>a.providerDownloadable!==false && (exact||score(a)>0)).sort((a,b)=>score(b)-score(a))[0];
  invariant(item,"Tidak ada model cocok yang dapat diunduh","NOT_FOUND");
  const id=modelUid(item.id);
  if (!embed) {
    const result=await scout.download(item.ref,{directory,format:"glb",timeoutMs:180000});
    const path=join(result.directory,result.entrypoint);
    const f=await openModel(path,"r");
    try {
      const h=Buffer.alloc(12);
      await f.read(h,0,12,0);
      invariant(h.toString("ascii",0,4)==="glTF" && h.readUInt32LE(4)===2 && h.readUInt32LE(8)===(await f.stat()).size,"GLB tidak valid","INVALID_GLB");
    } finally {await f.close()}
    invariant((await verifyDownload(result.directory)).valid,"Verifikasi gagal");
    return {mode:"local",path,ref:item.ref,credit:item.attribution,license:item.license};
  }
  const folder=resolve(directory,"sketchfab",id+"--embed");
  await mkdir(folder,{recursive:true});
  const link="https://sketchfab.com/models/"+id;
  const title=escape(item.name), author=escape(item.authors.join(", "));
  const html=`<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${title}</title>
<style>body{margin:0;background:#14171d;color:white;font:16px system-ui;display:grid;height:100dvh;grid-template-rows:1fr auto}iframe{width:100%;height:100%;border:0}footer{padding:14px 20px}a{color:#84dfff}</style>
<iframe title="${title}" src="${link}/embed" allow="autoplay; fullscreen; xr-spatial-tracking" allowfullscreen></iframe>
<footer><a href="${link}">${title}</a> · ${author} · Sketchfab · ${escape(item.license?.id??"Lihat lisensi")}</footer></html>`;
  const path=join(folder,"index.html");
  await writeFile(path,html,{flag:"wx"});
  return {mode:"online-embed",path,ref:item.ref};
}
import {open as openModel} from "node:fs/promises";
const pinUA="Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36";
function pinURL(value) {
  if(typeof value!=="string")return null;
  try {
    const u=publicUrl(value.replace(/^http:/i,"https:"),["i.pinimg.com"]);
    if(!/^\/(originals|\d+x)\/(?:[\w-]+\/)*[\w-]+\.(?:jpe?g|webp|png|gif|avif)$/i.test(u.pathname)||u.pathname.length>130)return null;
    return u.origin+u.pathname;
  } catch {return null}
}
function pinId(url){return safeId("img_"+Buffer.from(new URL(url).pathname).toString("base64url"))}
function pinSize(url,size){return url.replace(/\/(originals|\d+x)\//,"/"+size+"/")}
async function pinSearch(query,signal){
  const {data}=await axios.get("https://theresapis.vercel.app/search/pinterest?q="+encodeURIComponent(query.trim().slice(0,100)),{
    signal,headers:{"User-Agent":pinUA},timeout:20000,maxRedirects:0,maxContentLength:2*1024*1024});
  invariant(Array.isArray(data?.result),"Format respons Pinterest berubah","RESPONSE_CHANGED");
  const pins=new Map();
  for(const row of data.result){
    const image=pinURL(row?.directLink)||pinURL(row?.link);
    if(!image||pins.has(image))continue;
    const link=typeof row.link==="string" && /^https:\/\/(www\.)?pinterest\.com\/pin\/[\w-]+\/?$/.test(row.link)?row.link:image;
    pins.set(image,{id:pinId(image),name:query,image,link});
  }
  return [...pins.values()];
}
let sharpPin;
async function pinThumb(url){
  sharpPin??=import("sharp").then(m=>m.default).catch(()=>null);
  const sharp=await sharpPin;
  for(const src of new Set([pinSize(url,"474x"),url])){
    try {
      const r=await axios.get(src,{responseType:"arraybuffer",timeout:20000,maxRedirects:0,maxContentLength:3*1024*1024,
        headers:{"User-Agent":pinUA,Referer:"https://www.pinterest.com/"}});
      let mime=r.headers["content-type"]?.split(";")[0], buf=Buffer.from(r.data);
      if(!/^image\/(jpeg|png|gif|webp|avif)$/.test(mime)||!buf.length)continue;
      if(sharp){
        buf=await sharp(buf,{limitInputPixels:30000000}).rotate().resize({width:380,withoutEnlargement:true}).jpeg({quality:70,mozjpeg:true}).toBuffer();
        mime="image/jpeg";
      }
      if(buf.length<=70*1024)return {url,bytes:buf.length,src:"data:"+mime+";base64,"+buf.toString("base64")};
    }catch{}
  }
}
async function pinGallery(args){
  const raw=args.join(" ").trim();
  const match=raw.match(/^(.+\S|\S)\s+(\d{1,2})$/);
  const n=match&&+match[2]>1?Math.min(+match[2],30):20;
  const q=(match&&+match[2]>1?match[1]:raw).slice(0,100);
  invariant(q,"Contoh: pin2 kucing lucu 20");
  const {results}=await new AssetScout().provider("pinterest").search(q);
  const urls=[...new Set(results.map(a=>pinURL(a.thumbnail)).filter(Boolean))];
  invariant(urls.length,"Tidak ada gambar Pinterest","NO_RESULTS");
  for(let i=urls.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[urls[i],urls[j]]=[urls[j],urls[i]]}
  const got=await pool(urls.slice(0,n+10),6,pinThumb);
  const items=[];
  let bytes=0;
  for(const {value:v} of got){
    if(!v||bytes+v.bytes>700*1024)continue;
    items.push(v);bytes+=v.bytes;
    if(items.length===n)break;
  }
  const embedded=items.length;
  if(!embedded)for(const url of urls.slice(0,Math.min(n,10)))items.push({url,src:url});
  const html=pinHTML(q,items);
  const file=resolve("pinterest-"+createHash("sha256").update(q).digest("hex").slice(0,10)+".html");
  await writeFile(file,html);
  return {file,count:items.length,embedded,bytes,urls:items.map(x=>x.url)};
}
function pinHTML(q,items){
  const cols=[0,1].map(c=>'<div>'+items.map((item,i)=>i%2===c?'<button data-i="'+i+'"><img src="'+escape(item.src)+'" alt="Pin '+(i+1)+'"></button>':"").join("")+'</div>').join("");
  return `<!doctype html><html lang="id"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Pinterest · ${escape(q)}</title>
<style>
*{box-sizing:border-box}body{background:#101015;color:white;margin:auto;max-width:420px;font:14px system-ui;padding:12px}form,nav,header,main{display:flex;gap:8px}nav{overflow:auto;margin:10px 0}button,input,a{color:white;background:#303039;border:0;border-radius:22px;padding:11px;white-space:nowrap;cursor:pointer;text-decoration:none}input{flex:1;min-width:0}form button,#save{background:#e60023;font-weight:bold}main{height:min(150vw,600px);overflow:auto;border-radius:16px}main div{flex:1;min-width:0}main button,img{width:100%;display:block}main button{padding:0;border-radius:14px;overflow:hidden;margin-bottom:8px}dialog{background:#09090c;color:white;border:none;padding:8px;width:min(100%,650px);border-radius:16px}dialog::backdrop{background:#000c}header{align-items:center;justify-content:space-between}#photo{object-fit:contain;height:72dvh;touch-action:pan-x}footer{text-align:center;margin:8px}output{position:fixed;bottom:12px;left:50%;transform:translateX(-50%);background:#222;border-radius:20px;z-index:5}output:not(:empty){padding:12px}
</style>
<form><input aria-label="Cari Pinterest" value="${escape(q)}" maxlength="100" required><button>Cari</button></form>
<nav>${["anime aesthetic","wallpaper pc","anime food","kucing lucu"].map(t=>'<button>'+t+'</button>').join("")}</nav>
<main>${cols}</main><footer><button id="up">▲</button> ${items.length} pin · Ketuk untuk memperbesar <button id="down">▼</button></footer>
<small>Cari dan Simpan menyalin perintah untuk chat. Periksa lisensi kreator sebelum digunakan.</small><output></output>
<dialog><header><button id="back">←</button><span></span><button id="link">Salin link</button><button id="save">Simpan</button></header>
<img id="photo" alt="Pin"><footer><button id="prev">▲</button> <a target="_blank" rel="noopener noreferrer">Buka gambar</a> <button id="next">▼</button></footer></dialog>
<script>
const $=s=>document.querySelector(s), urls=${JSON.stringify(items.map(x=>x.url)).replaceAll("<","\\u003c")}, dlg=$("dialog"), photo=$("#photo"), grid=$("main");
let i=0,y=0,timer;
async function copy(text){try{await navigator.clipboard.writeText(text);const o=$("output");(dlg.open?dlg:document.body).append(o);o.textContent="Disalin!";clearTimeout(timer);timer=setTimeout(()=>o.textContent="",2200)}catch{prompt("Salin:",text)}}
$("form").onsubmit=e=>{e.preventDefault();if($("input").value.trim())copy(".pin2 "+$("input").value.trim())};
$("nav").onclick=e=>{if(e.target.matches("button")){$("input").value=e.target.textContent;$("form").requestSubmit()}};
$("#up").onclick=()=>grid.scrollBy({top:-grid.clientHeight*.8,behavior:"smooth"});
$("#down").onclick=()=>grid.scrollBy({top:grid.clientHeight*.8,behavior:"smooth"});
function show(k){i=(k+urls.length)%urls.length;photo.src=$('[data-i="'+i+'"] img').src;$("span").textContent=(i+1)+" / "+urls.length;$("a").href=urls[i];if(!dlg.open)dlg.showModal();const j=i,hd=new Image();hd.onload=()=>{if(j===i)photo.src=hd.src};hd.src=urls[i].replace(/\\/(originals|\\d+x)\\//,"/736x/")}
grid.onclick=e=>{const b=e.target.closest("button");if(b)show(+b.dataset.i)};
$("#back").onclick=()=>dlg.close();$("#link").onclick=()=>copy(urls[i]);$("#save").onclick=()=>copy(".pinsave "+urls[i]);
$("#prev").onclick=()=>show(i-1);$("#next").onclick=()=>show(i+1);
photo.ontouchstart=e=>y=e.touches[0].clientY;photo.ontouchend=e=>{const d=y-e.changedTouches[0].clientY;if(Math.abs(d)>40)show(i+Math.sign(d))};
dlg.onkeydown=e=>{if(e.key==="ArrowDown")show(i+1);if(e.key==="ArrowUp")show(i-1)};
</script></html>`;
}
async function localSearch(query="",{kind,limit=25,license}={}) {
  integer(limit,"limit",1,10000);
  const rows=JSON.parse(await readFile3(new URL("../catalog/assets.json",import.meta.url),"utf8"));
  const words=query.toLowerCase().trim().split(/\s+/);
  const results=rows.filter(a=>{
    if(kind && kind!=="all" && !(kind==="model" && ["prop","rig"].includes(a.kind)) && a.kind!==kind)return false;
    if(license && !a.license.toLowerCase().includes(license.toLowerCase()))return false;
    const s=[a.name,a.kind,...a.tags,...(a.clips||[])].join(" ").toLowerCase().replace(/[_-]/g," ");
    return words.every(w=>s.includes(w.replace(/[_-]/g," ")));
  }).map(a=>({...a,provider:"local",absolutePath:fileURLToPath(new URL("../"+a.path,import.meta.url))}));
  return {query,offline:true,total:results.length,results:results.slice(0,limit)};
}
async function main(args = process.argv.slice(2)) {
  if (args.includes("--offline") && !["local","search","selftest","help","platforms","verify","endpoints"].includes(args[0])) throw new AssetError("Offline supports local, search, verify, platforms, endpoints, selftest and help",{code:"OFFLINE"});
  const pinCommand=args[0]?.replace(/^\./,"").toLowerCase();
  if(["pin2","pinterest2"].includes(pinCommand)){
    console.log(JSON.stringify(await pinGallery(args.slice(1)),null,2));return;
  }
  if(pinCommand==="pinsave"){
    invariant(pinURL(args[1]),"Gunakan URL gambar i.pinimg.com");
    args=["download",pinURL(args[1]),...args.slice(2)];
  }
  if (["install","embed"].includes(args[0])) {
    console.log(JSON.stringify(await installSketchfab(args[1],args[2],args[0]==="embed"),null,2));
    return;
  }
  if (args[0] === "login" && args[1] === "sketchfab") return loginSketchfab(args[2]);
  if (args[0] === "logout" && args[1] === "sketchfab") return rm(sessionFile,{force:true});
  if (args[0] === "cookie" && args[1] === "clear") return rm(join(dirname(sessionFile),"sketchfab.cookie"),{force:true});
  const { values, positionals } = parseArgs({ args, allowPositionals: true, options: {
    offline: {type:"boolean"}, help: { type: "boolean", short: "h" },
    all: { type: "boolean" },
    ndjson: { type: "boolean" },
    sources: { type: "string" },
    kind: { type: "string" },
    limit: { type: "string" },
    "max-pages": { type: "string" },
    format: { type: "string" },
    resolution: { type: "string" },
    variant: { type: "string" },
    out: { type: "string" },
    timeout: { type: "string" },
    concurrency: { type: "string" },
    "max-bytes": { type: "string" },
    dir: { type: "string" },
    port: { type: "string" },
    host: { type: "string" },
    sort: { type: "string" },
    params: { type: "string" },
    path: { type: "string" },
    endpoint: { type: "string" },
    license: { type: "string" }
  } });
  const [command = "help", ...rest] = positionals;
  if (command === "help" || values.help) {
    process.stdout.write(HELP);
    return;
  }
  const controller = new AbortController();
  const interrupt = () => controller.abort();
  process.once("SIGINT", interrupt);
  const number = (name, fallback) => values[name] === void 0 ? fallback : Number(values[name]);
  const scout = new AssetScout({ timeoutMs: number("timeout", 15000) });
  const options = { signal: controller.signal, kind: values.kind ?? "model", sources: values.sources, all: values.all ?? false, limit: number("limit", 25), maxPages: number("max-pages", 3), sort: values.sort, license: values.license, filters: values.params ? JSON.parse(values.params) : {} };
  const transfer = { signal: controller.signal, directory: values.out ?? "./downloads", format: values.format, resolution: values.resolution, variant: values.variant, concurrency: number("concurrency", 3), maxBytes: number("max-bytes", 67108864), timeoutMs: number("timeout", 15000) };
  let output;
  try {
    if (command==="local" || (command==="search" && (values.offline || values.sources==="local"))) {
      output=await localSearch(rest.join(" "), {kind:values.kind,license:values.license,limit:number("limit",25)});
      if(values.ndjson){for(const a of output.results)console.log(JSON.stringify(a));return}
    } else if (command === "platforms") output = scout.platforms();
    else if (command === "endpoints") output = scout.endpoints();
    else if (command === "search" && values.ndjson) {
      for await (const event of scout.iterate(rest.join(" "), options)) process.stdout.write(JSON.stringify(event) + "\n");
      return;
    } else if (["search", "popular", "latest"].includes(command)) output = await scout[command](rest.join(" "), options);
    else if (command === "home") output = await scout.home(options);
    else if (command === "info") output = await scout.info(rest[0], options);
    else if (command === "files") output = await scout.files(rest[0], options);
    else if (command === "download") output = await scout.download(rest[0], transfer);
    else if (command === "batch") output = await scout.batch(JSON.parse(await readFile3(rest[0], "utf8")), transfer);
    else if (command === "verify") output = await verifyDownload(rest[0]);
    else if (command === "categories") output = await scout.categories(rest[0], options);
    else if (command === "preview") output = await gallery([await scout.info(rest[0], options)], values.out);
    else if (command === "gallery") {
      const data = JSON.parse(await readFile3(rest[0], "utf8"));
      output = await gallery(Array.isArray(data) ? data : data.results, values.out);
    } else if (command === "serve") {
      const server = await serve({ directory: values.dir, port: number("port", 3e3), host: values.host });
      process.stdout.write(JSON.stringify({ url: `http://${values.host ?? "127.0.0.1"}:${server.address().port}` }) + "\n");
      await new Promise((done) => controller.signal.addEventListener("abort", () => server.close(done), { once: true }));
      return;
    } else if (command === "sketchfab") {
      const client = scout.provider("sketchfab").client;
      const action = rest[0];
      const allowed = /* @__PURE__ */ new Set(["home", "popular", "trending", "latest", "staffPicks", "downloadable", "mostViewed", "animated", "rigged", "pbr", "categories", "licenses", "tags", "collections", "users"]);
      if (action === "request") output = await client.request(values.endpoint, { path: values.path ? JSON.parse(values.path) : {}, query: options.filters, signal: controller.signal });
      else {
        invariant(allowed.has(action), "Use a supported Sketchfab discovery command or request");
        output = await client[action](options.filters, { signal: controller.signal });
      }
    } else if (command === "selftest") output = await selftest();
    else throw new Error("Unknown command. Run with --help.");
    const serialized = JSON.stringify(output, null, 2) + "\n";
    if (values.out && ["local","search", "home", "popular", "latest", "info", "files", "endpoints", "platforms"].includes(command)) await writeFile3(resolve3(values.out), serialized);
    else process.stdout.write(serialized);
    if (output?.valid === false || Array.isArray(output) && output.some((item) => item.ok === false) || output?.results?.length === 0 && Object.keys(output?.errors ?? {}).length) process.exitCode = 1;
  } finally {
    process.removeListener("SIGINT", interrupt);
  }
}
async function selftest() {
  const assert = await import("node:assert/strict");
  const { relativeFile: relativeFile2, selectVariant: selectVariant2 } = await Promise.resolve().then(() => (init_model(), model_exports));
  const { publicUrl: publicUrl2, retryDelay: retryDelay2 } = await Promise.resolve().then(() => (init_http(), http_exports));
  const { publicPins: publicPins2, nonMusicalEffect: nonMusicalEffect2 } = await Promise.resolve().then(() => (init_media_providers(), media_providers_exports));
  const { SketchfabClient: SketchfabClient2, modelUid: modelUid2 } = await Promise.resolve().then(() => (init_client(), client_exports));
  assert.throws(() => relativeFile2("../secret"));
  assert.throws(() => relativeFile2("C:\\secret"));
  assert.equal(relativeFile2("textures/base.png"), "textures/base.png");
  assert.throws(() => publicUrl2("https://evil.test/", ["api.polyhaven.com"]));
  assert.equal(retryDelay2({ "retry-after": "2" }), 2e3);
  assert.equal(nonMusicalEffect2("Rain in the forest"), true);
  assert.equal(nonMusicalEffect2("Melodical flute music"), false);
  assert.equal(selectVariant2([{ id: "a", format: "gltf" }, { id: "b", format: "glb" }]).id, "b");
  assert.equal(modelUid2("https://sketchfab.com/3d-models/chair-0123456789abcdef0123456789abcdef"), "0123456789abcdef0123456789abcdef");
  const client = new SketchfabClient2();
  assert.match(client.buildUrl("searchModels", { query: { downloadable: false, tags: ["wood", "chair"] } }), /downloadable=false/);
  assert.throws(() => client.buildUrl("searchModels", { query: { typo: true } }));
  const pins = publicPins2('<script type="application/json">{"pin":{"id":"123","images":{"orig":{"url":"https://i.pinimg.com/originals/test.jpg"}},"title":"Chair"}}<\/script>');
  assert.equal(pins[0].id, "123");
  const scout = new AssetScout();
  assert.equal(scout.platforms().length, 12);
  return { ok: true, checks: 13, platforms: scout.platforms().length };
}
if (process.argv[1] && pathToFileURL(resolve3(process.argv[1])).href === import.meta.url) {
  main().catch((error) => {
    process.stderr.write(JSON.stringify({ error: errorData(error) }, null, 2) + "\n");
    process.exitCode = 1;
  });
}
export {
  localSearch, AnonymousHttp,
  AssetError,
  AssetScout,
  PLATFORM_INFO,
  SketchfabClient,
  SketchfabError,
  addGltfDependencies,
  downloadPlan,
  gallery,
  main,
  modelUid,
  nonMusicalEffect,
  parseReference,
  publicPins,
  publicUrl,
  relativeFile,
  retryDelay,
  selectVariant,
  serve,
  summarizeModel,
  verifyDownload
};
