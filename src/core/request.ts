import { AeroResponse } from "../utils/response";
import { AeroError } from "../utils/error";
import { IAeroConfig, Method } from "../types/types.d";
import URL from "../utils/url";

async function dispatchRequest<T>(config: IAeroConfig<T>) {

	if (!config.url) {
		throw new AeroError("URL is required", config, "EINVALIDURL", undefined, null, null);
	}

	// If URL is absolute, use it directly; otherwise require baseURL
	const isAbsoluteUrl = config.url.startsWith("http://") || config.url.startsWith("https://");
	if (!isAbsoluteUrl && !config.baseURL) {
		throw new AeroError("baseURL is required when url is relative", config, "EINVALIDURL", undefined, null, null);
	}

	const baseURL = config.baseURL || "";
	const builtUrl = isAbsoluteUrl ? config.url : URL.buildUrl(baseURL, config.url);
	let url = URL.appendParams(builtUrl, config.params);
	let headers = config.headers ?? {};
	let method = config.method;
	let stringifyBody: string | undefined;
	let timeoutId: any;

	// GET, HEAD, and DELETE requests should not have a body
	const methodsWithoutBody = [Method.GET, Method.HEAD, Method.DELETE];
	const shouldHaveBody = config.data && !methodsWithoutBody.includes(method as Method);

	if (shouldHaveBody) {
		if (typeof config.data === "object") {
			stringifyBody = JSON.stringify(config.data);
			headers = { "Content-Type": "application/json", ...headers };
		} else {
			stringifyBody = config.data as string;
		}
	}

	const controller = new AbortController();

	if (config.signal) {
		if (config.signal.aborted) {
			controller.abort();
		} else {
			config.signal.addEventListener("abort", () => controller.abort());
		}
	}

	if (config.timeout && config.timeout > 0) {
		timeoutId = setTimeout(() => controller.abort(), config.timeout);
	}

	const init: RequestInit = {
		method,
		headers,
		body: stringifyBody,
		signal: controller.signal,
	};

	let data;
	let response: Response | null = null;

	try {
		response = await fetch(url, init);
		if ((response.headers.get("content-type") || "")?.includes("application/json")) {
			data = await response.json();
		} else {
			data = await response.text();
		}

		const aeroResponse = new AeroResponse<T>(
			data,
			response.status,
			response.statusText,
			Object?.fromEntries(response.headers.entries()),
			config,
			config.data ?? null
		);

		if (!response.ok) {
			throw new AeroError(
				`Request failed with status code ${response.status}`,
				config,
				String(response.status),
				response.status,
				config.data ?? null,
				data
			);
		}

		return aeroResponse;
	} catch (err: any) {
		if (timeoutId) clearTimeout(timeoutId);

		if (err?.name === "AbortError") {
			throw new AeroError(
				`timeout of ${config.timeout}ms exceeded`,
				config,
				"ECONNABORTED",
				undefined,
				config.data ?? null,
				null
			);
		}

		if (err && (err as AeroError).isAeroError) {
			throw err;
		}

		throw new AeroError(
			err?.message || "Network Error",
			config,
			response?.statusText || err?.code,
			response?.status,
			config.data ?? null,
			null
		);
	} finally {
		if (timeoutId) {
			clearTimeout(timeoutId);
		}
	}
}

const Request = {
	dispatchRequest,
};
export default Request;
