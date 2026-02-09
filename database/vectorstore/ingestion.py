from vectorstore import ChromaClient
from pathlib import Path
import json

client = ChromaClient()


def add_pdf(file_path: Path):
    with open(file_path, "r") as f:
        text = f.read()

    client.add_text(
        text=text,
        source="\\home\\saiesh\\Documents\\Projects\\SocialBooster media\\Full Stack Developer Task.docx.pdf",
        chunk_size=800,
        chunk_overlap=75,
    )

    print("Text ingested successfully.")

    print(
        client.query(
            "What is the stock price of NIFTY 50 and how has it performed in the last month?"
        )
    )


def add_json(file_path: Path):
    with open(file_path, 'r') as f:
        documents = json.load(f)
    
    print(f"Loaded {len(documents)} documents")
    
    total_chunks = 0
    for i, doc in enumerate(documents, 1):
        content = doc.get("content", "")
        asset_id = doc.get("metadata", {}).get("asset_id", f"asset_{i}")
        
        chunks = client.add_text(
            text=content,
            source=asset_id,
            chunk_size=800,
            chunk_overlap=75
        )
        total_chunks += chunks
        
        if i % 100 == 0:
            print(f"  Processed {i}/{len(documents)} documents...")
    
    print(f"Ingested {len(documents)} documents, created {total_chunks} chunks")


if __name__ == "__main__":
    add_json(Path(__file__).parent / "../../backend/data/orix_asset_portfolio.json")
