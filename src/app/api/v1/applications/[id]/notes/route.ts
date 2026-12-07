import { problemResponse } from "@/lib/api/problem";
import { readJsonObject } from "@/lib/api/request";
import { getSession } from "@/lib/auth/session";
import { applicationService } from "@/lib/domains/applications/service";
import { privateNoteSchema } from "@/lib/validation/application";

type Context = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const data = await applicationService.listPrivateNotes(await getSession("employer"), id);
    return Response.json({ data });
  } catch (error) {
    return problemResponse(error);
  }
}

export async function POST(request: Request, { params }: Context) {
  try {
    const { id } = await params;
    const body = await readJsonObject(request);
    const { body: note } = privateNoteSchema.parse(body);
    const data = await applicationService.addPrivateNote(await getSession("employer"), id, note);
    return Response.json({ data }, { status: 201 });
  } catch (error) {
    return problemResponse(error);
  }
}
