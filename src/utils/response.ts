import { IAeroConfig } from "../types/types.d";

export class AeroResponse<T = any> {
	data: T;
	status: number;
	statusText: string;
	headers: Record<string, string>;
	config: IAeroConfig;
	request?: any;

	constructor(
		data: T,
		status: number,
		statusText: string,
		headers: Record<string, string>,
		config: IAeroConfig,
		request: any
	) {
		this.data = data;
		this.status = status;
		this.statusText = statusText;
		this.headers = headers;
		(this.config = config), (this.request = request);
	}

	ok() {
		return this.status >= 200 && this.status < 300;
	}
}
