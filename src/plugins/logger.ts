import Elysia from "elysia";
import { log } from "@/services/logger";

const logger = new Elysia({ name: "logger" })
	.decorate("log", log)
	.onRequest(({ log, request }) => {
		log.info(
			{
				method: request.method,
				url: request.url,
				user_agent: request.headers.get("user-agent"),
				ip:
					request.headers.get("x-forwarded-for") ??
					request.headers.get("x-real-ip"),
			},
			"Incoming request",
		);
	})
	.onAfterHandle(({ log, request, set }) => {
		log.info(
			{
				method: request.method,
				url: request.url,
				status: set.status,
			},
			"Request completed",
		);
	})
	.onError(({ log, request, error }) => {
		log.info(
			{
				method: request.method,
				url: request.url,
				err: error,
			},
			"Request error",
		);
	});

export { logger };
