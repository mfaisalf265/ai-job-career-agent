from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy import select
from sqlalchemy.orm import Session

from app.database.connection import get_db
from app.database.models import Application
from app.schemas.application import ApplicationCreate, ApplicationOut, ApplicationUpdate, Status

router = APIRouter(prefix="/applications", tags=["Applications"])


def get_or_404(application_id: int, db: Session) -> Application:
    application = db.get(Application, application_id)
    if application is None:
        raise HTTPException(status_code=404, detail="Application not found")
    return application


@router.post("", response_model=ApplicationOut, status_code=201)
def create_application(body: ApplicationCreate, db: Session = Depends(get_db)):
    application = Application(**body.model_dump(mode="json"))
    db.add(application)
    db.commit()
    db.refresh(application)
    return application


@router.get("", response_model=list[ApplicationOut])
def list_applications(status: Status | None = None, db: Session = Depends(get_db)):
    query = select(Application).order_by(Application.id.desc())
    if status:
        query = query.where(Application.status == status.value)
    return db.scalars(query).all()


@router.patch("/{application_id}", response_model=ApplicationOut)
def update_application(application_id: int, body: ApplicationUpdate, db: Session = Depends(get_db)):
    application = get_or_404(application_id, db)
    application.status = body.status.value
    if body.notes is not None:
        application.notes = body.notes
    db.commit()
    db.refresh(application)
    return application


@router.delete("/{application_id}", status_code=204)
def delete_application(application_id: int, db: Session = Depends(get_db)):
    db.delete(get_or_404(application_id, db))
    db.commit()