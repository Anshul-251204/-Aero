import Config from "../config/config";
import { IAeroConfig, Method } from "../types/types.d";
import { AeroResponse } from "../utils/response";
import { InterceptorsManager } from "./interceptor";
import Request from "./request";

export class Aero {
	defaultConfig: IAeroConfig;
	interceptors: {
		request: InterceptorsManager<IAeroConfig>;
		response: InterceptorsManager<AeroResponse<any>>;
	};

	constructor(config?: IAeroConfig) {
		this.defaultConfig = config ?? {};
		this.interceptors = {
			request: new InterceptorsManager<IAeroConfig>(),
			response: new InterceptorsManager<AeroResponse<any>>(),
		};
	}

	async request<T = any>(config: IAeroConfig<T>): Promise<AeroResponse<T>> {
		const mergedConfig = Config.merger(this.defaultConfig, config);
		// run request interceptors
		let finalConfig = await this.interceptors.request.run(mergedConfig);
		// dispatch request
		let response: any;
		try {
			response = await Request.dispatchRequest(finalConfig);
			// run response interceptors
			const finalResponse = await this.interceptors.response.run(response);
			return finalResponse;
		} catch (error) {
			const finalResponse = await this.interceptors.response.runError(error);
			return finalResponse;
		}
	}

	async get<T = any>(url: string, config?: IAeroConfig<T>): Promise<AeroResponse<T>> {
		return this.request<T>({
			...this.defaultConfig,
			...config,
			method: Method.GET,
			url,
		});
	}

	async post<T = any>(url: string, data?: any, config?: IAeroConfig<T>): Promise<AeroResponse<T>> {
		const finalConfig = this.prepareConfig(Method.POST, url, data, config);
		return this.request<T>(finalConfig);
	}

	async put<T = any>(url: string, data?: any, config?: IAeroConfig<T>): Promise<AeroResponse<T>> {
		const finalConfig = this.prepareConfig(Method.PUT, url, data, config);
		return this.request<T>(finalConfig);
	}

	async patch<T = any>(url: string, data?: any, config?: IAeroConfig<T>): Promise<AeroResponse<T>> {
		const finalConfig = this.prepareConfig(Method.PATCH, url, data, config);
		return this.request<T>(finalConfig);
	}

	async delete<T = any>(url: string, config?: IAeroConfig<T>): Promise<AeroResponse<T>> {
		return this.request<T>({
			...this.defaultConfig,
			...config,
			method: Method.DELETE,
			url,
		});
	}

	private prepareConfig<T = any>(
		method: Method,
		url: string,
		data?: any,
		config?: IAeroConfig<T>
	): IAeroConfig<T> {
		return { ...this.defaultConfig, ...config, method, url, data };
	}
}
