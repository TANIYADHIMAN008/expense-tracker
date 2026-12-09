from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy import or_, select
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Category, User
from app.schemas.schemas import CategoryIn, CategoryOut

router = APIRouter(prefix="/api/categories", tags=["Categories"])


@router.get("", response_model=list[CategoryOut])
def list_categories(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    query = select(Category).where(or_(Category.user_id.is_(None), Category.user_id == user.id))
    return list(db.scalars(query.order_by(Category.name)))


@router.post("", response_model=CategoryOut, status_code=status.HTTP_201_CREATED)
def create_category(data: CategoryIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    name = data.name.strip().title()
    exists = db.scalar(
        select(Category).where(Category.name == name, or_(Category.user_id.is_(None), Category.user_id == user.id))
    )
    if exists:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Category already exists")
    category = Category(name=name, user_id=user.id)
    db.add(category)
    db.commit()
    db.refresh(category)
    return category
