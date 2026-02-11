from datetime import datetime


class Trend:
    def __init__(self, keyword, platform, volume, sentiment, velocity, category=None):
        self.keyword = keyword
        self.platform = platform
        self.volume = volume
        self.sentiment = sentiment
        self.velocity = velocity
        self.category = category or "general"
        self.timestamp = datetime.utcnow().isoformat()
        self.virality_score = self._calculate_virality()

    def _calculate_virality(self):
        sentiment_weight = (self.sentiment + 1) / 2  # normalize -1..1 to 0..1
        score = (self.volume * 0.4 + self.velocity * 0.4 + sentiment_weight * 100 * 0.2)
        return round(min(score, 100), 2)

    def to_dict(self):
        return {
            "keyword": self.keyword,
            "platform": self.platform,
            "volume": self.volume,
            "sentiment": round(self.sentiment, 3),
            "velocity": round(self.velocity, 2),
            "virality_score": self.virality_score,
            "category": self.category,
            "timestamp": self.timestamp,
        }


class TrendAnalysis:
    def __init__(self, trends, summary, insights, recommendations):
        self.trends = trends
        self.summary = summary
        self.insights = insights
        self.recommendations = recommendations
        self.timestamp = datetime.utcnow().isoformat()

    def to_dict(self):
        return {
            "trends": [t.to_dict() if isinstance(t, Trend) else t for t in self.trends],
            "summary": self.summary,
            "insights": self.insights,
            "recommendations": self.recommendations,
            "timestamp": self.timestamp,
        }
