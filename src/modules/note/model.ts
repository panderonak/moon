import { t } from "elysia";
import { db } from "@/db/model";

const _createNote = db.insert.note;
const _note = db.select.note;

export const Note = t.Object({
	title: _createNote.title,
	content: _createNote.content,
});

export const CreateNote = t.Object({
	user_id: _createNote.user_id,
	title: _createNote.title,
	content: _createNote.content,
});

export const UpdateNote = t.Partial(
	t.Object({
		title: _createNote.title,
		content: _createNote.content,
	}),
);

export const NoteResponse = t.Object({
	note: t.Object({
		id: _note.id,
		user_id: _note.user_id,
		title: _note.title,
		content: _note.content,
		created_at: _note.created_at,
		updated_at: _note.updated_at,
	}),
	message: t.String(),
});

export const NotesPaginationQuery = t.Object({
	page: t.Optional(
		t.Numeric({
			description: "Page number (default: 1)",
			minimum: 1,
			default: 1,
		}),
	),
	limit: t.Optional(
		t.Numeric({
			description: "Number of items per page (default: 10)",
			minimum: 1,
			maximum: 100,
			default: 10,
		}),
	),
});

export const NotesPaginationResponse = <T extends ReturnType<typeof t.Object>>(
	itemSchema: T,
) =>
	t.Object({
		items: t.Array(itemSchema),
		currentPage: t.Integer({
			description: "Current page number",
		}),
		totalPages: t.Integer({
			description: "Total number of pages",
		}),
		totalItems: t.Integer({
			description: "Total number of items",
		}),
		hasNextPage: t.Boolean({
			description: "Whether there is a next page",
		}),
		hasPreviousPage: t.Boolean({
			description: "Whether there is a previous page",
		}),
	});

export type Note = typeof Note.static;
export type CreateNote = typeof CreateNote.static;
export type UpdateNote = typeof UpdateNote.static;
export type NotesPaginationQuery = typeof NotesPaginationQuery.static;
