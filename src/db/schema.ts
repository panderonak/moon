import { relations, sql } from "drizzle-orm";
import { int, sqliteTable, text } from "drizzle-orm/sqlite-core";

export const usersTable = sqliteTable("users_table", {
	id: int().primaryKey({ autoIncrement: true }),
	name: text().notNull(),
	password: text().notNull(),
	email: text().notNull().unique(),
	created_at: text("created_at").default(sql`CURRENT_TIMESTAMP`),
	updated_at: text("created_at")
		.default(sql`CURRENT_TIMESTAMP`)
		.$onUpdateFn(() => sql`CURRENT_TIMESTAMP`),
});

export const notesTable = sqliteTable("notes_table", {
	id: int().primaryKey({
		autoIncrement: true,
	}),
	user_id: int()
		.notNull()
		.references(() => usersTable.id, { onDelete: "cascade" }),
	title: text().notNull().unique(),
	content: text().notNull(),
	created_at: text("created_at").default(sql`CURRENT_TIMESTAMP`),
	updated_at: text("created_at")
		.default(sql`CURRENT_TIMESTAMP`)
		.$onUpdateFn(() => sql`CURRENT_TIMESTAMP`),
});

export const usersRelations = relations(usersTable, ({ many }) => ({
	notes: many(notesTable),
}));

export const notesRelations = relations(notesTable, ({ one }) => ({
	user: one(usersTable, {
		fields: [notesTable.user_id],
		references: [usersTable.id],
	}),
}));

export type User = typeof usersTable.$inferSelect;
export type NewUser = typeof usersTable.$inferInsert;

export type Note = typeof notesTable.$inferSelect;
export type NewNote = typeof notesTable.$inferInsert;

export const table = {
	usersTable,
	usersRelations,
	notesTable,
	notesRelations,
} as const;

export type Table = typeof table;
