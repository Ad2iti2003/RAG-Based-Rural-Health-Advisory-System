import streamlit as st
from rag.pipeline import answer, load_index

st.set_page_config(page_title="Rural Health Advisory", page_icon="🩺")
st.title("🩺 Rural Health Advisory")
st.caption("Information from selected government health documents. Not a diagnosis. Emergency: 108 / 112.")


@st.cache_resource
def index():
    return load_index()


try:
    chunks, vectors = index()
except FileNotFoundError:
    st.error("No index found. Run `python -m rag.ingest` first.")
    st.stop()

question = st.chat_input("Ask in English or Hindi / अपना सवाल लिखें")
if question:
    st.chat_message("user").write(question)
    with st.chat_message("assistant"):
        try:
            with st.spinner("Searching approved documents..."):
                res = answer(question, chunks, vectors)
        except Exception as e:
            st.error(f"The answer service failed. Please ask a health worker. ({type(e).__name__})")
            st.stop()
        (st.error if res["emergency"] else st.write)(res["answer"])
        for i, s in enumerate(res["sources"], 1):
            with st.expander(f"[{i}] {s['title']}, page {s['page']}"):
                st.write(s["text"])
                st.markdown(f"[Official document]({s['url']}) · indexed {s['indexed_on']}")
