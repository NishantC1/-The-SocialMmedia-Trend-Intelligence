import os
from flask import Flask
from flask_cors import CORS
from dotenv import load_dotenv

from backend.api.trends import trends_bp
from backend.api.captions import captions_bp
from backend.api.analytics import analytics_bp
from backend.api.pipeline import pipeline_bp
from backend.services.data_pipeline import DataPipeline

load_dotenv()


def create_app():
    app = Flask(__name__)
    app.config["SECRET_KEY"] = os.getenv("SECRET_KEY", "dev-secret-key")

    CORS(app, resources={r"/api/*": {"origins": "*"}})

    app.register_blueprint(trends_bp, url_prefix="/api/trends")
    app.register_blueprint(captions_bp, url_prefix="/api/captions")
    app.register_blueprint(analytics_bp, url_prefix="/api/analytics")
    app.register_blueprint(pipeline_bp, url_prefix="/api/pipeline")

    pipeline = DataPipeline()
    app.config["data_pipeline"] = pipeline

    @app.route("/api/health")
    def health():
        return {"status": "ok", "service": "Social Media Trend Intelligence"}

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.getenv("FLASK_PORT", 5000))
    app.run(debug=True, port=port)
