import { WebhookEvent } from "@clerk/nextjs/server";
import { headers } from "next/headers";
import { Webhook } from "svix";
import DataBaseConnect from "@/lib/mongoDB";
import User from "@/models/user";
import { clerkClient } from "@clerk/nextjs/server";

export async function POST(req: Request) {
  console.log("--- Webhook POST request received ---"); 
  const WEBHOOK_SECRET = process.env.CLERK_WEBHOOK_SECRET;
  if (!WEBHOOK_SECRET) {
    throw new Error(
      "Please add CLERK_WEBHOOK_SECRET from Clerk Dashboard to .env file"
    );
  }

  // get headers
  const headersPayload = await headers();
  const svix_id = headersPayload.get("svix-id");
  const svix_timestamp = headersPayload.get("svix-timestamp");
  const svix_signature = headersPayload.get("svix-signature");

  console.log(svix_id, svix_timestamp, svix_signature);

  if (!svix_id || !svix_signature || !svix_timestamp) {
    return new Response("Error occoured -- no svix heaers", {
      status: 400,
    });
  }

  // get body
  const payload = await req.json();
  const body = JSON.stringify(payload);

  const wh = new Webhook(WEBHOOK_SECRET);

  let evt: WebhookEvent;

  try {
    evt = wh.verify(body, {
      "svix-id": svix_id,
      "svix-timestamp": svix_timestamp,
      "svix-signature": svix_signature,
    }) as WebhookEvent;
  } catch (error) {
    console.log("Eror verifying webhook: ", error);
    return new Response("Error occured", {
      status: 400,
    });
  }

  // get id and types
  const { id } = evt.data;
  const eventType = evt.type;

  console.log(`WebHook with ID of ${id} and type of ${eventType}`);
  console.log("Webhook body:", body);

  // db connect
  await DataBaseConnect();
  try {
    switch (eventType) {
      case "user.created":
        const { id: clerkId, email_addresses, username, image_url } = evt.data;
        const email = email_addresses[0]?.email_address;
        if (!email) {
          console.error(
            "User created event received without an email address."
          );
          return new Response("User created event missing email", {
            status: 404,
          });
        }
        // determine role
        const userCount = await User.countDocuments();
        const role = userCount === 0 ? "admin" : "user";
        // chear user in database
        const user = await User.create({
          clerkId,
          email,
          username: username || email.split("@")[0],
          profilePicture: image_url,
          role,
        });
        console.log("New user created in DB:", user);
        // update clerk user public metadate to store the role
        const clerk = await clerkClient();
        await clerk.users.updateUser(clerkId, {
          publicMetadata: { role: role },
        });
        console.log(
          `Clerk user ${clerkId} publicMetadata update with role: ${role}`
        );
        break;

      case "user.updated":
        const updatedUserClerkId = evt.data.id;
        const updatedFields: Record<string, undefined | string> = {};
        if (evt.data.username) {
          updatedFields.username = evt.data.username;
        }
        if (
          evt.data.email_addresses &&
          evt.data.email_addresses[0]?.email_address
        ) {
          updatedFields.email = evt.data.email_addresses[0].email_address;
        }
        if (evt.data.image_url) {
          updatedFields.profilePicture = evt.data.image_url;
        }
        const existingUser = await User.findOne({
          clerkId: updatedUserClerkId,
        });
        if (existingUser) {
          const updatedDbUser = await User.findOneAndUpdate(
            { clerkId: updatedUserClerkId },
            { $set: updatedFields },
            { new: true } 
          );
          console.log("User updated in DB:", updatedDbUser);
        } else {
          console.warn(
            `User with clerkId ${updatedUserClerkId} not found in DB for update.`
          );
        }
        break;

      case "user.deleted":
        const deletedUserClerkId = evt.data.id;
        if (deletedUserClerkId) {
          const result = await User.deleteOne({ clerkId: deletedUserClerkId });
          console.log(
            `User deleted from DB (clerkId: ${deletedUserClerkId}):`,
            result
          );
        } else {
          console.warn("User deleted event received without an ID.");
        }
        break;
      default:
        console.log(`Unhandled event type: ${eventType}`);
        break;
    }
    return new Response("WebHook received and processed", { status: 200 });
  } catch (error) {
    console.log("Error processing webhook:", error);
    return new Response("Eror processing webhook", { status: 500 });
  }
}
