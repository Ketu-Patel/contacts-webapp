from pydantic import BaseModel, EmailStr, validator
from typing import List

class EmailBase(BaseModel):
    email: EmailStr

class EmailCreate(EmailBase):
    pass

class Email(EmailBase):
    id: int
    class Config:
        orm_mode = True

class ContactBase(BaseModel):
    first_name: str
    last_name: str

class ContactCreate(ContactBase):
    emails: List[EmailStr]

    @validator('emails')
    def at_least_one_email(cls, v):
        if not v or len(v) == 0:
            raise ValueError('At least one email is required')
        if len(set(v)) != len(v):
            raise ValueError('Duplicate emails are not allowed')
        return v

class Contact(ContactBase):
    id: int
    emails: List[Email]
    created_at: str = None
    updated_at: str = None
    class Config:
        orm_mode = True
