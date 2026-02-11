from datetime import datetime


class Caption:
    def __init__(self, text, trend_keyword, platform, tone, hashtags=None, cta=None):
        self.text = text
        self.trend_keyword = trend_keyword
        self.platform = platform
        self.tone = tone
        self.hashtags = hashtags or []
        self.cta = cta or ""
        self.timestamp = datetime.utcnow().isoformat()
        self.char_count = len(text)

    def to_dict(self):
        return {
            "text": self.text,
            "trend_keyword": self.trend_keyword,
            "platform": self.platform,
            "tone": self.tone,
            "hashtags": self.hashtags,
            "cta": self.cta,
            "char_count": self.char_count,
            "timestamp": self.timestamp,
        }
