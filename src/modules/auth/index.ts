import Elysia, { status, t } from "elysia";
import {
	SignInBody,
	SignInResponse,
	SignUpBody,
	SignUpResponse,
} from "@/modules/auth/model";
import { authService } from "@/modules/auth/service";
import { token } from "@/plugins/jwt";
import { logger } from "@/plugins/logger";

const auth = new Elysia({ prefix: "/auth" })
	.use(logger)
	.use(token)
	.post(
		"/sign-up",
		async ({ body, jwt, cookie: { auth }, log, request }) => {
			try {
				const res = await authService.signUp(body);

				if (res.code !== 201) {
					return res;
				}

				const { user, message } = res.response;

				const { id, name, email } = user;

				const value = await jwt.sign({
					sub: String(id),
				});

				auth.set({
					value,
					httpOnly: true,
					maxAge: 300,
				});

				log.info(
					{
						event: "auth.sign_up",
						method: request.method,
						url: request.url,
						userAgent: request.headers.get("user-agent"),
						ip:
							request.headers.get("x-forwarded-for") ??
							request.headers.get("x-real-ip"),
					},
					"User account created",
				);

				return {
					user: {
						id,
						name,
						email,
					},
					message,
					token: value,
				};
			} catch (err) {
				log.error({ err, event: "auth.sign_up_error" }, "Failed to sign up");

				return status("Internal Server Error");
			}
		},
		{
			body: SignUpBody,
			response: {
				201: SignUpResponse,
				409: t.Object({
					message: t.Literal("User already exists"),
				}),
				500: t.Object({
					message: t.Literal("Unable to register the user at this time"),
				}),
			},
			detail: {
				summary: "Register a new user",
				description:
					"Creates a new user account using name, email, and password. If the email is not already registered, a new user record will be created and a JWT authentication token will be issued. The token is also stored in an HTTP-only cookie for session authentication.",
			},
		},
	)
	.post(
		"/sign-in",
		async ({ body, jwt, cookie: { auth }, log, request }) => {
			const res = await authService.signIn(body);

			if (res.code !== 200) {
				log.error({ event: "auth.sign_in_error" }, "Failed to sign in");
				return res;
			}

			const { user, message } = res.response;

			const { id, name, email } = user;

			const value = await jwt.sign({
				sub: String(id),
			});

			auth.set({
				value,
				httpOnly: true,
				maxAge: 300,
			});

			log.info(
				{
					event: "auth.sign_in",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"User signed in",
			);

			return {
				user: { id, name, email },
				message,
				token: value,
			};
		},
		{
			body: SignInBody,
			response: {
				200: SignInResponse,
				401: t.Object({
					message: t.Literal("Invalid credentials"),
				}),
			},
			detail: {
				summary: "Authenticate user",
				description:
					"Authenticates an existing user using email and password. If the credentials are valid, a JWT authentication token is generated and returned. The token is also stored in an HTTP-only cookie for subsequent authenticated requests.",
			},
		},
	);

export { auth };
