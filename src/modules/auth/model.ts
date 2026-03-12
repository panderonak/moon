import { t } from "elysia";
import { db } from "@/db/model";

const _createUser = db.insert.user;
const _user = db.select.user;

export const SignUpBody = t.Object({
	email: _createUser.email,
	password: _createUser.password,
	name: _createUser.name,
});

export const SignUpResponse = t.Object({
	id: _user.id,
	name: _user.name,
	email: _user.email,
	token: t.String(),
	message: t.Literal("User created successfully"),
});

export const SignInBody = t.Object({
	email: _user.email,
	password: _user.password,
});

export const SignInResponse = t.Object({
	user: t.Object({
		id: _user.id,
		name: _user.name,
		email: _user.email,
	}),
	token: t.String(),
	message: t.Literal("You have successfully signed in."),
});

export type SignUpBody = typeof SignUpBody.static;
export type SignUpResponse = typeof SignUpResponse.static;
export type SignInBody = typeof SignInBody.static;
export type SignInResponse = typeof SignInResponse.static;
