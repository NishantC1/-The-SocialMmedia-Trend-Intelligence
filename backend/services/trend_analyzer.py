import os
import json
from openai import OpenAI
from backend.models.trend import Trend, TrendAnalysis


class TrendAnalyzer:
    def __init__(self):
        api_key = os.getenv("OPENAI_API_KEY")
        self.client = OpenAI(api_key=api_key) if api_key else None

    def analyze_trends(self, raw_data, industry="SaaS"):
        """Run AI-powered analysis on collected trend data."""
        if not raw_data:
            return TrendAnalysis([], "No data to analyze.", [], [])

        trends = []
        for item in raw_data:
            trend = Trend(
                keyword=item.get("keyword", ""),
                platform=item.get("platform", "unknown"),
                volume=item.get("volume", 0),
                sentiment=item.get("sentiment", 0),
                velocity=item.get("velocity", 0),
                category=item.get("category", "general"),
            )
            trends.append(trend)

        trends.sort(key=lambda t: t.virality_score, reverse=True)

        if self.client:
            analysis = self._ai_analysis(trends, industry)
        else:
            analysis = self._fallback_analysis(trends, industry)

        return analysis

    def _ai_analysis(self, trends, industry):
        top_trends = trends[:10]
        trend_summary = json.dumps([t.to_dict() for t in top_trends], indent=2)

        prompt = f"""Analyze these social media trends for the {industry} industry.
Return a JSON object with exactly these keys:
- "summary": a 2-3 sentence overview of the current trend landscape
- "insights": an array of 3-5 key actionable insights
- "recommendations": an array of 3-5 specific content/marketing recommendations

Trend data:
{trend_summary}"""

        try:
            response = self.client.chat.completions.create(
                model="gpt-4o-mini",
                messages=[
                    {
                        "role": "system",
                        "content": "You are a social media trend analyst specializing in SaaS and tech. Return only valid JSON.",
                    },
                    {"role": "user", "content": prompt},
                ],
                temperature=0.7,
                max_tokens=1000,
                response_format={"type": "json_object"},
            )
            result = json.loads(response.choices[0].message.content)
            return TrendAnalysis(
                trends=trends,
                summary=result.get("summary", ""),
                insights=result.get("insights", []),
                recommendations=result.get("recommendations", []),
            )
        except Exception as e:
            print(f"OpenAI analysis error: {e}")
            return self._fallback_analysis(trends, industry)

    def _fallback_analysis(self, trends, industry):
        top = trends[:5]
        top_keywords = [t.keyword for t in top]
        avg_sentiment = sum(t.sentiment for t in trends) / max(len(trends), 1)

        sentiment_label = "positive" if avg_sentiment > 0.1 else "negative" if avg_sentiment < -0.1 else "neutral"

        summary = (
            f"Detected {len(trends)} trending topics in the {industry} space. "
            f"Top keywords: {', '.join(top_keywords)}. "
            f"Overall sentiment is {sentiment_label} ({avg_sentiment:.2f})."
        )

        insights = [
            f"'{top[0].keyword}' is the strongest trend with virality score {top[0].virality_score}" if top else "No strong trends detected",
            f"Average sentiment across trends is {sentiment_label}",
            f"{sum(1 for t in trends if t.velocity > 50)} trends show high growth velocity",
            f"Most active platform: {max(set(t.platform for t in trends), key=lambda p: sum(1 for t in trends if t.platform == p))}" if trends else "No platform data",
        ]

        recommendations = [
            f"Create content around '{top[0].keyword}' — highest virality potential" if top else "Monitor for emerging trends",
            "Focus on video/short-form content for high-velocity trends",
            f"Leverage {sentiment_label} sentiment in messaging tone",
            "A/B test captions using top trending keywords",
        ]

        return TrendAnalysis(
            trends=trends,
            summary=summary,
            insights=insights,
            recommendations=recommendations,
        )

    def get_saas_insights(self, trends):
        """Extract SaaS-specific insights from trend data."""
        saas_keywords = [
            "ai", "automation", "saas", "api", "cloud", "no-code", "low-code",
            "productivity", "workflow", "integration", "analytics", "dashboard",
            "startup", "b2b", "subscription", "onboarding", "churn", "retention",
            "growth", "scale", "devtools", "platform", "marketplace",
        ]

        saas_trends = [
            t for t in trends
            if any(kw in t.keyword.lower() for kw in saas_keywords)
        ]

        return {
            "total_saas_trends": len(saas_trends),
            "top_saas_trends": [t.to_dict() for t in sorted(saas_trends, key=lambda x: x.virality_score, reverse=True)[:5]],
            "saas_sentiment": round(sum(t.sentiment for t in saas_trends) / max(len(saas_trends), 1), 3),
            "categories": list(set(t.category for t in saas_trends)),
        }
