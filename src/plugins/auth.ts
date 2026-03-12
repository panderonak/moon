import bearer from "@elysiajs/bearer";
import { Elysia } from "elysia";
import { token } from "@/plugins/jwt";

const authMacro = new Elysia({ name: "auth-macro" })
	.use(token)
	.use(bearer())
	.macro({
		auth: {
			async resolve({ status, bearer, jwt }) {
				if (!bearer) {
					return status("Unauthorized", {
						message: "Invalid or expired token",
					});
				}

				const payload = await jwt.verify(bearer);

				if (!payload || !payload.sub) {
					return status("Unauthorized", {
						message: "Invalid or expired token",
					});
				}

				return { user: payload };
			},
		},
	});

export { authMacro };
