import { IAeroConfig } from "../types/types.d";
import { AeroError } from "../utils/error";

export class InterceptorsManager<T = any> {
	private interceptors: Array<{
		onFulfilled: (value: T) => T | Promise<T>;
		onRejected?: (error: any) => any;
	}> = [];

	use(onFulfilled: (value: T) => T | Promise<T>, onRejected?: (error: AeroError) => any): number {
		this.interceptors.push({ onFulfilled, onRejected });
		return this.interceptors.length - 1;
	}

	eject(id: number): void {
		if (this.interceptors[id]) {
			this.interceptors.splice(id, 1);
		}
	}

	async run(value: T): Promise<T> {
		let result = value;
		for (const interceptor of this.interceptors) {
			try {
				result = await interceptor.onFulfilled(result);
			} catch (error) {
				if (interceptor.onRejected) {
					result = await interceptor.onRejected(error);
				} else {
					throw error;
				}
			}
		}

		return result;
	}

	async runError(error: any): Promise<any> {
		let currentError = error;

		for (const interceptor of this.interceptors) {
			if (!interceptor.onRejected) continue;

			try {
				const maybeResult = await interceptor.onRejected(currentError);
				if (maybeResult !== undefined) {
					// start a success chain from here
					return this.run(maybeResult as T);
				}
			} catch (e) {
				currentError = e;
			}
		}

		throw currentError;
	}
}
