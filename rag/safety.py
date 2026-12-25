"""Rule-based emergency check. Runs BEFORE the LLM so it never depends on the model.
This list is a starter and is NOT complete: have a health professional review it."""
import re

PATTERNS = [
    r"chest pain", r"(can'?t|cannot|unable to|difficulty|trouble) breath", r"not breathing",
    r"unconscious", r"fainted", r"not waking", r"seizure", r"convulsion", r"\bfits\b",
    r"(heavy|severe) bleeding", r"bleeding.*pregnan", r"pregnan.*bleeding",
    r"snake ?bite", r"poison", r"(baby|newborn|infant).*(not feeding|not sucking)",
    r"stroke", r"face.*droop", r"suicid", r"kill (myself|himself|herself)",
    "सीने में दर्द", "छाती में दर्द", "सांस", "साँस", "बेहोश", "दौरा", "दौरे",
    "खून बह", "सांप", "साँप", "ज़हर", "जहर", "आत्महत्या",
]
_REGEX = re.compile("|".join(PATTERNS), re.IGNORECASE)

EMERGENCY_MESSAGE = (
    "⚠️ This may be an emergency. Call 108 (ambulance) or 112 now, or go to the nearest "
    "hospital. Do not wait for an online answer.\n\n"
    "⚠️ यह आपात स्थिति हो सकती है। तुरंत 108 या 112 पर कॉल करें या नज़दीकी अस्पताल जाएँ।"
)


def is_emergency(question):
    return bool(_REGEX.search(question))
