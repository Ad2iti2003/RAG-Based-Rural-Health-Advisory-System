"""Free nearby-hospital lookup using OpenStreetMap Overpass API (no key required)."""
import math
import time

import requests

OVERPASS_URLS = (
    "https://overpass-api.de/api/interpreter",
    "https://overpass.kumi.systems/api/interpreter",
)
HEADERS = {"User-Agent": "RuralHealthAdvisory/1.0 (student healthcare RAG project)"}
CACHE_TTL_SECONDS = 600
_cache: dict[tuple[float, float, int], tuple[float, list[dict]]] = {}


def haversine_km(lat1: float, lon1: float, lat2: float, lon2: float) -> float:
    r = 6371.0
    p1, p2 = math.radians(lat1), math.radians(lat2)
    dp = math.radians(lat2 - lat1)
    dl = math.radians(lon2 - lon1)
    a = math.sin(dp / 2) ** 2 + math.cos(p1) * math.cos(p2) * math.sin(dl / 2) ** 2
    return r * 2 * math.atan2(math.sqrt(a), math.sqrt(1 - a))


def _extract_phone(tags: dict) -> str:
    for key in ("phone", "contact:phone", "emergency:phone", "contact:mobile", "mobile"):
        val = (tags.get(key) or "").strip()
        if val:
            return val.split(";")[0].strip()
    return ""


def _extract_address(tags: dict) -> str:
    full = (tags.get("addr:full") or "").strip()
    if full:
        return full
    parts = [
        tags.get("addr:housenumber"),
        tags.get("addr:street"),
        tags.get("addr:suburb") or tags.get("addr:locality"),
        tags.get("addr:city") or tags.get("addr:town") or tags.get("addr:village"),
        tags.get("addr:district"),
        tags.get("addr:state"),
    ]
    return ", ".join(p.strip() for p in parts if p and p.strip())


def _place_type(tags: dict) -> str:
    amenity = (tags.get("amenity") or tags.get("healthcare") or "").lower()
    if amenity == "hospital":
        return "Hospital"
    if amenity == "clinic":
        return "Clinic"
    if amenity == "doctors":
        return "Doctor / Clinic"
    if amenity == "pharmacy":
        return "Pharmacy"
    return "Health Centre"


def _is_non_facility(name: str) -> bool:
    low = name.lower()
    skip = ("back gate", "main gate", "entry gate", "exit gate", " gate", "parking", "canteen", "hostel", "quarter")
    return any(tok in low for tok in skip)


def _query_overpass(lat: float, lon: float, radius_m: int) -> list[dict]:
    query = f"""
    [out:json][timeout:10];
    (
      node["amenity"="hospital"](around:{radius_m},{lat},{lon});
      way["amenity"="hospital"](around:{radius_m},{lat},{lon});
      relation["amenity"="hospital"](around:{radius_m},{lat},{lon});
      node["amenity"="clinic"](around:{radius_m},{lat},{lon});
      way["amenity"="clinic"](around:{radius_m},{lat},{lon});
      node["healthcare"="hospital"](around:{radius_m},{lat},{lon});
      way["healthcare"="hospital"](around:{radius_m},{lat},{lon});
    );
    out center tags 60;
    """
    last_err = None
    for url in OVERPASS_URLS:
        try:
            r = requests.post(url, data={"data": query}, headers=HEADERS, timeout=10)
            r.raise_for_status()
            return r.json().get("elements", [])
        except Exception as e:
            last_err = e
    raise RuntimeError(f"Overpass lookup failed: {last_err}")


def find_nearby_hospitals(
    lat: float,
    lon: float,
    limit: int = 3,
    radii_m: tuple[int, ...] = (5000, 15000),
    query_fn=_query_overpass,
) -> list[dict]:
    if not (-90.0 <= lat <= 90.0 and -180.0 <= lon <= 180.0):
        raise ValueError("Invalid coordinates")

    cache_key = (round(lat, 2), round(lon, 2), limit)
    now = time.time()
    cached = _cache.get(cache_key)
    if cached and (now - cached[0]) < CACHE_TTL_SECONDS:
        return cached[1]

    collected = []
    seen = set()

    for radius_m in radii_m:
        try:
            elements = query_fn(lat, lon, radius_m)
        except Exception:
            if collected:
                break
            return []

        for el in elements:
            tags = el.get("tags") or {}
            name = (tags.get("name") or tags.get("name:en") or tags.get("name:hi") or "").strip()
            if not name or _is_non_facility(name):
                continue
            el_lat = el.get("lat") if el.get("lat") is not None else (el.get("center") or {}).get("lat")
            el_lon = el.get("lon") if el.get("lon") is not None else (el.get("center") or {}).get("lon")
            if el_lat is None or el_lon is None:
                continue

            dedupe_key = (name.lower(), round(float(el_lat), 3), round(float(el_lon), 3))
            if dedupe_key in seen:
                continue
            seen.add(dedupe_key)

            dist = haversine_km(lat, lon, float(el_lat), float(el_lon))
            collected.append({
                "name": name,
                "type": _place_type(tags),
                "phone": _extract_phone(tags),
                "address": _extract_address(tags),
                "distance_km": round(dist, 1),
                "lat": float(el_lat),
                "lon": float(el_lon),
                "maps_url": f"https://www.google.com/maps/search/?api=1&query={el_lat},{el_lon}",
            })

        if len(collected) >= limit:
            break

    # Prefer nearby hospitals with listed phone numbers, then closest hospitals/clinics.
    collected.sort(
        key=lambda h: (
            0 if (h["phone"] and h["distance_km"] <= 10.0) else 1,
            0 if h["type"] == "Hospital" else 1,
            h["distance_km"],
        )
    )
    results = collected[:limit]
    if results:
        _cache[cache_key] = (now, results)
    return results
