from flask import Blueprint, request, jsonify
from backend.services.caption_generator import CaptionGenerator, PLATFORM_LIMITS, TONE_PRESETS

captions_bp = Blueprint("captions", __name__)
generator = CaptionGenerator()


@captions_bp.route("/generate", methods=["POST"])
def generate_captions():
    """Generate AI-powered captions from trend keywords."""
    body = request.get_json(silent=True) or {}
    keyword = body.get("keyword", "").strip()

    if not keyword:
        return jsonify({"error": "Missing 'keyword' field"}), 400

    platform = body.get("platform", "twitter")
    tone = body.get("tone", "professional")
    count = min(int(body.get("count", 3)), 10)
    context = body.get("context", None)

    captions = generator.generate_captions(keyword, platform, tone, count, context)
    return jsonify({
        "keyword": keyword,
        "platform": platform,
        "tone": tone,
        "captions": [c.to_dict() for c in captions],
    })


@captions_bp.route("/batch", methods=["POST"])
def batch_generate():
    """Generate captions for multiple trend keywords."""
    body = request.get_json(silent=True) or {}
    keywords = body.get("keywords", [])

    if not keywords:
        return jsonify({"error": "Missing 'keywords' array"}), 400

    platform = body.get("platform", "twitter")
    tone = body.get("tone", "professional")

    results = generator.batch_generate(keywords, platform, tone)
    return jsonify({"results": results, "count": len(results)})


@captions_bp.route("/platforms", methods=["GET"])
def get_platforms():
    """Get available platforms and character limits."""
    return jsonify({"platforms": PLATFORM_LIMITS})


@captions_bp.route("/tones", methods=["GET"])
def get_tones():
    """Get available tone presets."""
    return jsonify({"tones": {k: v for k, v in TONE_PRESETS.items()}})
