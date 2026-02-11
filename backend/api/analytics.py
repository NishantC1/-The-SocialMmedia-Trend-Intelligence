from flask import Blueprint, request, current_app, jsonify

analytics_bp = Blueprint("analytics", __name__)


@analytics_bp.route("/dashboard", methods=["GET"])
def dashboard_data():
    """Get aggregated data for the dashboard view."""
    pipeline = current_app.config.get("data_pipeline")

    data = pipeline.run_collection()
    analysis = pipeline.analyzer.analyze_trends(data, "SaaS")

    trends = analysis.trends
    platforms = {}
    categories = {}
    for t in trends:
        p = t.platform
        platforms[p] = platforms.get(p, 0) + 1
        c = t.category
        categories[c] = categories.get(c, 0) + 1

    top_trends = sorted(
        [t.to_dict() for t in trends],
        key=lambda x: x["virality_score"],
        reverse=True,
    )[:10]

    avg_sentiment = sum(t.sentiment for t in trends) / max(len(trends), 1)

    return jsonify({
        "overview": {
            "total_trends": len(trends),
            "avg_sentiment": round(avg_sentiment, 3),
            "avg_virality": round(sum(t.virality_score for t in trends) / max(len(trends), 1), 2),
            "platforms": platforms,
            "categories": categories,
        },
        "top_trends": top_trends,
        "summary": analysis.summary,
        "insights": analysis.insights,
        "recommendations": analysis.recommendations,
    })


@analytics_bp.route("/sentiment", methods=["GET"])
def sentiment_breakdown():
    """Get sentiment distribution across trends."""
    pipeline = current_app.config.get("data_pipeline")
    data = pipeline.run_collection()

    positive = [d for d in data if d.get("sentiment", 0) > 0.1]
    negative = [d for d in data if d.get("sentiment", 0) < -0.1]
    neutral = [d for d in data if -0.1 <= d.get("sentiment", 0) <= 0.1]

    return jsonify({
        "positive": {"count": len(positive), "items": positive[:5]},
        "negative": {"count": len(negative), "items": negative[:5]},
        "neutral": {"count": len(neutral), "items": neutral[:5]},
        "total": len(data),
    })


@analytics_bp.route("/categories", methods=["GET"])
def category_breakdown():
    """Get trend breakdown by category."""
    pipeline = current_app.config.get("data_pipeline")
    data = pipeline.run_collection()

    categories = {}
    for item in data:
        cat = item.get("category", "general")
        if cat not in categories:
            categories[cat] = {"count": 0, "total_volume": 0, "avg_sentiment": 0, "items": []}
        categories[cat]["count"] += 1
        categories[cat]["total_volume"] += item.get("volume", 0)
        categories[cat]["avg_sentiment"] += item.get("sentiment", 0)
        categories[cat]["items"].append(item)

    for cat in categories:
        n = categories[cat]["count"]
        categories[cat]["avg_sentiment"] = round(categories[cat]["avg_sentiment"] / max(n, 1), 3)
        categories[cat]["items"] = sorted(
            categories[cat]["items"], key=lambda x: x.get("volume", 0), reverse=True
        )[:3]

    return jsonify({"categories": categories})
