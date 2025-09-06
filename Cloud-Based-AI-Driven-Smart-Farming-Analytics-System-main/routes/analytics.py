import json
import os
from flask import Blueprint, request, jsonify, current_app, send_file
from werkzeug.utils import secure_filename
from models.crop_yield_model import CropYieldPredictor
from models.soil_health_model import SoilHealthAnalyzer
from utils.ml_utils import model_cache
from utils.data_preprocessing import validate_crop_yield_input, validate_soil_input

analytics_bp = Blueprint("analytics", __name__)

def get_or_init_model(key: str, factory):
   if key not in model_cache:
       model_cache[key] = factory()
   return model_cache[key]

@analytics_bp.route("/predict/crop-yield", methods=["POST"])
def predict_crop_yield():
   try:
       data = request.get_json(force=True)
       valid, errors = validate_crop_yield_input(data)
       if not valid:
           return jsonify({"error": "Invalid input", "details": errors}), 400
       model = get_or_init_model("crop_yield", CropYieldPredictor)
       result = model.predict_from_json(data)
       return jsonify(result)
   except Exception as exc:
       current_app.logger.exception("Crop yield prediction failed: %s", exc)
       return jsonify({"error": "Prediction failed"}), 500

@analytics_bp.route("/analyze/soil-health", methods=["POST"])
def analyze_soil_health():
   try:
       data = request.get_json(force=True)
       valid, errors = validate_soil_input(data)
       if not valid:
           return jsonify({"error": "Invalid input", "details": errors}), 400
       model = get_or_init_model("soil_health", SoilHealthAnalyzer)
       result = model.analyze_from_json(data)
       return jsonify(result)
   except Exception as exc:
       current_app.logger.exception("Soil health analysis failed: %s", exc)
       return jsonify({"error": "Analysis failed"}), 500

@analytics_bp.route("/data/export/<dtype>", methods=["GET"])
def export_data(dtype: str):
   try:
       # Provide paths to generated CSVs
       base = os.path.join(os.path.dirname(os.path.dirname(__file__)), "data")
       mapping = {
           "crop": os.path.join(base, "crop_yield.csv"),
           "soil": os.path.join(base, "soil_health.csv"),
       }
       path = mapping.get(dtype)
       if not path or not os.path.exists(path):
           return jsonify({"error": "Data not found"}), 404
       return send_file(path, as_attachment=True)
   except Exception as exc:
       current_app.logger.exception("Data export failed: %s", exc)
       return jsonify({"error": "Export failed"}), 500
