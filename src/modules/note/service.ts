import { and, count, desc, eq } from "drizzle-orm";
import { status } from "elysia";
import { db } from "@/db";
import { notesTable } from "@/db/schema";
import type { CreateNote } from "@/modules/note/model";

interface PaginatedResult<T> {
	items: T[];
	currentPage: number;
	totalPages: number;
	totalItems: number;
	hasNextPage: boolean;
	hasPreviousPage: boolean;
}

class NoteService {
	async create({ title, content, user_id }: CreateNote) {
		const [note] = await db
			.insert(notesTable)
			.values({
				title,
				content,
				user_id,
			})
			.returning();

		if (!note) {
			return status("Internal Server Error", {
				message: "Unable to create the note at this time",
			});
		}

		return status("Created", {
			note,
			message: "Note created successfully",
		});
	}

	async getAllNotes(page: number = 1, limit: number = 10, user_id: number) {
		const currentPage = Math.max(1, page);
		const offset = (currentPage - 1) * limit;

		const [{ value: totalItems }] = await db
			.select({ value: count() })
			.from(notesTable)
			.where(eq(notesTable.user_id, user_id));

		const totalPages = Math.ceil(totalItems / limit);

		const items = await db
			.select()
			.from(notesTable)
			.orderBy(desc(notesTable.created_at), desc(notesTable.id))
			.limit(limit)
			.offset(offset)
			.where(eq(notesTable.user_id, user_id));

		return {
			items,
			currentPage,
			totalPages,
			totalItems,
			hasNextPage: currentPage < totalPages,
			hasPreviousPage: currentPage > 1,
		} as PaginatedResult<typeof notesTable.$inferSelect>;
	}

	async getNoteById(id: number, user_id: number) {
		const note = await db.query.notesTable.findFirst({
			where: (notes, { and, eq }) =>
				and(eq(notes.user_id, user_id), eq(notes.id, id)),
		});

		if (!note) {
			return status("Not Found", {
				message: "Note is not found",
			});
		}

		return status("OK", {
			note,
			message: "Successfully retrieved the note",
		});
	}

	async delete(id: number, user_id: number) {
		const [note] = await db
			.delete(notesTable)
			.where(and(eq(notesTable.id, id), eq(notesTable.user_id, user_id)))
			.returning();

		if (!note) {
			return status("Not Found", {
				message: "Note not found",
				status: false as const,
			});
		}

		return status("OK", {
			message: "Note deleted successfully",
			status: true,
		} as const);
	}

	async update(id: number, user_id: number, title?: string, content?: string) {
		const existingNote = await db.query.notesTable.findFirst({
			where: (notes, { eq }) => eq(notes.id, id),
		});

		if (!existingNote) {
			return status("Not Found", {
				message: "Note not found",
			});
		}

		if (existingNote.user_id !== user_id) {
			return status("Forbidden", {
				message: "This action is not allowed",
			});
		}

		const [note] = await db
			.update(notesTable)
			.set({
				title,
				content,
			})
			.where(eq(notesTable.id, id))
			.returning();

		return status("OK", {
			note,
			message: "Note updated successfully",
		});
	}
}

export const noteService = new NoteService();
