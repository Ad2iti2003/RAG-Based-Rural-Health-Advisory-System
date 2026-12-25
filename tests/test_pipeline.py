import numpy as np
from rag.ingest import is_allowed, chunk_text
from rag.pipeline import answer, REFUSAL
from rag.safety import is_emergency

CHUNKS = [{"text": "Malaria causes fever and chills.", "title": "T", "url": "u",
           "page": 1, "indexed_on": "x"}]
VEC = np.array([[1.0, 0.0]])
near = lambda q: np.array([1.0, 0.0])
far = lambda q: np.array([0.0, 1.0])


def run(q, reply, embed=near):
    return answer(q, CHUNKS, VEC, llm=lambda p: reply, embed=embed, min_score=0.5)


def test_grounded_answer_returns_sources():
    r = run("malaria symptoms?", "Fever and chills [1].")
    assert r["sources"] and "Fever" in r["answer"]


def test_irrelevant_question_never_calls_llm():
    def boom(p):
        raise AssertionError("LLM called")
    r = answer("tractor?", CHUNKS, VEC, llm=boom, embed=far, min_score=0.5)
    assert r["answer"] == REFUSAL


def test_uncited_fake_citation_and_not_found_are_refused():
    for reply in ["Take rest.", "Take rest [7].", "NOT_FOUND"]:
        assert run("q", reply)["answer"] == REFUSAL


def test_emergency():
    assert is_emergency("My father has chest pain")
    assert is_emergency("सांप ने काट लिया")
    assert not is_emergency("How to prevent malaria?")


def test_domain_allowlist():
    d = ["mohfw.gov.in"]
    assert is_allowed("https://ncvbdc.mohfw.gov.in/a.pdf", d)
    assert not is_allowed("https://mohfw.gov.in.evil.com/a.pdf", d)
    assert not is_allowed("http://mohfw.gov.in/a.pdf", d)


def test_chunks_cover_text():
    parts = chunk_text("word " * 1000)
    assert len(parts) > 1 and all(len(p) <= 900 for p in parts)


def test_general_fallback_when_docs_do_not_match():
    r = answer(
        "what is TB?",
        CHUNKS,
        VEC,
        llm=lambda p, system_instruction=None: "TB is a bacterial infection affecting the lungs [2].",
        embed=far,
        min_score=0.5,
        allow_general=True,
    )
    assert r["mode"] == "general"
    assert r["sources"] == []
    assert "[2]" not in r["answer"]
    assert "bacterial infection" in r["answer"]


def test_general_fallback_still_blocks_emergency():
    def boom(*args, **kwargs):
        raise AssertionError("LLM called on emergency")
    r = answer("chest pain", CHUNKS, VEC, llm=boom, embed=far, min_score=0.5, allow_general=True)
    assert r["emergency"] is True
    assert r["mode"] == "emergency"


def test_find_nearby_hospitals_extracts_phone_and_distance():
    from rag.location import find_nearby_hospitals

    sample_elements = [
        {
            "lat": 28.57,
            "lon": 77.21,
            "tags": {
                "amenity": "hospital",
                "name": "District General Hospital",
                "phone": "+91 11 2658 8500",
                "addr:city": "New Delhi",
            },
        },
        {
            "center": {"lat": 28.59, "lon": 77.22},
            "tags": {
                "amenity": "clinic",
                "name": "Community Clinic",
                "contact:mobile": "+91 98100 00001",
            },
        },
    ]
    hospitals = find_nearby_hospitals(
        28.5672,
        77.2100,
        limit=3,
        radii_m=(5000,),
        query_fn=lambda lat, lon, r: sample_elements,
    )
    assert len(hospitals) == 2
    assert hospitals[0]["name"] == "District General Hospital"
    assert hospitals[0]["phone"] == "+91 11 2658 8500"
    assert hospitals[0]["distance_km"] < hospitals[1]["distance_km"]
    assert "maps" in hospitals[0]["maps_url"]
