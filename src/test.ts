import { Aero } from "./index";

const api = new Aero({
	baseURL: "http://localhost:4000",
	timeout: 1000,
});

// api.interceptors.request.use(
// 	async (config) => {
// 		return config;
// 	},
// 	(error) => {
// 		return Promise.reject(error);
// 	}
// );

// api.interceptors.request.use(
// 	async (config) => {
// 		return config;
// 	},
// 	(error) => {
// 		return Promise.reject(error);
// 	}
// );

api.interceptors.response.use(
	async (response) => {
		console.log("Response Interceptor:", response);
		return response;
	},
	(error) => {
		console.log("Response Error Interceptor:", error);
		if (error.statusCode === 403) {
			// handle 403 error globally
			console.log("Forbidden error - handling globally");
		} 
			return Promise.reject(error);
		
	}
);

api.post(
	"/post/without-auth",
	{ name: "Aero" },
	{
		params: { name: "Aero" },
		headers: { "X-Another-Custom-Header": "AnotherValue" },
	}
)
	.then((res) => {
		console.log("GET /get response: \n\n");
		// console.log("data", res.data);
		// console.log("headers", res.headers);
	})
	.catch((err) => {
		// console.log("error from catch", err);
	});
