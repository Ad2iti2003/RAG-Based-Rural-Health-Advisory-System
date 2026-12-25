"""Shows retrieval scores so you can choose MIN_SCORE. Add your own questions."""
from rag.pipeline import load_index, retrieve

IN_SCOPE = ["What are the symptoms of malaria?", "मलेरिया से कैसे बचें?",
            "What are the risk factors for high blood pressure?",
            "When should breastfeeding start?"]
OUT_OF_SCOPE = ["How do I repair a tractor engine?", "Who won the cricket world cup?",
                "What is the price of gold today?", "How do I apply for a passport?"]

chunks, vectors = load_index()
for label, questions in [("IN ", IN_SCOPE), ("OUT", OUT_OF_SCOPE)]:
    for q in questions:
        top = retrieve(q, chunks, vectors, k=1)[0]
        print(f"{label} {top['score']:.3f}  p.{top['page']:<4} {q}")
print("\nSet MIN_SCORE in .env between the lowest IN score and the highest OUT score.")
