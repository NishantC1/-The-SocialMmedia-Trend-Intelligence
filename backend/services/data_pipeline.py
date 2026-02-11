"""Automated data pipeline for trend collection, analysis, and storage.

Integrates social media collectors with the AI-powered trend analyzer
to provide continuous intelligence updates.
"""

import json
import os
from datetime import datetime

from backend.services.social_collector import TwitterCollector, RedditCollector
from backend.services.trend_analyzer import TrendAnalyzer
from backend.services.caption_generator import CaptionGenerator


DATA_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "data")


class DataPipeline:
    def __init__(self):
        self.twitter = TwitterCollector()
        self.reddit = RedditCollector()
        self.analyzer = TrendAnalyzer()
        self.caption_gen = CaptionGenerator()
        self._last_run = None
        self._cached_data = None
        self._history = []

    def run_collection(self):
        """Collect data from all configured sources."""
        twitter_data = self.twitter.collect_trends()
        reddit_data = self.reddit.collect_trends()
        all_data = twitter_data + reddit_data

        # Deduplicate by keyword similarity
        seen = set()
        unique = []
        for item in all_data:
            key = item["keyword"].lower().strip()
            if key not in seen:
                seen.add(key)
                unique.append(item)

        return unique

    def run_analysis(self, data=None, industry="SaaS"):
        """Run full pipeline: collect -> analyze -> store."""
        if data is None:
            data = self.run_collection()

        analysis = self.analyzer.analyze_trends(data, industry)
        result = analysis.to_dict()

        self._last_run = datetime.utcnow().isoformat()
        self._cached_data = result

        # Keep history
        self._history.append({
            "timestamp": self._last_run,
            "trend_count": len(result.get("trends", [])),
            "top_trend": result["trends"][0]["keyword"] if result.get("trends") else None,
        })
        if len(self._history) > 100:
            self._history = self._history[-100:]

        self._save_snapshot(result)
        return result

    def run_full_pipeline(self, industry="SaaS", platform="twitter", tone="professional"):
        """Full pipeline: collect -> analyze -> generate captions."""
        data = self.run_collection()
        analysis = self.analyzer.analyze_trends(data, industry)

        # Generate captions for top 5 trends
        top_trends = sorted(data, key=lambda x: x.get("volume", 0), reverse=True)[:5]
        captions = self.caption_gen.batch_generate(top_trends, platform, tone)

        saas_insights = self.analyzer.get_saas_insights(
            [t for t in (analysis.trends if hasattr(analysis, 'trends') else [])]
        )

        result = {
            "analysis": analysis.to_dict(),
            "captions": captions,
            "saas_insights": saas_insights,
            "pipeline_run": datetime.utcnow().isoformat(),
        }

        self._last_run = result["pipeline_run"]
        self._cached_data = result
        self._save_snapshot(result)

        return result

    def get_status(self):
        return {
            "last_run": self._last_run,
            "has_cached_data": self._cached_data is not None,
            "history_entries": len(self._history),
            "twitter_live": self.twitter.client is not None,
            "reddit_live": self.reddit.reddit is not None,
            "openai_configured": self.analyzer.client is not None,
        }

    def get_history(self):
        return list(reversed(self._history))

    def get_cached(self):
        return self._cached_data

    def _save_snapshot(self, data):
        os.makedirs(DATA_DIR, exist_ok=True)
        timestamp = datetime.utcnow().strftime("%Y%m%d_%H%M%S")
        filepath = os.path.join(DATA_DIR, f"snapshot_{timestamp}.json")
        try:
            with open(filepath, "w") as f:
                json.dump(data, f, indent=2, default=str)
        except Exception as e:
            print(f"Failed to save snapshot: {e}")
