import { IAeroConfig } from "../types/types.d";

export class AeroError extends Error {
	config: IAeroConfig;
	code?: string;
	statusCode?: number;
	response?: any;
	request?: any;
	isAeroError: boolean;

	constructor(
		message: string,
		config: IAeroConfig,
		code?: string,
		statusCode?: number,
		request?: any,
		response?: any
	) {
		super(message);
		this.name = "AeroError";
		this.config = config;
		this.code = code;
		this.statusCode = statusCode;
		this.request = request;
		this.response = response;
		this.isAeroError = true;
	}
}
