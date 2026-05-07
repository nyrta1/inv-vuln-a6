from pydantic import BaseModel, Field


class GradeCreate(BaseModel):
    student_id: str
    course_id: str
    value: int = Field(ge=0, le=100)
    comment: str | None = Field(default=None, max_length=2000)


class GradeUpdate(BaseModel):
    value: int = Field(ge=0, le=100)
    comment: str | None = Field(default=None, max_length=2000)
