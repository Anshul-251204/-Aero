function merger<T>(defaultConfig: T, config?: T): T {
	const mergedHeaders = {
		...(defaultConfig as any).headers,
		...(config as any)?.headers,
	};

	const mergedParams = {
		...(defaultConfig as any).params,
		...(config as any)?.params,
	};

	return { 
		...defaultConfig, 
		...config, 
		headers: mergedHeaders,
		params: mergedParams
	};
}


const Config = {
    merger,
};
export default Config;