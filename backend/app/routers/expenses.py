import csv
import io
from datetime import date

from fastapi import APIRouter, Depends, Query, Response, status
from sqlalchemy.orm import Session

from app.core.database import get_db
from app.core.deps import get_current_user
from app.models.models import Expense, User
from app.schemas.schemas import ExpenseIn, ExpenseOut, SummaryOut
from app.services import expense_service as service

router = APIRouter(prefix="/api/expenses", tags=["Expenses"])


@router.get("/summary", response_model=SummaryOut)
def summary(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    return service.monthly_summary(db, user.id)


@router.get("/export")
def export_csv(
    category_id: int | None = None,
    date_from: date | None = Query(default=None, alias="from"),
    date_to: date | None = Query(default=None, alias="to"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    expenses = service.list_expenses(db, user.id, category_id, date_from, date_to)
    buffer = io.StringIO()
    writer = csv.writer(buffer)
    writer.writerow(["Date", "Title", "Category", "Amount", "Note"])
    for e in expenses:
        writer.writerow([e.date, e.title, e.category.name, e.amount, e.note or ""])
    return Response(
        content=buffer.getvalue(),
        media_type="text/csv",
        headers={"Content-Disposition": "attachment; filename=expenses.csv"},
    )


@router.get("", response_model=list[ExpenseOut])
def list_expenses(
    category_id: int | None = None,
    date_from: date | None = Query(default=None, alias="from"),
    date_to: date | None = Query(default=None, alias="to"),
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return service.list_expenses(db, user.id, category_id, date_from, date_to)


@router.post("", response_model=ExpenseOut, status_code=status.HTTP_201_CREATED)
def create_expense(data: ExpenseIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    service.get_visible_category(db, user.id, data.category_id)
    expense = Expense(**data.model_dump(), user_id=user.id)
    db.add(expense)
    db.commit()
    db.refresh(expense)
    return expense


@router.put("/{expense_id}", response_model=ExpenseOut)
def update_expense(
    expense_id: int, data: ExpenseIn, db: Session = Depends(get_db), user: User = Depends(get_current_user)
):
    expense = service.get_owned_expense(db, user.id, expense_id)
    service.get_visible_category(db, user.id, data.category_id)
    for field, value in data.model_dump().items():
        setattr(expense, field, value)
    db.commit()
    db.refresh(expense)
    return expense


@router.delete("/{expense_id}")
def delete_expense(expense_id: int, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    expense = service.get_owned_expense(db, user.id, expense_id)
    db.delete(expense)
    db.commit()
    return {"detail": "Expense deleted"}
