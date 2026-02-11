from flask import Blueprint, request, current_app, jsonify
from backend.services.trend_analyzer import TrendAnalyzer

trends_bp = Blueprint("trends", __name__)


@trends_bp.route("/", methods=["GET"])
def get_trends():
    """Get current trending topics across all platforms."""
    pipeline = current_app.config.get("data_pipeline")
    industry = request.args.get("industry", "SaaS")

    data = pipeline.run_collection()
    analysis = pipeline.analyzer.analyze_trends(data, industry)
    return jsonify(analysis.to_dict())


@trends_bp.route("/top", methods=["GET"])
def get_top_trends():
    """Get the top N trending topics."""
    pipeline = current_app.config.get("data_pipeline")
    limit = int(request.args.get("limit", 10))
    platform = request.args.get("platform", None)

    data = pipeline.run_collection()

    if platform:
        data = [d for d in data if d["platform"] == platform]

    data.sort(key=lambda x: x.get("volume", 0), reverse=True)
    return jsonify({"trends": data[:limit], "total": len(data)})


@trends_bp.route("/saas", methods=["GET"])
def get_saas_insights():
    """Get SaaS-specific trend insights."""
    pipeline = current_app.config.get("data_pipeline")

    data = pipeline.run_collection()
    analysis = pipeline.analyzer.analyze_trends(data, "SaaS")
    saas = pipeline.analyzer.get_saas_insights(analysis.trends)
    return jsonify(saas)


@trends_bp.route("/analyze", methods=["POST"])
def analyze_custom():
    """Analyze custom trend data provided in request body."""
    body = request.get_json(silent=True) or {}
    data = body.get("data", [])
    industry = body.get("industry", "SaaS")

    if not data:
        return jsonify({"error": "No trend data provided. Send {\"data\": [...]}"}), 400

    analyzer = TrendAnalyzer()
    analysis = analyzer.analyze_trends(data, industry)
    return jsonify(analysis.to_dict())
