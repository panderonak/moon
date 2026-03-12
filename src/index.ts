import { fromTypes, openapi } from "@elysiajs/openapi";
import { Elysia } from "elysia";
import { auth, note, otel } from "@/modules";

const app = new Elysia({ prefix: "/api" })
	.use(
		openapi({
			references: fromTypes(
				process.env.NODE_ENV === "production"
					? "dist/src/index.d.ts"
					: "src/index.ts",
			),
			documentation: {
				info: {
					title: "Notes API Documentation",
					description: "This is documentation for this API",
					version: "1.0.0",
				},
			},
		}),
	)
	.use(otel)
	.get("/", () => "Hello Elysia")
	.use(auth)
	.use(note)
	.listen(3000);

process.on("beforeExit", app.stop);

console.log(
	`🦊 Elysia is running at ${app.server?.hostname}:${app.server?.port}`,
);
