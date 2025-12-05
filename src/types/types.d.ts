export interface IAeroConfig<T= any> {
	url?: string;
	method?: Method;
	baseURL?: string;
	headers?: Record<string, string>;
	params?: Record<string, any>;
	data?: T;
	timeout?: number;
	signal?: AbortSignal;
}

export enum Method {
	GET = "GET",
	POST = "POST",
	PUT = "PUT",
	PATCH = "PATCH",
	DELETE = "DELETE",
	HEAD = "HEAD",
	OPTIONS = "OPTIONS",
}
