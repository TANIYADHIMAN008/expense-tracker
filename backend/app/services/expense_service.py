from datetime import date

from fastapi import HTTPException, status
from sqlalchemy import func, or_, select
from sqlalchemy.orm import Session

from app.models.models import Category, Expense


def get_visible_category(db: Session, user_id: int, category_id: int) -> Category:
    """A category is usable if it is a default one or belongs to the user."""
    category = db.scalar(
        select(Category).where(
            Category.id == category_id,
            or_(Category.user_id.is_(None), Category.user_id == user_id),
        )
    )
    if category is None:
        raise HTTPException(status.HTTP_400_BAD_REQUEST, "Invalid category")
    return category


def get_owned_expense(db: Session, user_id: int, expense_id: int) -> Expense:
    expense = db.scalar(select(Expense).where(Expense.id == expense_id, Expense.user_id == user_id))
    if expense is None:
        raise HTTPException(status.HTTP_404_NOT_FOUND, "Expense not found")
    return expense


def list_expenses(
    db: Session,
    user_id: int,
    category_id: int | None = None,
    date_from: date | None = None,
    date_to: date | None = None,
) -> list[Expense]:
    query = select(Expense).where(Expense.user_id == user_id)
    if category_id:
        query = query.where(Expense.category_id == category_id)
    if date_from:
        query = query.where(Expense.date >= date_from)
    if date_to:
        query = query.where(Expense.date <= date_to)
    return list(db.scalars(query.order_by(Expense.date.desc(), Expense.id.desc())))


def monthly_summary(db: Session, user_id: int, today: date | None = None) -> dict:
    today = today or date.today()
    start = today.replace(day=1)
    end = date(start.year + (start.month == 12), start.month % 12 + 1, 1)

    rows = db.execute(
        select(Category.name, func.sum(Expense.amount))
        .join(Category, Category.id == Expense.category_id)
        .where(Expense.user_id == user_id, Expense.date >= start, Expense.date < end)
        .group_by(Category.name)
        .order_by(func.sum(Expense.amount).desc())
    ).all()

    by_category = [{"category": name, "total": total} for name, total in rows]
    return {
        "month": start.strftime("%Y-%m"),
        "month_total": sum((r["total"] for r in by_category), 0),
        "by_category": by_category,
    }
