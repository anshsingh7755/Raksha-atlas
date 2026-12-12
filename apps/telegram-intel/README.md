# Telegram Intelligence Intake

**Status:** local prototype tested; not yet connected to canonical website write paths.

## Purpose

This service is an owner-operated intake channel for Raksha Atlas. Send defence-news claims, article links, X posts, screenshots or documents to the Telegram bot. Telegram is not intended to be a conversational chatbot and must not return AI analysis reports.

## Target workflow

`Telegram → immutable raw inbox → background extraction/analysis → entity matching → proposed changes → owner approval → controlled database/API update → audit record`

Proposals may affect:
- News/article records.
- Equipment and programme records.
- Programme milestones and timelines.
- Related source/provenance records.

## Data integrity rules

- Preserve the original submission, Telegram metadata, received time and attachments.
- Keep source URL, publisher, publication date and attribution where available.
- A user-submitted claim without corroboration remains **unverified**.
- Distinguish confirmed facts, attributed reporting, estimates, proposals and unknowns.
- Do not overwrite canonical records or publish changes until the owner approves a specific proposal.
- Record which source and approved proposal caused each database change.

## Current status (30 November 2026)

- A local bot prototype has saved a test submission as an individual JSON inbox record.
- The saved record reports successful AI analysis with `openai/gpt-oss-120b`; its source status remains unverified.
- The prototype currently sends an analysis reply. This must be removed: processing should happen silently in the background.
- Telegram reported a `getUpdates` conflict because more than one bot process was polling with the same token. Run only one poller.
- Database/API integration, source extraction, OCR, structured proposals, approval controls, audit logging and hosted deployment are not yet verified.

## Next steps

1. Inspect the actual local bot source and canonical database/API schemas.
2. Make Telegram intake silent and preserve every raw submission.
3. Add background processing and source-aware structured proposals.
4. Add explicit owner approval/rejection.
5. Apply approved changes through the existing canonical API/database path with audit history.
6. Validate a complete sample from Telegram to the website before deploying.

Do not commit `.env`, bot tokens, API keys or private submission data.
