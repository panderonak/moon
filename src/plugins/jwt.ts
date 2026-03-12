import jwt from "@elysiajs/jwt";
import { Elysia } from "elysia";

const token = new Elysia({ name: "plugin.jwt" }).use(
	jwt({
		name: "jwt",
		secret: process.env.JWT_SECRET!,
		exp: "13m",
	}),
);

export { token };
