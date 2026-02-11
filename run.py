#!/usr/bin/env python3
"""Entry point for the Social Media Trend Intelligence backend."""

from backend.app import create_app
import os

app = create_app()

if __name__ == "__main__":
    port = int(os.getenv("FLASK_PORT", 5000))
    debug = os.getenv("FLASK_ENV", "development") == "development"
    print(f"\n  Social Media Trend Intelligence API")
    print(f"  Running on http://localhost:{port}")
    print(f"  Debug mode: {debug}\n")
    app.run(host="0.0.0.0", port=port, debug=debug)
