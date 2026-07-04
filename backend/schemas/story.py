from typing import List, Optional, Dict
from datetime import datetime
from pydantic import BaseModel, Field 


class StoryOptionsSchema(BaseModel):
    text: str = Field(...,description="text for the story optional schema")
    node_id: Optional[int] = Field(None,description="node_id of the story optional schema")

class StoryNodeBase(BaseModel):
    content: str
    is_ending: bool = False
    is_winning_ending: bool = False

class CompleteStoryNodeResponse(StoryNodeBase):
    id: int
    options: List[StoryOptionsSchema] = Field(default_factory=list)

    class Config:
        from_attributes = True


class StoryBase(BaseModel):
    title: str
    session_id: Optional[str] = None

    class Config:
        from_attributes = True


class CreateStoryRequest(BaseModel):
    theme: str

class CompleteStoryResponse(StoryBase):
    id: int 
    created_at: datetime
    root_node: CompleteStoryNodeResponse
    all_nodes: Dict[int, CompleteStoryNodeResponse]

    class Config: 
        from_attributes = True

class StorySummaryResponse(StoryBase):
    id: int
    content: str
    created_at: datetime

    class Config:
        from_attributes = True
