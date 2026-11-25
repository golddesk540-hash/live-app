import { NextRequest, NextResponse } from 'next/server';
import crypto from 'crypto';
import { partyMediaService } from '@/lib/partyMediaService';

export const dynamic = 'force-dynamic';

/**
 * POST /api/party/media/webhook
 * Inbound webhook receiver for Agora & Party Media events.
 * 
 * Enforces:
 * - HMAC-SHA256 signature verification (x-agora-signature, agora-signature, x-popo-signature, x-party-signature)
 * - Safe retries & idempotency deduplication by event/notice ID
 * - Event handling: channel_destroy (terminates room), user_joined, user_left
 * - Preserves persistent database seat assignments independently from transient media disconnects
 */
export async function POST(req: NextRequest) {
  try {
    const rawBody = await req.text();
    const signatureHeader =
      req.headers.get('x-agora-signature') ||
      req.headers.get('agora-signature') ||
      req.headers.get('x-party-signature') ||
      req.headers.get('x-popo-signature') ||
      req.headers.get('x-signature');

    // 1. Authenticate Provider Webhook Signature
    const isValid = partyMediaService.verifyWebhookSignature(rawBody, signatureHeader);
    if (!isValid) {
      return NextResponse.json(
        { success: false, error: 'Invalid or missing webhook signature.', code: 'INVALID_SIGNATURE' },
        { status: 401 }
      );
    }

    // 2. Parse JSON Payload
    let payload: any;
    try {
      payload = JSON.parse(rawBody);
    } catch {
      return NextResponse.json(
        { success: false, error: 'Malformed JSON payload.', code: 'INVALID_PAYLOAD' },
        { status: 400 }
      );
    }

    // 3. Deduplication by event / notice ID
    const eventId =
      payload.noticeId ||
      payload.eventId ||
      payload.id ||
      (payload.channelName && payload.ts ? `${payload.event || payload.eventType}_${payload.channelName}_${payload.ts}` : null) ||
      crypto.createHash('sha256').update(rawBody).digest('hex');

    if (partyMediaService.isDuplicateEvent(eventId)) {
      return NextResponse.json({
        success: true,
        event: payload.event || payload.eventType,
        action: 'ALREADY_PROCESSED',
        duplicate: true,
        eventId,
        timestamp: new Date().toISOString(),
      });
    }

    // Mark event as processed to prevent duplicate execution on provider retry
    partyMediaService.markEventProcessed(eventId);

    // 4. Process Event Lifecycle
    const result = await partyMediaService.handleWebhookEvent(payload);

    return NextResponse.json({
      success: true,
      event: payload.event || payload.eventType,
      action: result.action,
      details: result.details,
      duplicate: false,
      eventId,
      timestamp: new Date().toISOString(),
    });
  } catch (err: any) {
    console.error('Party webhook error:', err);
    return NextResponse.json(
      { success: false, error: err.message || 'Webhook processing failed' },
      { status: 500 }
    );
  }
}
