import { verifyEmailToken } from "@/lib/email-verification";
import { verificationTokenSchema } from "@/lib/auth-validation";

export async function POST(request: Request) {
  let body: unknown;

  try {
    body = await request.json();
  } catch (error) {
    if (error instanceof SyntaxError) {
      return Response.json(
        { success: false, error: "Request body must be valid JSON." },
        { status: 400 },
      );
    }

    throw error;
  }

  const parsedBody = verificationTokenSchema.safeParse(body);
  if (!parsedBody.success) {
    return Response.json(
      { success: false, error: "This verification link is invalid or expired." },
      { status: 400 },
    );
  }

  const verified = await verifyEmailToken(parsedBody.data.token);
  if (!verified) {
    return Response.json(
      { success: false, error: "This verification link is invalid or expired." },
      { status: 400 },
    );
  }

  return Response.json({ success: true });
}
