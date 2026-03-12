import { createInsertSchema, createSelectSchema } from "drizzle-typebox";
import { t } from "elysia";
import { table } from "@/db/schema";
import { spreads } from "@/db/utils";

/**
 * Centralized database schema registery.
 *
 * Purpose:
 * - Derive runtime validation schemas directly from drizzle tables.
 * - Avoid dulpicating DTOs / manual validators.
 * - Provide a single source of truth for insert + select shapes.
 *
 * Struture:
 * - db.insert — schemas for write operations (API body validation)
 * - db.select — schemas for read operations (response shaping)
 */
const db = {
	// Here `spreads` is a helper function which converts a TypeBox schema into a plain object which can be easily accessed
	insert: spreads(
		{
			// Insert schemas exclude generated fields (eg. id, timestamps)
			user: createInsertSchema(table.usersTable, {
				email: t.String({ format: "email", error: "Invalid email format" }),
				password: t.String({
					minLength: 8,
					maxLength: 16,
					pattern:
						"^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)(?=.*[@$!%*?&])[A-Za-z\\d@$!%*?&]{8,16}$",
					error:
						"Password must be 8–16 characters long and include at least one uppercase letter, one lowercase letter, one number, and one special character (@$!%*?&).",
				}),
			}),
			note: createInsertSchema(table.notesTable),
		},
		"insert",
	),
	select: spreads(
		{
			// Select schemas reflect full DB return shape
			user: createSelectSchema(table.usersTable, {
				email: t.String({ format: "email" }),
			}),
			note: createSelectSchema(table.notesTable),
		},
		"select",
	),
} as const; // Preserve literal types for strong inference & autocomplete

export { db };
