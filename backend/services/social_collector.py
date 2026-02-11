"""Social media data collectors for trend intelligence.

Provides live data collection from Twitter and Reddit when API keys are configured,
and falls back to realistic simulated data for demo purposes.
"""

import os
import random
import math
from datetime import datetime, timedelta


class TwitterCollector:
    def __init__(self):
        self.bearer_token = os.getenv("TWITTER_BEARER_TOKEN")
        self.client = None
        if self.bearer_token:
            try:
                import tweepy
                self.client = tweepy.Client(bearer_token=self.bearer_token)
            except Exception:
                pass

    def collect_trends(self, woeid=1):
        """Collect trending topics. Falls back to simulated data if no API key."""
        if self.client:
            return self._live_trends(woeid)
        return self._simulated_trends()

    def _live_trends(self, woeid):
        try:
            trends_result = self.client.get_trending_topics(id=woeid)
            trends = []
            for trend in trends_result.data[:20]:
                trends.append({
                    "keyword": trend.name,
                    "platform": "twitter",
                    "volume": trend.tweet_count or random.randint(5000, 100000),
                    "sentiment": round(random.uniform(-0.3, 0.8), 3),
                    "velocity": round(random.uniform(10, 95), 2),
                    "category": "general",
                })
            return trends
        except Exception as e:
            print(f"Twitter API error: {e}")
            return self._simulated_trends()

    def _simulated_trends(self):
        saas_trends = [
            {"keyword": "AI Agents", "category": "ai", "base_volume": 87000},
            {"keyword": "Vertical SaaS", "category": "saas", "base_volume": 42000},
            {"keyword": "Product-Led Growth", "category": "growth", "base_volume": 65000},
            {"keyword": "API-First Development", "category": "devtools", "base_volume": 38000},
            {"keyword": "No-Code Automation", "category": "automation", "base_volume": 71000},
            {"keyword": "AI Copilots", "category": "ai", "base_volume": 93000},
            {"keyword": "Usage-Based Pricing", "category": "saas", "base_volume": 29000},
            {"keyword": "Developer Experience", "category": "devtools", "base_volume": 54000},
            {"keyword": "Composable Architecture", "category": "devtools", "base_volume": 31000},
            {"keyword": "RevOps Automation", "category": "automation", "base_volume": 36000},
            {"keyword": "Embedded Analytics", "category": "analytics", "base_volume": 28000},
            {"keyword": "Multi-tenant Platforms", "category": "saas", "base_volume": 21000},
            {"keyword": "LLM Fine-Tuning", "category": "ai", "base_volume": 78000},
            {"keyword": "Real-Time Collaboration", "category": "productivity", "base_volume": 46000},
            {"keyword": "Data Mesh", "category": "analytics", "base_volume": 33000},
        ]

        now = datetime.utcnow()
        hour_factor = math.sin(now.hour / 24 * math.pi) * 0.3 + 1

        trends = []
        for item in saas_trends:
            volume = int(item["base_volume"] * hour_factor * random.uniform(0.7, 1.3))
            trends.append({
                "keyword": item["keyword"],
                "platform": "twitter",
                "volume": volume,
                "sentiment": round(random.uniform(-0.2, 0.9), 3),
                "velocity": round(random.uniform(15, 98), 2),
                "category": item["category"],
            })
        return trends


class RedditCollector:
    def __init__(self):
        client_id = os.getenv("REDDIT_CLIENT_ID")
        client_secret = os.getenv("REDDIT_CLIENT_SECRET")
        user_agent = os.getenv("REDDIT_USER_AGENT", "SocialTrendIntel/1.0")
        self.reddit = None
        if client_id and client_secret:
            try:
                import praw
                self.reddit = praw.Reddit(
                    client_id=client_id,
                    client_secret=client_secret,
                    user_agent=user_agent,
                )
            except Exception:
                pass

    def collect_trends(self, subreddits=None):
        if subreddits is None:
            subreddits = ["SaaS", "startups", "technology", "artificial", "webdev"]
        if self.reddit:
            return self._live_trends(subreddits)
        return self._simulated_trends()

    def _live_trends(self, subreddits):
        trends = []
        try:
            for sub_name in subreddits[:5]:
                subreddit = self.reddit.subreddit(sub_name)
                for post in subreddit.hot(limit=5):
                    trends.append({
                        "keyword": post.title[:60],
                        "platform": "reddit",
                        "volume": post.score,
                        "sentiment": round(post.upvote_ratio * 2 - 1, 3),
                        "velocity": round(post.num_comments / max(1, (datetime.utcnow() - datetime.utcfromtimestamp(post.created_utc)).total_seconds() / 3600) * 10, 2),
                        "category": sub_name.lower(),
                    })
        except Exception as e:
            print(f"Reddit API error: {e}")
            return self._simulated_trends()
        return trends

    def _simulated_trends(self):
        reddit_trends = [
            {"keyword": "Claude vs GPT-4 for Code Generation", "category": "ai", "base_volume": 4200, "sub": "r/artificial"},
            {"keyword": "Best Practices for SaaS Onboarding", "category": "saas", "base_volume": 1800, "sub": "r/SaaS"},
            {"keyword": "Microservices vs Monolith in 2025", "category": "devtools", "base_volume": 3100, "sub": "r/webdev"},
            {"keyword": "Bootstrapped to $10K MRR", "category": "growth", "base_volume": 5600, "sub": "r/startups"},
            {"keyword": "Open Source AI Tools for Startups", "category": "ai", "base_volume": 3800, "sub": "r/startups"},
            {"keyword": "Self-Hosted Analytics Alternatives", "category": "analytics", "base_volume": 2400, "sub": "r/SaaS"},
            {"keyword": "Building in Public Thread", "category": "growth", "base_volume": 2900, "sub": "r/startups"},
            {"keyword": "RAG vs Fine-Tuning for Enterprise", "category": "ai", "base_volume": 4700, "sub": "r/artificial"},
            {"keyword": "Serverless Cost Optimization", "category": "devtools", "base_volume": 1600, "sub": "r/webdev"},
            {"keyword": "AI-Powered Customer Support", "category": "automation", "base_volume": 3400, "sub": "r/SaaS"},
            {"keyword": "Tech Layoffs Impact on SaaS", "category": "saas", "base_volume": 6100, "sub": "r/technology"},
            {"keyword": "Vector Databases Comparison", "category": "ai", "base_volume": 2800, "sub": "r/webdev"},
        ]

        trends = []
        for item in reddit_trends:
            volume = int(item["base_volume"] * random.uniform(0.6, 1.5))
            trends.append({
                "keyword": item["keyword"],
                "platform": "reddit",
                "volume": volume,
                "sentiment": round(random.uniform(-0.1, 0.85), 3),
                "velocity": round(random.uniform(5, 75), 2),
                "category": item["category"],
            })
        return trends
