import { Webhook } from 'svix';
import { headers } from 'next/headers';
import { prisma } from '@/lib/db/prisma';

/**
 * Webhook handler for Clerk user events
 * Creates/updates users in database when Clerk events occur
 */

export async function POST(req: Request) {
  const SIGNING_SECRET = process.env.CLERK_WEBHOOK_SECRET;

  if (!SIGNING_SECRET) {
    throw new Error('Add CLERK_WEBHOOK_SECRET to .env.local');
  }

  const wh = new Webhook(SIGNING_SECRET);
  const headerPayload = await headers();
  const svix_id = headerPayload.get('svix-id');
  const svix_timestamp = headerPayload.get('svix-timestamp');
  const svix_signature = headerPayload.get('svix-signature');

  if (!svix_id || !svix_timestamp || !svix_signature) {
    return new Response('Error occured -- no svix headers', {
      status: 400,
    });
  }

  const body = await req.text();

  let evt;
  try {
    evt = wh.verify(body, {
      'svix-id': svix_id,
      'svix-timestamp': svix_timestamp,
      'svix-signature': svix_signature,
    }) as any;
  } catch (err) {
    console.error('Error verifying webhook:', err);
    return new Response('Error occured', {
      status: 400,
    });
  }

  const eventType = evt.type;

  if (eventType === 'user.created') {
    try {
      const { id, email_addresses, first_name, last_name } = evt.data;

      // Check if this is admin email
      const isAdmin = email_addresses[0]?.email_address === process.env.ADMIN_EMAIL;

      await prisma.user.create({
        data: {
          id,
          clerkId: id,
          email: email_addresses[0]?.email_address,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
          role: isAdmin ? ('ADMIN' as any) : ('CAFE_OWNER' as any),
        },
      });

      console.log(`User created: ${id}`);
    } catch (error) {
      console.error('Error creating user:', error);
      return new Response('Error creating user', {
        status: 500,
      });
    }
  }

  if (eventType === 'user.updated') {
    try {
      const { id, email_addresses, first_name, last_name } = evt.data;

      await prisma.user.update({
        where: { id },
        data: {
          email: email_addresses[0]?.email_address,
          name: `${first_name || ''} ${last_name || ''}`.trim(),
        },
      });

      console.log(`User updated: ${id}`);
    } catch (error) {
      console.error('Error updating user:', error);
      return new Response('Error updating user', {
        status: 500,
      });
    }
  }

  if (eventType === 'user.deleted') {
    try {
      const { id } = evt.data;

      // Delete user and cascade delete their cafes
      await prisma.user.delete({
        where: { id },
      });

      console.log(`User deleted: ${id}`);
    } catch (error) {
      console.error('Error deleting user:', error);
    }
  }

  return new Response('Webhook processed', {
    status: 200,
  });
}
