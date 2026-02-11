import os
import json
import re
from openai import OpenAI
from backend.models.caption import Caption


PLATFORM_LIMITS = {
    "twitter": 280,
    "instagram": 2200,
    "linkedin": 3000,
    "tiktok": 300,
    "facebook": 500,
    "threads": 500,
}

TONE_PRESETS = {
    "professional": "Use a professional, authoritative tone suitable for B2B SaaS marketing.",
    "casual": "Use a casual, friendly, conversational tone with modern slang.",
    "witty": "Be clever, witty, and humorous. Use wordplay and cultural references.",
    "urgent": "Create urgency and FOMO. Use power words and action-oriented language.",
    "educational": "Be informative and educational. Share a valuable insight or tip.",
    "inspirational": "Be motivational and aspirational. Paint a picture of success.",
}


class CaptionGenerator:
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        self.client = OpenAI(api_key=api_key) if api_key else None

    def generate_captions(self, trend_keyword, platform="twitter", tone="professional",
                          count=3, context=None):
        """Generate ad copy / captions from trend data using NLP."""
        char_limit = PLATFORM_LIMITS.get(platform, 500)
        tone_instruction = TONE_PRESETS.get(tone, TONE_PRESETS["professional"])

        if self.client:
            return self._ai_generate(trend_keyword, platform, tone, tone_instruction,
                                     char_limit, count, context)
        return self._fallback_generate(trend_keyword, platform, tone, char_limit, count)

    def _ai_generate(self, keyword, platform, tone, tone_instruction, char_limit, count, context):
        context_str = f"\nAdditional context: {context}" if context else ""

        prompt = f"""Generate {count} short-form social media captions/ad copy for {platform}.

Topic/Trend: {keyword}
{tone_instruction}
Character limit: {char_limit} characters per caption.
{context_str}

Return a JSON object with key "captions" containing an array of objects, each with:
- "text": the caption text (within char limit)
- "hashtags": array of 3-5 relevant hashtags (without # prefix)
- "cta": a short call-to-action phrase"""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": (
                            "You are an expert social media copywriter specializing in SaaS and tech brands. "
                            "You create viral, engaging short-form content. Return only valid JSON."
                        ),
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.85,
                max_tokens=1200,
                response_format={"type": "json_object"},
            )
            result = json.loads(response.choices[0].message.content)
            captions = []
            for item in result.get("captions", []):
                caption = Caption(
                    text=item.get("text", "")[:char_limit],
                    trend_keyword=keyword,
                    platform=platform,
                    tone=tone,
                    hashtags=item.get("hashtags", []),
                    cta=item.get("cta", ""),
                )
                captions.append(caption)
            return captions
        except Exception as e:
            print(f"Caption generation error: {e}")
            return self._fallback_generate(keyword, platform, tone, char_limit, count)

    def _fallback_generate(self, keyword, platform, tone, char_limit, count):
        templates = {
            "professional": [
                f"Discover how {keyword} is transforming the SaaS landscape. Stay ahead of the curve.",
                f"The data is clear: {keyword} is the next big shift in tech. Here's what you need to know.",
                f"{keyword} isn't just a trend — it's the future of how we build software.",
            ],
            "casual": [
                f"Everyone's talking about {keyword} and honestly? The hype is real 🔥",
                f"POV: You just discovered {keyword} and now everything makes sense",
                f"Hot take: {keyword} is about to change the game. Who's with me?",
            ],
            "witty": [
                f"My personality trait is being early to {keyword} trends. You're welcome.",
                f"{keyword}? More like {keyword}-ing my way to better results.",
                f"Scientists confirm: {keyword} is the answer. (I am the scientist.)",
            ],
            "urgent": [
                f"BREAKING: {keyword} is exploding right now. Don't get left behind.",
                f"If you're not leveraging {keyword} yet, you're already falling behind.",
                f"The {keyword} wave is here. Will you ride it or watch from shore?",
            ],
            "educational": [
                f"Here's why {keyword} matters: it's reshaping how modern SaaS companies operate.",
                f"Quick thread on {keyword}: 3 things every founder should know right now.",
                f"The data behind {keyword} tells an interesting story about where tech is heading.",
            ],
            "inspirational": [
                f"The future belongs to those who embrace {keyword} early. Be a pioneer.",
                f"Imagine a world where {keyword} powers every decision. We're building that world.",
                f"Every breakthrough starts with a trend. {keyword} is your moment.",
            ],
        }

        tone_templates = templates.get(tone, templates["professional"])
        captions = []
        for i in range(min(count, len(tone_templates))):
            text = tone_templates[i][:char_limit]
            caption = Caption(
                text=text,
                trend_keyword=keyword,
                platform=platform,
                tone=tone,
                hashtags=[keyword.replace(" ", ""), "SaaS", "TechTrends", "Innovation"],
                cta="Learn more →",
            )
            captions.append(caption)
        return captions

    def batch_generate(self, trends, platform="twitter", tone="professional"):
        """Generate captions for multiple trends at once."""
        results = {}
        for trend in trends[:10]:
            keyword = trend if isinstance(trend, str) else trend.get("keyword", "")
            if keyword:
                captions = self.generate_captions(keyword, platform, tone, count=2)
                results[keyword] = [c.to_dict() for c in captions]
        return results
