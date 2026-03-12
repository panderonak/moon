import bcrypt from "bcryptjs";
import { status } from "elysia";
import { db } from "@/db";
import { usersTable } from "@/db/schema";
import type { SignInBody, SignUpBody } from "@/modules/auth/model";

class AuthService {
	async signUp({ name, password, email }: SignUpBody) {
		const existingUser = await db.query.usersTable.findFirst({
			where: (users, { eq }) => eq(users.email, email),
		});

		if (existingUser) {
			return status("Conflict", {
				message: "User already exists",
			});
		}

		const salt = await bcrypt.genSalt(10);
		const hash = await bcrypt.hash(password, salt);

		const [user] = await db
			.insert(usersTable)
			.values({
				name,
				email,
				password: hash,
			})
			.returning({
				id: usersTable.id,
				name: usersTable.name,
				email: usersTable.email,
			});

		if (!user) {
			return status("Internal Server Error", {
				message: "Unable to register the user at this time",
			});
		}

		return status("Created", {
			user,
			message: "User created successfully",
		});
	}

	async signIn({ email, password }: SignInBody) {
		const existingUser = await db.query.usersTable.findFirst({
			where: (users, { eq }) => eq(users.email, email),
		});

		if (!existingUser) {
			return status("Unauthorized", {
				message: "Invalid credentials",
			});
		}

		const match = await bcrypt.compare(password, existingUser.password);

		if (!match) {
			return status("Unauthorized", {
				message: "Invalid credentials",
			});
		}

		return status("OK", {
			user: existingUser,
			message: "You have successfully signed in.",
		});
	}
}

export const authService = new AuthService();
