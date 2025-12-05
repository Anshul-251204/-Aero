function buildUrl(baseurl: string, url: string): string {
	// If url is absolute (starts with http:// or https://), return it as-is
	if (url.startsWith("http://") || url.startsWith("https://")) {
		return url;
	}

	// If no baseurl, return url as-is
	if (!baseurl) {
		return url;
	}

	// Normalize baseurl - remove trailing slash
	const normalizedBase = baseurl.endsWith("/") ? baseurl.slice(0, -1) : baseurl;
	
	// Normalize url - ensure it starts with /
	const normalizedUrl = url.startsWith("/") ? url : `/${url}`;

	return `${normalizedBase}${normalizedUrl}`;
}

function appendParams(
	url: string,
	params?: Record<string, string | number | boolean | null | undefined>
): string {
	if (!params || Object.keys(params).length === 0) return url;

	const searchParams = new URLSearchParams();

	Object.entries(params).forEach(([key, value]) => {
		if (value === null || value === undefined) return;
		searchParams.append(key, String(value));
	});

	const queryString = searchParams.toString();
	if (!queryString) return url;

	return url.includes("?") ? `${url}&${queryString}` : `${url}?${queryString}`;
}

const URL = {
	appendParams,
	buildUrl
}

export default URL;