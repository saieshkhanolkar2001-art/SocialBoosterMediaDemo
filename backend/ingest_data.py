"""
Script to ingest sample asset data into ChromaDB
"""
import json
import sys
from pathlib import Path

# Add parent directory to path to import modules
sys.path.append(str(Path(__file__).parent))

from database.vectorstore.vectorstore import ChromaClient


def ingest_sample_data():
    """
    Load sample asset data and ingest into ChromaDB
    """
    print("Starting data ingestion...")
    
    # Initialize ChromaDB client
    client = ChromaClient()
    
    # Load sample data
    data_path = Path(__file__).parent / "data" / "orix_asset_portfolio.json"
    
    with open(data_path, 'r') as f:
        documents = json.load(f)
    
    print(f"Loaded {len(documents)} documents from {data_path}")
    
    total_chunks = 0
    for i, doc in enumerate(documents, 1):
        content = doc.get("content", "")
        asset_id = doc.get("metadata", {}).get("asset_id", f"asset_{i}")
        
        chunks = client.add_text(
            text=content,
            source=asset_id,
            chunk_size=800,
            chunk_overlap=100
        )
        total_chunks += chunks
        
        if i % 100 == 0:
            print(f"  Processed {i}/{len(documents)} assets...")
    
    print(f"Successfully ingested {len(documents)} documents")
    print(f"Created {total_chunks} chunks in ChromaDB")
    print("✅ Ingestion complete!")


if __name__ == "__main__":
    ingest_sample_data()
