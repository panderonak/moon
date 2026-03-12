import Elysia, { t } from "elysia";
import {
	Note,
	NoteResponse,
	NotesPaginationQuery,
	NotesPaginationResponse,
	UpdateNote,
} from "@/modules/note/model";
import { noteService } from "@/modules/note/service";
import { authMacro } from "@/plugins/auth";
import { token } from "@/plugins/jwt";
import { logger } from "@/plugins/logger";

const note = new Elysia({ prefix: "/note" })
	.use(logger)
	.use(token)
	.use(authMacro)
	.post(
		"/create",
		async ({ body, log, request, user }) => {
			const { title, content } = body;
			const { sub } = user;

			const res = await noteService.create({
				title,
				content,
				user_id: Number(sub),
			});

			if (res.code !== 201) {
				log.error({ event: "note.create_error" }, "Unable to create note");

				return res;
			}

			const { note, message } = res.response;

			log.info(
				{
					event: "note.create",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"Note created",
			);

			return {
				note,
				message,
			};
		},
		{
			auth: true,
			body: Note,
			response: {
				201: NoteResponse,
				500: t.Object({
					message: t.Literal("Unable to create the note at this time"),
				}),
			},
			detail: {
				summary: "Create a new note",
				description:
					"Creates a new note for the authenticated user. Returns the created note and a success message.",
			},
		},
	)
	.get(
		"/all",
		async ({ log, request, user, query }) => {
			const { page, limit } = query;

			const res = await noteService.getAllNotes(
				Number(page),
				Number(limit),
				Number(user.sub),
			);

			log.info(
				{
					event: "note.list",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"User fetched notes",
			);

			return res;
		},
		{
			auth: true,
			query: NotesPaginationQuery,
			response: NotesPaginationResponse(Note),
			detail: {
				summary: "List all notes",
				description:
					"Get paginated list of notes sorted by newest first. Provide page number and limit for pagination.",
			},
		},
	)
	.get(
		":id",
		async ({ params: { id }, log, request, user }) => {
			const res = await noteService.getNoteById(Number(id), Number(user.sub));

			if (res.code !== 200) {
				log.error({ event: "note.get_error" }, "Unable to fetch note");

				return res;
			}

			const { note, message } = res.response;

			log.info(
				{
					event: "note.get",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"Note retrieved",
			);

			return {
				note: { ...note },
				message,
			};
		},
		{
			auth: true,
			params: t.Object({ id: t.Number() }),
			response: {
				200: NoteResponse,
				404: t.Object({
					message: t.Literal("Note is not found"),
				}),
			},
			detail: {
				summary: "Get a note",
				description: "Retrieve a single note by id for the authenticated user.",
			},
		},
	)
	.delete(
		":id",
		async ({ params: { id }, log, request, user }) => {
			const res = await noteService.delete(Number(id), Number(user.sub));

			if (res.code !== 200) {
				log.error({ event: "note.delete_error" }, "Unable to delete note");

				return res;
			}

			const { status, message } = res.response;

			log.info(
				{
					event: "note.delete",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"Note deleted",
			);

			return {
				status,
				message,
			};
		},
		{
			auth: true,
			params: t.Object({ id: t.Number() }),
			response: {
				200: t.Object({
					status: t.Boolean(),
					message: t.Literal("Note deleted successfully"),
				}),
				404: t.Object({
					status: t.Boolean(),
					message: t.Literal("Note not found"),
				}),
			},
			detail: {
				summary: "Delete a note",
				description:
					"Deletes a note by id for the authenticated user. Returns success status and message.",
			},
		},
	)
	.patch(
		":id",
		async ({ body, params: { id }, user, log, request }) => {
			const { title, content } = body;

			const res = await noteService.update(
				Number(id),
				Number(user.sub),
				title,
				content,
			);

			if (res.code !== 200) {
				log.error({ event: "note.update_error" }, "Unable to update note");

				return res;
			}

			const { note, message } = res.response;

			log.info(
				{
					event: "note.update",
					method: request.method,
					url: request.url,
					userAgent: request.headers.get("user-agent"),
					ip:
						request.headers.get("x-forwarded-for") ??
						request.headers.get("x-real-ip"),
				},
				"Note updated",
			);

			return {
				note,
				message,
			};
		},
		{
			auth: true,
			params: t.Object({ id: t.Number() }),
			body: UpdateNote,
			response: {
				200: t.Object({
					note: Note,
					message: t.Literal("Note updated successfully"),
				}),
				403: t.Object({
					message: t.Literal("This action is not allowed"),
				}),
				404: t.Object({
					message: t.Literal("Note not found"),
				}),
			},
			detail: {
				summary: "Update a note",
				description:
					"Updates the title and/or content of a note belonging to the authenticated user.",
			},
		},
	);

export { note };
