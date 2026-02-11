from flask import Blueprint, request, current_app, jsonify

pipeline_bp = Blueprint("pipeline", __name__)


@pipeline_bp.route("/run", methods=["POST"])
def run_pipeline():
    """Execute the full data pipeline: collect -> analyze -> generate."""
    pipeline = current_app.config.get("data_pipeline")
    body = request.get_json(silent=True) or {}

    industry = body.get("industry", "SaaS")
    platform = body.get("platform", "twitter")
    tone = body.get("tone", "professional")

    result = pipeline.run_full_pipeline(industry, platform, tone)
    return jsonify(result)


@pipeline_bp.route("/collect", methods=["POST"])
def run_collection():
    """Run data collection only."""
    pipeline = current_app.config.get("data_pipeline")
    data = pipeline.run_collection()
    return jsonify({"data": data, "count": len(data)})


@pipeline_bp.route("/status", methods=["GET"])
def pipeline_status():
    """Get pipeline status and configuration."""
    pipeline = current_app.config.get("data_pipeline")
    return jsonify(pipeline.get_status())


@pipeline_bp.route("/history", methods=["GET"])
def pipeline_history():
    """Get pipeline run history."""
    pipeline = current_app.config.get("data_pipeline")
    return jsonify({"history": pipeline.get_history()})


@pipeline_bp.route("/cached", methods=["GET"])
def get_cached():
    """Get last cached pipeline result."""
    pipeline = current_app.config.get("data_pipeline")
    cached = pipeline.get_cached()
    if cached is None:
        return jsonify({"error": "No cached data. Run the pipeline first."}), 404
    return jsonify(cached)
