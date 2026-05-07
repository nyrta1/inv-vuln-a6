from pydantic import BaseModel, Field


class ApplicationCreate(BaseModel):
    faculty: str = Field(min_length=2, max_length=255)
    group_name: str = Field(min_length=1, max_length=255)


class ApplicationReview(BaseModel):
    status: str
