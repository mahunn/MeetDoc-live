"""
Taxonomy and mapping of Cura AI knowledge base medical conditions to MeetDoc doctor specialties.
This bridges Cura AI diagnostic/triage results with MeetDoc's directory and booking system.
"""

from typing import Dict, Optional

# Standard MeetDoc clinical specialties
SPECIALTIES = {
    "CARDIOLOGY": "Cardiology & Heart Health",
    "DERMATOLOGY": "Dermatology & Skin Care",
    "NEUROLOGY": "Neurology",
    "MENTAL_HEALTH": "Mental Health & Therapy",
    "PEDIATRICS": "Pediatrics (Child Health)",
    "WOMENS_HEALTH": "Women's Health & OB-GYN",
    "URGENT_CARE": "Urgent Care & Infections",
    "FAMILY_MEDICINE": "Family Medicine & Primary Care",
}

# Complete mapping of all 124 documents in Cura AI knowledge base
DISEASE_TO_SPECIALTY: Dict[str, str] = {
    # Cardiology & Heart Health
    "Abdominal Aortic Aneurysm": SPECIALTIES["CARDIOLOGY"],
    "Arrhythmia": SPECIALTIES["CARDIOLOGY"],
    "Heart Attack": SPECIALTIES["CARDIOLOGY"],
    "Hypertension": SPECIALTIES["CARDIOLOGY"],

    # Dermatology & Skin Care
    "Acne": SPECIALTIES["DERMATOLOGY"],
    "Actinic Keratosis": SPECIALTIES["DERMATOLOGY"],
    "Athlete's Foot": SPECIALTIES["DERMATOLOGY"],
    "Atopic Dermatitis": SPECIALTIES["DERMATOLOGY"],
    "Blister": SPECIALTIES["DERMATOLOGY"],
    "Eczema": SPECIALTIES["DERMATOLOGY"],
    "Hives": SPECIALTIES["DERMATOLOGY"],
    "Podoconiosis": SPECIALTIES["DERMATOLOGY"],
    "Ringworm (Tinea)": SPECIALTIES["DERMATOLOGY"],
    "Scabies": SPECIALTIES["DERMATOLOGY"],
    "Shingles": SPECIALTIES["DERMATOLOGY"],
    "Skin Cancer": SPECIALTIES["DERMATOLOGY"],
    "Sunburn": SPECIALTIES["DERMATOLOGY"],

    # Neurology
    "Aphasia": SPECIALTIES["NEUROLOGY"],
    "Bell's Palsy": SPECIALTIES["NEUROLOGY"],
    "Dementia": SPECIALTIES["NEUROLOGY"],
    "Epilepsy": SPECIALTIES["NEUROLOGY"],
    "Migraine": SPECIALTIES["NEUROLOGY"],
    "Multiple Sclerosis": SPECIALTIES["NEUROLOGY"],
    "Parkinson Disease": SPECIALTIES["NEUROLOGY"],
    "Seizure": SPECIALTIES["NEUROLOGY"],
    "Stroke": SPECIALTIES["NEUROLOGY"],
    "Tourette Syndrome": SPECIALTIES["NEUROLOGY"],

    # Mental Health & Therapy
    "ADHD": SPECIALTIES["MENTAL_HEALTH"],
    "Bipolar Disorder": SPECIALTIES["MENTAL_HEALTH"],
    "Depression": SPECIALTIES["MENTAL_HEALTH"],
    "Dyslexia": SPECIALTIES["MENTAL_HEALTH"],
    "Insomnia": SPECIALTIES["MENTAL_HEALTH"],
    "Obsessive Compulsive Disorder (OCD)": SPECIALTIES["MENTAL_HEALTH"],
    "Panic Attack": SPECIALTIES["MENTAL_HEALTH"],
    "Post-Traumatic Stress Disorder (PTSD)": SPECIALTIES["MENTAL_HEALTH"],
    "Schizophrenia": SPECIALTIES["MENTAL_HEALTH"],

    # Pediatrics (Child Health)
    "Measeles": SPECIALTIES["PEDIATRICS"],
    "Pertussis (Whooping Cough)": SPECIALTIES["PEDIATRICS"],
    "Rickets": SPECIALTIES["PEDIATRICS"],
    "Rubella": SPECIALTIES["PEDIATRICS"],
    "Respiratory syncytial virus (RSV)": SPECIALTIES["PEDIATRICS"],

    # Women's Health & OB-GYN
    "Adenomyosis": SPECIALTIES["WOMENS_HEALTH"],
    "Breast Cancer": SPECIALTIES["WOMENS_HEALTH"],
    "Cervical Cancer": SPECIALTIES["WOMENS_HEALTH"],
    "Trichomoniasis": SPECIALTIES["WOMENS_HEALTH"],

    # Urgent Care & Infectious Diseases
    "Appendiciitis": SPECIALTIES["URGENT_CARE"],
    "Avian Influenza (Bird Flu)": SPECIALTIES["URGENT_CARE"],
    "Chikungunya": SPECIALTIES["URGENT_CARE"],
    "Cholera": SPECIALTIES["URGENT_CARE"],
    "Covid-19": SPECIALTIES["URGENT_CARE"],
    "Cysticercosis": SPECIALTIES["URGENT_CARE"],
    "Dengue": SPECIALTIES["URGENT_CARE"],
    "Ebola": SPECIALTIES["URGENT_CARE"],
    "Food Poisoning": SPECIALTIES["URGENT_CARE"],
    "Frostbite": SPECIALTIES["URGENT_CARE"],
    "Hepatitis": SPECIALTIES["URGENT_CARE"],
    "HIV and AIDS": SPECIALTIES["URGENT_CARE"],
    "Hypothermia": SPECIALTIES["URGENT_CARE"],
    "Influenza (Flu)": SPECIALTIES["URGENT_CARE"],
    "Lyme Disease": SPECIALTIES["URGENT_CARE"],
    "Malaria": SPECIALTIES["URGENT_CARE"],
    "Meningitis": SPECIALTIES["URGENT_CARE"],
    "Mpox": SPECIALTIES["URGENT_CARE"],
    "Nipah Virus": SPECIALTIES["URGENT_CARE"],
    "Oropouche Virus": SPECIALTIES["URGENT_CARE"],
    "Pneumonia": SPECIALTIES["URGENT_CARE"],
    "Polio": SPECIALTIES["URGENT_CARE"],
    "Rabies": SPECIALTIES["URGENT_CARE"],
    "Salmonella": SPECIALTIES["URGENT_CARE"],
    "Sepsis": SPECIALTIES["URGENT_CARE"],
    "Sexually Transmitted Infection (STI)": SPECIALTIES["URGENT_CARE"],
    "Syphilis": SPECIALTIES["URGENT_CARE"],
    "Taeniasis": SPECIALTIES["URGENT_CARE"],
    "Tapeworm Infection": SPECIALTIES["URGENT_CARE"],
    "Tetanus": SPECIALTIES["URGENT_CARE"],
    "Tuberculosis": SPECIALTIES["URGENT_CARE"],
    "Typhoid Fever": SPECIALTIES["URGENT_CARE"],
    "Yellow Fever": SPECIALTIES["URGENT_CARE"],
    "Zika Virus": SPECIALTIES["URGENT_CARE"],

    # Family Medicine & Primary Care / Internal Medicine
    "Acid Reflux": SPECIALTIES["FAMILY_MEDICINE"],
    "Allergic Rhinitis (Hay Fever)": SPECIALTIES["FAMILY_MEDICINE"],
    "Altitude Sickness": SPECIALTIES["FAMILY_MEDICINE"],
    "Anaemia": SPECIALTIES["FAMILY_MEDICINE"],
    "Ankylosing Spondylitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Asthma": SPECIALTIES["FAMILY_MEDICINE"],
    "Astigmatism": SPECIALTIES["FAMILY_MEDICINE"],
    "Blepharitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Bronchitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Bunion": SPECIALTIES["FAMILY_MEDICINE"],
    "Cataract": SPECIALTIES["FAMILY_MEDICINE"],
    "Cholecystitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Colon and Rectum Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Conjunctivitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Constipation": SPECIALTIES["FAMILY_MEDICINE"],
    "Dehydration": SPECIALTIES["FAMILY_MEDICINE"],
    "Diabetes": SPECIALTIES["FAMILY_MEDICINE"],
    "Diarrhea": SPECIALTIES["FAMILY_MEDICINE"],
    "Erectile Dysfunction": SPECIALTIES["FAMILY_MEDICINE"],
    "Food Allergy": SPECIALTIES["FAMILY_MEDICINE"],
    "Gallstones (Cholelithiasis)": SPECIALTIES["FAMILY_MEDICINE"],
    "Gastritis": SPECIALTIES["FAMILY_MEDICINE"],
    "Hernia": SPECIALTIES["FAMILY_MEDICINE"],
    "Jaundice": SPECIALTIES["FAMILY_MEDICINE"],
    "Kidney Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Kidney Stones": SPECIALTIES["FAMILY_MEDICINE"],
    "Lactose Intolerence": SPECIALTIES["FAMILY_MEDICINE"],
    "Leukemia": SPECIALTIES["FAMILY_MEDICINE"],
    "Liver Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Lung Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Macular Degeneration": SPECIALTIES["FAMILY_MEDICINE"],
    "Myopia": SPECIALTIES["FAMILY_MEDICINE"],
    "Nosebleed": SPECIALTIES["FAMILY_MEDICINE"],
    "Osteoarthritis": SPECIALTIES["FAMILY_MEDICINE"],
    "Pancreatitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Prostate Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Sickle-cell Disease": SPECIALTIES["FAMILY_MEDICINE"],
    "Stomach Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Stye": SPECIALTIES["FAMILY_MEDICINE"],
    "Thyroid Cancer": SPECIALTIES["FAMILY_MEDICINE"],
    "Tonsilitis": SPECIALTIES["FAMILY_MEDICINE"],
    "Tooth Decay": SPECIALTIES["FAMILY_MEDICINE"],
    "Toothache": SPECIALTIES["FAMILY_MEDICINE"],
}

# Red-flag emergency diseases requiring immediate in-person emergency care
EMERGENCY_CONDITIONS = {
    "Heart Attack",
    "Stroke",
    "Sepsis",
    "Abdominal Aortic Aneurysm",
    "Meningitis",
    "Rabies",
    "Ebola",
    "Appendiciitis",
    "Hypothermia",
}


def get_specialty_for_disease(disease_name: Optional[str]) -> str:
    """
    Returns the MeetDoc recommended medical specialty for a given condition.
    Defaults to Family Medicine & Primary Care if not found.
    """
    if not disease_name:
        return SPECIALTIES["FAMILY_MEDICINE"]
    
    clean_name = disease_name.strip()
    
    # Direct match
    if clean_name in DISEASE_TO_SPECIALTY:
        return DISEASE_TO_SPECIALTY[clean_name]
    
    # Case-insensitive substring match
    clean_lower = clean_name.lower()
    for known_disease, specialty in DISEASE_TO_SPECIALTY.items():
        if known_disease.lower() in clean_lower or clean_lower in known_disease.lower():
            return specialty
            
    return SPECIALTIES["FAMILY_MEDICINE"]


def is_emergency_disease(disease_name: Optional[str]) -> bool:
    """
    Determines if the identified disease represents an emergency red flag.
    """
    if not disease_name:
        return False
        
    clean_lower = disease_name.strip().lower()
    return any(e.lower() in clean_lower for e in EMERGENCY_CONDITIONS)
