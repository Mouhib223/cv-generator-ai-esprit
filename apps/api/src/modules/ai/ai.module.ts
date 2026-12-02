import { Module } from '@nestjs/common'

/**
 * AI module — shell only at this stage.
 *
 * TODO Phase 7: provider abstraction (OpenAI / Anthropic adapters),
 * prompt construction, strict Zod response validation.
 * TODO Phase 8: server-side anonymization before every provider call,
 * quota enforcement via AiUsage, error handling for missing keys,
 * timeouts, rate limits.
 */
@Module({
  providers: [],
  controllers: [],
})
export class AiModule {}
