import chromadb
from langchain_text_splitters import RecursiveCharacterTextSplitter
from typing import Dict, Any
from dotenv import load_dotenv
import os


load_dotenv()


# Initialize ChromaDB client (with persistent storage)
class ChromaClient:
    def __init__(
        self,
        client_url: str = os.getenv("CHROMA_CLIENT_URL", "http://localhost:3306"),
        collection_name: str = "default",
    ):
        self.client = chromadb.HttpClient(host=client_url)
        # Get or create collection
        self.collection = self.client.get_or_create_collection(name=collection_name)

    def add_text(
        self,
        text: str,
        source: str,
        chunk_size: int = 1000,
        chunk_overlap: int = 200,
    ):
        # Initialize text splitter
        text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=chunk_size, chunk_overlap=chunk_overlap
        )

        all_metadatas = []
        all_ids = []

        chunks = text_splitter.split_text(text)

        for chunk_idx, chunk in enumerate(chunks):
            metadata = {"source": source}
            metadata.update({"source": source})
            all_metadatas.append(metadata)
            all_ids.append(f"doc_{source}_chunk_{chunk_idx}")

        self.collection.add(
            documents=chunks,
            metadatas=all_metadatas,
            ids=all_ids,
        )

        return len(chunks)

    def query(self, query_text: str, n_results: int = 5):
        """
        Query the vector store for relevant documents

        Args:
            query_text: The question/query to search for
            n_results: Number of results to return

        Returns:
            List of dicts with 'content' and 'metadata'
        """

        # Search ChromaDB
        results: Dict[str, Any] = self.collection.query(query_texts=[query_text], n_results=n_results)  # type: ignore

        # # Format results
        documents = []
        for i in range(len(results["documents"][0])):
            documents.append(
                {
                    "content": results["documents"][0][i],
                    "metadata": results["metadatas"][0][i],
                    "distance": (
                        results["distances"][0][i] if "distances" in results else None
                    ),
                }
            )

        return documents
