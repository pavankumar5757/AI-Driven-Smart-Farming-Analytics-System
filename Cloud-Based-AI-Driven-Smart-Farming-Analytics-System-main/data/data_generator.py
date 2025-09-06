from .sample_data import generate_crop_yield, generate_soil_health

def generate_all():
    return {
        "crop": generate_crop_yield(),
        "soil": generate_soil_health(),
    }

