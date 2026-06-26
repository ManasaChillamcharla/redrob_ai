from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    embedding_model: str = "all-MiniLM-L6-v2"
    cross_encoder_model: str = "cross-encoder/ms-marco-MiniLM-L-6-v2"
    top_k_faiss: int = 200
    top_n_final: int = 100
    faiss_index_path: str = "./data/faiss_index"
    data_path: str = "./data"

    weight_semantic: float = 0.40
    weight_technical: float = 0.20
    weight_career: float = 0.10
    weight_experience: float = 0.10
    weight_behavior: float = 0.10
    weight_education: float = 0.05
    weight_certifications: float = 0.05

    class Config:
        env_file = ".env"


settings = Settings()
