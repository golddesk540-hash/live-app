import { NextRequest, NextResponse } from 'next/server';
import { resolveWalletActor, WalletActorContext } from '@/lib/walletAuth';
import { isAuthorizedGiftAdmin } from '@/lib/giftCatalog';
import { isStaffMember } from '@/lib/auth';

export async function requireGiftAdmin(
  req: NextRequest
): Promise<{ ok: true; actor: WalletActorContext } | { ok: false; response: NextResponse }> {
  const actor = await resolveWalletActor(req);
  if (!actor.user || !isStaffMember(actor.user) || !isAuthorizedGiftAdmin(actor.actorRole)) {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: 'Forbidden: Only authorized administrators may manage the Gift Catalog.',
          code: 'ADMIN_ACCESS_REQUIRED',
        },
        { status: 403 }
      ),
    };
  }

  // USE_REAL_ADMIN Write Protection
  const isWrite = ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method.toUpperCase());
  if (isWrite && process.env.USE_REAL_ADMIN !== 'true') {
    return {
      ok: false,
      response: NextResponse.json(
        {
          success: false,
          error: 'ADMIN_WRITE_DISABLED: Real admin desk modifications are locked by USE_REAL_ADMIN flag.',
          code: 'ADMIN_WRITE_DISABLED',
        },
        { status: 403 }
      ),
    };
  }

  return { ok: true, actor };
}
