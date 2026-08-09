from pydantic import BaseModel, EmailStr,field_validator
from datetime import datetime


class UserCreate(BaseModel):
    email: EmailStr
    password: str


   
    @field_validator("password")
    @classmethod
    def validate_password_strength(cls, value: str) -> str:
        if (len(value) < 8):
            raise ValueError("Password must be at least 8 characters long")
        if not any(char.isdigit() for char in value):
            raise ValueError("Password must contain at least one number")
        if not any(char.isupper() for char in value):
            raise ValueError("Password must contain at least one uppercase letter")
        return value

    class Config:
        json_schema_extra = {
            "example": {
                "email": "owner@shop.com",
                "password": "StrongPass123"
            }
        }



class UserLogin(BaseModel):
    email: EmailStr
    password: str



class UserResponse(BaseModel):
    id: int
    email: EmailStr
    role: str
    created_at: datetime

    class Config:
       
        from_attributes = True


class Token(BaseModel):
    access_token: str
    refresh_token: str
    token_type: str = "bearer"

class RefreshTokenRequest(BaseModel):
    refresh_token: str    



class TokenData(BaseModel):
    user_id: str | None = None